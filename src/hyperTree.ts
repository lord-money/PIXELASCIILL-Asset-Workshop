import * as THREE from 'three';

export interface HyperTreeHandle {
  group: THREE.Group;
  update: (elapsedSec: number) => void;
  dispose: () => void;
  stats: {
    triangles: number;
    branches: number;
    leafSprays: number;
  };
}

// Deterministic PRNG (Mulberry32) so the sculpted tree is reproducible
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x: number, y: number, z: number): number {
  let n =
    Math.imul(Math.floor(x), 374761393) +
    Math.imul(Math.floor(y), 668265263) +
    Math.imul(Math.floor(z), 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const n000 = hash3(xi, yi, zi);
  const n100 = hash3(xi + 1, yi, zi);
  const n010 = hash3(xi, yi + 1, zi);
  const n110 = hash3(xi + 1, yi + 1, zi);
  const n001 = hash3(xi, yi, zi + 1);
  const n101 = hash3(xi + 1, yi, zi + 1);
  const n011 = hash3(xi, yi + 1, zi + 1);
  const n111 = hash3(xi + 1, yi + 1, zi + 1);

  const nx00 = n000 + (n100 - n000) * u;
  const nx10 = n010 + (n110 - n010) * u;
  const nx01 = n001 + (n101 - n001) * u;
  const nx11 = n011 + (n111 - n011) * u;

  const nxy0 = nx00 + (nx10 - nx00) * v;
  const nxy1 = nx01 + (nx11 - nx01) * v;
  return nxy0 + (nxy1 - nxy0) * w;
}

function fbm3(x: number, y: number, z: number): number {
  return (
    smoothNoise3(x, y, z) * 0.55 +
    smoothNoise3(x * 2.03 + 11.7, y * 2.03 + 3.1, z * 2.03 + 7.4) * 0.3 +
    smoothNoise3(x * 4.11 + 23.2, y * 4.11 + 17.9, z * 4.11 + 5.3) * 0.15
  );
}

// Creates a razor-sharp 16-character monospace ASCII atlas texture
function createAsciiAtlasTexture(): THREE.CanvasTexture {
  const glyphs = [
    ':', ';', '-', '=', '+', '*', 'x', '%',
    '/', '\\', '|', '#', '&', 'W', 'M', '@',
  ];
  const cellW = 32;
  const cellH = 32;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * glyphs.length;
  canvas.height = cellH;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "JetBrains Mono", "Fira Code", "Consolas", "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < glyphs.length; i++) {
      const cx = i * cellW + cellW * 0.5;
      const cy = cellH * 0.54;
      // Draw with slight micro-bold pass so characters stay hyper-compacted & legible
      ctx.fillText(glyphs[i], cx, cy);
      ctx.fillText(glyphs[i], cx + 0.6, cy);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

interface MeshBuilder {
  positions: number[];
  normals: number[];
  uvs: number[];
  colors: number[];
  ao: number[];
  sway: number[];
  indices: number[];
}

function createBuilder(): MeshBuilder {
  return {
    positions: [],
    normals: [],
    uvs: [],
    colors: [],
    ao: [],
    sway: [],
    indices: [],
  };
}

function finalizeGeometry(b: MeshBuilder): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uvs, 2));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(b.colors, 3));
  geo.setAttribute('aAO', new THREE.Float32BufferAttribute(b.ao, 1));
  geo.setAttribute('aSway', new THREE.Float32BufferAttribute(b.sway, 1));
  geo.setIndex(b.indices);
  geo.computeBoundingSphere();
  return geo;
}

// Palette sampled directly from the reference tree photo
const BARK_LIGHT = new THREE.Color('#7f694e');
const BARK_MID = new THREE.Color('#5a442d');
const BARK_DARK = new THREE.Color('#352112');
const BARK_ESPRESSO = new THREE.Color('#24140a');

const LEAF_SUNLIT = new THREE.Color('#8ec73a');
const LEAF_BRIGHT = new THREE.Color('#6ca826');
const LEAF_MID = new THREE.Color('#477c19');
const LEAF_DEEP = new THREE.Color('#274d0f');
const LEAF_SHADOW = new THREE.Color('#132a07');

interface BranchTip {
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  radius: number;
  tier: number;
}

