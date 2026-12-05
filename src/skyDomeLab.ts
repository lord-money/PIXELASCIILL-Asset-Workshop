// PIXELASCIILL Workshop — Sky System Step 1 (Cinema Ultra-HD Upgrade):
// Physically-Based Rayleigh + Mie + Chappuis Ozone Atmospheric Scattering in Linear HDR,
// ACES Filmic Tone Mapping, 3-Layer Aerial-Perspective Horizon, & Micro-Dense Pure-ASCII Cinema Weave.

export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type AsciiDensity = 'cinema' | 'ultra' | 'dense';

export interface SkyDomeState {
  timeOfDay: number;     // 0..24 hours
  timeSpeed: number;     // 0=paused, 0.35=1x, 2.2=fast
  season: SeasonId;
  density: AsciiDensity;
  phaseLabel: string;
  fps: number;
}

// Crisp 16-glyph 3x5 micro-ASCII luminance ramp (allows 4x5 physical-pixel Cinema 4K density!)
// 0:' ' 1:'.' 2:':' 3:'-' 4:'~' 5:'=' 6:'+' 7:'*'
// 8:'x' 9:'/' 10:'%' 11:'#' 12:'&' 13:'W' 14:'M' 15:'@'
const MICRO_ATLAS_3X5: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0], // 0  ' '
  [0, 0, 0, 0, 2], // 1  '.'
  [0, 2, 0, 2, 0], // 2  ':'
  [0, 0, 7, 0, 0], // 3  '-'
  [0, 5, 2, 0, 0], // 4  '~'
  [0, 7, 0, 7, 0], // 5  '='
  [0, 2, 7, 2, 0], // 6  '+'
  [5, 2, 7, 2, 5], // 7  '*'
  [0, 5, 2, 5, 0], // 8  'x'
  [1, 1, 2, 4, 4], // 9  '/'
  [5, 1, 2, 4, 5], // 10 '%'
  [5, 7, 5, 7, 5], // 11 '#'
  [2, 5, 6, 5, 7], // 12 '&'
  [5, 5, 7, 7, 5], // 13 'W'
  [5, 7, 7, 5, 5], // 14 'M'
  [7, 5, 7, 4, 7], // 15 '@'
];

const VS_SRC = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FS_SRC = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uTimeOfDay;  // 0..24
uniform float uSeason;     // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
uniform vec2 uCellPx;      // Physical pixel cell size (e.g. 4x5 for Cinema 4K, 5x7 for Ultra, 7x10 for Dense)
uniform float uAsciiMix;   // Subtlety of ASCII weave vs smooth HDR film grain
uniform float uYaw;
uniform float uPitch;
uniform sampler2D uAtlas;
uniform float uGlyphCount;

out vec4 outColor;

const float PI = 3.14159265359;
const float R_EARTH = 6360.0;
const float R_ATMOS = 6460.0;
const float H_RAYLEIGH = 8.0;
const float H_MIE = 1.2;

// Physically measured Earth sea-level scattering & Chappuis ozone absorption coefficients (per km)
const vec3 BETA_R = vec3(5.802e-3, 13.558e-3, 33.100e-3);
const vec3 BETA_M = vec3(3.996e-3);
const vec3 BETA_M_EXT = vec3(4.440e-3);
const vec3 BETA_OZONE = vec3(0.650e-3, 1.881e-3, 0.085e-3);

float hash21(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

float bayer4(vec2 cell) {
  int x = int(mod(cell.x, 4.0));
  int y = int(mod(cell.y, 4.0));
  int idx = y * 4 + x;
  const float m[16] = float[16](
     0.0,  8.0,  2.0, 10.0,
    12.0,  4.0, 14.0,  6.0,
     3.0, 11.0,  1.0,  9.0,
    15.0,  7.0, 13.0,  5.0
  );
  return (m[idx] + 0.5) / 16.0;
}

float sampleAtlas(float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, uGlyphCount - 1.0);
  float u = (g + clamp(uv.x, 0.04, 0.96)) / uGlyphCount;
  float v = clamp(uv.y, 0.04, 0.96);
  return texture(uAtlas, vec2(u, v)).r;
}

