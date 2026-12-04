import * as THREE from 'three';

// Deterministic PRNG (Mulberry32) so the tree is 100% reproducible across loads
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
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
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

interface MeshBuilder {
  positions: number[];
  normals: number[];
  colors: number[];
  ao: number[];
  sun: number[];
  kind: number[];
  indices: number[];
}

function createBuilder(): MeshBuilder {
  return {
    positions: [],
    normals: [],
    colors: [],
    ao: [],
    sun: [],
    kind: [],
    indices: [],
  };
}

function finalizeBuilder(b: MeshBuilder): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(b.colors, 3));
  geo.setAttribute('aAO', new THREE.Float32BufferAttribute(b.ao, 1));
  geo.setAttribute('aSun', new THREE.Float32BufferAttribute(b.sun, 1));
  geo.setAttribute('aKind', new THREE.Float32BufferAttribute(b.kind, 1));
  geo.setIndex(b.indices);
  geo.computeBoundingSphere();
  return geo;
}

// Bark color palette sampled directly from the reference tree:
// warm weathered sepia/taupe on sunlit trunk ridges, deep umber mid-tones, dark espresso under-branches
const BARK_LIGHT = new THREE.Color('#7f684e');
const BARK_MID = new THREE.Color('#513b27');
const BARK_DARK = new THREE.Color('#27180d');
const BARK_DEEP = new THREE.Color('#190f08');

// Foliage color palette sampled from the reference tree:
// bright sunlit chartreuse/lime tips -> lush emerald mid -> deep mossy forest shadow
const LEAF_HIGHLIGHT = new THREE.Color('#9ec738');
const LEAF_SUN = new THREE.Color('#6fa326');
const LEAF_MID = new THREE.Color('#3f7219');
const LEAF_SHADE = new THREE.Color('#22460d');
const LEAF_DEEP = new THREE.Color('#122706');

const SUN_DIR = new THREE.Vector3(-0.35, 0.86, 0.36).normalize();

interface TubeOptions {
  points: THREE.Vector3[];
  rStart: number;
  rEnd: number;
  radialSegs: number;
  lengthSegs: number;
  isTrunk?: boolean;
  darkness?: number;
  furrowStrength?: number;
}

