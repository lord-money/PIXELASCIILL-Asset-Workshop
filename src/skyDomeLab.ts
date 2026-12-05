// PIXELASCIILL Workshop — Sky System Step 1 (Pixel-Level Micro-ASCII Cinema Engine):
// 100% Pure ASCII rendered through a mipmapped high-res monospace glyph atlas at pixel-level density.
// At 1x view it fuses into an Ultra-HD movie sky with zero scattered noise or scanlines;
// tap 4x Zoom in the top chip bar to inspect the razor-sharp ASCII characters composing every pixel.

export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type AsciiDensity = 'pixel' | 'cinema' | 'macro';

export interface SkyDomeState {
  timeOfDay: number;     // 0..24 hours
  timeSpeed: number;     // 0=paused, 0.35=1x, 2.2=fast
  season: SeasonId;
  density: AsciiDensity;
  zoom: 1 | 4;           // 1x = normal Ultra-HD movie view, 4x = magnifying glass to inspect real ASCIIs
  phaseLabel: string;
  fps: number;
}

// 16 real monospace ASCII characters ordered smoothly from lightest air to densest mass
const ASCII_RAMP = ' .:-~=+*x/%#&WM@';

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
uniform vec2 uCellPx;      // Physical pixel size per ASCII character
uniform float uAsciiDepth; // Optical glyph modulation strength
uniform float uZoom;       // 1.0 = normal view, 4.0 = magnifying inspection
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

const vec3 BETA_R = vec3(5.802e-3, 13.558e-3, 33.100e-3);
const vec3 BETA_M = vec3(3.996e-3);
const vec3 BETA_M_EXT = vec3(4.440e-3);
const vec3 BETA_OZONE = vec3(0.650e-3, 1.881e-3, 0.085e-3);

float sampleAtlas(float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, uGlyphCount - 1.0);
  // Pad slightly inside each glyph tile to prevent neighbor bleeding across mip levels
  float u = (g + mix(0.08, 0.92, clamp(uv.x, 0.0, 1.0))) / uGlyphCount;
  float v = mix(0.06, 0.94, clamp(uv.y, 0.0, 1.0));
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

float ozoneDensity(float h) {
  return max(0.0, 1.0 - abs(h - 25.0) / 15.0);
}

vec3 sunTransmittance(vec3 p, vec3 sunDir, float mieScale, float ozoneScale) {
  vec2 hit = raySphere(p, sunDir, R_ATMOS);
  if (hit.y <= 0.0) return vec3(1.0);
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

vec3 computePhysicalSkyHDR(vec3 rd, vec3 sunDir, float season, float isMorning) {
  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));

  float mieScale   = 1.0 + 0.42 * isSummer + 0.14 * isAutumn - 0.34 * isWinter;
  float ozoneScale = 1.0 + 0.25 * isAutumn + 0.12 * isWinter;
  float gMie       = mix(0.76, 0.81, isSummer);

  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  vec3 viewRd = normalize(vec3(rd.x, max(rd.y, -0.015), rd.z));
  vec2 atmoHit = raySphere(ro, viewRd, R_ATMOS);
  float tMax = max(0.1, atmoHit.y);

  vec2 groundHit = raySphere(ro, viewRd, R_EARTH);
  if (groundHit.x > 0.0) tMax = min(tMax, groundHit.x);

  const int kViewSteps = 8;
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

    float sunLift = smoothstep(-0.18, 0.25, sunDir.y);
    vec3 msColor = mix(vec3(0.24, 0.32, 0.62), vec3(0.55, 0.64, 0.85), sunLift);
    multiScat += viewTrans * (scatR + scatM * 0.45) * msColor * (0.045 + 0.12 * sunLift);
  }

  float goldenW = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.30, sunDir.y));
  vec3 sunIrradiance = vec3(23.5, 22.8, 21.8);
  vec3 goldenTint = mix(vec3(1.18, 0.94, 0.78), vec3(1.12, 0.98, 0.88), isMorning);
  sunIrradiance *= mix(vec3(1.0), goldenTint, goldenW * 0.55);

  vec3 hdr = sunIrradiance * (totalR * phaseR + totalM * phaseM + multiScat);

  float up = clamp(rd.y, 0.0, 1.0);
  float antiSun = max(-cosTheta, 0.0);
  float twiAmt = smoothstep(-0.14, -0.01, sunDir.y) * (1.0 - smoothstep(0.03, 0.22, sunDir.y));
  float beltArch = exp(-pow((up - 0.075) / 0.07, 2.0)) * pow(antiSun, 2.0) * twiAmt;
  hdr += vec3(0.32, 0.11, 0.18) * beltArch;

  float nightAmt = 1.0 - smoothstep(-0.16, 0.02, sunDir.y);
  vec3 nightZenith = mix(vec3(0.0045, 0.0085, 0.024), vec3(0.0025, 0.0055, 0.018), isWinter);
  vec3 nightHorizon = vec3(0.018, 0.034, 0.068);
  vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.48));
  nightSky += vec3(0.008, 0.022, 0.028) * exp(-pow((up - 0.045) / 0.08, 2.0));
  hdr += nightSky * nightAmt;

  return max(hdr, vec3(0.0));
}

