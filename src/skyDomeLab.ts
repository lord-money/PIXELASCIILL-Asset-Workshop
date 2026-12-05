// PIXELASCIILL Workshop — Sky System Step 1:
// Base Sky Dome & 24-Hour Light Cycle (Pure WebGL2 / GLSL ES 3.00)
// Ultra-dense pure-ASCII physical atmospheric scattering (Rayleigh + Mie + Belt of Venus + Airglow)
// across Pre-Dawn, Sunrise, Morning, High Noon, Golden Hour, Sunset, Blue Hour, Deep Night, & 4 Seasons.

export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type AsciiDensity = 'dense' | 'ultra';

export interface SkyDomeState {
  timeOfDay: number;     // 0..24 hours
  timeSpeed: number;     // 0=paused, 0.35=1x calm, 2.2=fast timelapse
  season: SeasonId;
  density: AsciiDensity;
  phaseLabel: string;
  fps: number;
}

// High-precision 16-glyph 5x7 pure-ASCII atmospheric luminance ramp
// 0:' ' 1:'.' 2:':' 3:'-' 4:'~' 5:'=' 6:'+' 7:'*'
// 8:'x' 9:'%' 10:'#' 11:'&' 12:'W' 13:'M' 14:'@' 15:'|'
const SKY_ATLAS_GLYPHS: readonly (readonly number[])[] = [
  [ 0,  0,  0,  0,  0,  0,  0], // 0  ' '
  [ 0,  0,  0,  0,  0,  4,  0], // 1  '.'
  [ 0,  4,  0,  0,  0,  4,  0], // 2  ':'
  [ 0,  0,  0, 14,  0,  0,  0], // 3  '-'
  [ 0,  0, 10, 21,  0,  0,  0], // 4  '~'
  [ 0,  0, 31,  0, 31,  0,  0], // 5  '='
  [ 0,  4,  4, 31,  4,  4,  0], // 6  '+'
  [ 0, 21, 14, 31, 14, 21,  0], // 7  '*'
  [ 0,  0, 17, 10,  4, 10, 17], // 8  'x'
  [25, 25,  2,  4,  8, 19, 19], // 9  '%'
  [10, 10, 31, 10, 31, 10, 10], // 10 '#'
  [12, 18, 20,  8, 21, 18, 13], // 11 '&'
  [17, 17, 17, 21, 21, 27, 17], // 12 'W'
  [17, 27, 21, 21, 17, 17, 17], // 13 'M'
  [14, 17, 23, 21, 23, 16, 14], // 14 '@'
  [ 4,  4,  4,  4,  4,  4,  4], // 15 '|'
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
uniform float uCellH;      // ASCII cell height in pixels (smaller = denser)
uniform float uYaw;
uniform float uPitch;
uniform sampler2D uAtlas;
uniform float uGlyphCount;

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// 4x4 ordered Bayer matrix for silky smooth ASCII luminance transitions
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
  float u = (g + clamp(uv.x, 0.02, 0.98)) / uGlyphCount;
  float v = clamp(uv.y, 0.02, 0.98);
  return texture(uAtlas, vec2(u, v)).r;
}

// Subtle dark horizon silhouette so 360-degree sky dome inspection feels grounded
float horizonSilhouette(float az) {
  float h = sin(az * 2.0 + 0.4) * 0.014
          + sin(az * 5.0 - 1.1) * 0.008
          + cos(az * 11.0 + 2.3) * 0.004
          + sin(az * 23.0) * 0.0018;
  return -0.018 + h;
}

