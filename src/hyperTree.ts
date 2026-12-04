import * as THREE from 'three';

// 100% Pure 3D ASCII Tree — zero polygon meshes, zero texture-pasted geometry.
// Every root, bark ridge, branch, twig, and leaf tuft is built from tightly packed
// volumetric layers of individual 3D ASCII characters rendered via custom WebGL shaders.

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

// Allocation-free dynamic typed-array builder for ~280k+ pure ASCII points
class AsciiCloudBuilder {
  positions: Float32Array;
  colors: Float32Array;
  glyphs: Float32Array;
  sizes: Float32Array;
  count = 0;
  private cap: number;

  constructor(initialCap = 360000) {
    this.cap = initialCap;
    this.positions = new Float32Array(initialCap * 3);
    this.colors = new Float32Array(initialCap * 3);
    this.glyphs = new Float32Array(initialCap);
    this.sizes = new Float32Array(initialCap);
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
    worldSize: number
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
    geo.computeBoundingSphere();
    return geo;
  }
}

// Photographic RGB palettes sampled from the reference tree
// Bark: sunlit warm weathered taupe -> rich umber -> dark espresso under-branches
const BARK_STOPS: [number, number, number][] = [
  [0.09, 0.055, 0.028], // deep crevice espresso
  [0.18, 0.115, 0.062], // shadowed under-branch dark brown
  [0.34, 0.245, 0.155], // mid warm umber
  [0.52, 0.425, 0.315], // sunlit weathered bark ridge
  [0.64, 0.545, 0.420], // bright bark highlight
];

// Foliage: deep forest core -> shaded moss -> lush mid emerald -> sunlit lime -> bright chartreuse tips
const LEAF_STOPS: [number, number, number][] = [
  [0.055, 0.125, 0.022], // deep interior shadow
  [0.125, 0.275, 0.048], // shaded lower bough
  [0.245, 0.465, 0.095], // rich mid foliage green
  [0.445, 0.655, 0.145], // sunlit bright green
  [0.645, 0.805, 0.225], // top sunlit chartreuse leaf tips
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

const SUN_X = -0.35;
const SUN_Y = 0.86;
const SUN_Z = 0.36;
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
}