function addOrganicTube(builder: MeshBuilder, opts: TubeOptions): void {
  const {
    points,
    rStart,
    rEnd,
    radialSegs,
    lengthSegs,
    isTrunk = false,
    darkness = 0,
    furrowStrength = 0.08,
  } = opts;

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.45);
  const frames = curve.computeFrenetFrames(lengthSegs, false);
  const baseVertex = builder.positions.length / 3;
  const tmpColor = new THREE.Color();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const radial = new THREE.Vector3();

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    curve.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Natural taper with slight swell at base for trunk
    let baseR = rStart * Math.pow(Math.max(0.02, rEnd / rStart), t);
    if (isTrunk && t < 0.34) {
      const flare = Math.pow(1 - t / 0.34, 2.2);
      baseR *= 1 + flare * 0.58;
    }

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      radial.set(
        cosT * N.x + sinT * B.x,
        cosT * N.y + sinT * B.y,
        cosT * N.z + sinT * B.z
      ).normalize();

      // Fluted buttress roots near trunk base
      let r = baseR;
      if (isTrunk && t < 0.38) {
        const rootFade = Math.pow(1 - t / 0.38, 1.85);
        const angleW = Math.atan2(radial.z, radial.x);
        const lobe =
          0.5 +
          0.5 * Math.cos(angleW * 6.0 + 0.45) * 0.65 +
          0.35 * Math.sin(angleW * 11.0 - 1.2);
        r *= 1 + rootFade * lobe * 0.48;
      }

      // Vertical bark furrows and organic gnarl
      const grain = fbm3(p.x * 2.2 + radial.x * 1.4, p.y * 0.85, p.z * 2.2 + radial.z * 1.4);
      const ridge = Math.sin(theta * (isTrunk ? 14 : 8) + grain * 5.0) * 0.5 + 0.5;
      const disp = (ridge - 0.5) * furrowStrength * r + (grain - 0.5) * 0.08 * r;
      const finalR = Math.max(0.012, r + disp);

      const vx = p.x + radial.x * finalR;
      const vy = p.y + radial.y * finalR;
      const vz = p.z + radial.z * finalR;

      // Perturb normal slightly for bark ridges
      n.copy(radial);
      const nPerturb = (ridge - 0.5) * 0.28;
      n.x += (grain - 0.5) * 0.18 + nPerturb * -radial.z;
      n.z += (grain - 0.5) * 0.18 + nPerturb * radial.x;
      n.normalize();

      // Bark shading: sunlit trunk warm taupe, under-canopy branches dark espresso
      const canopyShadow = THREE.MathUtils.clamp((vy - 2.6) / 3.2, 0, 1);
      const sunDot = Math.max(0, n.dot(SUN_DIR));
      const ridgeBright = ridge * 0.32 + grain * 0.25;
      const tone = THREE.MathUtils.clamp(
        0.55 + ridgeBright - canopyShadow * 0.46 - darkness * 0.35 + sunDot * 0.22,
        0,
        1
      );

      if (tone > 0.62) {
        tmpColor.copy(BARK_MID).lerp(BARK_LIGHT, (tone - 0.62) / 0.38);
      } else if (tone > 0.28) {
        tmpColor.copy(BARK_DARK).lerp(BARK_MID, (tone - 0.28) / 0.34);
      } else {
        tmpColor.copy(BARK_DEEP).lerp(BARK_DARK, tone / 0.28);
      }

      // Ambient occlusion: darker near ground creases & inside upper branch forks
      const groundAO = vy < 0.45 ? 0.72 + (vy / 0.45) * 0.28 : 1.0;
      const aoVal = THREE.MathUtils.clamp(
        groundAO * (0.68 + ridge * 0.28) * (1.0 - canopyShadow * 0.28 - darkness * 0.18),
        0.24,
        1.0
      );

      builder.positions.push(vx, vy, vz);
      builder.normals.push(n.x, n.y, n.z);
      builder.colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
      builder.ao.push(aoVal);
      builder.sun.push(THREE.MathUtils.clamp(sunDot * (1 - canopyShadow * 0.55), 0, 1));
      builder.kind.push(0.0);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseVertex + i * stride + j;
      const b = baseVertex + (i + 1) * stride + j;
      const c = baseVertex + (i + 1) * stride + (j + 1);
      const d = baseVertex + i * stride + (j + 1);
      builder.indices.push(a, b, d, b, c, d);
    }
  }
}

// Shared base icosphere geometry for organic foliage lobes
const UNIT_ICO_2 = new THREE.IcosahedronGeometry(1, 2);
const UNIT_ICO_1 = new THREE.IcosahedronGeometry(1, 1);

interface FoliageLobeOptions {
  center: THREE.Vector3;
  rx: number;
  ry: number;
  rz: number;
  detail: 1 | 2;
  isInnerCore?: boolean;
  sunBias?: number;
  seedOffset: number;
}