function addTubeSegment(
  builder: MeshBuilder,
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  radialSegs: number,
  isTrunk: boolean,
  aoBase: number,
  colorShift: number
): void {
  const curve = new THREE.CatmullRomCurve3(points);
  const length = curve.getLength();
  const tubularSegs = Math.max(4, Math.min(28, Math.round(length * (isTrunk ? 5.0 : 3.2))));
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const baseVertex = builder.positions.length / 3;
  const tmpColor = new THREE.Color();
  const tmpPos = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const center = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Smooth taper with subtle natural gnarl
    let radius = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));

    // Buttress root flare near ground for main trunk
    let rootFlareFactor = 0;
    if (isTrunk && center.y < 2.2) {
      rootFlareFactor = Math.pow(Math.max(0, 1 - center.y / 2.2), 2.1);
      radius *= 1 + rootFlareFactor * 0.72;
    }

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Buttress flutes at the base + vertical bark furrows
      let localR = radius;
      if (isTrunk && rootFlareFactor > 0.01) {
        const flute =
          Math.pow(0.5 + 0.5 * Math.cos(theta * 5.0 + 0.35), 1.8) * 0.42 +
          Math.pow(0.5 + 0.5 * Math.cos(theta * 3.0 - 1.1), 2.0) * 0.22;
        localR *= 1 + rootFlareFactor * flute;
      }

      const furrowFreq = isTrunk ? 14.0 : 8.0;
      const furrow =
        (Math.sin(theta * furrowFreq + center.y * 1.1 + fbm3(center.x, center.y, center.z) * 4.0) *
          0.5 +
          0.5) *
        (isTrunk ? 0.075 : 0.045);
      localR *= 1 - furrow;

      tmpNorm.set(0, 0, 0).addScaledVector(N, cosT).addScaledVector(B, sinT).normalize();
      tmpPos.copy(center).addScaledVector(tmpNorm, localR);

      // Clamp bottom of trunk cleanly to ground y = 0
      if (isTrunk && i === 0) {
        tmpPos.y = Math.max(0, tmpPos.y);
      }

      builder.positions.push(tmpPos.x, tmpPos.y, tmpPos.z);
      builder.normals.push(tmpNorm.x, tmpNorm.y, tmpNorm.z);
      builder.uvs.push(u * (isTrunk ? 4.0 : 2.0), t * length * 0.85);

      // Bark color: weathered warm taupe-brown on lower sunlit trunk, deep espresso on upper shaded limbs
      const barkNoise = fbm3(tmpPos.x * 1.6, tmpPos.y * 0.9, tmpPos.z * 1.6);
      const heightDarken = THREE.MathUtils.clamp((tmpPos.y - 2.6) / 5.5, 0, 1);
      const sunFace = THREE.MathUtils.clamp(tmpNorm.x * 0.35 + tmpNorm.y * 0.25 + tmpNorm.z * 0.4 + 0.45, 0, 1);

      tmpColor.copy(BARK_MID);
      if (heightDarken < 0.55) {
        tmpColor.lerp(BARK_LIGHT, (1 - heightDarken) * sunFace * 0.65);
      }
      tmpColor.lerp(BARK_DARK, heightDarken * 0.72 + (1 - barkNoise) * 0.28);
      tmpColor.lerp(BARK_ESPRESSO, heightDarken * (1 - sunFace) * 0.55 + furrow * 2.5);
      tmpColor.offsetHSL(colorShift * 0.015, 0, (barkNoise - 0.5) * 0.07);

      builder.colors.push(tmpColor.r, tmpColor.g, tmpColor.b);

      // Ambient occlusion: darker under canopy and inside furrows
      const aoVal = THREE.MathUtils.clamp(
        aoBase * (1 - heightDarken * 0.34) * (1 - furrow * 2.2) * (0.82 + 0.18 * sunFace),
        0.22,
        1.0
      );
      builder.ao.push(aoVal);
      builder.sway.push(0.0);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = baseVertex + i * stride + j;
      const b = baseVertex + (i + 1) * stride + j;
      const c = baseVertex + (i + 1) * stride + (j + 1);
      const d = baseVertex + i * stride + (j + 1);
      builder.indices.push(a, b, d, b, c, d);
    }
  }
}

// Sculpted organic bumpy 3D foliage sub-mound (provides dense shaded core with zero holes)
function addFoliageCoreMound(
  builder: MeshBuilder,
  center: THREE.Vector3,
  rx: number,
  ry: number,
  rz: number,
  seed: number,
  canopyTopY: number
): void {
  const segsU = 10;
  const segsV = 7;
  const baseVertex = builder.positions.length / 3;
  const tmpColor = new THREE.Color();
  const pos = new THREE.Vector3();
  const norm = new THREE.Vector3();

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const theta = u * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const ny = cosPhi;
      const nz = sinPhi * Math.sin(theta);

      const n = fbm3(nx * 2.4 + seed, ny * 2.4 + seed * 0.7, nz * 2.4 - seed * 0.5);
      // Flatten underside slightly like real umbrella-tree foliage pads
      const underFlatten = ny < 0 ? 0.68 : 1.0;
      const disp = 0.78 + n * 0.44;

      pos.set(
        center.x + nx * rx * disp,
        center.y + ny * ry * disp * underFlatten,
        center.z + nz * rz * disp
      );
      norm.set(nx, ny * 1.15, nz).normalize();

      builder.positions.push(pos.x, pos.y, pos.z);
      builder.normals.push(norm.x, norm.y, norm.z);
      // Center UV in solid middle so core never gets alpha-cutout
      builder.uvs.push(0.5, 0.5);

      const heightRatio = THREE.MathUtils.clamp((pos.y - 6.2) / (canopyTopY - 6.2), 0, 1);
      const topness = THREE.MathUtils.clamp(norm.y * 0.55 + 0.45, 0, 1);

      tmpColor.copy(LEAF_SHADOW);
      tmpColor.lerp(LEAF_DEEP, topness * 0.75 + heightRatio * 0.35);
      tmpColor.lerp(LEAF_MID, Math.max(0, topness * heightRatio - 0.15) * 0.9);
      tmpColor.offsetHSL((n - 0.5) * 0.03, (n - 0.5) * 0.06, (n - 0.5) * 0.05);

      builder.colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
      const ao = THREE.MathUtils.clamp(0.32 + topness * 0.4 + heightRatio * 0.25, 0.25, 0.92);
      builder.ao.push(ao);
      builder.sway.push(THREE.MathUtils.clamp((pos.y - 5.0) / 10.0, 0.15, 1.0) * 0.45);
    }
  }

  const stride = segsU + 1;
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = baseVertex + iv * stride + iu;
      const b = baseVertex + (iv + 1) * stride + iu;
      const c = baseVertex + (iv + 1) * stride + (iu + 1);
      const d = baseVertex + iv * stride + (iu + 1);
      builder.indices.push(a, d, b, b, d, c);
    }
  }
}