// Packs multi-layer volumetric 3D ASCII characters along an organic 3D curve (trunk, roots, branches)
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
    furrowStrength = 0.12,
    spacing,
    charSize,
    layers,
  } = opts;

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.45);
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

    let baseR = rStart * Math.pow(Math.max(0.03, rEnd / rStart), t);
    if (isTrunk && t < 0.36) {
      const flare = Math.pow(1 - t / 0.36, 2.15);
      baseR *= 1 + flare * 0.56;
    }

    // Multiple concentric volumetric shells from outer bark inward so no background ever leaks through
    for (let layer = 0; layer < layers; layer++) {
      const radialFrac = layer === 0 ? 1.0 : Math.max(0.28, 1.0 - layer * 0.24);
      const layerR = baseR * radialFrac;
      const circum = 2 * Math.PI * layerR;
      const ringCount = Math.max(5, Math.ceil(circum / (spacing * (layer === 0 ? 0.92 : 1.15))));
      const angleOffset = (i * 0.6180339 + layer * 0.37) * Math.PI * 2;

      for (let j = 0; j < ringCount; j++) {
        const theta = angleOffset + (j / ringCount) * Math.PI * 2 + (rng() - 0.5) * 0.14;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const rx = cosT * N.x + sinT * B.x;
        const ry = cosT * N.y + sinT * B.y;
        const rz = cosT * N.z + sinT * B.z;

        let r = layerR;
        if (isTrunk && t < 0.40) {
          const rootFade = Math.pow(1 - t / 0.40, 1.8);
          const angleW = Math.atan2(rz, rx);
          const lobe =
            0.5 +
            0.5 * Math.cos(angleW * 6.0 + 0.45) * 0.65 +
            0.35 * Math.sin(angleW * 11.0 - 1.2);
          r *= 1 + rootFade * lobe * 0.48;
        }

        const grain = fbm3(p.x * 2.3 + rx * 1.4, p.y * 0.9, p.z * 2.3 + rz * 1.4);
        const ridge = Math.sin(theta * (isTrunk ? 15 : 8) + grain * 5.2) * 0.5 + 0.5;
        const disp =
          layer === 0
            ? (ridge - 0.5) * furrowStrength * r + (grain - 0.5) * 0.08 * r
            : (rng() - 0.5) * 0.06 * r;
        const finalR = Math.max(0.01, r + disp);

        const jitter = spacing * 0.24;
        const vx = p.x + rx * finalR + (rng() - 0.5) * jitter;
        const vy = p.y + ry * finalR + (rng() - 0.5) * jitter;
        const vz = p.z + rz * finalR + (rng() - 0.5) * jitter;

        const canopyShadow = clamp((vy - 2.6) / 3.0, 0, 1);
        const sunDot = Math.max(0, rx * SX + ry * SY + rz * SZ);
        const coreDarken = layer * 0.24;
        const tone = clamp(
          0.50 +
            ridge * 0.26 +
            grain * 0.22 -
            canopyShadow * 0.45 -
            darkness * 0.36 -
            coreDarken +
            sunDot * 0.24 +
            (rng() - 0.5) * 0.08,
          0,
          1
        );

        sampleRamp(BARK_STOPS, tone, rgb);
        const groundAO = vy < 0.45 ? 0.72 + (vy / 0.45) * 0.28 : 1.0;
        const shade = groundAO * (0.86 + 0.26 * sunDot) * (1 - coreDarken * 0.4);

        // Dense woody ASCII glyphs: inner core uses heaviest solid blocks (@ # H M)
        // outer bark mixes vertical grain (| H M # &)
        let glyph: number;
        const gr = rng();
        if (layer > 0) {
          glyph = gr < 0.5 ? 0 : 1; // @ or #
        } else if (ridge > 0.62) {
          glyph = gr < 0.45 ? 7 : gr < 0.78 ? 6 : 3; // |, H, M
        } else {
          glyph = gr < 0.35 ? 1 : gr < 0.68 ? 6 : gr < 0.88 ? 0 : 5; // #, H, @, &
        }

        const sz = charSize * (layer === 0 ? 0.92 + rng() * 0.24 : 1.18 + rng() * 0.2);
        cloud.push(
          vx,
          vy,
          vz,
          clamp(rgb[0] * shade, 0, 1),
          clamp(rgb[1] * shade, 0, 1),
          clamp(rgb[2] * shade, 0, 1),
          glyph,
          sz
        );
      }
    }
  }
}

interface AsciiLobeOptions {
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  ry: number;
  rz: number;
  pointCount: number;
  sunBias: number;
  isInnerCore?: boolean;
  charSize: number;
  seedOffset: number;
}