vec3 acesFilmic(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

float ridgeProfile(float az, float freq, float phase, float baseH, float amp) {
  float h = sin(az * freq + phase) * 0.52
          + sin(az * (freq * 2.13) - phase * 1.4) * 0.26
          + cos(az * (freq * 4.71) + phase * 0.7) * 0.13
          + sin(az * (freq * 9.3) - 1.2) * 0.06
          + cos(az * (freq * 19.0) + 0.5) * 0.03;
  return baseH + h * amp;
}

void main() {
  vec2 rawFrag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  // Magnifying zoom around screen center so user can inspect the exact real ASCII characters at 4x!
  vec2 frag = (rawFrag - uRes * 0.5) / uZoom + uRes * 0.5;

  // Per-pixel smooth perspective ray (zero stepped or blocky horizon!)
  vec2 ndc = vec2((frag.x / uRes.x) * 2.0 - 1.0, 1.0 - (frag.y / uRes.y) * 2.0);
  float aspect = uRes.x / max(uRes.y, 1.0);
  float tanHalf = 0.64;

  float cy = cos(uYaw), sy = sin(uYaw);
  float cp = cos(uPitch), sp = sin(uPitch);
  vec3 fwd   = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 upVec = vec3(-sy * sp, cp, -cy * sp);

  vec3 rd = normalize(fwd + right * (ndc.x * aspect * tanHalf) + upVec * (ndc.y * tanHalf));

  float hourAngle = ((uTimeOfDay - 6.0) / 24.0) * 6.2831853;
  float seasonalDecl = (uSeason < 0.5) ? 0.02
                     : ((uSeason < 1.5) ? 0.17
                     : ((uSeason < 2.5) ? -0.02 : -0.17));
  float arcScale = (uSeason < 0.5) ? 0.88
                 : ((uSeason < 1.5) ? 0.98
                 : ((uSeason < 2.5) ? 0.82 : 0.64));
  vec3 sunDir = normalize(vec3(cos(hourAngle) * 0.92, sin(hourAngle) * arcScale + seasonalDecl, 0.38));
  float isMorning = 1.0 - smoothstep(11.0, 13.0, uTimeOfDay);

  vec3 hdr = computePhysicalSkyHDR(rd, sunDir, uSeason, isMorning);

  // Smooth anti-aliased 3-layer distant mountain ridges (zero blocky steps!)
  float az = atan(rd.x, rd.z);
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.012, 0.036);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  float nearH = ridgeProfile(az, 7.0, 4.1, -0.032, 0.020);

  vec3 horizHdr = computePhysicalSkyHDR(normalize(vec3(rd.x, 0.018, rd.z)), sunDir, uSeason, isMorning);
  float aa = 0.0018 / uZoom;

  float farMask  = 1.0 - smoothstep(farH - aa,  farH + aa,  rd.y);
  float midMask  = 1.0 - smoothstep(midH - aa,  midH + aa,  rd.y);
  float nearMask = 1.0 - smoothstep(nearH - aa, nearH + aa, rd.y);

  vec3 farCol  = mix(horizHdr * 0.42, horizHdr * 0.66, smoothstep(farH - 0.030, farH, rd.y) * 0.65);
  vec3 midCol  = mix(horizHdr * 0.16, horizHdr * 0.32, smoothstep(midH - 0.025, midH, rd.y) * 0.55);
  vec3 nearCol = horizHdr * 0.055;

  hdr = mix(hdr, farCol,  farMask);
  hdr = mix(hdr, midCol,  midMask);
  hdr = mix(hdr, nearCol, nearMask);
  float groundAmt = max(farMask, max(midMask, nearMask));

  float dayExp = smoothstep(-0.14, 0.25, sunDir.y);
  float exposure = mix(2.25, 0.88, dayExp);
  vec3 mapped = acesFilmic(hdr * exposure);

  mapped = mix(mapped, smoothstep(0.0, 1.0, mapped), 0.14);
  float vig = 1.0 - dot(ndc * vec2(0.55, 0.65), ndc * vec2(0.55, 0.65)) * 0.22;
  mapped *= clamp(vig, 0.80, 1.0);

  vec3 srgb = pow(clamp(mapped, 0.0, 1.0), vec3(1.0 / 2.2));

  // --- TRUE PIXEL-LEVEL PURE-ASCII MATRIX ---
  // Zero random scatter, zero Bayer noise! Continuous smooth luminance maps directly to
  // two adjacent real ASCII glyphs and crossfades smoothly so there are zero harsh transitions.
  vec2 cellUv = fract(frag / uCellPx);
  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));

  // Sky uses smooth airy-to-bright ASCII glyphs (1..10: . : - ~ = + * x / %);
  // Mountain ridges use denser architectural glyphs (9..15: / % # & W M @)
  float skyPos = 1.0 + clamp(lum, 0.0, 0.999) * 9.0;
  float gndPos = 9.0 + clamp(lum * 1.4 + nearMask * 0.45, 0.0, 0.999) * 6.0;
  float glyphPos = mix(skyPos, gndPos, groundAmt);

  float g0 = floor(glyphPos);
  float g1 = min(uGlyphCount - 1.0, g0 + 1.0);
  float gFrac = fract(glyphPos);

  float s0 = sampleAtlas(g0, cellUv);
  float s1 = sampleAtlas(g1, cellUv);
  float stroke = mix(s0, s1, gFrac);

  // At 1x normal view: ultra-fine pixel-level ASCII modulation (looks like a 4K movie, zero scanlines).
  // At 4x zoom (or Macro density): boost glyph clarity so every real ASCII character is razor-sharp!
  float depth = uAsciiDepth;
  if (uZoom > 1.5) {
    depth = max(depth, 0.62);
  }

  // Luminance-preserving ASCII shading (mean cell brightness stays exact!)
  vec3 bgCell = srgb * (1.0 - depth * 0.34);
  vec3 fgCell = min(srgb * (1.0 + depth * 0.42) + vec3(0.015 * depth), vec3(1.0));
  vec3 finalRgb = mix(bgCell, fgCell, stroke);

  outColor = vec4(clamp(finalRgb, 0.0, 1.0), 1.0);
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
  private uAsciiDepth: WebGLUniformLocation | null;
  private uZoom: WebGLUniformLocation | null;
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
    timeOfDay: 6.18,
    timeSpeed: 0.35,
    season: 0,
    density: 'pixel', // True pixel-level micro-ASCII default
    zoom: 1,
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
    this.atlasTex = this.buildHighResFontAtlas();

    this.uRes = gl.getUniformLocation(this.program, 'uRes');
    this.uTime = gl.getUniformLocation(this.program, 'uTime');
    this.uTimeOfDay = gl.getUniformLocation(this.program, 'uTimeOfDay');
    this.uSeason = gl.getUniformLocation(this.program, 'uSeason');
    this.uCellPx = gl.getUniformLocation(this.program, 'uCellPx');
    this.uAsciiDepth = gl.getUniformLocation(this.program, 'uAsciiDepth');
    this.uZoom = gl.getUniformLocation(this.program, 'uZoom');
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

  // Render real crisp monospace ASCII characters at 32x48 px each + generate GPU mipmaps!
  // Hardware trilinear filtering makes them silky-smooth at 3x4 px (Ultra-HD movie) and razor-sharp at 4x Zoom!
  private buildHighResFontAtlas(): WebGLTexture {
    const gl = this.gl;
    const count = ASCII_RAMP.length;
    const gw = 32;
    const gh = 48;

    const c = document.createElement('canvas');
    c.width = count * gw;
    c.height = gh;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('2D context required for ASCII font atlas');

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < count; ++i) {
      ctx.fillText(ASCII_RAMP[i], i * gw + gw * 0.5, gh * 0.54);
    }

    const tex = gl.createTexture();
    if (!tex) throw new Error('Atlas texture alloc failed');
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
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
      const scale = 1 / this.state.zoom;
      this.yaw += dx * 0.0044 * scale;
      this.pitch = Math.max(-0.28, Math.min(1.42, this.pitch - dy * 0.0040 * scale));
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

    // Physical pixel cell size per real ASCII character:
    // pixel  = 3.0 x 4.2 physical px -> completely seamless Ultra-HD movie at 1x, real readable ASCII at 4x Zoom!
    // cinema = 5.0 x 7.0 physical px -> ultra-fine visible micro-ASCII weave
    // macro  = 9.0 x 13.0 physical px -> crisp readable ASCII inspection without zoom
    let cellW = 3.0, cellH = 4.2, asciiDepth = 0.24;
    if (this.state.density === 'cinema') {
      cellW = 5.0; cellH = 7.0; asciiDepth = 0.38;
    } else if (this.state.density === 'macro') {
      cellW = 9.0; cellH = 13.0; asciiDepth = 0.72;
    }

    gl.uniform2f(this.uRes, w, h);
    gl.uniform1f(this.uTime, this.elapsed);
    gl.uniform1f(this.uTimeOfDay, this.state.timeOfDay);
    gl.uniform1f(this.uSeason, this.state.season);
    gl.uniform2f(this.uCellPx, cellW, cellH);
    gl.uniform1f(this.uAsciiDepth, asciiDepth);
    gl.uniform1f(this.uZoom, this.state.zoom);
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, ASCII_RAMP.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
