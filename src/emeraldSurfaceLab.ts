// PIXELASCIILL Asset Workshop — Emerald Meadow Surface Maker Engine (Task 1: Geomorphology & Erosion Landforms)
// Deterministic, C++-port-ready geomorphology:
//   - Broad alluvial valley floors & natural amphitheater bowls
//   - Asymmetric rolling hills (convex crests + concave soil-washed skirts)
//   - Meandering S-curve stream channels with eroded outer cut-banks & flat inner point-bars
//   - Rising stepped foothills, rainwater drainage rills, sunken groundwater hollows, and organic contour trails
//   - 60 FPS WebGL2 3D terrain renderer with Orbit + Ground-Level Walk cameras & live Geomorphology Inspection Modes

export type SurfaceViewMode = 'terrain' | 'elevation' | 'slope' | 'curvature' | 'moisture';
export type CameraMode = 'top' | 'orbit' | 'walk';
export type SunPreset = 'morning' | 'noon' | 'golden';

export interface SurfaceSample {
  height: number;      // meters above sea/datum (water surface = 0.0m)
  moisture: number;    // 0..1 groundwater + stream + rill moisture
  rill: number;        // 0..1 rainwater drainage rill depth
  trail: number;       // 0..1 organic contour footpath mask
  streamMask: number;  // 0..1 inside carved stream channel
  bankErosion: number; // 0..1 outer meander cut-bank exposure
  outcrop: number;     // 0..1 rocky foothill shoulder / cliff hint
}

export interface SurfaceLabState {
  seed: number;
  viewMode: SurfaceViewMode;
  cameraMode: CameraMode;
  sunPreset: SunPreset;
  showContours: boolean;
  autoWalk: boolean;
  fps: number;
  elevationAtCam: number;
  slopeAtCam: number;
  moistureAtCam: number;
}

// --- Deterministic Fast Hash & Smooth Value Noise (1:1 portable to C++ float math) ---
function fract(x: number): number {
  return x - Math.floor(x);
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

function hash2(ix: number, iz: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uz = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return mix(mix(a, b, ux), mix(c, d, ux), uz);
}

function fbm2(x: number, z: number, seed: number, octaves: number): number {
  let v = 0;
  let amp = 0.5;
  let px = x;
  let pz = z;
  for (let i = 0; i < octaves; i++) {
    v += amp * noise2(px, pz, seed + i * 19.3);
    // Rotate octave by 37 deg to destroy any axis-aligned grid artifacts
    const nx = px * 0.80 - pz * 0.60;
    const nz = px * 0.60 + pz * 0.80;
    px = nx * 2.03 + 17.1;
    pz = nz * 2.03 - 11.7;
    amp *= 0.5;
  }
  return v;
}

function ridgedFbm2(x: number, z: number, seed: number, octaves: number): number {
  let v = 0;
  let amp = 0.55;
  let weight = 1.0;
  let px = x;
  let pz = z;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(noise2(px, pz, seed + i * 29.7) * 2.0 - 1.0);
    n = n * n * weight;
    weight = clamp(n * 1.8, 0.25, 1.0);
    v += n * amp;
    const nx = px * 0.80 - pz * 0.60;
    const nz = px * 0.60 + pz * 0.80;
    px = nx * 2.07 + 7.3;
    pz = nz * 2.07 - 13.9;
    amp *= 0.48;
  }
  return v;
}

// --- Meandering Stream Centerline & Curvature (drives cut-bank vs point-bar asymmetry!) ---
function streamCenterX(z: number, seed: number): number {
  const p1 = seed * 0.73;
  const p2 = seed * 1.41 + 2.1;
  const p3 = seed * 2.17 - 1.3;
  return (
    Math.sin(z * 0.024 + p1) * 24.0 +
    Math.sin(z * 0.056 + p2) * 9.5 +
    Math.cos(z * 0.011 + p3) * 14.0
  );
}

// Second derivative d2x/dz2 gives signed meander bend curvature:
// positive -> bend curves toward +X (outer eroded cut-bank on -X side, flat point-bar on +X side)
function streamCurvature(z: number, seed: number): number {
  const eps = 2.5;
  const xm = streamCenterX(z - eps, seed);
  const x0 = streamCenterX(z, seed);
  const xp = streamCenterX(z + eps, seed);
  return (xp - 2 * x0 + xm) / (eps * eps);
}