// Packs volumetric multi-shell 3D ASCII foliage clumps with dense dark cores + feathery sunlit tips
function addAsciiFoliageLobe(
  cloud: AsciiCloudBuilder,
  opts: AsciiLobeOptions,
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
    isInnerCore = false,
    charSize,
    seedOffset,
  } = opts;

  const rgb: [number, number, number] = [0, 0, 0];

  for (let i = 0; i < pointCount; i++) {
    // Fibonacci-jittered uniform sphere direction for ultra-even packing without streaks
    const u = rng();
    const v = rng();
    const theta = u * Math.PI * 2;
    const cosPhi = 2 * v - 1;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const dx = sinPhi * Math.cos(theta);
    const dy = cosPhi;
    const dz = sinPhi * Math.sin(theta);

    // Multi-layer radial distribution:
    // 55% packed in dense outer shell (0.76..1.0), 30% mid shell (0.50..0.76), 15% deep core (0.18..0.50)
    // This makes the canopy completely solid from every angle & close-up zoom!
    const layerRoll = rng();
    let radScale: number;
    let isOuter = false;
    if (isInnerCore) {
      radScale = 0.25 + Math.cbrt(rng()) * 0.75;
    } else if (layerRoll < 0.56) {
      radScale = 0.78 + rng() * 0.24;
      isOuter = true;
    } else if (layerRoll < 0.86) {
      radScale = 0.50 + rng() * 0.28;
    } else {
      radScale = 0.18 + rng() * 0.34;
    }

    const baseX = cx + dx * rx * radScale;
    const baseY = cy + dy * ry * radScale * (dy < 0 ? 0.74 : 1.0);
    const baseZ = cz + dz * rz * radScale;

    // Organic billowing + fine serrated foliage tufts
    const billow = fbm3(baseX * 0.72 + seedOffset, baseY * 0.72, baseZ * 0.72 + seedOffset * 0.7);
    const tuft = noise3(baseX * 2.7 + seedOffset * 1.9, baseY * 2.9, baseZ * 2.7 - seedOffset);
    const disp = 0.76 + billow * 0.34 + (tuft - 0.5) * 0.26;

    const vx = cx + (baseX - cx) * disp;
    const vy = cy + (baseY - cy) * disp;
    const vz = cz + (baseZ - cz) * disp;

    // 3D directional lighting + canopy height gradient + radial ambient occlusion
    const nx = dx / rx;
    const ny = dy / (ry * (dy < 0 ? 0.74 : 1.0));
    const nz = dz / rz;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    const sunDot = Math.max(0, (nx * SX + ny * SY + nz * SZ) / nLen);

    const heightT = clamp((vy - 4.2) / 5.4, 0, 1);
    const localTop = clamp(dy * 0.5 + 0.5, 0, 1);
    const radialAO = clamp((radScale - 0.15) / 0.85, 0.15, 1.0);

    let light =
      heightT * 0.36 +
      localTop * 0.30 +
      sunDot * 0.28 +
      (tuft - 0.45) * 0.18 +
      sunBias +
      (rng() - 0.5) * 0.08;

    if (isInnerCore) {
      light = light * 0.32 - 0.15;
    } else {
      light *= 0.42 + 0.58 * radialAO;
    }
    light = clamp(light, 0, 1);

    sampleRamp(LEAF_STOPS, light, rgb);
    const aoMult = isInnerCore ? 0.58 : 0.62 + 0.46 * radialAO;

    // Rich leafy ASCII glyph selection:
    // Deep shadow/core -> heavy dense glyphs (@ # W M &) so no background leaks through
    // Mid foliage -> organic cluster glyphs (@ W M % & #)
    // Bright sunlit outer tips -> feathery sprigs (W % * + ~ @)
    const gr = rng();
    let glyph: number;
    if (isInnerCore || !isOuter) {
      glyph = gr < 0.36 ? 0 : gr < 0.68 ? 1 : gr < 0.86 ? 2 : 3; // @ # W M
    } else if (light > 0.74) {
      glyph = gr < 0.26 ? 2 : gr < 0.50 ? 8 : gr < 0.72 ? 4 : gr < 0.88 ? 9 : 10; // W * % + ~
    } else if (light > 0.42) {
      glyph = gr < 0.25 ? 0 : gr < 0.50 ? 2 : gr < 0.72 ? 3 : gr < 0.88 ? 4 : 5; // @ W M % &
    } else {
      glyph = gr < 0.32 ? 1 : gr < 0.62 ? 0 : gr < 0.84 ? 5 : 3; // # @ & M
    }

    // Inner core characters slightly larger to guarantee zero-gap solid occlusion
    const sz = charSize * (isOuter ? 0.84 + rng() * 0.32 : 1.15 + rng() * 0.32);

    cloud.push(
      vx,
      vy,
      vz,
      clamp(rgb[0] * aoMult, 0, 1),
      clamp(rgb[1] * aoMult, 0, 1),
      clamp(rgb[2] * aoMult, 0, 1),
      glyph,
      sz
    );
  }
}