// Adds a 3D crossed botanical leaf-spray tuft (3 intersecting curved frond cards)
function addLeafSprayTuft(
  builder: MeshBuilder,
  center: THREE.Vector3,
  size: number,
  outDir: THREE.Vector3,
  rng: () => number,
  canopyTopY: number,
  isOuterRim: boolean
): void {
  const tmpColor = new THREE.Color();
  const baseYaw = Math.atan2(outDir.x, outDir.z) + (rng() - 0.5) * 0.8;
  const cards = 3;

  const heightRatio = THREE.MathUtils.clamp((center.y - 5.8) / (canopyTopY - 5.8), 0, 1);
  const sunBias = THREE.MathUtils.clamp(
    outDir.y * 0.58 - outDir.x * 0.14 + outDir.z * 0.12 + 0.46,
    0,
    1
  );

  for (let c = 0; c < cards; c++) {
    const yaw = baseYaw + (c * Math.PI) / cards + (rng() - 0.5) * 0.35;
    // Outer rim fronds droop gracefully like the reference tree's hanging leaf tips
    const pitch = isOuterRim
      ? 0.28 + rng() * 0.45
      : (rng() - 0.35) * 0.75;
    const roll = (rng() - 0.5) * 0.55;

    const euler = new THREE.Euler(pitch, yaw, roll, 'YXZ');
    const quat = new THREE.Quaternion().setFromEuler(euler);

    const w = size * (0.85 + rng() * 0.35);
    const h = size * (0.78 + rng() * 0.42);
    const bend = size * (0.18 + rng() * 0.12);

    // 3x3 curved frond patch (9 vertices, 8 triangles) for real 3D curvature
    const baseVertex = builder.positions.length / 3;
    const localPos = new THREE.Vector3();
    const localNorm = new THREE.Vector3();

    for (let gy = 0; gy <= 2; gy++) {
      const v = gy / 2; // 0 = base/bottom, 1 = tip/top
      const py = (v - 0.5) * h;
      const archZ = -Math.pow(v - 0.35, 2) * bend * 2.2;

      for (let gx = 0; gx <= 2; gx++) {
        const u = gx / 2;
        const px = (u - 0.5) * w;
        const cupZ = -Math.pow(u - 0.5, 2) * bend * 1.4;

        localPos.set(px, py, archZ + cupZ).applyQuaternion(quat).add(center);

        // Blend outward canopy normal with card normal for rich volumetric shading
        localNorm
          .set((u - 0.5) * 0.3, 0.55 + (v - 0.5) * 0.35, 0.75)
          .applyQuaternion(quat)
          .lerp(outDir, 0.55)
          .normalize();

        builder.positions.push(localPos.x, localPos.y, localPos.z);
        builder.normals.push(localNorm.x, localNorm.y, localNorm.z);
        builder.uvs.push(u, v);

        // Rich multi-tone botanical color matching reference photo
        const tipSun = THREE.MathUtils.clamp(
          heightRatio * 0.55 + sunBias * 0.45 + v * 0.22 + (rng() - 0.5) * 0.14,
          0,
          1
        );

        if (tipSun < 0.32) {
          tmpColor.copy(LEAF_SHADOW).lerp(LEAF_DEEP, tipSun / 0.32);
        } else if (tipSun < 0.62) {
          tmpColor.copy(LEAF_DEEP).lerp(LEAF_MID, (tipSun - 0.32) / 0.3);
        } else if (tipSun < 0.84) {
          tmpColor.copy(LEAF_MID).lerp(LEAF_BRIGHT, (tipSun - 0.62) / 0.22);
        } else {
          tmpColor.copy(LEAF_BRIGHT).lerp(LEAF_SUNLIT, (tipSun - 0.84) / 0.16);
        }

        // Subtle organic hue/sat micro-jitter
        tmpColor.offsetHSL((rng() - 0.5) * 0.028, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.04);

        builder.colors.push(tmpColor.r, tmpColor.g, tmpColor.b);

        const ao = THREE.MathUtils.clamp(
          0.34 + heightRatio * 0.35 + sunBias * 0.25 + v * 0.16,
          0.26,
          1.0
        );
        builder.ao.push(ao);
        builder.sway.push(THREE.MathUtils.clamp((localPos.y - 5.0) / 9.5, 0.25, 1.0) * (0.65 + v * 0.5));
      }
    }

    for (let gy = 0; gy < 2; gy++) {
      for (let gx = 0; gx < 2; gx++) {
        const a = baseVertex + gy * 3 + gx;
        const b = baseVertex + gy * 3 + (gx + 1);
        const c = baseVertex + (gy + 1) * 3 + gx;
        const d = baseVertex + (gy + 1) * 3 + (gx + 1);
        builder.indices.push(a, b, d, a, d, c);
      }
    }
  }
}