// --- Core Emerald Meadow Geomorphology Sampler (Surface Height + Hydrology + Meso Features) ---
export function sampleEmeraldMeadow(x: number, z: number, seed: number): SurfaceSample {
  const sx = x * 0.0085;
  const sz = z * 0.0085;

  // 1. Domain warp for natural non-repeating geological flow
  const warpX = (fbm2(sx * 1.35 + 3.1, sz * 1.35 - 2.4, seed + 5, 3) - 0.5) * 32.0;
  const warpZ = (fbm2(sx * 1.35 - 5.7, sz * 1.35 + 4.9, seed + 11, 3) - 0.5) * 32.0;
  const wx = x + warpX;
  const wz = z + warpZ;

  // 2. Meandering S-Curve Valley & Stream Channel
  const rCenter = streamCenterX(z, seed);
  const rDx = x - rCenter;
  const rDist = Math.abs(rDx);
  const rCurv = streamCurvature(z, seed);
  // Signed bend side: >0 on outer eroded cut-bank, <0 on inner depositional point-bar
  const bendOuter = clamp(-(rDx >= 0 ? 1 : -1) * rCurv * 65.0, -1.0, 1.0);

  // Asymmetric channel half-width & bank profile
  const widthNoise = noise2(z * 0.035, seed * 0.5, seed + 33);
  const streamHalfW = 5.4 + widthNoise * 3.2;
  // Outer cut-bank is tight & steep; inner point-bar stretches into a wide gentle sand/pebble shelf
  const bankSpread = mix(11.5, 4.2, smoothstep(-0.6, 0.7, bendOuter));
  const valleyHalfW = 24.0 + fbm2(z * 0.012, seed * 0.3, seed + 41, 2) * 18.0;

  // 3. Broad Alluvial Valley Floor vs Rolling Hills vs Amphitheater Foothills
  const valleyFactor = smoothstep(streamHalfW * 0.9, valleyHalfW, rDist);
  const foothillFactor = smoothstep(valleyHalfW * 0.85, valleyHalfW * 2.75, rDist);

  // Rolling meadow swells: smooth convex hilltops + concave alluvial skirts!
  const rawRoll = fbm2(wx * 0.0105, wz * 0.0105, seed + 17, 4);
  // Shape curve: gently concave near 0 (soft sweeping bases), smoothly rounded convex domes near 1
  const shapedRoll = rawRoll * rawRoll * (2.6 - 1.6 * rawRoll);
  const secondarySwell = fbm2(wx * 0.024 + 9.2, wz * 0.024 - 6.1, seed + 23, 3);

  // Natural amphitheater bowl modulation (opens serene pockets between enclosing hills)
  const bowlNoise = noise2(wx * 0.0068 - 4.0, wz * 0.0068 + 8.0, seed + 53);
  const bowlDip = smoothstep(0.22, 0.75, bowlNoise);

  // Rising foothills with subtle geological strata benches (stepped shoulders where limestone outcrops sit)
  const ridgeBase = ridgedFbm2(wx * 0.0092, wz * 0.0092, seed + 61, 4);
  const foothillRaw = (ridgeBase * 0.72 + shapedRoll * 0.28) * 24.5;
  // Subtle natural terracing / shoulder benches on steeper foothills
  const terracePhase = foothillRaw * 0.24;
  const terraceStep = (Math.floor(terracePhase) + smoothstep(0.18, 0.82, fract(terracePhase))) / 0.24;
  const foothillHeight = mix(foothillRaw, terraceStep, 0.26 * foothillFactor);

  // Combine macro elevation (alluvial plain ~1.4-2.8m -> rolling hills ~4-12m -> foothills ~14-30m)
  const valleyPlain = 1.45 + secondarySwell * 1.55;
  const rollingHills = shapedRoll * 9.8 * (0.52 + 0.48 * bowlDip) + (secondarySwell - 0.5) * 2.2;
  let height = valleyPlain + rollingHills * valleyFactor + foothillHeight * foothillFactor;

  // 4. Carve the Meandering Stream Bed, Inner Point-Bar & Outer Cut-Bank
  const inBankT = smoothstep(streamHalfW * 0.65, streamHalfW + bankSpread, rDist);
  // Inner point-bar gently slopes down to +0.35m; outer cut-bank drops sharply from meadow lip
  const bankTarget = mix(0.28, 1.85, smoothstep(-0.5, 0.6, bendOuter));
  const terraceBlend = smoothstep(streamHalfW + bankSpread, streamHalfW + bankSpread + 12.0, rDist);
  const bankEdgeH = mix(bankTarget, height, terraceBlend);
  height = mix(bankEdgeH, height, inBankT);

  // Deepen stream channel below water level (0.0m) down to ~-1.6m (deeper on outer bend thalweg!)
  const thalwegOffset = bendOuter * streamHalfW * 0.28;
  const bedDist = Math.abs(rDx - thalwegOffset);
  const channelCut = 1.0 - smoothstep(streamHalfW * 0.25, streamHalfW * 1.05, bedDist);
  const bedDepth = mix(1.15, 1.85, smoothstep(-0.4, 0.7, bendOuter));
  height = mix(height, -bedDepth, channelCut);
  const streamMask = smoothstep(0.12, 0.65, channelCut);
  const bankErosion =
    smoothstep(0.15, 0.85, bendOuter) *
    smoothstep(streamHalfW * 0.75, streamHalfW * 1.15, rDist) *
    (1.0 - smoothstep(streamHalfW * 1.2, streamHalfW + bankSpread + 2.0, rDist));

  // 5. Meso Feature A: Shallow Rainwater Drainage Rills snaking down hillsides toward the stream
  const slopeZone = smoothstep(2.6, 8.5, height) * (1.0 - smoothstep(18.0, 28.0, height));
  const rillFlow = ridgedFbm2(wx * 0.038 + rDx * 0.012, wz * 0.038, seed + 77, 3);
  const rillChannel = smoothstep(0.66, 0.92, rillFlow) * slopeZone;
  height -= rillChannel * 0.62;

  // 6. Meso Feature B: Sunken Damp Groundwater Hollows on valley floor & gentle meadow bowls
  const hollowNoise = noise2(wx * 0.032 + 14.3, wz * 0.032 - 9.1, seed + 89);
  const hollowMask =
    smoothstep(0.68, 0.88, hollowNoise) *
    smoothstep(streamHalfW + 4.0, streamHalfW + 14.0, rDist) *
    (1.0 - smoothstep(4.2, 8.5, height));
  height -= hollowMask * 0.65;

  // 7. Meso Feature C: Organic Contour Trail winding gently along the sunny meadow shoulder (~4.2m elevation)
  const targetContour = 4.6 + Math.sin(z * 0.028 + seed) * 1.4;
  const contourDelta = Math.abs(height - targetContour);
  const trailSide = smoothstep(0.0, 12.0, rDx); // hugs one side of the valley naturally
  const trailBand = (1.0 - smoothstep(0.28, 0.95, contourDelta)) * trailSide * (1.0 - streamMask);
  // Subtle natural compaction along the footpath
  height = mix(height, targetContour - 0.08, trailBand * 0.35);

  // 8. Fine organic micro-undulation (tussocks & gentle earth ripples so ground never looks mathematically flat)
  const micro = (fbm2(x * 0.14, z * 0.14, seed + 101, 2) - 0.5) * 0.24 * (1.0 - streamMask * 0.7);
  height += micro;

  // 9. Physically Driven Hydrology / Moisture Field (shallow water table + stream proximity + rills + hollows)
  const waterTableMoist = 1.0 - smoothstep(-0.3, 5.8, height);
  const streamMoist = 1.0 - smoothstep(streamHalfW * 0.8, streamHalfW + 15.0, rDist);
  const moisture = clamp(
    Math.max(waterTableMoist * 0.88, streamMoist * 0.95) + rillChannel * 0.38 + hollowMask * 0.48 - trailBand * 0.22,
    0.0,
    1.0
  );

  // 10. Rocky outcrop probability hint on higher foothill shoulders
  const rockNoise = fbm2(wx * 0.055, wz * 0.055, seed + 113, 3);
  const outcrop = clamp(foothillFactor * smoothstep(0.45, 0.78, rockNoise), 0.0, 1.0);

  return {
    height,
    moisture,
    rill: rillChannel,
    trail: trailBand,
    streamMask,
    bankErosion,
    outcrop,
  };
}