function addFoliageLobe(builder: MeshBuilder, opts: FoliageLobeOptions): void {
  const {
    center,
    rx,
    ry,
    rz,
    detail,
    isInnerCore = false,
    sunBias = 0,
    seedOffset,
  } = opts;

  const src = detail === 2 ? UNIT_ICO_2 : UNIT_ICO_1;
  const posAttr = src.attributes.position;
  const idxAttr = src.index;
  const baseVertex = builder.positions.length / 3;
  const tmpColor = new THREE.Color();
  const dir = new THREE.Vector3();
  const norm = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    dir.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).normalize();

    // Organic leaf-clump billowing + fine serrated foliage edge displacement
    const sx = dir.x * rx;
    const sy = dir.y * ry;
    const sz = dir.z * rz;

    const wx = center.x + sx;
    const wy = center.y + sy;
    const wz = center.z + sz;

    const billow = fbm3(wx * 0.72 + seedOffset, wy * 0.72, wz * 0.72 + seedOffset * 0.7);
    const fineTuft = noise3(wx * 2.6 + seedOffset * 1.9, wy * 2.8, wz * 2.6 - seedOffset);

    // Flatten underside of each foliage mound slightly like real layered boughs
    const undersideFlatten = dir.y < 0 ? 0.72 : 1.0;
    const disp = 0.78 + billow * 0.34 + (fineTuft - 0.5) * 0.22;

    const vx = center.x + sx * disp;
    const vy = center.y + sy * disp * undersideFlatten;
    const vz = center.z + sz * disp;

    // Outward normal blended with tuft noise for rich micro-lighting
    norm.set(
      dir.x / rx + (fineTuft - 0.5) * 0.45,
      dir.y / (ry * undersideFlatten) + (billow - 0.5) * 0.32,
      dir.z / rz + (fineTuft - 0.5) * 0.45
    ).normalize();

    // Global canopy height & radial position for realistic crown-to-underside light falloff
    const heightT = THREE.MathUtils.clamp((vy - 4.2) / 5.4, 0, 1);
    const localTop = THREE.MathUtils.clamp(dir.y * 0.5 + 0.5, 0, 1);
    const sunDot = Math.max(0, norm.dot(SUN_DIR));

    let light =
      heightT * 0.38 +
      localTop * 0.34 +
      sunDot * 0.26 +
      (fineTuft - 0.45) * 0.16 +
      sunBias;

    if (isInnerCore) {
      light = light * 0.38 - 0.14;
    }
    light = THREE.MathUtils.clamp(light, 0, 1);

    // Map light level across the exact 5-stop photographic leaf palette of the reference tree
    if (light > 0.78) {
      tmpColor.copy(LEAF_SUN).lerp(LEAF_HIGHLIGHT, (light - 0.78) / 0.22);
    } else if (light > 0.54) {
      tmpColor.copy(LEAF_MID).lerp(LEAF_SUN, (light - 0.54) / 0.24);
    } else if (light > 0.28) {
      tmpColor.copy(LEAF_SHADE).lerp(LEAF_MID, (light - 0.28) / 0.26);
    } else {
      tmpColor.copy(LEAF_DEEP).lerp(LEAF_SHADE, light / 0.28);
    }

    const aoVal = isInnerCore
      ? 0.32 + localTop * 0.22
      : THREE.MathUtils.clamp(0.42 + localTop * 0.38 + heightT * 0.22 + (billow - 0.5) * 0.15, 0.28, 1.0);

    builder.positions.push(vx, vy, vz);
    builder.normals.push(norm.x, norm.y, norm.z);
    builder.colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    builder.ao.push(aoVal);
    builder.sun.push(light);
    builder.kind.push(1.0);
  }

  if (idxAttr) {
    for (let i = 0; i < idxAttr.count; i++) {
      builder.indices.push(baseVertex + idxAttr.getX(i));
    }
  } else {
    for (let i = 0; i < posAttr.count; i++) {
      builder.indices.push(baseVertex + i);
    }
  }
}