// Adds drooping feathery ASCII leaf-sprig tassels along the outer canopy perimeter
function addAsciiLeafSprig(
  cloud: AsciiCloudBuilder,
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  length: number,
  lightLevel: number,
  charSize: number,
  rng: () => number
): void {
  const fdx = dx;
  const fdy = dy - 0.32 - rng() * 0.22;
  const fdz = dz;
  const fLen = Math.hypot(fdx, fdy, fdz) || 1;
  const ux = fdx / fLen;
  const uy = fdy / fLen;
  const uz = fdz / fLen;

  const rgb: [number, number, number] = [0, 0, 0];
  const steps = 6 + Math.floor(rng() * 4);

  for (let s = 0; s < steps; s++) {
    const t = s / steps;
    const spread = (1 - Math.abs(t - 0.45) * 1.4) * 0.14;
    const px = ox + ux * length * t + (rng() - 0.5) * spread;
    const py = oy + uy * length * t - t * t * 0.12 + (rng() - 0.5) * spread;
    const pz = oz + uz * length * t + (rng() - 0.5) * spread;

    const tipLight = clamp(lightLevel + t * 0.14 + (rng() - 0.5) * 0.1, 0, 1);
    sampleRamp(LEAF_STOPS, tipLight, rgb);

    const gr = rng();
    const glyph =
      t > 0.65
        ? gr < 0.4
          ? 8
          : gr < 0.72
            ? 10
            : 9 // * ~ +
        : gr < 0.35
          ? 2
          : gr < 0.68
            ? 4
            : 5; // W % &

    cloud.push(
      px,
      py,
      pz,
      rgb[0],
      rgb[1],
      rgb[2],
      glyph,
      charSize * (0.72 + (1 - t * 0.35) * 0.28)
    );
  }
}

interface BranchTip {
  x: number;
  y: number;
  z: number;
}