vec2 raySphere(vec3 ro, vec3 rd, float rad) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - rad * rad;
  float d = b * b - c;
  if (d < 0.0) return vec2(-1.0);
  float s = sqrt(d);
  return vec2(-b - s, -b + s);
}

// Chappuis Ozone layer density peaking at 25 km altitude (essential for real cobalt Blue Hour & rose/amber Sunset!)
float ozoneDensity(float h) {
  return max(0.0, 1.0 - abs(h - 25.0) / 15.0);
}

// Optical depth from point p toward sunDir (4-step quadrature)
vec3 sunTransmittance(vec3 p, vec3 sunDir, float mieScale, float ozoneScale) {
  vec2 hit = raySphere(p, sunDir, R_ATMOS);
  if (hit.y <= 0.0) return vec3(1.0);
  // Check Earth shadow occlusion
  vec2 earthHit = raySphere(p, sunDir, R_EARTH - 0.5);
  if (earthHit.x > 0.0) return vec3(0.0);

  const int kSunSteps = 4;
  float dt = hit.y / float(kSunSteps);
  vec3 od = vec3(0.0);
  for (int i = 0; i < kSunSteps; ++i) {
    vec3 sp = p + sunDir * ((float(i) + 0.5) * dt);
    float h = max(0.0, length(sp) - R_EARTH);
    float dR = exp(-h / H_RAYLEIGH);
    float dM = exp(-h / H_MIE) * mieScale;
    float dO = ozoneDensity(h) * ozoneScale;
    od += (BETA_R * dR + BETA_M_EXT * dM + BETA_OZONE * dO) * dt;
  }
  return exp(-od);
}