// Add delicate, feathery drooping leaf-sprig tufts around the outer silhouette
function addLeafSprig(
  builder: MeshBuilder,
  origin: THREE.Vector3,
  outDir: THREE.Vector3,
  size: number,
  lightLevel: number,
  rng: () => number
): void {
  const baseVertex = builder.positions.length / 3;
  const forward = outDir.clone().normalize();
  // Slight natural downward droop like rain-tree / oak foliage tips
  forward.y -= 0.28 + rng() * 0.22;
  forward.normalize();

  const upRef = Math.abs(forward.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(forward, upRef).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  // Crossed 3D diamond sprig (2 intersecting planes) so it reads richly from every 360° angle
  const len = size * (0.95 + rng() * 0.55);
  const wid = size * (0.48 + rng() * 0.24);
  const c = new THREE.Color();

  const l = THREE.MathUtils.clamp(lightLevel + (rng() - 0.45) * 0.14, 0, 1);
  if (l > 0.74) c.copy(LEAF_SUN).lerp(LEAF_HIGHLIGHT, (l - 0.74) / 0.26);
  else if (l > 0.48) c.copy(LEAF_MID).lerp(LEAF_SUN, (l - 0.48) / 0.26);
  else if (l > 0.24) c.copy(LEAF_SHADE).lerp(LEAF_MID, (l - 0.24) / 0.24);
  else c.copy(LEAF_DEEP).lerp(LEAF_SHADE, l / 0.24);

  const planes = [
    { side: right, norm: up },
    { side: up, norm: right },
  ];

  for (let pIdx = 0; pIdx < 2; pIdx++) {
    const { side, norm } = planes[pIdx];
    const v0 = origin.clone();
    const v1 = origin.clone().addScaledVector(forward, len * 0.42).addScaledVector(side, wid);
    const v2 = origin.clone().addScaledVector(forward, len);
    const v3 = origin.clone().addScaledVector(forward, len * 0.42).addScaledVector(side, -wid);

    const pts = [v0, v1, v2, v3];
    const tipBoost = [0.85, 0.96, 1.12, 0.96];
    const vBase = baseVertex + pIdx * 4;

    for (let k = 0; k < 4; k++) {
      const pt = pts[k];
      const b = tipBoost[k];
      builder.positions.push(pt.x, pt.y, pt.z);
      builder.normals.push(norm.x, norm.y, norm.z);
      builder.colors.push(
        Math.min(1, c.r * b),
        Math.min(1, c.g * b),
        Math.min(1, c.b * b)
      );
      builder.ao.push(0.55 + l * 0.45);
      builder.sun.push(l);
      builder.kind.push(1.0);
    }
    builder.indices.push(vBase, vBase + 1, vBase + 2, vBase, vBase + 2, vBase + 3);
  }
}

interface BranchTip {
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  radius: number;
}

function buildTreeSkeleton(barkBuilder: MeshBuilder, rng: () => number): BranchTip[] {
  const tips: BranchTip[] = [];

  // 1. Main stout trunk with subtle organic curve (y = 0 -> 3.35)
  addOrganicTube(barkBuilder, {
    points: [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.04, 0.95, 0.02),
      new THREE.Vector3(0.01, 2.15, -0.02),
      new THREE.Vector3(-0.04, 3.35, 0.0),
    ],
    rStart: 0.72,
    rEnd: 0.48,
    radialSegs: 24,
    lengthSegs: 20,
    isTrunk: true,
    darkness: 0.0,
    furrowStrength: 0.14,
  });

  // 2. Sculpted 360° flared buttress roots gripping the ground
  const rootCount = 7;
  for (let i = 0; i < rootCount; i++) {
    const angle = (i / rootCount) * Math.PI * 2 + (rng() - 0.5) * 0.32;
    const reach = 1.25 + rng() * 0.48;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const bend = (rng() - 0.5) * 0.25;
    addOrganicTube(barkBuilder, {
      points: [
        new THREE.Vector3(cosA * 0.34, 1.05 + rng() * 0.25, sinA * 0.34),
        new THREE.Vector3(cosA * (reach * 0.52) - sinA * bend, 0.34, sinA * (reach * 0.52) + cosA * bend),
        new THREE.Vector3(cosA * reach, 0.04, sinA * reach),
      ],
      rStart: 0.32 + rng() * 0.08,
      rEnd: 0.07,
      radialSegs: 10,
      lengthSegs: 8,
      darkness: 0.12,
      furrowStrength: 0.12,
    });
  }

  // 3. Primary boughs matching the iconic low V-fork & wide umbrella cathedral of the reference tree,
  // plus full 360° depth limbs so every viewing angle is equally rich and balanced
  const primaryPaths: { pts: [number, number, number][]; r0: number; r1: number }[] = [
    // Iconic low sweeping left-front main limb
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
    // Strong left-upper ascending bough (forms the left side of the iconic V-fork)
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
    // Central-top main leader limb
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
    // Iconic low sweeping right bough reaching far right under the canopy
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
    // Front-reaching 3D depth bough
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
    // Straight-back ascending bough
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

  // Build primary, secondary, and tertiary branches
  for (const primary of primaryPaths) {
    const vecs = primary.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    addOrganicTube(barkBuilder, {
      points: vecs,
      rStart: primary.r0,
      rEnd: primary.r1,
      radialSegs: 12,
      lengthSegs: 14,
      darkness: 0.25,
      furrowStrength: 0.1,
    });

    const curve = new THREE.CatmullRomCurve3(vecs);
    const endPos = vecs[vecs.length - 1];
    const endDir = curve.getTangentAt(1);
    tips.push({ pos: endPos.clone(), dir: endDir.clone(), radius: primary.r1 });

    // Spawn 4–5 secondary curving branches along each primary limb
    const secCount = 4 + Math.floor(rng() * 2);
    for (let s = 0; s < secCount; s++) {
      const t = 0.34 + (s / secCount) * 0.62;
      const start = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const rSec0 = THREE.MathUtils.lerp(primary.r0, primary.r1, t) * 0.66;
      const rSec1 = Math.max(0.032, rSec0 * 0.34);

      // Spread outward & upward organically
      const sideAngle = (s % 2 === 0 ? 1 : -1) * (0.48 + rng() * 0.55);
      const outDir = tangent
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), sideAngle);
      outDir.y = THREE.MathUtils.clamp(outDir.y + 0.25 + rng() * 0.35, 0.12, 0.85);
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

      addOrganicTube(barkBuilder, {
        points: [start, mid, end],
        rStart: rSec0,
        rEnd: rSec1,
        radialSegs: 8,
        lengthSegs: 8,
        darkness: 0.48,
        furrowStrength: 0.06,
      });

      tips.push({
        pos: end.clone(),
        dir: end.clone().sub(mid).normalize(),
        radius: rSec1,
      });

      // Spawn 2–3 fine dark-espresso tertiary twigs reaching into the foliage dome
      const twigCount = 2 + (rng() > 0.45 ? 1 : 0);
      for (let tw = 0; tw < twigCount; tw++) {
        const twT = 0.45 + tw * 0.24;
        const twStart = new THREE.Vector3().lerpVectors(mid, end, twT);
        const twDir = outDir
          .clone()
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), (rng() - 0.5) * 1.35);
        twDir.y = THREE.MathUtils.clamp(twDir.y + 0.28 + rng() * 0.35, 0.05, 0.9);
        twDir.normalize();
        const twLen = 0.72 + rng() * 0.65;
        const twMid = twStart.clone().addScaledVector(twDir, twLen * 0.55);
        twMid.y += 0.12;
        const twEnd = twStart.clone().addScaledVector(twDir, twLen);

        addOrganicTube(barkBuilder, {
          points: [twStart, twMid, twEnd],
          rStart: rSec1 * 0.78,
          rEnd: 0.018,
          radialSegs: 6,
          lengthSegs: 5,
          darkness: 0.68,
          furrowStrength: 0.03,
        });

        tips.push({
          pos: twEnd.clone(),
          dir: twDir.clone(),
          radius: 0.02,
        });
      }
    }
  }

  return tips;
}