function buildAsciiSkeleton(cloud: AsciiCloudBuilder, rng: () => number): BranchTip[] {
  const tips: BranchTip[] = [];

  // 1. Stout furrowed trunk with buttress base (4 concentric ASCII layers = rock-solid up close)
  addAsciiTube(
    cloud,
    {
      points: [
        new THREE.Vector3(0.0, 0.0, 0.0),
        new THREE.Vector3(0.04, 0.95, 0.02),
        new THREE.Vector3(0.01, 2.15, -0.02),
        new THREE.Vector3(-0.04, 3.35, 0.0),
      ],
      rStart: 0.72,
      rEnd: 0.48,
      isTrunk: true,
      darkness: 0.0,
      furrowStrength: 0.15,
      spacing: 0.068,
      charSize: 0.115,
      layers: 4,
    },
    rng
  );

  // 2. 7 flared 360° buttress roots gripping the ground
  const rootCount = 7;
  for (let i = 0; i < rootCount; i++) {
    const angle = (i / rootCount) * Math.PI * 2 + (rng() - 0.5) * 0.32;
    const reach = 1.28 + rng() * 0.48;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const bend = (rng() - 0.5) * 0.25;
    addAsciiTube(
      cloud,
      {
        points: [
          new THREE.Vector3(cosA * 0.34, 1.05 + rng() * 0.25, sinA * 0.34),
          new THREE.Vector3(
            cosA * (reach * 0.52) - sinA * bend,
            0.34,
            sinA * (reach * 0.52) + cosA * bend
          ),
          new THREE.Vector3(cosA * reach, 0.04, sinA * reach),
        ],
        rStart: 0.32 + rng() * 0.08,
        rEnd: 0.075,
        darkness: 0.10,
        furrowStrength: 0.12,
        spacing: 0.068,
        charSize: 0.11,
        layers: 3,
      },
      rng
    );
  }

  // 3. Exposed 360° dark-espresso primary boughs matching the iconic low V-fork & sweeping limbs
  const primaryPaths: { pts: [number, number, number][]; r0: number; r1: number }[] = [
    // Sweeping low-left limb
    {
      pts: [
        [-0.08, 2.75, 0.04],
        [-0.95, 3.85, 0.24],
        [-2.45, 4.75, 0.42],
        [-4.15, 5.25, 0.38],
        [-5.15, 5.45, 0.22],
      ],
      r0: 0.34,
      r1: 0.085,
    },
    // Left-upper ascending bough (left arm of iconic V-fork)
    {
      pts: [
        [-0.06, 2.95, -0.02],
        [-0.78, 4.35, -0.18],
        [-1.85, 5.85, -0.22],
        [-3.05, 7.15, -0.12],
      ],
      r0: 0.36,
      r1: 0.095,
    },
    // Central-top main leader
    {
      pts: [
        [0.02, 3.15, 0.02],
        [0.18, 4.75, 0.12],
        [0.42, 6.45, 0.06],
        [0.55, 8.05, -0.05],
      ],
      r0: 0.34,
      r1: 0.09,
    },
    // Sweeping low-right limb reaching far right under canopy
    {
      pts: [
        [0.12, 3.25, 0.06],
        [1.45, 4.15, 0.22],
        [3.15, 4.85, 0.32],
        [4.65, 5.35, 0.18],
        [5.35, 5.55, 0.05],
      ],
      r0: 0.33,
      r1: 0.08,
    },
    // Upper-right ascending bough
    {
      pts: [
        [0.10, 3.20, -0.06],
        [1.15, 4.65, -0.25],
        [2.35, 6.15, -0.32],
        [3.45, 7.25, -0.22],
      ],
      r0: 0.30,
      r1: 0.085,
    },
    // Front 3D depth bough
    {
      pts: [
        [0.04, 3.10, 0.12],
        [0.45, 4.35, 1.35],
        [0.85, 5.45, 2.85],
        [1.15, 6.25, 4.05],
      ],
      r0: 0.28,
      r1: 0.08,
    },
    // Front-left 3D depth bough
    {
      pts: [
        [-0.08, 3.05, 0.10],
        [-1.05, 4.25, 1.25],
        [-2.25, 5.35, 2.55],
        [-3.15, 6.15, 3.45],
      ],
      r0: 0.27,
      r1: 0.075,
    },
    // Back-left 3D depth bough
    {
      pts: [
        [-0.06, 3.12, -0.10],
        [-1.15, 4.35, -1.35],
        [-2.45, 5.45, -2.75],
        [-3.35, 6.25, -3.65],
      ],
      r0: 0.28,
      r1: 0.075,
    },
    // Back-right 3D depth bough
    {
      pts: [
        [0.08, 3.15, -0.10],
        [1.15, 4.35, -1.35],
        [2.35, 5.45, -2.65],
        [3.35, 6.25, -3.65],
      ],
      r0: 0.28,
      r1: 0.075,
    },
    // Back ascending bough
    {
      pts: [
        [0.0, 3.20, -0.12],
        [-0.25, 4.65, -1.45],
        [-0.45, 6.15, -2.85],
        [-0.65, 7.25, -3.75],
      ],
      r0: 0.26,
      r1: 0.075,
    },
  ];

  for (const primary of primaryPaths) {
    const vecs = primary.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    addAsciiTube(
      cloud,
      {
        points: vecs,
        rStart: primary.r0,
        rEnd: primary.r1,
        darkness: 0.28,
        furrowStrength: 0.10,
        spacing: 0.072,
        charSize: 0.11,
        layers: 3,
      },
      rng
    );

    const curve = new THREE.CatmullRomCurve3(vecs);
    const endPos = vecs[vecs.length - 1];
    tips.push({ x: endPos.x, y: endPos.y, z: endPos.z });

    // Secondary curving branches
    const secCount = 4 + Math.floor(rng() * 2);
    for (let s = 0; s < secCount; s++) {
      const t = 0.34 + (s / secCount) * 0.62;
      const start = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const rSec0 = THREE.MathUtils.lerp(primary.r0, primary.r1, t) * 0.66;
      const rSec1 = Math.max(0.036, rSec0 * 0.36);

      const sideAngle = (s % 2 === 0 ? 1 : -1) * (0.48 + rng() * 0.55);
      const outDir = tangent
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), sideAngle);
      outDir.y = clamp(outDir.y + 0.25 + rng() * 0.35, 0.12, 0.85);
      outDir.normalize();

      const len = 1.35 + rng() * 1.15;
      const mid = start
        .clone()
        .addScaledVector(outDir, len * 0.52)
        .add(new THREE.Vector3((rng() - 0.5) * 0.35, 0.18 + rng() * 0.22, (rng() - 0.5) * 0.35));
      const end = start
        .clone()
        .addScaledVector(outDir, len)
        .add(new THREE.Vector3((rng() - 0.5) * 0.45, 0.15 + rng() * 0.3, (rng() - 0.5) * 0.45));

      addAsciiTube(
        cloud,
        {
          points: [start, mid, end],
          rStart: rSec0,
          rEnd: rSec1,
          darkness: 0.52,
          furrowStrength: 0.06,
          spacing: 0.075,
          charSize: 0.105,
          layers: 2,
        },
        rng
      );
      tips.push({ x: end.x, y: end.y, z: end.z });

      // Dark tertiary twigs reaching into the foliage dome
      const twigCount = 2 + (rng() > 0.45 ? 1 : 0);
      for (let tw = 0; tw < twigCount; tw++) {
        const twT = 0.45 + tw * 0.24;
        const twStart = new THREE.Vector3().lerpVectors(mid, end, twT);
        const twDir = outDir
          .clone()
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), (rng() - 0.5) * 1.35);
        twDir.y = clamp(twDir.y + 0.28 + rng() * 0.35, 0.05, 0.9);
        twDir.normalize();
        const twLen = 0.72 + rng() * 0.65;
        const twMid = twStart.clone().addScaledVector(twDir, twLen * 0.55);
        twMid.y += 0.12;
        const twEnd = twStart.clone().addScaledVector(twDir, twLen);

        addAsciiTube(
          cloud,
          {
            points: [twStart, twMid, twEnd],
            rStart: rSec1 * 0.78,
            rEnd: 0.022,
            darkness: 0.70,
            furrowStrength: 0.03,
            spacing: 0.075,
            charSize: 0.095,
            layers: 1,
          },
          rng
        );
        tips.push({ x: twEnd.x, y: twEnd.y, z: twEnd.z });
      }
    }
  }

  return tips;
}