// Full Physical Linear-HDR Sky Radiance (Single + Approximate Multi-Scattering + Night Airglow)
vec3 computePhysicalSkyHDR(vec3 rd, vec3 sunDir, float season, float isMorning) {
  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));

  // Seasonal aerosol & ozone tuning
  float mieScale   = 1.0 + 0.42 * isSummer + 0.14 * isAutumn - 0.34 * isWinter;
  float ozoneScale = 1.0 + 0.25 * isAutumn + 0.12 * isWinter;
  float gMie       = mix(0.76, 0.81, isSummer);

  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  // Clamp ray slightly above tangent for horizon stability
  vec3 viewRd = normalize(vec3(rd.x, max(rd.y, -0.015), rd.z));
  vec2 atmoHit = raySphere(ro, viewRd, R_ATMOS);
  float tMax = max(0.1, atmoHit.y);

  // If ray dips toward ground below horizon, clamp path length cleanly
  vec2 groundHit = raySphere(ro, viewRd, R_EARTH);
  if (groundHit.x > 0.0) tMax = min(tMax, groundHit.x);

  const int kViewSteps = 8;
  float dt = tMax / float(kViewSteps);

  float cosTheta = dot(viewRd, sunDir);
  float phaseR = (3.0 / (16.0 * PI)) * (1.0 + cosTheta * cosTheta);
  float g2 = gMie * gMie;
  float phaseM = (3.0 / (8.0 * PI)) * ((1.0 - g2) * (1.0 + cosTheta * cosTheta)) /
                 ((2.0 + g2) * pow(max(1.0 + g2 - 2.0 * gMie * cosTheta, 0.001), 1.5));

  vec3 totalR = vec3(0.0);
  vec3 totalM = vec3(0.0);
  vec3 multiScat = vec3(0.0);
  vec3 viewOd = vec3(0.0);

  for (int i = 0; i < kViewSteps; ++i) {
    // Non-linear step distribution packs more detail near the dense lower horizon!
    float t0 = float(i) / float(kViewSteps);
    float t1 = float(i + 1) / float(kViewSteps);
    float s0 = t0 * t0 * tMax;
    float s1 = t1 * t1 * tMax;
    float stepLen = s1 - s0;
    float tMid = 0.5 * (s0 + s1);

    vec3 p = ro + viewRd * tMid;
    float h = max(0.0, length(p) - R_EARTH);

    float dR = exp(-h / H_RAYLEIGH);
    float dM = exp(-h / H_MIE) * mieScale;
    float dO = ozoneDensity(h) * ozoneScale;

    vec3 stepExt = (BETA_R * dR + BETA_M_EXT * dM + BETA_OZONE * dO) * stepLen;
    vec3 viewTrans = exp(-(viewOd + stepExt * 0.5));
    viewOd += stepExt;

    vec3 sunTrans = sunTransmittance(p, sunDir, mieScale, ozoneScale);
    vec3 scatR = BETA_R * dR * stepLen;
    vec3 scatM = BETA_M * dM * stepLen;

    totalR += viewTrans * sunTrans * scatR;
    totalM += viewTrans * sunTrans * scatM;

    // Isotropic multi-scattering approximation (keeps twilight & horizon rich, never muddy!)
    float sunLift = smoothstep(-0.18, 0.25, sunDir.y);
    vec3 msColor = mix(vec3(0.24, 0.32, 0.62), vec3(0.55, 0.64, 0.85), sunLift);
    multiScat += viewTrans * (scatR + scatM * 0.45) * msColor * (0.045 + 0.12 * sunLift);
  }

  // Solar spectral irradiance (warm amber bias at dawn/sunset, crisp 5500K white at noon)
  float goldenW = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.30, sunDir.y));
  vec3 sunIrradiance = vec3(23.5, 22.8, 21.8);
  vec3 goldenTint = mix(vec3(1.18, 0.94, 0.78), vec3(1.12, 0.98, 0.88), isMorning);
  sunIrradiance *= mix(vec3(1.0), goldenTint, goldenW * 0.55);

  vec3 hdr = sunIrradiance * (totalR * phaseR + totalM * phaseM + multiScat);

  // Subtle Belt of Venus rose-magenta arch on anti-solar twilight horizon
  float up = clamp(rd.y, 0.0, 1.0);
  float antiSun = max(-cosTheta, 0.0);
  float twiAmt = smoothstep(-0.14, -0.01, sunDir.y) * (1.0 - smoothstep(0.03, 0.22, sunDir.y));
  float beltArch = exp(-pow((up - 0.075) / 0.07, 2.0)) * pow(antiSun, 2.0) * twiAmt;
  hdr += vec3(0.32, 0.11, 0.18) * beltArch;

  // Deep Night physical airglow & faint velvet horizon bounce (never flat black!)
  float nightAmt = 1.0 - smoothstep(-0.16, 0.02, sunDir.y);
  vec3 nightZenith = mix(vec3(0.0045, 0.0085, 0.024), vec3(0.0025, 0.0055, 0.018), isWinter);
  vec3 nightHorizon = vec3(0.018, 0.034, 0.068);
  vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.48));
  // Subtle green-teal upper-atmosphere airglow ribbon
  nightSky += vec3(0.008, 0.022, 0.028) * exp(-pow((up - 0.045) / 0.08, 2.0));
  hdr += nightSky * nightAmt;

  return max(hdr, vec3(0.0));
}