function buildCanopyFoliage(
  leafBuilder: MeshBuilder,
  tips: BranchTip[],
  rng: () => number
): void {
  // 1. Hand-sculpted hero umbrella crown mounds matching the exact asymmetrical billowing silhouette
  // of the reference tree (wide dome, lush multi-lobed top, sweeping left/right skirt tufts)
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
    // Deep shadowed interior canopy core (gives rich photographic depth with zero see-through holes)
    { x: 0.0, y: 7.2, z: 0.0, rx: 3.5, ry: 1.55, rz: 3.1, sunBias: -0.22, inner: true },
    { x: -1.9, y: 6.5, z: 0.2, rx: 2.3, ry: 1.25, rz: 2.1, sunBias: -0.25, inner: true },
    { x: 2.0, y: 6.4, z: 0.1, rx: 2.3, ry: 1.2, rz: 2.1, sunBias: -0.25, inner: true },

    // Sunlit top crown peaks (distinct billowing domes across the crest)
    { x: -0.55, y: 8.95, z: 0.15, rx: 1.65, ry: 1.05, rz: 1.55, sunBias: 0.18 },
    { x: 1.15, y: 8.75, z: -0.1, rx: 1.55, ry: 1.02, rz: 1.45, sunBias: 0.16 },
    { x: -2.15, y: 8.35, z: -0.2, rx: 1.6, ry: 0.98, rz: 1.55, sunBias: 0.14 },
    { x: 2.55, y: 8.05, z: 0.25, rx: 1.55, ry: 0.95, rz: 1.5, sunBias: 0.12 },
    { x: 0.15, y: 8.65, z: 1.55, rx: 1.55, ry: 0.95, rz: 1.45, sunBias: 0.14 },
    { x: -0.25, y: 8.55, z: -1.65, rx: 1.65, ry: 0.98, rz: 1.5, sunBias: 0.10 },

    // Upper-mid shoulders (full 360° umbrella)
    { x: -3.55, y: 7.45, z: 0.35, rx: 1.65, ry: 0.98, rz: 1.55, sunBias: 0.08 },
    { x: -3.15, y: 7.35, z: -1.55, rx: 1.55, ry: 0.95, rz: 1.5, sunBias: 0.04 },
    { x: -2.95, y: 7.25, z: 1.85, rx: 1.5, ry: 0.92, rz: 1.45, sunBias: 0.08 },
    { x: 3.75, y: 7.15, z: 0.3, rx: 1.65, ry: 0.95, rz: 1.55, sunBias: 0.06 },
    { x: 3.25, y: 7.1, z: -1.65, rx: 1.55, ry: 0.92, rz: 1.5, sunBias: 0.02 },
    { x: 3.05, y: 7.05, z: 1.85, rx: 1.5, ry: 0.9, rz: 1.45, sunBias: 0.06 },
    { x: 0.25, y: 7.55, z: 3.05, rx: 1.75, ry: 0.98, rz: 1.55, sunBias: 0.08 },
    { x: -0.35, y: 7.5, z: -3.15, rx: 1.8, ry: 0.98, rz: 1.55, sunBias: 0.03 },

    // Dramatic wide outer umbrella wings (far-left & far-right drooping skirt tufts)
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
    const center = new THREE.Vector3(m.x, m.y, m.z);
    addFoliageLobe(leafBuilder, {
      center,
      rx: m.rx,
      ry: m.ry,
      rz: m.rz,
      detail: m.inner ? 1 : 2,
      isInnerCore: Boolean(m.inner),
      sunBias: m.sunBias,
      seedOffset: i * 13.7 + 3.1,
    });

    // Add fine feathery outer leaf sprigs around non-core mounds for natural lacy silhouette
    if (!m.inner) {
      const sprigCount = 16;
      for (let s = 0; s < sprigCount; s++) {
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);

        // Concentrate sprigs on outer & top-to-side surfaces
        const outDir = new THREE.Vector3(dx, dy, dz).normalize();
        const origin = new THREE.Vector3(
          m.x + dx * m.rx * 0.88,
          m.y + dy * m.ry * 0.84,
          m.z + dz * m.rz * 0.88
        );
        const heightT = THREE.MathUtils.clamp((origin.y - 4.2) / 5.4, 0, 1);
        const light = THREE.MathUtils.clamp(
          heightT * 0.45 + (dy * 0.5 + 0.5) * 0.38 + m.sunBias,
          0.08,
          1.0
        );
        addLeafSprig(leafBuilder, origin, outDir, 0.34 + rng() * 0.24, light, rng);
      }
    }
  }

  // 2. Attach organic sub-clusters to every terminal branch tip so the foliage visibly grows from the limbs
  for (let i = 0; i < tips.length; i++) {
    const tip = tips[i];
    if (tip.pos.y < 4.35) continue;

    const subCount = 2 + (rng() > 0.4 ? 1 : 0);
    for (let k = 0; k < subCount; k++) {
      const offset = new THREE.Vector3(
        (rng() - 0.5) * 0.85,
        0.15 + rng() * 0.45,
        (rng() - 0.5) * 0.85
      );
      const center = tip.pos.clone().add(offset);
      const rx = 0.62 + rng() * 0.52;
      const ry = 0.42 + rng() * 0.32;
      const rz = 0.62 + rng() * 0.52;

      addFoliageLobe(leafBuilder, {
        center,
        rx,
        ry,
        rz,
        detail: 1,
        sunBias: (center.y - 6.2) * 0.04,
        seedOffset: 500 + i * 7.3 + k * 2.9,
      });

      // Add 4 feathery leaf sprigs per branch-tip cluster
      for (let s = 0; s < 4; s++) {
        const outDir = new THREE.Vector3(rng() - 0.5, rng() * 0.7 - 0.2, rng() - 0.5).normalize();
        const origin = center.clone().add(
          new THREE.Vector3(outDir.x * rx * 0.82, outDir.y * ry * 0.82, outDir.z * rz * 0.82)
        );
        const light = THREE.MathUtils.clamp(
          (origin.y - 4.3) / 5.2 * 0.5 + (outDir.y * 0.5 + 0.5) * 0.38,
          0.1,
          0.98
        );
        addLeafSprig(leafBuilder, origin, outDir, 0.28 + rng() * 0.2, light, rng);
      }
    }
  }
}