// Physical 24-Hour Atmospheric Sky Dome (Rayleigh + Mie + Golden Hour + Belt of Venus + Blue Hour + Night Airglow)
vec3 evaluateSkyDome(vec3 rd, vec3 sunDir, float season, float isMorning) {
  float up = clamp(rd.y, 0.0, 1.0);
  float sunY = sunDir.y;

  float dayAmt     = smoothstep(-0.04, 0.24, sunY);
  float highNoon   = smoothstep(0.28, 0.78, sunY);
  float twilight   = smoothstep(-0.22, -0.02, sunY) * (1.0 - smoothstep(0.02, 0.20, sunY));
  float golden     = smoothstep(-0.08, 0.06, sunY) * (1.0 - smoothstep(0.10, 0.34, sunY));
  float blueHour   = smoothstep(-0.18, -0.06, sunY) * (1.0 - smoothstep(-0.02, 0.08, sunY));
  float nightAmt   = 1.0 - smoothstep(-0.14, 0.04, sunY);

  float isSpring = 1.0 - smoothstep(0.0, 1.0, abs(season - 0.0));
  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));

  vec3 noonZenith = vec3(0.07, 0.30, 0.78) * isSpring
                  + vec3(0.05, 0.26, 0.76) * isSummer
                  + vec3(0.09, 0.28, 0.70) * isAutumn
                  + vec3(0.14, 0.33, 0.62) * isWinter;

  vec3 noonHorizon = vec3(0.56, 0.80, 0.96) * isSpring
                   + vec3(0.62, 0.82, 0.95) * isSummer
                   + vec3(0.60, 0.76, 0.90) * isAutumn
                   + vec3(0.68, 0.78, 0.88) * isWinter;

  noonZenith = mix(noonZenith * 1.06, noonZenith * 0.92, highNoon);

  vec3 dawnHorizon   = vec3(0.98, 0.62, 0.42);
  vec3 sunsetHorizon = vec3(0.99, 0.44, 0.18);
  vec3 goldHorizon   = mix(sunsetHorizon, dawnHorizon, isMorning);
  goldHorizon        = mix(goldHorizon, vec3(1.00, 0.40, 0.20), isAutumn * 0.35);

  vec3 goldZenith    = mix(vec3(0.14, 0.16, 0.44), vec3(0.18, 0.14, 0.42), isMorning);

  vec3 blueZenith    = vec3(0.03, 0.06, 0.19);
  vec3 blueHorizon   = vec3(0.16, 0.24, 0.42);

  vec3 nightZenith   = vec3(0.010, 0.016, 0.040);
  vec3 nightHorizon  = vec3(0.032, 0.052, 0.105);
  nightZenith        = mix(nightZenith, vec3(0.006, 0.010, 0.028), isWinter);

  vec3 zenith  = mix(nightZenith, noonZenith, dayAmt);
  vec3 horizon = mix(nightHorizon, noonHorizon, dayAmt);

  zenith  = mix(zenith,  blueZenith,  blueHour * 0.75);
  horizon = mix(horizon, blueHorizon, blueHour * 0.65);

  zenith  = mix(zenith,  goldZenith,  golden * 0.72 + twilight * 0.35);
  horizon = mix(horizon, goldHorizon, golden * 0.88 + twilight * 0.42);

  float rayleighCurve = pow(up, mix(0.46, 0.58, dayAmt));
  vec3 col = mix(horizon, zenith, rayleighCurve);

  float midBand = exp(-pow((up - 0.18) / 0.17, 2.0));
  vec3 midTint = mix(vec3(0.76, 0.30, 0.44), vec3(0.82, 0.38, 0.56), isMorning);
  col = mix(col, midTint, midBand * (golden * 0.34 + twilight * 0.24));

  // Sunward Mie forward-scattering glow
  float sunDot = dot(rd, sunDir);
  float mieBroad = pow(max(sunDot, 0.0), 4.0);
  float mieTight = pow(max(sunDot, 0.0), 18.0);
  vec3 mieDayCol  = vec3(0.95, 0.96, 0.92);
  vec3 mieGoldCol = mix(vec3(1.00, 0.48, 0.16), vec3(1.00, 0.62, 0.34), isMorning);
  vec3 mieCol = mix(mieDayCol, mieGoldCol, clamp(golden * 1.15 + twilight * 0.9, 0.0, 1.0));

  float horizonWeight = 1.0 - smoothstep(0.0, 0.65, up);
  col += mieCol * mieBroad * (0.14 * dayAmt + 0.42 * golden + 0.24 * twilight) * (0.45 + 0.55 * horizonWeight);
  col += mieCol * mieTight * (0.18 * dayAmt + 0.38 * golden + 0.16 * twilight);

  // Authentic Belt of Venus + rising indigo Earth's Shadow on the anti-solar horizon
  float antiSun = max(-sunDot, 0.0);
  float beltArch = exp(-pow((up - 0.085) / 0.075, 2.0)) * pow(antiSun, 2.2);
  float earthShadow = (1.0 - smoothstep(0.0, 0.075, up)) * pow(antiSun, 1.8);
  float antiAmt = golden * 0.85 + blueHour * 0.65;
  col = mix(col, vec3(0.84, 0.46, 0.56), beltArch * antiAmt * 0.46);
  col = mix(col, vec3(0.09, 0.12, 0.24), earthShadow * antiAmt * 0.52);

  // Subtle night horizon airglow
  float airglow = exp(-pow((up - 0.05) / 0.09, 2.0)) * nightAmt;
  col += vec3(0.020, 0.042, 0.058) * airglow;

  // Horizon atmospheric haze veil
  float hazeAmt = exp(-up * mix(11.0, 7.5, isSummer)) * (0.16 + 0.14 * dayAmt) * (1.0 - isWinter * 0.35);
  col = mix(col, horizon * 1.06, clamp(hazeAmt, 0.0, 0.32));

  return clamp(col, 0.0, 1.0);
}