function buildAsciiCanopy(
  cloud: AsciiCloudBuilder,
  tips: BranchTip[],
  rng: () => number
): void {
  const heroMounds: {
    x: number;
    y: number;
    z: number;
    rx: number;
    ry: number;
    rz: number;
    sunBias: number;
    inner?: boolean;
  }[] = [
    // Deep shadowed interior canopy core (guarantees solid zero-gap occlusion on white & black bg)
    { x: 0.0, y: 7.2, z: 0.0, rx: 3.5, ry: 1.55, rz: 3.1, sunBias: -0.22, inner: true },
    { x: -1.9, y: 6.5, z: 0.2, rx: 2.3, ry: 1.25, rz: 2.1, sunBias: -0.25, inner: true },
    { x: 2.0, y: 6.4, z: 0.1, rx: 2.3, ry: 1.2, rz: 2.1, sunBias: -0.25, inner: true },

    // Sunlit top crown billowing domes
    { x: -0.55, y: 8.95, z: 0.15, rx: 1.65, ry: 1.05, rz: 1.55, sunBias: 0.18 },
    { x: 1.15, y: 8.75, z: -0.1, rx: 1.55, ry: 1.02, rz: 1.45, sunBias: 0.16 },
    { x: -2.15, y: 8.35, z: -0.2, rx: 1.6, ry: 0.98, rz: 1.55, sunBias: 0.14 },
    { x: 2.55, y: 8.05, z: 0.25, rx: 1.55, ry: 0.95, rz: 1.5, sunBias: 0.12 },
    { x: 0.15, y: 8.65, z: 1.55, rx: 1.55, ry: 0.95, rz: 1.45, sunBias: 0.14 },
    { x: -0.25, y: 8.55, z: -1.65, rx: 1.65, ry: 0.98, rz: 1.5, sunBias: 0.10 },

    // Upper-mid 360° umbrella shoulders
    { x: -3.55, y: 7.45, z: 0.35, rx: 1.65, ry: 0.98, rz: 1.55, sunBias: 0.08 },
    { x: -3.15, y: 7.35, z: -1.55, rx: 1.55, ry: 0.95, rz: 1.5, sunBias: 0.04 },
    { x: -2.95, y: 7.25, z: 1.85, rx: 1.5, ry: 0.92, rz: 1.45, sunBias: 0.08 },
    { x: 3.75, y: 7.15, z: 0.3, rx: 1.65, ry: 0.95, rz: 1.55, sunBias: 0.06 },
    { x: 3.25, y: 7.1, z: -1.65, rx: 1.55, ry: 0.92, rz: 1.5, sunBias: 0.02 },
    { x: 3.05, y: 7.05, z: 1.85, rx: 1.5, ry: 0.9, rz: 1.45, sunBias: 0.06 },
    { x: 0.25, y: 7.55, z: 3.05, rx: 1.75, ry: 0.98, rz: 1.55, sunBias: 0.08 },
    { x: -0.35, y: 7.5, z: -3.15, rx: 1.8, ry: 0.98, rz: 1.55, sunBias: 0.03 },

    // Wide sweeping umbrella wings & drooping skirt tufts
    { x: -4.85, y: 6.15, z: 0.45, rx: 1.45, ry: 0.85, rz: 1.35, sunBias: 0.04 },
    { x: -5.35, y: 5.35, z: 0.25, rx: 1.15, ry: 0.68, rz: 1.1, sunBias: -0.02 },
    { x: -4.25, y: 5.85, z: 2.05, rx: 1.35, ry: 0.8, rz: 1.3, sunBias: 0.02 },
    { x: -4.35, y: 5.9, z: -1.85, rx: 1.35, ry: 0.8, rz: 1.3, sunBias: -0.02 },
    { x: 4.95, y: 6.05, z: 0.3, rx: 1.45, ry: 0.84, rz: 1.35, sunBias: 0.04 },
    { x: 5.55, y: 5.45, z: 0.1, rx: 1.15, ry: 0.68, rz: 1.1, sunBias: 0.0 },
    { x: 4.25, y: 5.85, z: 2.15, rx: 1.35, ry: 0.78, rz: 1.3, sunBias: 0.02 },
    { x: 4.35, y: 5.85, z: -2.05, rx: 1.35, ry: 0.78, rz: 1.3, sunBias: -0.02 },
    { x: 0.65, y: 6.35, z: 4.25, rx: 1.55, ry: 0.85, rz: 1.35, sunBias: 0.04 },
    { x: -1.55, y: 6.25, z: 3.85, rx: 1.45, ry: 0.82, rz: 1.3, sunBias: 0.04 },
    { x: 2.45, y: 6.15, z: 3.65, rx: 1.4, ry: 0.8, rz: 1.25, sunBias: 0.02 },
    { x: -0.45, y: 6.35, z: -4.25, rx: 1.55, ry: 0.85, rz: 1.35, sunBias: -0.02 },
    { x: -2.45, y: 6.15, z: -3.65, rx: 1.4, ry: 0.8, rz: 1.25, sunBias: -0.03 },
    { x: 2.25, y: 6.15, z: -3.75, rx: 1.4, ry: 0.8, rz: 1.25, sunBias: -0.03 },
  ];

  for (let i = 0; i < heroMounds.length; i++) {
    const m = heroMounds[i];
    const volumeScale = (m.rx * m.ry * m.rz) / (1.5 * 0.95 * 1.45);
    const pointCount = m.inner
      ? Math.round(3800 * Math.min(2.6, volumeScale))
      : Math.round(4200 * clamp(volumeScale, 0.55, 1.45));

    addAsciiFoliageLobe(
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
        isInnerCore: Boolean(m.inner),
        charSize: m.inner ? 0.24 : 0.155,
        seedOffset: i * 13.7 + 3.1,
      },
      rng
    );

    // Feathery drooping ASCII leaf sprigs along the outer canopy silhouette
    if (!m.inner) {
      const sprigCount = 26;
      for (let s = 0; s < sprigCount; s++) {
        const theta = rng() * Math.PI * 2;
        const cosPhi = 2 * rng() - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        const dx = sinPhi * Math.cos(theta);
        const dy = cosPhi;
        const dz = sinPhi * Math.sin(theta);

        const ox = m.x + dx * m.rx * 0.90;
        const oy = m.y + dy * m.ry * 0.85;
        const oz = m.z + dz * m.rz * 0.90;
        const heightT = clamp((oy - 4.2) / 5.4, 0, 1);
        const light = clamp(heightT * 0.45 + (dy * 0.5 + 0.5) * 0.38 + m.sunBias, 0.1, 1.0);
        addAsciiLeafSprig(cloud, ox, oy, oz, dx, dy, dz, 0.42 + rng() * 0.28, light, 0.135, rng);
      }
    }
  }

  // Attach dense ASCII leaf clusters to every terminal branch tip so foliage grows directly from branches
  for (let i = 0; i < tips.length; i++) {
    const tip = tips[i];
    if (tip.y < 4.35) continue;

    const subCount = 2;
    for (let k = 0; k < subCount; k++) {
      const cx = tip.x + (rng() - 0.5) * 0.85;
      const cy = tip.y + 0.15 + rng() * 0.45;
      const cz = tip.z + (rng() - 0.5) * 0.85;
      const rx = 0.62 + rng() * 0.48;
      const ry = 0.42 + rng() * 0.28;
      const rz = 0.62 + rng() * 0.48;

      addAsciiFoliageLobe(
        cloud,
        {
          cx,
          cy,
          cz,
          rx,
          ry,
          rz,
          pointCount: 380,
          sunBias: (cy - 6.2) * 0.04,
          charSize: 0.145,
          seedOffset: 500 + i * 7.3 + k * 2.9,
        },
        rng
      );
    }
  }
}