// ACES Filmic Cinema Tone Mapping (Hollywood / UE5 / RDR2 standard)
vec3 acesFilmic(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// 3-Layer Distant Mountain & Valley Horizon Silhouette for Cinema Scale
float ridgeProfile(float az, float freq, float phase, float baseH, float amp) {
  float h = sin(az * freq + phase) * 0.52
          + sin(az * (freq * 2.13) - phase * 1.4) * 0.26
          + cos(az * (freq * 4.71) + phase * 0.7) * 0.13
          + sin(az * (freq * 9.3) - 1.2) * 0.06
          + cos(az * (freq * 19.0) + 0.5) * 0.03;
  return baseH + h * amp;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);

  // Per-pixel perspective ray for true 4K optical gradient smoothness (zero blocky pixelation!)
  vec2 ndc = vec2((frag.x / uRes.x) * 2.0 - 1.0, 1.0 - (frag.y / uRes.y) * 2.0);
  float aspect = uRes.x / max(uRes.y, 1.0);
  float tanHalf = 0.64;

  float cy = cos(uYaw), sy = sin(uYaw);
  float cp = cos(uPitch), sp = sin(uPitch);
  vec3 fwd   = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 upVec = vec3(-sy * sp, cp, -cy * sp);

  vec3 rd = normalize(fwd + right * (ndc.x * aspect * tanHalf) + upVec * (ndc.y * tanHalf));

  // Sun vector from 24h clock + seasonal solar declination
  float hourAngle = ((uTimeOfDay - 6.0) / 24.0) * 6.2831853;
  float seasonalDecl = (uSeason < 0.5) ? 0.02
                     : ((uSeason < 1.5) ? 0.17
                     : ((uSeason < 2.5) ? -0.02 : -0.17));
  float arcScale = (uSeason < 0.5) ? 0.88
                 : ((uSeason < 1.5) ? 0.98
                 : ((uSeason < 2.5) ? 0.82 : 0.64));
  vec3 sunDir = normalize(vec3(cos(hourAngle) * 0.92, sin(hourAngle) * arcScale + seasonalDecl, 0.38));
  float isMorning = 1.0 - smoothstep(11.0, 13.0, uTimeOfDay);

  // Evaluate true linear-HDR physical atmosphere
  vec3 hdr = computePhysicalSkyHDR(rd, sunDir, uSeason, isMorning);

  // 3-Layer Distant Atmospheric Mountain Ridges (gives immediate cinema depth & aerial perspective)
  float az = atan(rd.x, rd.z);
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.012, 0.036);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  float nearH = ridgeProfile(az, 7.0, 4.1, -0.032, 0.020);

  bool isGround = false;
  float groundLayer = 0.0;
  vec3 horizHdr = computePhysicalSkyHDR(normalize(vec3(rd.x, 0.018, rd.z)), sunDir, uSeason, isMorning);

  if (rd.y < nearH) {
    isGround = true;
    groundLayer = 3.0;
    hdr = horizHdr * 0.065;
  } else if (rd.y < midH) {
    isGround = true;
    groundLayer = 2.0;
    float fade = smoothstep(midH - 0.025, midH, rd.y);
    hdr = mix(horizHdr * 0.16, horizHdr * 0.34, fade * 0.55);
  } else if (rd.y < farH) {
    isGround = true;
    groundLayer = 1.0;
    float fade = smoothstep(farH - 0.030, farH, rd.y);
    hdr = mix(horizHdr * 0.42, horizHdr * 0.68, fade * 0.65);
  }

  // Smooth cinema auto-exposure: keeps deep night moody & readable, noon luminous & rich
  float dayExp = smoothstep(-0.14, 0.25, sunDir.y);
  float exposure = mix(2.25, 0.88, dayExp);
  vec3 mapped = acesFilmic(hdr * exposure);

  // Subtle cinema S-curve contrast & gentle optical lens vignette
  mapped = mix(mapped, smoothstep(0.0, 1.0, mapped), 0.14);
  float vig = 1.0 - dot(ndc * vec2(0.55, 0.65), ndc * vec2(0.55, 0.65)) * 0.24;
  mapped *= clamp(vig, 0.78, 1.0);

  // sRGB gamma encoding
  vec3 srgb = pow(clamp(mapped, 0.0, 1.0), vec3(1.0 / 2.2));

  // --- Micro-Dense Pure-ASCII Cinema Weave ---
  // Razor-sharp microscopic ASCII glyphs woven directly into the 4K-smooth HDR film frame
  vec2 cellIdx = floor(frag / uCellPx);
  vec2 cellUv  = fract(frag / uCellPx);
  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float dither = (bayer4(cellIdx) - 0.5) * 0.095;
  float filmGrain = (hash21(cellIdx + fract(uTime * 0.25)) - 0.5) * 0.022;

  float glyphId;
  if (isGround) {
    // Ground ridges use denser structural ASCII glyphs (#, %, &, M, W) scaled by aerial distance
    float gLvl = clamp((groundLayer / 3.0) * 0.55 + lum * 0.45 + dither, 0.0, 0.999);
    glyphId = 8.0 + floor(gLvl * 7.0);
  } else {
    // Sky dome uses airy-to-luminous micro-ASCII ramp (., :, -, ~, =, +, *, x, %)
    float sLvl = clamp(lum * 1.10 + dither + filmGrain, 0.0, 0.999);
    glyphId = 1.0 + floor(sLvl * 9.0);
  }

  float stroke = sampleAtlas(glyphId, cellUv);
  // Cinema-grade glyph integration: preserves full 4K smoothness while every cell is unmistakably pure ASCII
  float weaveAmt = isGround ? (uAsciiMix * 1.25) : mix(uAsciiMix * 0.72, uAsciiMix * 1.15, smoothstep(0.04, 0.78, lum));
  vec3 bgCell = srgb * (isGround ? 0.74 : 0.86);
  vec3 fgCell = min(srgb * (isGround ? 1.24 : 1.16) + vec3(0.008), vec3(1.0));
  vec3 woven = mix(srgb, mix(bgCell, fgCell, stroke), clamp(weaveAmt, 0.0, 0.85));

  outColor = vec4(clamp(woven, 0.0, 1.0), 1.0);
}
`;

export function getSkyPhaseLabel(hours: number): string {
  const h = ((hours % 24) + 24) % 24;
  if (h >= 4.5 && h < 5.5) return 'PRE-DAWN';
  if (h >= 5.5 && h < 7.2) return 'SUNRISE';
  if (h >= 7.2 && h < 11.0) return 'MORNING';
  if (h >= 11.0 && h < 15.5) return 'HIGH NOON';
  if (h >= 15.5 && h < 17.0) return 'AFTERNOON';
  if (h >= 17.0 && h < 18.2) return 'GOLDEN HR';
  if (h >= 18.2 && h < 19.2) return 'SUNSET';
  if (h >= 19.2 && h < 20.3) return 'BLUE HOUR';
  return 'DEEP NIGHT';
}

export class SkyDomeLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private atlasTex: WebGLTexture;

  private uRes: WebGLUniformLocation | null;
  private uTime: WebGLUniformLocation | null;
  private uTimeOfDay: WebGLUniformLocation | null;
  private uSeason: WebGLUniformLocation | null;
  private uCellPx: WebGLUniformLocation | null;
  private uAsciiMix: WebGLUniformLocation | null;
  private uYaw: WebGLUniformLocation | null;
  private uPitch: WebGLUniformLocation | null;
  private uAtlas: WebGLUniformLocation | null;
  private uGlyphCount: WebGLUniformLocation | null;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private yaw = 1.44;
  private pitch = 0.13;

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onUpdate?: (s: SkyDomeState) => void;

  public state: SkyDomeState = {
    timeOfDay: 6.18, // Golden sunrise
    timeSpeed: 0.35,
    season: 0,
    density: 'cinema', // Default to Ultra-HD Cinema 4K micro-ASCII density
    phaseLabel: 'SUNRISE',
    fps: 60,
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: SkyDomeState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 is required for PIXELASCIILL Sky Lab');
    this.gl = gl;

    this.program = this.linkProgram(VS_SRC, FS_SRC);
    this.atlasTex = this.buildAtlasTexture();

    this.uRes = gl.getUniformLocation(this.program, 'uRes');
    this.uTime = gl.getUniformLocation(this.program, 'uTime');
    this.uTimeOfDay = gl.getUniformLocation(this.program, 'uTimeOfDay');
    this.uSeason = gl.getUniformLocation(this.program, 'uSeason');
    this.uCellPx = gl.getUniformLocation(this.program, 'uCellPx');
    this.uAsciiMix = gl.getUniformLocation(this.program, 'uAsciiMix');
    this.uYaw = gl.getUniformLocation(this.program, 'uYaw');
    this.uPitch = gl.getUniformLocation(this.program, 'uPitch');
    this.uAtlas = gl.getUniformLocation(this.program, 'uAtlas');
    this.uGlyphCount = gl.getUniformLocation(this.program, 'uGlyphCount');

    this.bindPointerLook();
  }

  private compileShader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const s = gl.createShader(type);
    if (!s) throw new Error('Shader alloc failed');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s) || 'Shader compile error';
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  }

  private linkProgram(vsSrc: string, fsSrc: string): WebGLProgram {
    const gl = this.gl;
    const vs = this.compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, fsSrc);
    const p = gl.createProgram();
    if (!p) throw new Error('Program alloc failed');
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p) || 'Program link error';
      gl.deleteProgram(p);
      throw new Error(log);
    }
    return p;
  }

  private buildAtlasTexture(): WebGLTexture {
    const gl = this.gl;
    const count = MICRO_ATLAS_3X5.length;
    const gw = 3;
    const gh = 5;
    const w = count * gw;
    const h = gh;
    const rgba = new Uint8Array(w * h * 4);
    for (let g = 0; g < count; ++g) {
      const rows = MICRO_ATLAS_3X5[g];
      for (let y = 0; y < gh; ++y) {
        const bits = rows[y];
        for (let x = 0; x < gw; ++x) {
          const on = ((bits >> (gw - 1 - x)) & 1) !== 0 ? 255 : 0;
          const idx = (y * w + g * gw + x) * 4;
          rgba[idx] = on;
          rgba[idx + 1] = on;
          rgba[idx + 2] = on;
          rgba[idx + 3] = 255;
        }
      }
    }
    const tex = gl.createTexture();
    if (!tex) throw new Error('Atlas texture alloc failed');
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    return tex;
  }

  private bindPointerLook(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastPx = e.clientX;
      this.lastPy = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPx;
      const dy = e.clientY - this.lastPy;
      this.lastPx = e.clientX;
      this.lastPy = e.clientY;
      this.yaw += dx * 0.0044;
      this.pitch = Math.max(-0.28, Math.min(1.42, this.pitch - dy * 0.0040));
    });
    const endDrag = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  public setTimePreset(hours: number): void {
    this.state.timeOfDay = ((hours % 24) + 24) % 24;
    this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    if (hours >= 4.5 && hours <= 8.0) {
      this.yaw = 1.44;
      this.pitch = 0.13;
    } else if (hours >= 16.5 && hours <= 20.0) {
      this.yaw = -1.44;
      this.pitch = 0.13;
    }
    this.onUpdate?.(this.state);
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    const tick = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private step(dt: number): void {
    this.elapsed += dt;
    if (this.state.timeSpeed > 0) {
      this.state.timeOfDay = (this.state.timeOfDay + dt * this.state.timeSpeed) % 24;
      this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    }

    this.fpsAccum += dt;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.35) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.onUpdate?.(this.state);
    }
  }

  private render(): void {
    // Unlock native high-DPI resolution (up to 2.5x) for razor-sharp Ultra-HD Cinema ASCII on mobile OLEDs
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    const gl = this.gl;
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);

    // Physical pixel cell dimensions:
    // cinema = 4x5 physical px (hyper-dense 4K movie weave)
    // ultra  = 5x7 physical px (crisp micro-ASCII)
    // dense  = 7x10 physical px (classic visible ASCII)
    let cellW = 4.0, cellH = 5.0, asciiMix = 0.44;
    if (this.state.density === 'ultra') {
      cellW = 5.0; cellH = 7.0; asciiMix = 0.54;
    } else if (this.state.density === 'dense') {
      cellW = 7.0; cellH = 10.0; asciiMix = 0.62;
    }

    gl.uniform2f(this.uRes, w, h);
    gl.uniform1f(this.uTime, this.elapsed);
    gl.uniform1f(this.uTimeOfDay, this.state.timeOfDay);
    gl.uniform1f(this.uSeason, this.state.season);
    gl.uniform2f(this.uCellPx, cellW, cellH);
    gl.uniform1f(this.uAsciiMix, asciiMix);
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, MICRO_ATLAS_3X5.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