const BARK_VERTEX_SHADER = `
attribute vec3 aColor;
attribute float aAO;
attribute float aSway;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vColor;
varying float vAO;

void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vColor = aColor;
  vAO = aAO;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const BARK_FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uAtlas;
uniform vec3 uSunDir;
uniform float uDensity;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vColor;
varying float vAO;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Samples one octave of triplanar hyper-compacted ASCII cells
float sampleTriplanarAscii(vec3 wp, vec3 blend, float freq, float glyphNorm) {
  vec2 uvXY = wp.xy * freq;
  vec2 uvZY = wp.zy * freq;
  vec2 uvXZ = wp.xz * freq;

  vec2 cellXY = floor(uvXY);
  vec2 cellZY = floor(uvZY);
  vec2 cellXZ = floor(uvXZ);

  // Pick bark-appropriate vertical/textured glyphs (|, /, \, :, ;, #, &, W, M, @)
  float gXY = floor(clamp(glyphNorm + (hash21(cellXY) - 0.5) * 0.25, 0.0, 0.999) * 16.0);
  float gZY = floor(clamp(glyphNorm + (hash21(cellZY) - 0.5) * 0.25, 0.0, 0.999) * 16.0);
  float gXZ = floor(clamp(glyphNorm + (hash21(cellXZ) - 0.5) * 0.25, 0.0, 0.999) * 16.0);

  vec2 fXY = fract(uvXY);
  vec2 fZY = fract(uvZY);
  vec2 fXZ = fract(uvXZ);

  float inkXY = texture2D(uAtlas, vec2((gXY + fXY.x) / 16.0, fXY.y)).r;
  float inkZY = texture2D(uAtlas, vec2((gZY + fZY.x) / 16.0, fZY.y)).r;
  float inkXZ = texture2D(uAtlas, vec2((gXZ + fXZ.x) / 16.0, fXZ.y)).r;

  return inkXY * blend.z + inkZY * blend.x + inkXZ * blend.y;
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir);

  // Realistic bark lighting (warm sunlight + cool sky bounce + crevices)
  float NdotL = max(dot(N, L), 0.0);
  float hemi = 0.5 + 0.5 * N.y;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.18;

  // Fine vertical bark grain micro-relief
  float barkGrain = sin(vWorldPos.x * 26.0 + vWorldPos.z * 26.0 + sin(vWorldPos.y * 4.5) * 2.4) * 0.5 + 0.5;
  float shade = (0.34 + 0.66 * NdotL + 0.22 * hemi + rim) * vAO * (0.86 + 0.24 * barkGrain);

  vec3 litColor = vColor * shade;

  // Zoom-adaptive multi-octave ASCII frequency:
  // Always hyper-compacted, and resolves into finer micro-ASCII as camera approaches!
  float dist = max(0.35, length(cameraPosition - vWorldPos));
  float targetFreq = uDensity * clamp(16.0 / dist, 1.0, 14.0);
  float logFreq = log2(targetFreq);
  float oct0 = floor(logFreq);
  float blendOct = fract(logFreq);
  float f0 = pow(2.0, oct0);
  float f1 = f0 * 2.0;

  vec3 triBlend = pow(abs(N), vec3(4.0));
  triBlend /= max(0.0001, triBlend.x + triBlend.y + triBlend.z);

  // Darker crevices use dense heavy glyphs (@, M, W, #), ridges use crisp grain glyphs (|, /, +, %)
  float glyphSel = clamp(0.92 - shade * 0.52, 0.15, 0.98);
  float ink0 = sampleTriplanarAscii(vWorldPos, triBlend, f0, glyphSel);
  float ink1 = sampleTriplanarAscii(vWorldPos, triBlend, f1, glyphSel);
  float ink = mix(ink0, ink1, blendOct);

  // Dual-tone hyper-compacted cell: ZERO background gaps (crevice sub-tone behind crisp glyph ink)
  vec3 cellBg = litColor * 0.56;
  vec3 cellFg = litColor * 1.18 + vec3(0.015, 0.011, 0.008);
  vec3 finalCol = mix(cellBg, cellFg, smoothstep(0.18, 0.72, ink));

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

const LEAF_VERTEX_SHADER = `
attribute vec3 aColor;
attribute float aAO;
attribute float aSway;

uniform float uTime;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vColor;
varying vec2 vUv;
varying float vAO;