// --- WebGL2 Shaders (Terrain Sculptural Geomorphology + Clear Meandering Stream + Atmospheric Sky) ---
const TERRAIN_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aGeo;   // x=moisture, y=curvature(-1..1), z=trail, w=bankErosion
layout(location = 3) in vec2 aExtra; // x=rill, y=outcrop

uniform mat4 uViewProj;

out vec3 vWorldPos;
out vec3 vNormal;
out vec4 vGeo;
out vec2 vExtra;

void main() {
  vWorldPos = aPos;
  vNormal = aNormal;
  vGeo = aGeo;
  vExtra = aExtra;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const TERRAIN_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec4 vGeo;
in vec2 vExtra;

uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uFogCol;
uniform int uViewMode;     // 0=Terrain, 1=Elevation, 2=Slope, 3=Curvature, 4=Moisture
uniform float uContours;   // 1.0 = show crisp elevation contour lines

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float microNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec3 N = normalize(vNormal);
  float h = vWorldPos.y;
  float slopeDeg = degrees(acos(clamp(N.y, 0.0, 1.0)));
  float moisture = clamp(vGeo.x, 0.0, 1.0);
  float curv = clamp(vGeo.y, -1.0, 1.0); // >0 convex hilltop, <0 concave valley/rill
  float trail = clamp(vGeo.z, 0.0, 1.0);
  float bankErosion = clamp(vGeo.w, 0.0, 1.0);
  float rill = clamp(vExtra.x, 0.0, 1.0);
  float outcrop = clamp(vExtra.y, 0.0, 1.0);

  // Micro geological detail noise (breaks smooth vertex triangles into rich earth grain)
  float g1 = microNoise(vWorldPos.xz * 0.45);
  float g2 = microNoise(vWorldPos.xz * 1.90);
  float grain = g1 * 0.65 + g2 * 0.35;

  // Base Albedo by Inspection Mode
  vec3 albedo = vec3(0.2);

  if (uViewMode == 0) {
    // Natural Sculptural Emerald Meadow Geomorphology Relief (previews landform readability!)
    vec3 lushValleyGrass = vec3(0.06, 0.36, 0.11);
    vec3 sunlitCrestGrass = vec3(0.26, 0.52, 0.15);
    vec3 dampCloverHollow = vec3(0.035, 0.24, 0.10);
    vec3 topsoilLoam = vec3(0.21, 0.14, 0.09);
    vec3 clayBank = vec3(0.38, 0.26, 0.16);
    vec3 paleLimestone = vec3(0.60, 0.59, 0.55);
    vec3 wetRiverPebble = vec3(0.22, 0.24, 0.23);
    vec3 washedSandbar = vec3(0.62, 0.56, 0.43);

    // Meadow turf transitions smoothly from moist valley floor to sun-warmed crests
    float dryCrest = clamp((1.0 - moisture) * 0.72 + max(curv, 0.0) * 0.35, 0.0, 1.0);
    albedo = mix(lushValleyGrass, sunlitCrestGrass, smoothstep(0.15, 0.85, dryCrest));
    albedo = mix(albedo, dampCloverHollow, smoothstep(0.55, 0.95, moisture) * 0.55 + rill * 0.42);
    albedo *= 0.88 + 0.24 * grain;

    // Organic contour footpath (compacted earth + subtle pale pebbles)
    vec3 trailCol = mix(topsoilLoam, clayBank, 0.45 + 0.35 * g2);
    albedo = mix(albedo, trailCol, smoothstep(0.22, 0.82, trail) * 0.72);

    // Steep hill shoulders & outer meander cut-banks expose dark root-bound topsoil & clay
    float soilExpose = clamp(smoothstep(22.0, 34.0, slopeDeg) + bankErosion * 0.82, 0.0, 1.0);
    albedo = mix(albedo, mix(topsoilLoam, clayBank, g1), soilExpose * 0.85);

    // Exposed limestone/slate outcrops on steep cliff faces (>34 deg) & rocky foothill shoulders
    float cliffRock = smoothstep(32.0, 44.0, slopeDeg) + outcrop * smoothstep(18.0, 30.0, slopeDeg) * 0.75;
    vec3 strataRock = mix(paleLimestone * 0.72, paleLimestone * 1.06, sin(h * 2.4 + g1 * 2.0) * 0.5 + 0.5);
    albedo = mix(albedo, strataRock, clamp(cliffRock, 0.0, 1.0));

    // Streambed pebbles & inner point-bar washed sandbars
    float shoreZone = 1.0 - smoothstep(-0.2, 0.85, h);
    vec3 shoreCol = mix(wetRiverPebble, washedSandbar, (1.0 - bankErosion) * smoothstep(-0.35, 0.45, h));
    albedo = mix(albedo, shoreCol * (0.85 + 0.30 * g2), shoreZone * 0.92);
    // Darken wet zone right along water line
    float wetMargin = 1.0 - smoothstep(-0.1, 0.45, h);
    albedo *= mix(1.0, 0.62, wetMargin);
  } else if (uViewMode == 1) {
    // Hypsometric Elevation Map
    float t = clamp((h + 2.0) / 28.0, 0.0, 1.0);
    vec3 c0 = vec3(0.08, 0.24, 0.46); // stream bed
    vec3 c1 = vec3(0.11, 0.48, 0.26); // valley floor
    vec3 c2 = vec3(0.46, 0.68, 0.24); // rolling hills
    vec3 c3 = vec3(0.84, 0.66, 0.30); // upper hills
    vec3 c4 = vec3(0.82, 0.84, 0.88); // foothill peaks
    albedo = t < 0.14 ? mix(c0, c1, t / 0.14)
           : t < 0.42 ? mix(c1, c2, (t - 0.14) / 0.28)
           : t < 0.74 ? mix(c2, c3, (t - 0.42) / 0.32)
           : mix(c3, c4, (t - 0.74) / 0.26);
  } else if (uViewMode == 2) {
    // Slope Angle Map (0-12 flat pasture, 12-24 rolling, 24-38 soil bank, >38 cliff outcrop)
    vec3 flatC = vec3(0.10, 0.46, 0.26);
    vec3 rollC = vec3(0.62, 0.74, 0.20);
    vec3 bankC = vec3(0.88, 0.46, 0.14);
    vec3 cliffC = vec3(0.86, 0.16, 0.22);
    albedo = slopeDeg < 12.0 ? mix(flatC, rollC, slopeDeg / 12.0)
           : slopeDeg < 24.0 ? mix(rollC, bankC, (slopeDeg - 12.0) / 12.0)
           : mix(bankC, cliffC, clamp((slopeDeg - 24.0) / 18.0, 0.0, 1.0));
  } else if (uViewMode == 3) {
    // Curvature Map (Blue = Concave hollows/rills/skirts, Neutral = Planar, Gold-Red = Convex crests)
    vec3 concC = vec3(0.12, 0.42, 0.86);
    vec3 midC  = vec3(0.32, 0.36, 0.40);
    vec3 convC = vec3(0.94, 0.56, 0.16);
    albedo = curv < 0.0 ? mix(midC, concC, clamp(-curv * 1.4, 0.0, 1.0))
                        : mix(midC, convC, clamp(curv * 1.4, 0.0, 1.0));
  } else {
    // Hydrology / Moisture Map (Dry amber crests -> Emerald damp -> Deep cyan groundwater/stream)
    vec3 dryC = vec3(0.66, 0.52, 0.24);
    vec3 medC = vec3(0.14, 0.54, 0.36);
    vec3 wetC = vec3(0.06, 0.58, 0.92);
    albedo = moisture < 0.5 ? mix(dryC, medC, moisture * 2.0)
                            : mix(medC, wetC, (moisture - 0.5) * 2.0);
  }

  // Crisp Topographic Contour Lines (every 2.0m minor, every 10.0m major)
  if (uContours > 0.5) {
    float cMinor = abs(fract(h * 0.5 + 0.5) - 0.5) / max(fwidth(h * 0.5), 0.0005);
    float cMajor = abs(fract(h * 0.1 + 0.5) - 0.5) / max(fwidth(h * 0.1), 0.0005);
    float lineMinor = (1.0 - smoothstep(0.6, 1.5, cMinor)) * 0.24;
    float lineMajor = (1.0 - smoothstep(0.7, 1.8, cMajor)) * 0.52;
    albedo = mix(albedo, vec3(0.04, 0.06, 0.08), max(lineMinor, lineMajor));
  }

  // Physically Inspired Lighting (Sun + Hemisphere Sky + Warm Earth Bounce + Concave Crevice AO)
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.25) / 1.25, 0.0, 1.0);

  // Subtle ambient occlusion in concave hollows & rills
  float ao = clamp(1.0 + curv * 0.22 - rill * 0.18, 0.62, 1.08);
  vec3 hemiSky = mix(vec3(0.14, 0.18, 0.12), uSkyCol, N.y * 0.5 + 0.5) * 0.52;
  vec3 direct = uSunCol * (ndl * 0.92 + wrapNdl * 0.18);

  // Subtle wet specular sheen on damp banks/rills/stream margins
  vec3 H = normalize(L + V);
  float specPow = mix(16.0, 64.0, moisture);
  float wetSpec = pow(max(dot(N, H), 0.0), specPow) * smoothstep(0.55, 1.0, moisture) * 0.22;

  vec3 col = albedo * (hemiSky + direct) * ao + uSunCol * wetSpec;

  // Gentle high-visibility mountain air perspective (stays crystal clear from drone/top view!)
  float dist = length(vWorldPos - uCamPos);
  float fogT = 1.0 - exp(-pow(max(dist - 95.0, 0.0) * 0.0032, 1.45));
  float sunGlare = pow(max(dot(-V, L), 0.0), 6.0) * 0.16;
  vec3 fogTarget = uFogCol + uSunCol * sunGlare;
  col = mix(col, fogTarget, clamp(fogT, 0.0, 0.72));

  // Filmic tone curve + gamma
  col = col / (col + vec3(0.82));
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(col, 1.0);
}
`;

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

uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uFogCol;
uniform float uTime;

out vec4 outColor;

void main() {
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  // Flowing clear mountain-stream ripples
  float w1 = sin(vWorldPos.x * 1.45 + vWorldPos.z * 0.65 - uTime * 2.2) * 0.035;
  float w2 = cos(vWorldPos.x * 0.85 - vWorldPos.z * 1.95 - uTime * 2.8) * 0.025;
  vec3 N = normalize(vec3(w1 + w2, 1.0, w2 - w1 * 0.7));

  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 deepWater = vec3(0.03, 0.28, 0.36);
  vec3 reflCol = uSkyCol * 1.15;
  vec3 col = mix(deepWater, reflCol, clamp(0.18 + fresnel * 0.78, 0.0, 0.95));

  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 140.0) * 1.65;
  col += uSunCol * spec;

  float dist = length(vWorldPos - uCamPos);
  float fogT = 1.0 - exp(-pow(max(dist - 95.0, 0.0) * 0.0032, 1.45));
  col = mix(col, uFogCol, clamp(fogT, 0.0, 0.72));

  col = col / (col + vec3(0.82));
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(col, clamp(0.74 + fresnel * 0.22, 0.0, 0.94));
}
`;