const ASCII_VERTEX_SHADER = /* glsl */ `
attribute vec3 aColor;
attribute float aGlyph;
attribute float aSize;

uniform float uProjScale;

varying vec3 vColor;
flat varying int vGlyph;

void main() {
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPos;
  float dist = max(0.15, -mvPos.z);
  // True perspective world-space sizing so ASCII characters interlock tightly even at extreme close-up zoom
  gl_PointSize = clamp((aSize * uProjScale) / dist, 1.6, 128.0);
  vColor = aColor;
  vGlyph = int(aGlyph + 0.5);
}
`;

const ASCII_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec3 vColor;
flat varying int vGlyph;

// 12 crisp 5x7 bitmap ASCII characters:
// 0:'@' 1:'#' 2:'W' 3:'M' 4:'%' 5:'&' 6:'H' 7:'|' 8:'*' 9:'+' 10:'~' 11:':'
int glyphRow(int id, int r) {
  if (id == 0) { int g[7] = int[7](14, 17, 23, 21, 23, 16, 14); return g[r]; }
  if (id == 1) { int g[7] = int[7](10, 10, 31, 10, 31, 10, 10); return g[r]; }
  if (id == 2) { int g[7] = int[7](17, 17, 17, 21, 21, 27, 17); return g[r]; }
  if (id == 3) { int g[7] = int[7](17, 27, 21, 21, 17, 17, 17); return g[r]; }
  if (id == 4) { int g[7] = int[7](25, 25, 2, 4, 8, 19, 19); return g[r]; }
  if (id == 5) { int g[7] = int[7](12, 18, 12, 13, 18, 18, 13); return g[r]; }
  if (id == 6) { int g[7] = int[7](17, 17, 17, 31, 17, 17, 17); return g[r]; }
  if (id == 7) { int g[7] = int[7](4, 4, 4, 4, 4, 4, 4); return g[r]; }
  if (id == 8) { int g[7] = int[7](0, 21, 14, 31, 14, 21, 0); return g[r]; }
  if (id == 9) { int g[7] = int[7](0, 4, 4, 31, 4, 4, 0); return g[r]; }
  if (id == 10) { int g[7] = int[7](0, 0, 10, 21, 0, 0, 0); return g[r]; }
  int g[7] = int[7](0, 4, 0, 0, 0, 4, 0);
  return g[r];
}