void main() {
  float cellH = clamp(uCellH, 5.0, 12.0);
  float cellW = max(4.0, floor(cellH * 0.68));
  vec2 cellPx = vec2(cellW, cellH);

  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cellIdx = floor(frag / cellPx);
  vec2 cellUv = fract(frag / cellPx);
  vec2 cellCenter = (cellIdx + 0.5) * cellPx;

  vec2 ndc = vec2((cellCenter.x / uRes.x) * 2.0 - 1.0, 1.0 - (cellCenter.y / uRes.y) * 2.0);
  float aspect = uRes.x / max(uRes.y, 1.0);
  float tanHalf = 0.66;

  float cy = cos(uYaw), sy = sin(uYaw);
  float cp = cos(uPitch), sp = sin(uPitch);
  vec3 fwd   = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 upVec = vec3(-sy * sp, cp, -cy * sp);

  vec3 rd = normalize(fwd + right * (ndc.x * aspect * tanHalf) + upVec * (ndc.y * tanHalf));

  float hourAngle = ((uTimeOfDay - 6.0) / 24.0) * 6.2831853;
  float seasonalDecl = (uSeason < 0.5) ? 0.02
                     : ((uSeason < 1.5) ? 0.16
                     : ((uSeason < 2.5) ? -0.02 : -0.16));
  float arcScale = (uSeason < 0.5) ? 0.88
                 : ((uSeason < 1.5) ? 0.98
                 : ((uSeason < 2.5) ? 0.82 : 0.64));
  vec3 sunDir = normalize(vec3(cos(hourAngle) * 0.92, sin(hourAngle) * arcScale + seasonalDecl, 0.38));
  float isMorning = 1.0 - smoothstep(11.0, 13.0, uTimeOfDay);

  float az = atan(rd.x, rd.z);
  float hLine = horizonSilhouette(az);
  bool isGround = rd.y < hLine;

  vec3 skyAtHorizon = evaluateSkyDome(normalize(vec3(rd.x, 0.015, rd.z)), sunDir, uSeason, isMorning);
  vec3 baseCol;
  float glyphId;
  float asciiMix;

  if (isGround) {
    float depthBelow = clamp((hLine - rd.y) * 6.0, 0.0, 1.0);
    vec3 groundTint = mix(skyAtHorizon * 0.24, vec3(0.018, 0.024, 0.032), depthBelow * 0.72);
    float dither = bayer4(cellIdx);
    float lum = dot(groundTint, vec3(0.299, 0.587, 0.114));
    float gSel = hash21(cellIdx);
    glyphId = (depthBelow < 0.18) ? ((gSel > 0.5) ? 4.0 : 2.0)
                                  : ((lum + dither * 0.08 > 0.10) ? 10.0 : 9.0);
    baseCol = groundTint;
    asciiMix = 0.55;
  } else {
    baseCol = evaluateSkyDome(rd, sunDir, uSeason, isMorning);
    float lum = dot(baseCol, vec3(0.299, 0.587, 0.114));
    float dither = (bayer4(cellIdx) - 0.5) * 0.11;
    float microShimmer = (hash21(cellIdx) - 0.5) * 0.035;
    float level = clamp(lum * 1.12 + dither + microShimmer, 0.0, 0.999);
    float rampIdx = floor(level * 8.0);
    glyphId = 1.0 + clamp(rampIdx, 0.0, 8.0);
    asciiMix = mix(0.32, 0.52, smoothstep(0.05, 0.75, lum));
  }

  float stroke = sampleAtlas(glyphId, cellUv);
  vec3 bgShade = baseCol * (isGround ? 0.62 : 0.80);
  vec3 fgShade = min(baseCol * (isGround ? 1.28 : 1.18) + vec3(0.012), vec3(1.0));
  vec3 asciiCol = mix(bgShade, fgShade, stroke);
  vec3 finalRgb = mix(baseCol, asciiCol, asciiMix);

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
  private uCellH: WebGLUniformLocation | null;
  private uYaw: WebGLUniformLocation | null;
  private uPitch: WebGLUniformLocation | null;
  private uAtlas: WebGLUniformLocation | null;
  private uGlyphCount: WebGLUniformLocation | null;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private yaw = 1.42;
  private pitch = 0.14;

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onUpdate?: (s: SkyDomeState) => void;

  public state: SkyDomeState = {
    timeOfDay: 6.15,
    timeSpeed: 0.35,
    season: 0,
    density: 'ultra',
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
    this.uCellH = gl.getUniformLocation(this.program, 'uCellH');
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
    const count = SKY_ATLAS_GLYPHS.length;
    const w = count * 5;
    const h = 7;
    const rgba = new Uint8Array(w * h * 4);
    for (let g = 0; g < count; ++g) {
      const rows = SKY_ATLAS_GLYPHS[g];
      for (let y = 0; y < 7; ++y) {
        const bits = rows[y];
        for (let x = 0; x < 5; ++x) {
          const on = ((bits >> (4 - x)) & 1) !== 0 ? 255 : 0;
          const idx = (y * w + g * 5 + x) * 4;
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
      this.yaw += dx * 0.0046;
      this.pitch = Math.max(-0.35, Math.min(1.42, this.pitch - dy * 0.0042));
    });
    const endDrag = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  public setTimePreset(hours: number): void {
    this.state.timeOfDay = ((hours % 24) + 24) % 24;
    this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    if (hours >= 4.5 && hours <= 8.0) {
      this.yaw = 1.45;
      this.pitch = 0.14;
    } else if (hours >= 16.5 && hours <= 20.0) {
      this.yaw = -1.45;
      this.pitch = 0.14;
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

    const cellH = this.state.density === 'ultra'
      ? Math.max(5.0, Math.min(8.0, Math.floor(h / 155)))
      : Math.max(8.0, Math.min(11.0, Math.floor(h / 105)));

    gl.uniform2f(this.uRes, w, h);
    gl.uniform1f(this.uTime, this.elapsed);
    gl.uniform1f(this.uTimeOfDay, this.state.timeOfDay);
    gl.uniform1f(this.uSeason, this.state.season);
    gl.uniform1f(this.uCellH, cellH);
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, SKY_ATLAS_GLYPHS.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