const SKY_BG_VS = `#version 300 es
precision highp float;
out vec2 vNdc;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vNdc = p;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const SKY_BG_FS = `#version 300 es
precision highp float;

in vec2 vNdc;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamFwd;
uniform float uAspect;
uniform float uTanHalf;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uFogCol;

out vec4 outColor;

void main() {
  vec3 rd = normalize(uCamFwd + uCamRight * (vNdc.x * uAspect * uTanHalf) + uCamUp * (vNdc.y * uTanHalf));
  float up = clamp(rd.y, 0.0, 1.0);
  vec3 sky = mix(uFogCol, uSkyCol * vec3(0.55, 0.74, 1.08), pow(up, 0.55));
  float sunDot = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += uSunCol * (pow(sunDot, 10.0) * 0.38 + pow(sunDot, 420.0) * 2.5);
  sky = sky / (sky + vec3(0.82));
  sky = pow(clamp(sky, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(sky, 1.0);
}
`;

// --- Minimal Column-Major Mat4 Math ---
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

  // Right-handed up = cross(right, fwd) so uy > 0 and det(view) == +1 (never inverted/culled!)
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

export class EmeraldSurfaceLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: SurfaceLabState) => void;

  private terrainProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private skyProg: WebGLProgram;

  private terrainVao: WebGLVertexArrayObject;
  private terrainVbo: WebGLBuffer;
  private terrainIbo: WebGLBuffer;
  private terrainIndexCount = 0;

  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private waterIbo: WebGLBuffer;
  private waterIndexCount = 0;
  private skyVao: WebGLVertexArrayObject;

  // Uniform locations
  private uTerrVP: WebGLUniformLocation | null;
  private uTerrCamPos: WebGLUniformLocation | null;
  private uTerrSunDir: WebGLUniformLocation | null;
  private uTerrSunCol: WebGLUniformLocation | null;
  private uTerrSkyCol: WebGLUniformLocation | null;
  private uTerrFogCol: WebGLUniformLocation | null;
  private uTerrViewMode: WebGLUniformLocation | null;
  private uTerrContours: WebGLUniformLocation | null;

  private uWatVP: WebGLUniformLocation | null;
  private uWatCamPos: WebGLUniformLocation | null;
  private uWatSunDir: WebGLUniformLocation | null;
  private uWatSunCol: WebGLUniformLocation | null;
  private uWatSkyCol: WebGLUniformLocation | null;
  private uWatFogCol: WebGLUniformLocation | null;
  private uWatTime: WebGLUniformLocation | null;

  private uSkyRight: WebGLUniformLocation | null;
  private uSkyUp: WebGLUniformLocation | null;
  private uSkyFwd: WebGLUniformLocation | null;
  private uSkyAspect: WebGLUniformLocation | null;
  private uSkyTanHalf: WebGLUniformLocation | null;
  private uSkySunDir: WebGLUniformLocation | null;
  private uSkySunCol: WebGLUniformLocation | null;
  private uSkySkyCol: WebGLUniformLocation | null;
  private uSkyFogCol: WebGLUniformLocation | null;

  // Grid config: 240m x 240m patch at 1.0m resolution -> ultra-smooth curves at locked 60 FPS!
  private readonly gridN = 241;
  private readonly worldSpan = 240.0;

  // Camera state
  private orbitYaw = 0.55;
  private orbitPitch = 0.88; // High drone-like angle so you see the full valley curves from above!
  private orbitDist = 128.0;
  private orbitTarget: [number, number, number] = [0, 3.5, 0];

  private walkPos: [number, number] = [14.0, 26.0];
  private walkYaw = 3.55;
  private walkPitch = -0.06;

  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: SurfaceLabState = {
    seed: 14.37,
    viewMode: 'terrain',
    cameraMode: 'top',
    sunPreset: 'golden',
    showContours: false,
    autoWalk: true,
    fps: 60,
    elevationAtCam: 3.5,
    slopeAtCam: 8.0,
    moistureAtCam: 0.55,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: SurfaceLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 is required for Emerald Meadow Surface Maker');
    this.gl = gl;

    this.terrainProg = compileProgram(gl, TERRAIN_VS, TERRAIN_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.skyProg = compileProgram(gl, SKY_BG_VS, SKY_BG_FS);

    this.uTerrVP = gl.getUniformLocation(this.terrainProg, 'uViewProj');
    this.uTerrCamPos = gl.getUniformLocation(this.terrainProg, 'uCamPos');
    this.uTerrSunDir = gl.getUniformLocation(this.terrainProg, 'uSunDir');
    this.uTerrSunCol = gl.getUniformLocation(this.terrainProg, 'uSunCol');
    this.uTerrSkyCol = gl.getUniformLocation(this.terrainProg, 'uSkyCol');
    this.uTerrFogCol = gl.getUniformLocation(this.terrainProg, 'uFogCol');
    this.uTerrViewMode = gl.getUniformLocation(this.terrainProg, 'uViewMode');
    this.uTerrContours = gl.getUniformLocation(this.terrainProg, 'uContours');

    this.uWatVP = gl.getUniformLocation(this.waterProg, 'uViewProj');
    this.uWatCamPos = gl.getUniformLocation(this.waterProg, 'uCamPos');
    this.uWatSunDir = gl.getUniformLocation(this.waterProg, 'uSunDir');
    this.uWatSunCol = gl.getUniformLocation(this.waterProg, 'uSunCol');
    this.uWatSkyCol = gl.getUniformLocation(this.waterProg, 'uSkyCol');
    this.uWatFogCol = gl.getUniformLocation(this.waterProg, 'uFogCol');
    this.uWatTime = gl.getUniformLocation(this.waterProg, 'uTime');

    this.uSkyRight = gl.getUniformLocation(this.skyProg, 'uCamRight');
    this.uSkyUp = gl.getUniformLocation(this.skyProg, 'uCamUp');
    this.uSkyFwd = gl.getUniformLocation(this.skyProg, 'uCamFwd');
    this.uSkyAspect = gl.getUniformLocation(this.skyProg, 'uAspect');
    this.uSkyTanHalf = gl.getUniformLocation(this.skyProg, 'uTanHalf');
    this.uSkySunDir = gl.getUniformLocation(this.skyProg, 'uSunDir');
    this.uSkySunCol = gl.getUniformLocation(this.skyProg, 'uSunCol');
    this.uSkySkyCol = gl.getUniformLocation(this.skyProg, 'uSkyCol');
    this.uSkyFogCol = gl.getUniformLocation(this.skyProg, 'uFogCol');

    const tVao = gl.createVertexArray();
    const tVbo = gl.createBuffer();
    const tIbo = gl.createBuffer();
    const wVao = gl.createVertexArray();
    const wVbo = gl.createBuffer();
    const wIbo = gl.createBuffer();
    const sVao = gl.createVertexArray();
    if (!tVao || !tVbo || !tIbo || !wVao || !wVbo || !wIbo || !sVao) {
      throw new Error('Failed to create WebGL2 buffers');
    }
    this.terrainVao = tVao;
    this.terrainVbo = tVbo;
    this.terrainIbo = tIbo;
    this.waterVao = wVao;
    this.waterVbo = wVbo;
    this.waterIbo = wIbo;
    this.skyVao = sVao;

    this.buildWaterPlane();
    this.rebuildTerrainMesh();
    this.bindPointerControls();
  }

  private buildWaterPlane(): void {
    const gl = this.gl;
    const half = this.worldSpan * 0.5;
    const verts = new Float32Array([
      -half, 0.0, -half,
       half, 0.0, -half,
       half, 0.0,  half,
      -half, 0.0,  half,
    ]);
    const idx = new Uint16Array([0, 2, 1, 0, 3, 2]);
    this.waterIndexCount = idx.length;

    gl.bindVertexArray(this.waterVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.waterVbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.waterIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }

  public rebuildTerrainMesh(): void {
    const gl = this.gl;
    const N = this.gridN;
    const half = this.worldSpan * 0.5;
    const step = this.worldSpan / (N - 1);

    const heights = new Float32Array(N * N);
    const moist = new Float32Array(N * N);
    const trails = new Float32Array(N * N);
    const banks = new Float32Array(N * N);
    const rills = new Float32Array(N * N);
    const outcrops = new Float32Array(N * N);

    for (let j = 0; j < N; j++) {
      const z = -half + j * step;
      for (let i = 0; i < N; i++) {
        const x = -half + i * step;
        const k = j * N + i;
        const s = sampleEmeraldMeadow(x, z, this.state.seed);
        heights[k] = s.height;
        moist[k] = s.moisture;
        trails[k] = s.trail;
        banks[k] = s.bankErosion;
        rills[k] = s.rill;
        outcrops[k] = s.outcrop;
      }
    }

    // Interleaved vertex layout: pos(3) + normal(3) + geo(4) + extra(2) = 12 floats
    const stride = 12;
    const vdata = new Float32Array(N * N * stride);

    for (let j = 0; j < N; j++) {
      const z = -half + j * step;
      const jm = Math.max(0, j - 1);
      const jp = Math.min(N - 1, j + 1);
      for (let i = 0; i < N; i++) {
        const x = -half + i * step;
        const im = Math.max(0, i - 1);
        const ip = Math.min(N - 1, i + 1);
        const k = j * N + i;

        const hC = heights[k];
        const hL = heights[j * N + im];
        const hR = heights[j * N + ip];
        const hD = heights[jm * N + i];
        const hU = heights[jp * N + i];

        // Analytical central-difference surface normal
        const dx = (hR - hL) / ((ip - im) * step || step);
        const dz = (hU - hD) / ((jp - jm) * step || step);
        const nx = -dx;
        const ny = 1.0;
        const nz = -dz;
        const nl = Math.hypot(nx, ny, nz) || 1;

        // Mean Laplacian curvature (positive = convex crest, negative = concave valley/hollow/rill)
        const lap = (hC - 0.25 * (hL + hR + hD + hU)) * 3.8;
        const curv = clamp(lap, -1.0, 1.0);

        const o = k * stride;
        vdata[o + 0] = x;
        vdata[o + 1] = hC;
        vdata[o + 2] = z;
        vdata[o + 3] = nx / nl;
        vdata[o + 4] = ny / nl;
        vdata[o + 5] = nz / nl;
        vdata[o + 6] = moist[k];
        vdata[o + 7] = curv;
        vdata[o + 8] = trails[k];
        vdata[o + 9] = banks[k];
        vdata[o + 10] = rills[k];
        vdata[o + 11] = outcrops[k];
      }
    }

    const quadCount = (N - 1) * (N - 1);
    const indices = new Uint32Array(quadCount * 6);
    let ptr = 0;
    for (let j = 0; j < N - 1; j++) {
      for (let i = 0; i < N - 1; i++) {
        const a = j * N + i;
        const b = a + 1;
        const c = a + N;
        const d = c + 1;
        indices[ptr++] = a;
        indices[ptr++] = c;
        indices[ptr++] = b;
        indices[ptr++] = b;
        indices[ptr++] = c;
        indices[ptr++] = d;
      }
    }
    this.terrainIndexCount = indices.length;

    gl.bindVertexArray(this.terrainVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.terrainVbo);
    gl.bufferData(gl.ARRAY_BUFFER, vdata, gl.STATIC_DRAW);

    const bytes = stride * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, bytes, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, bytes, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, bytes, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 2, gl.FLOAT, false, bytes, 40);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.terrainIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }

  public shuffleSeed(): void {
    this.state.seed = Math.round((Math.random() * 90 + 10) * 100) / 100;
    this.rebuildTerrainMesh();
    this.focusPreset('valley');
  }

  public setViewMode(mode: SurfaceViewMode): void {
    this.state.viewMode = mode;
    this.onUpdate?.(this.state);
  }

  public setCameraMode(mode: CameraMode): void {
    this.state.cameraMode = mode;
    if (mode === 'top') {
      const rx0 = streamCenterX(0, this.state.seed);
      this.orbitTarget = [rx0, 2.5, 0.0];
      this.orbitPitch = 1.38; // ~79 deg near-vertical bird's-eye view from above!
      this.orbitDist = 158.0;
    } else if (mode === 'orbit') {
      const rx0 = streamCenterX(0, this.state.seed);
      this.orbitTarget = [rx0 + 4.0, 3.0, 0.0];
      this.orbitPitch = 0.68; // ~39 deg scenic drone orbit
      this.orbitDist = 108.0;
    } else if (mode === 'walk') {
      const rx = streamCenterX(18.0, this.state.seed);
      this.walkPos = [rx + 15.0, 18.0];
      this.walkYaw = 3.25;
      this.walkPitch = -0.06;
    }
    this.onUpdate?.(this.state);
  }

  public setSunPreset(preset: SunPreset): void {
    this.state.sunPreset = preset;
    this.onUpdate?.(this.state);
  }

  public toggleContours(): void {
    this.state.showContours = !this.state.showContours;
    this.onUpdate?.(this.state);
  }

  public toggleAutoWalk(): void {
    this.state.autoWalk = !this.state.autoWalk;
    this.onUpdate?.(this.state);
  }

  public focusPreset(spot: 'valley' | 'stream' | 'crest' | 'foothills'): void {
    const isTop = this.state.cameraMode === 'top';
    if (!isTop) this.state.cameraMode = 'orbit';
    const rx0 = streamCenterX(0, this.state.seed);
    if (spot === 'valley') {
      this.orbitTarget = [rx0, 2.5, 0.0];
      this.orbitYaw = 0.55;
      this.orbitPitch = isTop ? 1.38 : 0.72;
      this.orbitDist = isTop ? 158.0 : 112.0;
    } else if (spot === 'stream') {
      const rz = 22.0;
      const rx = streamCenterX(rz, this.state.seed);
      this.orbitTarget = [rx, 0.4, rz];
      this.orbitYaw = 0.32;
      this.orbitPitch = isTop ? 1.32 : 0.58;
      this.orbitDist = isTop ? 74.0 : 48.0;
    } else if (spot === 'crest') {
      const cx = rx0 + 36.0;
      const cz = -16.0;
      const ch = sampleEmeraldMeadow(cx, cz, this.state.seed).height;
      this.orbitTarget = [cx, ch, cz];
      this.orbitYaw = -0.85;
      this.orbitPitch = isTop ? 1.28 : 0.46;
      this.orbitDist = isTop ? 82.0 : 58.0;
    } else {
      const fx = rx0 - 62.0;
      const fz = -24.0;
      const fh = sampleEmeraldMeadow(fx, fz, this.state.seed).height;
      this.orbitTarget = [fx, fh * 0.85, fz];
      this.orbitYaw = 1.12;
      this.orbitPitch = isTop ? 1.25 : 0.50;
      this.orbitDist = isTop ? 105.0 : 84.0;
    }
    this.onUpdate?.(this.state);
  }

  private getLighting(): {
    sunDir: [number, number, number];
    sunCol: [number, number, number];
    skyCol: [number, number, number];
    fogCol: [number, number, number];
  } {
    if (this.state.sunPreset === 'morning') {
      return {
        sunDir: [0.76, 0.34, 0.55],
        sunCol: [1.45, 1.24, 0.96],
        skyCol: [0.46, 0.68, 0.98],
        fogCol: [0.68, 0.78, 0.88],
      };
    }
    if (this.state.sunPreset === 'noon') {
      return {
        sunDir: [0.34, 0.86, 0.38],
        sunCol: [1.42, 1.40, 1.34],
        skyCol: [0.42, 0.72, 1.10],
        fogCol: [0.64, 0.78, 0.92],
      };
    }
    // Golden hour raking sunlight makes every hill curve, rill & cut-bank pop dramatically!
    return {
      sunDir: [-0.82, 0.26, 0.51],
      sunCol: [1.75, 1.10, 0.62],
      skyCol: [0.42, 0.58, 0.92],
      fogCol: [0.80, 0.68, 0.58],
    };
  }

  private bindPointerControls(): void {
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
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pointers.size === 2 && this.state.cameraMode !== 'walk') {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist > 1) {
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 22.0, 220.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      if (this.state.cameraMode === 'top') {
        // In Top / Above view, 1-finger drag pans smoothly across the whole valley!
        const panScale = this.orbitDist * 0.0018;
        const cy = Math.cos(this.orbitYaw);
        const sy = Math.sin(this.orbitYaw);
        this.orbitTarget[0] = clamp(this.orbitTarget[0] - (dx * cy + dy * sy) * panScale, -95.0, 95.0);
        this.orbitTarget[2] = clamp(this.orbitTarget[2] - (-dx * sy + dy * cy) * panScale, -95.0, 95.0);
      } else if (this.state.cameraMode === 'orbit') {
        this.orbitYaw -= dx * 0.0065;
        this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.14, 1.48);
      } else {
        this.walkYaw -= dx * 0.0052;
        this.walkPitch = clamp(this.walkPitch - dy * 0.0045, -0.75, 0.85);
      }
    });

    const release = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.lastPinchDist = 0;
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.state.cameraMode !== 'walk') {
          this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 22.0, 220.0);
        }
      },
      { passive: false }
    );
  }

  private resizeIfNeeded(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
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
      this.render((now - this.startMs) / 1000, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  private render(elapsed: number, dt: number): void {
    this.resizeIfNeeded();
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const aspect = w / Math.max(1, h);

    // Compute camera eye & target
    let eye: [number, number, number];
    let target: [number, number, number];

    if (this.state.cameraMode === 'orbit' || this.state.cameraMode === 'top') {
      const cp = Math.cos(this.orbitPitch);
      const sp = Math.sin(this.orbitPitch);
      const cy = Math.cos(this.orbitYaw);
      const sy = Math.sin(this.orbitYaw);
      eye = [
        this.orbitTarget[0] + sy * cp * this.orbitDist,
        this.orbitTarget[1] + sp * this.orbitDist,
        this.orbitTarget[2] + cy * cp * this.orbitDist,
      ];
      target = this.orbitTarget;
    } else {
      if (this.state.autoWalk) {
        const speed = 5.2;
        this.walkPos[0] += Math.sin(this.walkYaw) * speed * dt;
        this.walkPos[1] += Math.cos(this.walkYaw) * speed * dt;
        // Gently wrap inside the 200m walkable core
        if (this.walkPos[0] > 95) this.walkPos[0] = -95;
        if (this.walkPos[0] < -95) this.walkPos[0] = 95;
        if (this.walkPos[1] > 95) this.walkPos[1] = -95;
        if (this.walkPos[1] < -95) this.walkPos[1] = 95;
      }
      const s = sampleEmeraldMeadow(this.walkPos[0], this.walkPos[1], this.state.seed);
      const eyeY = Math.max(s.height, 0.25) + 1.85;
      eye = [this.walkPos[0], eyeY, this.walkPos[1]];
      const cp = Math.cos(this.walkPitch);
      target = [
        eye[0] + Math.sin(this.walkYaw) * cp * 10,
        eye[1] + Math.sin(this.walkPitch) * 10,
        eye[2] + Math.cos(this.walkYaw) * cp * 10,
      ];
    }

    const fovRad = (56 * Math.PI) / 180;
    const proj = perspectiveMat4(fovRad, aspect, 0.35, 550.0);
    const cam = lookAtMat4(eye, target);
    const vp = mulMat4(proj, cam.view);
    const light = this.getLighting();

    gl.viewport(0, 0, w, h);
    gl.clearColor(0.05, 0.08, 0.12, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. Opaque Geomorphology Terrain
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    const viewIdx =
      this.state.viewMode === 'terrain' ? 0
      : this.state.viewMode === 'elevation' ? 1
      : this.state.viewMode === 'slope' ? 2
      : this.state.viewMode === 'curvature' ? 3
      : 4;

    gl.useProgram(this.terrainProg);
    gl.uniformMatrix4fv(this.uTerrVP, false, vp);
    gl.uniform3f(this.uTerrCamPos, eye[0], eye[1], eye[2]);
    gl.uniform3f(this.uTerrSunDir, light.sunDir[0], light.sunDir[1], light.sunDir[2]);
    gl.uniform3f(this.uTerrSunCol, light.sunCol[0], light.sunCol[1], light.sunCol[2]);
    gl.uniform3f(this.uTerrSkyCol, light.skyCol[0], light.skyCol[1], light.skyCol[2]);
    gl.uniform3f(this.uTerrFogCol, light.fogCol[0], light.fogCol[1], light.fogCol[2]);
    gl.uniform1i(this.uTerrViewMode, viewIdx);
    gl.uniform1f(this.uTerrContours, this.state.showContours ? 1.0 : 0.0);

    gl.bindVertexArray(this.terrainVao);
    gl.drawElements(gl.TRIANGLES, this.terrainIndexCount, gl.UNSIGNED_INT, 0);

    // 2. Atmospheric Sky Backdrop (Early-Z at z=0.9999)
    gl.disable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.useProgram(this.skyProg);
    gl.uniform3f(this.uSkyRight, cam.right[0], cam.right[1], cam.right[2]);
    gl.uniform3f(this.uSkyUp, cam.up[0], cam.up[1], cam.up[2]);
    gl.uniform3f(this.uSkyFwd, cam.fwd[0], cam.fwd[1], cam.fwd[2]);
    gl.uniform1f(this.uSkyAspect, aspect);
    gl.uniform1f(this.uSkyTanHalf, Math.tan(fovRad * 0.5));
    gl.uniform3f(this.uSkySunDir, light.sunDir[0], light.sunDir[1], light.sunDir[2]);
    gl.uniform3f(this.uSkySunCol, light.sunCol[0], light.sunCol[1], light.sunCol[2]);
    gl.uniform3f(this.uSkySkyCol, light.skyCol[0], light.skyCol[1], light.skyCol[2]);
    gl.uniform3f(this.uSkyFogCol, light.fogCol[0], light.fogCol[1], light.fogCol[2]);
    gl.bindVertexArray(this.skyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 3. Clear Meandering Stream Water Plane
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.waterProg);
    gl.uniformMatrix4fv(this.uWatVP, false, vp);
    gl.uniform3f(this.uWatCamPos, eye[0], eye[1], eye[2]);
    gl.uniform3f(this.uWatSunDir, light.sunDir[0], light.sunDir[1], light.sunDir[2]);
    gl.uniform3f(this.uWatSunCol, light.sunCol[0], light.sunCol[1], light.sunCol[2]);
    gl.uniform3f(this.uWatSkyCol, light.skyCol[0], light.skyCol[1], light.skyCol[2]);
    gl.uniform3f(this.uWatFogCol, light.fogCol[0], light.fogCol[1], light.fogCol[2]);
    gl.uniform1f(this.uWatTime, elapsed);
    gl.bindVertexArray(this.waterVao);
    gl.drawElements(gl.TRIANGLES, this.waterIndexCount, gl.UNSIGNED_SHORT, 0);

    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindVertexArray(null);

    // Update FPS & live geomorphology telemetry (~3x/sec)
    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.35) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      const px = this.state.cameraMode === 'walk' ? this.walkPos[0] : this.orbitTarget[0];
      const pz = this.state.cameraMode === 'walk' ? this.walkPos[1] : this.orbitTarget[2];
      const c = sampleEmeraldMeadow(px, pz, this.state.seed);
      const dx = sampleEmeraldMeadow(px + 1, pz, this.state.seed).height - c.height;
      const dz = sampleEmeraldMeadow(px, pz + 1, this.state.seed).height - c.height;
      this.state.elevationAtCam = Math.round(c.height * 10) / 10;
      this.state.slopeAtCam = Math.round((Math.atan(Math.hypot(dx, dz)) * 180) / Math.PI);
      this.state.moistureAtCam = Math.round(c.moisture * 100);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.onUpdate?.(this.state);
    }
  }
}