void main() {
  vec3 pos = position;
  // Subtle organic breeze on outer leaf tips
  float phase = pos.x * 0.45 + pos.z * 0.45 + pos.y * 0.25;
  float gust = sin(uTime * 1.15 + phase) * 0.055 + cos(uTime * 2.1 + phase * 1.7) * 0.022;
  pos.x += gust * aSway;
  pos.y += sin(uTime * 1.5 + phase * 1.3) * 0.02 * aSway;

  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vColor = aColor;
  vUv = uv;
  vAO = aAO;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const LEAF_FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uAtlas;
uniform vec3 uSunDir;
uniform float uDensity;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vColor;
varying vec2 vUv;
varying float vAO;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

// Botanical serrated leaf-spray mask quantized to ASCII cells so silhouette edges are crisp ASCII leaves
float leafSprayMask(vec2 uv) {
  vec2 p = (uv - 0.5) * 2.0;
  float r = length(p);
  float ang = atan(p.y, p.x);
  // Multi-lobed feathery pinnate spray silhouette
  float lobes = 0.76
    + 0.16 * sin(ang * 5.0 + 0.5)
    + 0.11 * cos(ang * 9.0 - 1.2)
    + 0.06 * sin(ang * 15.0);
  return lobes - r;
}

float sampleTriplanarLeafAscii(vec3 wp, vec3 blend, float freq, float glyphNorm) {
  vec2 uvXY = wp.xy * freq;
  vec2 uvZY = wp.zy * freq;
  vec2 uvXZ = wp.xz * freq;

  vec2 cellXY = floor(uvXY);
  vec2 cellZY = floor(uvZY);
  vec2 cellXZ = floor(uvXZ);

  float gXY = floor(clamp(glyphNorm + (hash21(cellXY) - 0.5) * 0.32, 0.0, 0.999) * 16.0);
  float gZY = floor(clamp(glyphNorm + (hash21(cellZY) - 0.5) * 0.32, 0.0, 0.999) * 16.0);
  float gXZ = floor(clamp(glyphNorm + (hash21(cellXZ) - 0.5) * 0.32, 0.0, 0.999) * 16.0);

  vec2 fXY = fract(uvXY);
  vec2 fZY = fract(uvZY);
  vec2 fXZ = fract(uvXZ);

  float inkXY = texture2D(uAtlas, vec2((gXY + fXY.x) / 16.0, fXY.y)).r;
  float inkZY = texture2D(uAtlas, vec2((gZY + fZY.x) / 16.0, fZY.y)).r;
  float inkXZ = texture2D(uAtlas, vec2((gXZ + fXZ.x) / 16.0, fXZ.y)).r;

  return inkXY * blend.z + inkZY * blend.x + inkXZ * blend.y;
}

void main() {
  // Core mounds use uv (0.5, 0.5) so they are 100% solid; outer fronds get feathery ASCII-quantized edges
  float mask = leafSprayMask(vUv);
  if (mask < 0.0) discard;

  vec3 N = normalize(vWorldNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir);

  // Botanical foliage lighting: wrap diffuse + warm subsurface translucency + sky bounce
  float NdotL = dot(N, L);
  float wrapDiffuse = max(0.0, (NdotL + 0.42) / 1.42);
  float backLight = pow(max(0.0, dot(V, -L)), 2.5) * 0.35;
  float hemi = 0.5 + 0.5 * N.y;

  // Micro leaf-cluster variation
  float microVar = hash21(floor(vWorldPos.xz * 7.5 + vWorldPos.y * 5.0));
  float shade = (0.36 + 0.68 * wrapDiffuse + 0.24 * hemi) * vAO * (0.88 + 0.22 * microVar);

  vec3 baseCol = vColor * shade;
  // Warm golden-green subsurface glow on sunlit leaf edges
  vec3 sssCol = vec3(0.58, 0.78, 0.16) * (backLight + max(0.0, NdotL) * 0.16) * vAO;
  vec3 litColor = baseCol + sssCol;

  // Zoom-adaptive multi-octave hyper-compacted ASCII (nanometer-tight even at close range)
  float dist = max(0.35, length(cameraPosition - vWorldPos));
  float targetFreq = uDensity * clamp(18.0 / dist, 1.0, 16.0);
  float logFreq = log2(targetFreq);
  float oct0 = floor(logFreq);
  float blendOct = fract(logFreq);
  float f0 = pow(2.0, oct0);
  float f1 = f0 * 2.0;

  vec3 triBlend = pow(abs(N), vec3(4.0));
  triBlend /= max(0.0001, triBlend.x + triBlend.y + triBlend.z);

  float lum = dot(litColor, vec3(0.299, 0.587, 0.114));
  float glyphSel = clamp(0.25 + lum * 0.85, 0.12, 0.99);

  float ink0 = sampleTriplanarLeafAscii(vWorldPos, triBlend, f0, glyphSel);
  float ink1 = sampleTriplanarLeafAscii(vWorldPos, triBlend, f1, glyphSel);
  float ink = mix(ink0, ink1, blendOct);

  // Dual-tone hyper-compacted ASCII leaf cell: zero white-bg bleed, crisp glyph texture
  vec3 cellBg = litColor * 0.62;
  vec3 cellFg = litColor * 1.22 + vec3(0.01, 0.025, 0.004);
  vec3 finalCol = mix(cellBg, cellFg, smoothstep(0.16, 0.72, ink));

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

export function createHyperTree(): HyperTreeHandle {
  const rng = createRng(82202026);
  const barkBuilder = createBuilder();
  const leafBuilder = createBuilder();

  const tips: BranchTip[] = [];
  let branchCount = 0;

  // 1. Main sculpted trunk (matching reference tree's proud slightly curving bole + buttress base)
  const trunkPoints = [
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(-0.06, 1.4, 0.04),
    new THREE.Vector3(-0.02, 2.8, 0.06),
    new THREE.Vector3(0.08, 4.15, 0.02),
    new THREE.Vector3(0.12, 5.2, -0.05),
  ];
  addTubeSegment(barkBuilder, trunkPoints, 0.84, 0.52, 16, true, 1.0, 0);
  branchCount++;

  // 2. Sculpted surface buttress roots flaring outward into the soil (360 degrees)
  const rootAngles = [0.15, 1.25, 2.35, 3.25, 4.45, 5.45];
  for (let i = 0; i < rootAngles.length; i++) {
    const ang = rootAngles[i] + (rng() - 0.5) * 0.22;
    const len = 1.45 + rng() * 0.65;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const rootPts = [
      new THREE.Vector3(dirX * 0.35, 1.35 + rng() * 0.35, dirZ * 0.35),
      new THREE.Vector3(dirX * (len * 0.55), 0.42 + rng() * 0.14, dirZ * (len * 0.55)),
      new THREE.Vector3(dirX * len, 0.04, dirZ * len),
    ];
    addTubeSegment(barkBuilder, rootPts, 0.34, 0.09, 8, false, 0.95, (rng() - 0.5) * 0.5);
    branchCount++;
  }

  // Recursive branch builder for sinuous dark-espresso secondary & tertiary limbs
  function growSubBranch(
    start: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    radius: number,
    depth: number,
    tier: number
  ): void {
    const pts: THREE.Vector3[] = [start.clone()];
    const cur = start.clone();
    const d = dir.clone().normalize();
    const steps = depth === 0 ? 4 : 3;

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      // Sinuous upward-reaching phototropism curve
      d.x += (rng() - 0.5) * 0.34;
      d.z += (rng() - 0.5) * 0.34;
      d.y += 0.12 + t * 0.16;
      d.normalize();
      cur.addScaledVector(d, length / steps);
      pts.push(cur.clone());
    }

    const endR = Math.max(0.035, radius * 0.54);
    addTubeSegment(
      barkBuilder,
      pts,
      radius,
      endR,
      depth === 0 ? 9 : depth === 1 ? 7 : 5,
      false,
      0.86 - depth * 0.08,
      (rng() - 0.5) * 0.4
    );
    branchCount++;

    if (depth < 2) {
      const children = depth === 0 ? 3 : 2 + (rng() > 0.4 ? 1 : 0);
      for (let c = 0; c < children; c++) {
        const spawnT = 0.52 + (c / children) * 0.45;
        const idx = Math.min(pts.length - 1, Math.max(1, Math.round(spawnT * (pts.length - 1))));
        const spawnPos = pts[idx].clone();
        const childDir = d.clone();

        const spread = depth === 0 ? 0.68 : 0.78;
        const yawOffset = ((c / children) - 0.5) * 2.2 + (rng() - 0.5) * 0.5;
        childDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), yawOffset * spread);
        childDir.y = THREE.MathUtils.clamp(childDir.y + (rng() - 0.32) * 0.45, 0.05, 0.88);
        childDir.normalize();

        growSubBranch(
          spawnPos,
          childDir,
          length * (0.64 + rng() * 0.16),
          THREE.MathUtils.lerp(radius, endR, spawnT) * 0.72,
          depth + 1,
          tier
        );
      }
    }

    // Record terminal tips for anchoring foliage clouds
    if (depth >= 1) {
      tips.push({
        pos: cur.clone(),
        dir: d.clone(),
        radius: endR,
        tier,
      });
    }
  }

  // 3. Hero primary boughs matching the reference tree's iconic V-fork & sprawling 360° umbrella crown
  interface HeroBoughSpec {
    pts: [number, number, number][];
    r0: number;
    r1: number;
    tier: number;
  }

  const heroBoughs: HeroBoughSpec[] = [
    // Iconic left low V-fork bough sweeping far left & upward
    {
      pts: [
        [-0.08, 3.85, 0.05],
        [-1.35, 5.45, 0.35],
        [-3.25, 6.85, 0.45],
        [-5.35, 7.65, 0.25],
        [-6.95, 7.95, -0.15],
      ],
      r0: 0.44,
      r1: 0.12,
      tier: 1,
    },
    // Upper-left crown bough
    {
      pts: [
        [-0.55, 4.75, 0.18],
        [-1.95, 6.95, -0.45],
        [-3.65, 8.95, -0.65],
        [-4.95, 10.35, -0.35],
      ],
      r0: 0.34,
      r1: 0.1,
      tier: 2,
    },
    // Iconic sweeping right primary bough (long graceful arc under the right canopy)
    {
      pts: [
        [0.14, 4.65, -0.02],
        [1.75, 5.85, -0.18],
        [3.85, 6.85, -0.25],
        [5.85, 7.55, 0.08],
        [7.15, 8.05, 0.35],
      ],
      r0: 0.42,
      r1: 0.11,
      tier: 1,
    },
    // Central-top ascending crown bough
    {
      pts: [
        [0.1, 5.0, -0.04],
        [0.25, 7.15, 0.18],
        [-0.25, 9.45, 0.35],
        [-0.55, 11.45, 0.15],
      ],
      r0: 0.38,
      r1: 0.11,
      tier: 3,
    },
    // Central-right upper dome bough
    {
      pts: [
        [0.28, 5.15, -0.08],
        [1.55, 7.35, 0.55],
        [2.95, 9.45, 0.85],
        [3.95, 10.85, 0.55],
      ],
      r0: 0.33,
      r1: 0.1,
      tier: 2,
    },
    // Front-left 3D depth bough (+Z)
    {
      pts: [
        [-0.1, 4.85, 0.12],
        [-1.35, 6.45, 1.85],
        [-2.55, 7.95, 3.65],
        [-3.45, 8.95, 4.85],
      ],
      r0: 0.34,
      r1: 0.1,
      tier: 1,
    },
    // Front-right 3D depth bough (+Z)
    {
      pts: [
        [0.18, 4.95, 0.12],
        [1.65, 6.55, 1.95],
        [3.05, 8.15, 3.55],
        [4.05, 9.15, 4.55],
      ],
      r0: 0.32,
      r1: 0.1,
      tier: 1,
    },
    // Back-left 3D depth bough (-Z)
    {
      pts: [
        [-0.12, 4.9, -0.12],
        [-1.65, 6.55, -2.05],
        [-3.15, 8.15, -3.75],
        [-4.15, 9.25, -4.75],
      ],
      r0: 0.34,
      r1: 0.1,
      tier: 1,
    },
    // Back-right 3D depth bough (-Z)
    {
      pts: [
        [0.16, 4.95, -0.14],
        [1.55, 6.65, -2.0],
        [2.95, 8.35, -3.65],
        [3.95, 9.45, -4.65],
      ],
      r0: 0.33,
      r1: 0.1,
      tier: 1,
    },
    // Back-center upper dome bough (-Z)
    {
      pts: [
        [0.04, 5.1, -0.1],
        [-0.15, 7.45, -1.35],
        [0.25, 9.75, -2.25],
        [0.45, 11.25, -2.55],
      ],
      r0: 0.3,
      r1: 0.09,
      tier: 3,
    },
    // Front-center upper dome bough (+Z)
    {
      pts: [
        [0.05, 5.1, 0.1],
        [0.2, 7.55, 1.35],
        [-0.15, 9.85, 2.25],
        [-0.35, 11.35, 2.45],
      ],
      r0: 0.3,
      r1: 0.09,
      tier: 3,
    },
  ];

  for (const spec of heroBoughs) {
    const vecs = spec.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    addTubeSegment(barkBuilder, vecs, spec.r0, spec.r1, 11, false, 0.9, (rng() - 0.5) * 0.3);
    branchCount++;

    // Spawn secondary & tertiary branches along the upper half of each hero bough
    for (let k = 1; k < vecs.length; k++) {
      const origin = vecs[k];
      const segDir = vecs[k].clone().sub(vecs[k - 1]).normalize();
      const subCount = k === vecs.length - 1 ? 3 : 2;
      for (let s = 0; s < subCount; s++) {
        const subDir = segDir.clone();
        const yaw = ((s / subCount) - 0.5) * 1.9 + (rng() - 0.5) * 0.55;
        subDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        subDir.y = THREE.MathUtils.clamp(subDir.y + 0.15 + rng() * 0.38, 0.08, 0.85);
        subDir.normalize();

        const tAlong = k / (vecs.length - 1);
        const subR = THREE.MathUtils.lerp(spec.r0, spec.r1, tAlong) * 0.68;
        const subLen = (2.2 + rng() * 1.3) * (1.15 - tAlong * 0.35);
        growSubBranch(origin, subDir, subLen, subR, 0, spec.tier);
      }
    }

    const last = vecs[vecs.length - 1];
    const prev = vecs[vecs.length - 2];
    tips.push({
      pos: last.clone(),
      dir: last.clone().sub(prev).normalize(),
      radius: spec.r1,
      tier: spec.tier,
    });
  }

  // 4. Sculpted Layered Umbrella Canopy (billowy sub-crowns + 1,600+ feathery 3D leaf sprays)
  const canopyCenter = new THREE.Vector3(0, 9.6, 0);
  const canopyTopY = 14.3;
  let leafSprayCount = 0;

  // Sculpted dome crown mounds to lock in the exact reference silhouette while staying 360° organic
  interface CrownPad {
    pos: [number, number, number];
    rx: number;
    ry: number;
    rz: number;
  }

  const heroPads: CrownPad[] = [
    // Top summit scalloped mounds
    { pos: [-0.6, 12.8, 0.2], rx: 2.3, ry: 1.45, rz: 2.1 },
    { pos: [1.3, 12.5, -0.3], rx: 2.1, ry: 1.4, rz: 2.0 },
    { pos: [-2.4, 11.9, 0.1], rx: 2.2, ry: 1.35, rz: 2.1 },
    { pos: [3.0, 11.6, 0.4], rx: 2.1, ry: 1.3, rz: 2.0 },
    // Mid-outer umbrella shoulders (left & right wide spread matching photo)
    { pos: [-4.8, 10.6, 0.3], rx: 2.4, ry: 1.35, rz: 2.2 },
    { pos: [-6.6, 9.0, 0.1], rx: 2.1, ry: 1.25, rz: 1.9 },
    { pos: [-7.5, 7.6, -0.2], rx: 1.65, ry: 1.05, rz: 1.6 },
    { pos: [5.0, 10.4, -0.2], rx: 2.3, ry: 1.3, rz: 2.1 },
    { pos: [6.7, 8.9, 0.2], rx: 2.0, ry: 1.2, rz: 1.9 },
    { pos: [7.6, 7.8, 0.3], rx: 1.55, ry: 1.0, rz: 1.55 },
    // Front (+Z) and Back (-Z) 360° full-volume crown shoulders
    { pos: [0.0, 11.5, 2.7], rx: 2.4, ry: 1.35, rz: 2.2 },
    { pos: [-2.8, 10.2, 3.6], rx: 2.3, ry: 1.3, rz: 2.1 },
    { pos: [2.8, 10.1, 3.5], rx: 2.2, ry: 1.3, rz: 2.1 },
    { pos: [-4.4, 8.5, 4.4], rx: 1.85, ry: 1.15, rz: 1.8 },
    { pos: [4.3, 8.6, 4.3], rx: 1.85, ry: 1.15, rz: 1.8 },
    { pos: [0.2, 9.2, 5.2], rx: 2.1, ry: 1.2, rz: 1.9 },
    { pos: [0.0, 11.6, -2.7], rx: 2.4, ry: 1.35, rz: 2.2 },
    { pos: [-2.9, 10.2, -3.7], rx: 2.3, ry: 1.3, rz: 2.1 },
    { pos: [2.9, 10.2, -3.6], rx: 2.2, ry: 1.3, rz: 2.1 },
    { pos: [-4.5, 8.6, -4.5], rx: 1.9, ry: 1.15, rz: 1.85 },
    { pos: [4.4, 8.7, -4.4], rx: 1.85, ry: 1.15, rz: 1.8 },
    { pos: [-0.2, 9.3, -5.2], rx: 2.1, ry: 1.2, rz: 1.9 },
  ];

  // Build dense shaded core mounds + feathery outer leaf-spray rosettes for every hero pad
  for (let i = 0; i < heroPads.length; i++) {
    const pad = heroPads[i];
    const pCenter = new THREE.Vector3(pad.pos[0], pad.pos[1], pad.pos[2]);

    addFoliageCoreMound(
      leafBuilder,
      pCenter,
      pad.rx * 0.72,
      pad.ry * 0.68,
      pad.rz * 0.72,
      i * 13.7 + 1.9,
      canopyTopY
    );

    const spraysInPad = 24;
    for (let s = 0; s < spraysInPad; s++) {
      // Distribute sprays over the bumpy exterior of the pad
      const u = rng();
      const v = rng();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);

      const radial = 0.68 + rng() * 0.42;
      const pos = new THREE.Vector3(
        pCenter.x + sx * pad.rx * radial,
        pCenter.y + sy * pad.ry * radial * (sy < 0 ? 0.72 : 1.05),
        pCenter.z + sz * pad.rz * radial
      );

      // Keep the lower center clear so exposed dark-brown branches shine through
      const horizDist = Math.hypot(pos.x, pos.z);
      if (pos.y < 8.4 && horizDist < 3.6) continue;

      const outDir = pos.clone().sub(canopyCenter).normalize();
      const spraySize = 0.85 + rng() * 0.55;
      addLeafSprayTuft(leafBuilder, pos, spraySize, outDir, rng, canopyTopY, pos.y < 9.2);
      leafSprayCount++;
    }
  }

  // Anchor extra organic leaf-spray tufts directly to every terminal twig tip
  for (let i = 0; i < tips.length; i++) {
    const tip = tips[i];
    if (tip.pos.y < 6.4) continue;

    // Small shaded core at branch tip
    addFoliageCoreMound(
      leafBuilder,
      tip.pos,
      0.85 + rng() * 0.35,
      0.58 + rng() * 0.25,
      0.85 + rng() * 0.35,
      i * 7.3 + 41.2,
      canopyTopY
    );

    const count = 8 + Math.floor(rng() * 5);
    for (let s = 0; s < count; s++) {
      const ang = rng() * Math.PI * 2;
      const elev = (rng() - 0.32) * Math.PI * 0.85;
      const rad = 0.45 + rng() * 0.95;
      const pos = new THREE.Vector3(
        tip.pos.x + Math.cos(ang) * Math.cos(elev) * rad,
        tip.pos.y + Math.sin(elev) * rad * 0.72,
        tip.pos.z + Math.sin(ang) * Math.cos(elev) * rad
      );

      const outDir = pos.clone().sub(canopyCenter).normalize();
      const spraySize = 0.78 + rng() * 0.48;
      addLeafSprayTuft(leafBuilder, pos, spraySize, outDir, rng, canopyTopY, tip.tier === 1);
      leafSprayCount++;
    }
  }

  const barkGeo = finalizeGeometry(barkBuilder);
  const leafGeo = finalizeGeometry(leafBuilder);
  const atlasTex = createAsciiAtlasTexture();
  const sunDir = new THREE.Vector3(-0.48, 0.82, 0.42).normalize();

  const barkMat = new THREE.ShaderMaterial({
    vertexShader: BARK_VERTEX_SHADER,
    fragmentShader: BARK_FRAGMENT_SHADER,
    uniforms: {
      uAtlas: { value: atlasTex },
      uSunDir: { value: sunDir },
      uDensity: { value: 6.5 },
    },
    side: THREE.FrontSide,
  });

  const leafMat = new THREE.ShaderMaterial({
    vertexShader: LEAF_VERTEX_SHADER,
    fragmentShader: LEAF_FRAGMENT_SHADER,
    uniforms: {
      uAtlas: { value: atlasTex },
      uSunDir: { value: sunDir },
      uDensity: { value: 7.2 },
      uTime: { value: 0 },
    },
    side: THREE.DoubleSide,
  });

  const barkMesh = new THREE.Mesh(barkGeo, barkMat);
  const leafMesh = new THREE.Mesh(leafGeo, leafMat);

  const group = new THREE.Group();
  group.name = 'PIXELASCIILL_HyperTree';
  group.add(barkMesh);
  group.add(leafMesh);

  const totalTriangles = (barkBuilder.indices.length + leafBuilder.indices.length) / 3;

  return {
    group,
    update(elapsedSec: number) {
      leafMat.uniforms.uTime.value = elapsedSec;
    },
    dispose() {
      barkGeo.dispose();
      leafGeo.dispose();
      barkMat.dispose();
      leafMat.dispose();
      atlasTex.dispose();
    },
    stats: {
      triangles: Math.round(totalTriangles),
      branches: branchCount,
      leafSprays: leafSprayCount,
    },
  };
}