const HYPER_VERTEX_SHADER = /* glsl */ `
attribute vec3 aColor;
attribute float aAO;
attribute float aSun;
attribute float aKind;

varying vec3 vLocalPos;
varying vec3 vLocalNormal;
varying vec3 vWorldNormal;
varying vec3 vViewPos;
varying vec3 vColor;
varying float vAO;
varying float vSun;
varying float vKind;

void main() {
  vLocalPos = position;
  vLocalNormal = normalize(normal);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  vColor = aColor;
  vAO = aAO;
  vSun = aSun;
  vKind = aKind;
  gl_Position = projectionMatrix * mvPos;
}
`;

const HYPER_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec3 vLocalPos;
varying vec3 vLocalNormal;
varying vec3 vWorldNormal;
varying vec3 vViewPos;
varying vec3 vColor;
varying float vAO;
varying float vSun;
varying float vKind;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// 5x7 crisp bitmap ASCII glyph table (12 rich characters for bark & foliage)
// 0: '@'  1: '#'  2: 'W'  3: 'M'  4: '%'  5: '&'
// 6: 'H'  7: '|'  8: '*'  9: '+'  10: '~' 11: ':'
int glyphRow(int id, int r) {
  if (id == 0) { // @
    int g[7] = int[7](14, 17, 23, 21, 23, 16, 14);
    return g[r];
  }
  if (id == 1) { // #
    int g[7] = int[7](10, 10, 31, 10, 31, 10, 10);
    return g[r];
  }
  if (id == 2) { // W
    int g[7] = int[7](17, 17, 17, 21, 21, 27, 17);
    return g[r];
  }
  if (id == 3) { // M
    int g[7] = int[7](17, 27, 21, 21, 17, 17, 17);
    return g[r];
  }
  if (id == 4) { // %
    int g[7] = int[7](25, 25, 2, 4, 8, 19, 19);
    return g[r];
  }
  if (id == 5) { // &
    int g[7] = int[7](12, 18, 12, 13, 18, 18, 13);
    return g[r];
  }
  if (id == 6) { // H
    int g[7] = int[7](17, 17, 17, 31, 17, 17, 17);
    return g[r];
  }
  if (id == 7) { // |
    int g[7] = int[7](4, 4, 4, 4, 4, 4, 4);
    return g[r];
  }
  if (id == 8) { // *
    int g[7] = int[7](0, 21, 14, 31, 14, 21, 0);
    return g[r];
  }
  if (id == 9) { // +
    int g[7] = int[7](0, 4, 4, 31, 4, 4, 0);
    return g[r];
  }
  if (id == 10) { // ~
    int g[7] = int[7](0, 0, 10, 21, 0, 0, 0);
    return g[r];
  }
  // 11: ':'
  int g[7] = int[7](0, 4, 0, 0, 0, 4, 0);
  return g[r];
}