void main() {
  int x = clamp(int(gl_PointCoord.x * 5.0), 0, 4);
  int y = clamp(int(gl_PointCoord.y * 7.0), 0, 6);
  int bits = glyphRow(vGlyph, y);
  if (((bits >> (4 - x)) & 1) == 0) discard;
  gl_FragColor = vec4(vColor, 1.0);
}
`;

export function createHyperTree(): THREE.Group {
  const rng = createRng(20261204);
  const cloud = new AsciiCloudBuilder(340000);

  const tips = buildAsciiSkeleton(cloud, rng);
  buildAsciiCanopy(cloud, tips, rng);

  const geometry = cloud.toGeometry();
  const material = new THREE.ShaderMaterial({
    vertexShader: ASCII_VERTEX_SHADER,
    fragmentShader: ASCII_FRAGMENT_SHADER,
    uniforms: {
      uProjScale: { value: 900.0 },
    },
    transparent: false,
    depthTest: true,
    depthWrite: true,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'hyper-tree-pure-ascii';
  points.frustumCulled = true;

  const bufSize = new THREE.Vector2();
  points.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(bufSize);
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 42);
    material.uniforms.uProjScale.value = bufSize.y / (2.0 * Math.tan(fovRad * 0.5));
  };

  const group = new THREE.Group();
  group.name = 'hyper-tree';
  group.add(points);
  return group;
}