float sampleAsciiLayer(vec2 uv, float density, float lum, float isLeaf) {
  // Compact aspect ratio (6x8 virtual cell including 1px micro-kerning)
  vec2 scaled = uv * vec2(density * 1.25, density);
  vec2 cellId = floor(scaled);
  vec2 local = fract(scaled);

  // Subtle per-cell variation so adjacent characters form organic ASCII texture
  float rnd = hash21(cellId);
  int gid = 0;

  if (isLeaf > 0.5) {
    // Rich leafy ASCII ramp: dense symbols in lush areas, lighter sprigs on bright tips
    float v = clamp(lum + (rnd - 0.5) * 0.24, 0.0, 1.0);
    if (v > 0.80) gid = (rnd > 0.5) ? 8 : 9;        // * or +
    else if (v > 0.62) gid = (rnd > 0.5) ? 2 : 4;   // W or %
    else if (v > 0.44) gid = (rnd > 0.5) ? 0 : 3;   // @ or M
    else if (v > 0.26) gid = (rnd > 0.5) ? 5 : 1;   // & or #
    else gid = (rnd > 0.5) ? 1 : 0;                 // # or @
  } else {
    // Vertical woody bark ASCII ramp
    float v = clamp(lum + (rnd - 0.5) * 0.25, 0.0, 1.0);
    if (v > 0.65) gid = (rnd > 0.45) ? 7 : 11;      // | or :
    else if (v > 0.42) gid = (rnd > 0.5) ? 6 : 3;   // H or M
    else gid = (rnd > 0.5) ? 1 : 6;                 // # or H
  }

  // Map local [0..1] into 5x7 glyph bitmap with 1px tight border
  int gx = int(floor(local.x * 6.0));
  int gy = int(floor((1.0 - local.y) * 8.0));
  if (gx < 0 || gx > 4 || gy < 0 || gy > 6) {
    return 0.0;
  }
  int rowBits = glyphRow(gid, gy);
  int bit = (rowBits >> (4 - gx)) & 1;
  return float(bit);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(vViewPos);
  float dist = length(vViewPos);

  // Dominant-axis triplanar projection so ASCII glyphs stay sharp & unstretched from all 360°
  vec3 an = abs(vLocalNormal);
  vec2 triUV;
  if (an.x >= an.y && an.x >= an.z) {
    triUV = vLocalPos.zy;
  } else if (an.y >= an.x && an.y >= an.z) {
    triUV = vLocalPos.xz;
  } else {
    triUV = vLocalPos.xy;
  }

  // Photorealistic 3D directional sunlight + sky/ground hemisphere bounce + leaf subsurface glow
  vec3 sunDir = normalize(vec3(-0.35, 0.86, 0.36));
  float ndl = max(dot(N, sunDir), 0.0);
  float hemi = N.y * 0.5 + 0.5;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);

  vec3 baseCol = vColor;
  vec3 shaded;
  if (vKind > 0.5) {
    // Foliage: warm sunlit key, cool forest ambient, subtle sunlit edge translucency
    float sss = pow(max(dot(-V, sunDir), 0.0), 2.5) * 0.25 * vSun;
    vec3 lightFactor =
      vec3(0.40, 0.46, 0.36) * mix(0.65, 1.05, hemi) +
      vec3(0.78, 0.80, 0.62) * ndl +
      vec3(0.32, 0.48, 0.10) * (sss + rim * 0.16 * vSun);
    shaded = baseCol * lightFactor * mix(0.52, 1.16, vAO);
  } else {
    // Bark: crisp ridge lighting, deep warm crevice shadows
    vec3 lightFactor =
      vec3(0.46, 0.42, 0.38) * mix(0.62, 1.0, hemi) +
      vec3(0.74, 0.68, 0.58) * ndl +
      vec3(0.14, 0.11, 0.08) * rim;
    shaded = baseCol * lightFactor * mix(0.45, 1.12, vAO);
  }

  float lum = dot(shaded, vec3(0.299, 0.587, 0.114));

  // Hyper-compacted multi-scale ASCII layers:
  // Layer 1 (macro-dense): crisp readable ASCII at normal inspection distance
  // Layer 2 (micro-compacted): 2.6x denser ASCII that emerges seamlessly as you zoom right up to the surface
  float baseDensity = (vKind > 0.5) ? 9.5 : 11.5;
  float microDensity = baseDensity * 2.6;

  float strokeBase = sampleAsciiLayer(triUV, baseDensity, lum, vKind);
  float strokeMicro = sampleAsciiLayer(triUV + vec2(0.37, 0.19), microDensity, lum, vKind);

  // Smooth zoom-adaptive blend so characters stay ultra-sharp up close and clean from afar
  float closeFactor = 1.0 - smoothstep(3.0, 12.5, dist);
  float farSoften = 1.0 - smoothstep(14.0, 34.0, dist);
  float stroke = mix(strokeBase, max(strokeBase * 0.65, strokeMicro), closeFactor * 0.72);

  // Zero-gap dual-tone ASCII ink rendering:
  // Foreground character strokes glow crisply; sub-cell background uses rich deep-ink tone (no white holes!)
  vec3 strokeColor = shaded * (vKind > 0.5 ? 1.24 : 1.28) + vec3(0.025, 0.03, 0.012) * vKind;
  vec3 subInkColor = shaded * (vKind > 0.5 ? 0.62 : 0.56);

  // At normal/close zoom, crisp ASCII characters; at far distance, smoothly anti-alias to preserve natural form
  vec3 asciiColor = mix(subInkColor, strokeColor, stroke);
  vec3 finalColor = mix(shaded * 0.94, asciiColor, 0.38 + 0.62 * farSoften);

  // Subtle filmic tone curve so highlights stay vibrant and shadows stay rich
  finalColor = finalColor / (finalColor + vec3(0.08)) * 1.08;
  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
}
`;

export function createHyperTree(): THREE.Group {
  const rng = createRng(20261204);
  const barkBuilder = createBuilder();
  const leafBuilder = createBuilder();

  const tips = buildTreeSkeleton(barkBuilder, rng);
  buildCanopyFoliage(leafBuilder, tips, rng);

  const barkGeo = finalizeBuilder(barkBuilder);
  const leafGeo = finalizeBuilder(leafBuilder);

  const material = new THREE.ShaderMaterial({
    vertexShader: HYPER_VERTEX_SHADER,
    fragmentShader: HYPER_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  });

  const group = new THREE.Group();
  group.name = 'hyper-tree';

  const barkMesh = new THREE.Mesh(barkGeo, material);
  barkMesh.name = 'hyper-tree-bark';
  group.add(barkMesh);

  const leafMesh = new THREE.Mesh(leafGeo, material);
  leafMesh.name = 'hyper-tree-foliage';
  group.add(leafMesh);

  return group;
}
