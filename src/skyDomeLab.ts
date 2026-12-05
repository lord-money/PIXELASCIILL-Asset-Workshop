// PIXELASCIILL Workshop — Sky System Step 2C: Celestial Bodies — Night Sky & Deep Space
// Builds directly on approved Step 1 (Physical Sky Dome) + Step 2A (The Sun) + Step 2B (The Moon):
//   + 3-Layer 3D-Spherical Multi-Magnitude Starfield (zero pole pinching, O/B/A/F/G/K/M blackbody colors,
//     horizon scintillation twinkle, subtle diffraction glint on hero stars, physical horizon extinction)
//   + Sweeping Milky Way Galactic Band (Sagittarius warm core, silver star clouds, Great Rift dark dust lanes,
//     realistic Full-Moon washout vs crisp New-Moon / Winter brilliance)
//   + Periodic + On-Demand Shooting Stars (Meteors with incandescent cyan-white head & tapering amber trail)
//   + Sidereal sky rotation & true lunar-disc occlusion of background stars/Milky Way/meteors
//   + 100% Pure Mipmapped Pixel-Level ASCII (60 FPS mobile, AgX tone mapping, IGN debanding)

export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type AsciiDensity = 'pixel' | 'cinema' | 'macro';

export interface SkyDomeState {
  timeOfDay: number;     // 0..24 hours
  timeSpeed: number;     // 0=paused, 0.20=1x, 2.2=fast
  season: SeasonId;
  density: AsciiDensity;
  zoom: 1 | 4;
  godRays: boolean;
  moonPhase: number;     // 0=New, 0.13=Crescent, 0.25=Half, 0.38=Gibbous, 0.5=Full, 0.78=Waning
  lunarHalo: boolean;
  milkyWay: boolean;
  phaseLabel: string;
  fps: number;
}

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
uniform float uTimeOfDay;
uniform float uSeason;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform float uZoom;
uniform float uGodRays;
uniform float uMoonPhase;
uniform float uLunarHalo;
uniform float uMilkyWay;   // 1.0 = enabled, 0.0 = disabled
uniform float uMeteorAge;  // 0..1 when user-triggered meteor is active, <0 otherwise
uniform vec3 uMeteorStart; // Unit sphere start dir of triggered meteor
uniform vec3 uMeteorEnd;   // Unit sphere end dir of triggered meteor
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

float interleavedGradientNoise(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

float triangularIGN(vec2 p) {
  float n = interleavedGradientNoise(p);
  return (n < 0.5) ? (sqrt(2.0 * n) - 1.0) : (1.0 - sqrt(2.0 - 2.0 * n));
}

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), u.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), u.x), u.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), u.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), u.x), u.y),
    u.z
  );
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; ++i) {
    v += a * noise3(p);
    p = p * 2.07 + vec3(13.1, 7.7, 5.3);
    a *= 0.5;
  }
  return v;
}

float sampleAtlas(float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, uGlyphCount - 1.0);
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

  const int kSunSteps = 3;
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

float ridgeProfile(float az, float freq, float phase, float baseH, float amp) {
  float h = sin(az * freq + phase) * 0.54
          + sin(az * (freq * 2.13) - phase * 1.4) * 0.27
          + cos(az * (freq * 4.71) + phase * 0.7) * 0.13
          + sin(az * (freq * 9.3) - 1.2) * 0.06;
  return baseH + h * amp;
}

float maxMountainHeight(float az) {
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.012, 0.036);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  return max(farH, midH);
}

vec3 computeMoonDir(float timeOfDay, float season) {
  float hourAngle = ((timeOfDay - 6.0) / 24.0) * 6.2831853 + PI;
  float decl = (season < 0.5) ? 0.06
             : ((season < 1.5) ? -0.08
             : ((season < 2.5) ? 0.08 : 0.18));
  float arcScale = (season < 0.5) ? 0.82
                 : ((season < 1.5) ? 0.68
                 : ((season < 2.5) ? 0.86 : 0.94));
  return normalize(vec3(cos(hourAngle) * 0.90, sin(hourAngle) * arcScale + decl, 0.42));
}

float moonIllumFraction(float phase) {
  return 0.5 - 0.5 * cos(phase * 6.2831853);
}

vec3 computePhysicalSkyHDR(vec3 rd, vec3 sunDir, vec3 moonDir, float moonIllum, float season, float isMorning) {
  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));

  float mieScale   = 0.92 + 0.36 * isSummer + 0.14 * isAutumn - 0.30 * isWinter;
  float ozoneScale = 1.05 + 0.28 * isAutumn + 0.14 * isWinter;
  float gMie       = mix(0.76, 0.82, isSummer);

  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  vec3 viewRd = normalize(vec3(rd.x, max(rd.y, -0.015), rd.z));
  vec2 atmoHit = raySphere(ro, viewRd, R_ATMOS);
  float tMax = max(0.1, atmoHit.y);

  vec2 groundHit = raySphere(ro, viewRd, R_EARTH);
  if (groundHit.x > 0.0) tMax = min(tMax, groundHit.x);

  const int kViewSteps = 6;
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
    vec3 msColor = mix(vec3(0.20, 0.28, 0.64), vec3(0.48, 0.60, 0.88), sunLift);
    multiScat += viewTrans * (scatR + scatM * 0.40) * msColor * (0.044 + 0.115 * sunLift);
  }

  float goldenW = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.30, sunDir.y));
  vec3 sunIrradiance = vec3(24.0, 23.2, 22.2);
  vec3 goldenTint = mix(vec3(1.22, 0.90, 0.72), vec3(1.14, 0.96, 0.84), isMorning);
  sunIrradiance *= mix(vec3(1.0), goldenTint, goldenW * 0.60);

  vec3 hdr = sunIrradiance * (totalR * phaseR + totalM * phaseM + multiScat);

  float up = clamp(rd.y, 0.0, 1.0);
  float antiSun = max(-cosTheta, 0.0);
  float twiAmt = smoothstep(-0.14, -0.01, sunDir.y) * (1.0 - smoothstep(0.03, 0.22, sunDir.y));
  float beltArch = exp(-pow((up - 0.075) / 0.07, 2.0)) * pow(antiSun, 2.0) * twiAmt;
  hdr += vec3(0.36, 0.12, 0.20) * beltArch;

  float nightAmt = 1.0 - smoothstep(-0.16, 0.02, sunDir.y);
  float moonUp = smoothstep(-0.04, 0.22, moonDir.y);
  float moonPower = moonIllum * moonUp;
  float moonCos = max(dot(viewRd, moonDir), 0.0);

  vec3 nightZenith = mix(vec3(0.0007, 0.0014, 0.0048), vec3(0.0004, 0.0009, 0.0034), isWinter);
  vec3 nightHorizon = vec3(0.0036, 0.0074, 0.0165);

  vec3 moonRayleigh = mix(vec3(0.0048, 0.0092, 0.0195), vec3(0.0014, 0.0032, 0.0082), pow(up, 0.52));
  vec3 moonScatter = vec3(0.0085, 0.0135, 0.0240) * pow(moonCos, 6.0) * (0.45 + 0.55 * (1.0 - up));

  vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.46));
  nightSky += (moonRayleigh + moonScatter) * moonPower;
  nightSky += vec3(0.0012, 0.0036, 0.0052) * exp(-pow((up - 0.045) / 0.08, 2.0));
  hdr += nightSky * nightAmt;

  return max(hdr, vec3(0.0));
}

// --- STEP 2A: THE SUN ---
struct SunContribution {
  vec3 discAndCorona;
  vec3 skyGodRays;
  vec3 ridgeBloom;
  float coreMask;
};

SunContribution evaluateSun(vec3 rd, vec3 sunDir, float season, float time, float raysEnabled) {
  SunContribution outSun;
  outSun.discAndCorona = vec3(0.0);
  outSun.skyGodRays = vec3(0.0);
  outSun.ridgeBloom = vec3(0.0);
  outSun.coreMask = 0.0;

  if (sunDir.y < -0.08) return outSun;

  float cosAngle = clamp(dot(rd, sunDir), -1.0, 1.0);
  if (cosAngle < 0.45) return outSun;

  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
  float mieScale   = 0.92 + 0.36 * isSummer + 0.14 * isAutumn - 0.30 * isWinter;
  float ozoneScale = 1.05 + 0.28 * isAutumn + 0.14 * isWinter;

  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  vec3 clampedSun = normalize(vec3(sunDir.x, max(sunDir.y, 0.005), sunDir.z));
  vec3 sunTrans = sunTransmittance(ro, clampedSun, mieScale, ozoneScale);

  float horizonLow = 1.0 - smoothstep(0.0, 0.24, sunDir.y);
  vec3 coreHue = mix(vec3(1.00, 0.98, 0.94), vec3(1.00, 0.62, 0.22), horizonLow * 0.78);
  vec3 rimHue  = mix(vec3(1.00, 0.90, 0.68), vec3(1.00, 0.34, 0.06), horizonLow * 0.92);
  vec3 solarLight = max(sunTrans, vec3(0.14, 0.045, 0.012) * smoothstep(-0.04, 0.05, sunDir.y));

  vec3 sunRight = normalize(cross(vec3(0.0, 1.0, 0.0), sunDir));
  vec3 sunUp    = cross(sunDir, sunRight);
  vec3 delta    = rd - sunDir;
  float dx = dot(delta, sunRight);
  float dy = dot(delta, sunUp);
  float ang = acos(cosAngle);

  float flattenY = 1.0 + horizonLow * 0.13;
  float ellipAng = length(vec2(dx, dy * flattenY));

  float sunRadius = mix(0.0165, 0.0205, horizonLow);
  float sunVis = smoothstep(-0.035, 0.02, sunDir.y);

  float edgeAA = 0.0013;
  float discMask = 1.0 - smoothstep(sunRadius - edgeAA, sunRadius + edgeAA, ellipAng);
  float rNorm = clamp(ellipAng / sunRadius, 0.0, 1.0);
  float mu = sqrt(max(0.0, 1.0 - rNorm * rNorm));
  vec3 limbCol = mix(rimHue * 0.75, coreHue * 1.45, pow(mu, 0.55));
  vec3 discHdr = solarLight * limbCol * 115.0 * discMask * sunVis;

  float innerGlow = exp(-ang * 58.0) * 14.0;
  float midCorona = exp(-ang * 18.0) * 1.65;
  float aureole   = exp(-ang * 5.8)  * (0.16 + 0.22 * horizonLow);

  vec3 coronaHdr = solarLight * (
      coreHue * innerGlow
    + rimHue  * midCorona
    + mix(vec3(1.00, 0.93, 0.80), vec3(1.00, 0.50, 0.16), horizonLow) * aureole
  ) * sunVis;

  outSun.discAndCorona = discHdr + coronaHdr;
  outSun.coreMask = clamp(discMask + exp(-ang * 36.0) * 0.55, 0.0, 1.0) * sunVis;

  float sunAz = atan(sunDir.x, sunDir.z);
  float ridgeAtSun = maxMountainHeight(sunAz);
  float sunClear = smoothstep(ridgeAtSun - 0.020, ridgeAtSun + 0.018, sunDir.y);

  if (sunClear > 0.01) {
    float anam = exp(-abs(dy) * 105.0) * exp(-abs(dx) * 6.5) * 0.55;
    float wrapGlow = exp(-ang * 22.0) * 0.42;
    vec3 glareCol = mix(coreHue, rimHue, 0.45);
    outSun.ridgeBloom += solarLight * glareCol * (anam + wrapGlow) * sunClear * sunVis;
  }

  float lowSunGate = smoothstep(-0.02, 0.03, sunDir.y) * (1.0 - smoothstep(0.14, 0.34, sunDir.y));
  if (raysEnabled > 0.5 && lowSunGate > 0.01 && cosAngle > 0.65) {
    float raySpread = pow(max(cosAngle, 0.0), 8.0);
    float rayShafts = 0.0;
    const int kRaySamples = 3;
    for (int i = 1; i <= kRaySamples; ++i) {
      float frac = float(i) / float(kRaySamples + 1);
      vec3 sDir = normalize(mix(rd, sunDir, frac * 0.85));
      float sAz = atan(sDir.x, sDir.z);
      float sRidge = maxMountainHeight(sAz);
      rayShafts += smoothstep(sRidge - 0.008, sRidge + 0.016, sDir.y);
    }
    rayShafts /= float(kRaySamples);

    float rayTheta = atan(dy, dx);
    float fineBeams = 0.65 + 0.35 * sin(rayTheta * 11.0 + time * 0.08) * cos(rayTheta * 6.0 - 0.9);
    float ridgeFade = smoothstep(ridgeAtSun - 0.035, ridgeAtSun + 0.020, sunDir.y);
    vec3 rayCol = mix(vec3(1.00, 0.88, 0.64), vec3(1.00, 0.52, 0.20), horizonLow);
    outSun.skyGodRays = solarLight * rayCol * rayShafts * fineBeams * raySpread * 0.68 * lowSunGate * ridgeFade;
  }

  return outSun;
}

// --- STEP 2B: THE MOON ---
struct MoonContribution {
  vec3 discAndHalo;
  float discMask;
  float glyphBoost;
};

MoonContribution evaluateMoon(vec3 rd, vec3 moonDir, vec3 sunDir, float phase, float season, float haloEnabled) {
  MoonContribution outMoon;
  outMoon.discAndHalo = vec3(0.0);
  outMoon.discMask = 0.0;
  outMoon.glyphBoost = 0.0;

  if (moonDir.y < -0.08) return outMoon;

  float cosAngle = clamp(dot(rd, moonDir), -1.0, 1.0);
  if (cosAngle < 0.82) return outMoon;

  float ang = acos(cosAngle);
  float horizonLow = 1.0 - smoothstep(0.0, 0.24, moonDir.y);
  float moonVis = smoothstep(-0.04, 0.015, moonDir.y);
  float moonIllum = moonIllumFraction(phase);

  float moonRadius = mix(0.0245, 0.0295, horizonLow);

  vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
  vec3 moonUp    = cross(moonDir, moonRight);
  vec3 delta     = rd - moonDir;
  float dx = dot(delta, moonRight);
  float dy = dot(delta, moonUp);

  float moonriseWarm = 1.0 - smoothstep(0.0, 0.30, moonDir.y);
  vec3 atmoTint = mix(vec3(0.95, 0.97, 1.00), vec3(1.00, 0.56, 0.24), pow(moonriseWarm, 1.2) * 0.88);
  float nightFade = 1.0 - smoothstep(-0.04, 0.20, sunDir.y);

  float edgeAA = 0.0012;
  float discMask = 1.0 - smoothstep(moonRadius - edgeAA, moonRadius + edgeAA, ang);

  if (discMask > 0.001) {
    vec2 p2 = vec2(dx, dy) / moonRadius;
    float r2 = dot(p2, p2);
    float nz = sqrt(max(0.0, 1.0 - min(r2, 1.0)));
    vec3 nLocal = normalize(vec3(p2.x, p2.y, nz));

    float pAng = phase * 6.2831853;
    vec3 lLocal = normalize(vec3(sin(pAng), 0.14 * sin(pAng * 0.5), -cos(pAng)));

    vec3 surfP = vec3(nLocal.x + 0.15, nLocal.y - 0.10, nLocal.z);
    float macroMaria = fbm3(surfP * 2.35 + vec3(1.4, -0.8, 2.2));
    float midDetail  = fbm3(surfP * 6.80 + vec3(-3.1, 4.2, 1.7));
    float fineCraters = noise3(surfP * 19.0 + vec3(7.3, -2.4, 5.1));

    float mariaMask = smoothstep(0.45, 0.62, macroMaria + (midDetail - 0.5) * 0.26);

    vec3 tychoDir = normalize(vec3(0.18, -0.56, 0.81));
    float tychoDist = acos(clamp(dot(nLocal, tychoDir), -1.0, 1.0));
    float tychoRim = exp(-pow((tychoDist - 0.095) / 0.026, 2.0)) * 0.24;
    float tychoRays = exp(-tychoDist * 3.8) * pow(0.5 + 0.5 * sin(atan(nLocal.y - tychoDir.y, nLocal.x - tychoDir.x) * 7.0), 4.0) * 0.14;

    float craterBump = (fineCraters - 0.5) * 0.36 + (midDetail - 0.5) * 0.24;
    vec3 bumpedN = normalize(nLocal + vec3(
      (noise3(surfP * 16.0 + vec3(0.15, 0.0, 0.0)) - fineCraters) * 0.45,
      (noise3(surfP * 16.0 + vec3(0.0, 0.15, 0.0)) - fineCraters) * 0.45,
      0.0
    ));

    vec3 mariaCol    = vec3(0.24, 0.25, 0.29);
    vec3 highlandCol = vec3(0.88, 0.87, 0.84);
    vec3 albedo = mix(highlandCol, mariaCol, mariaMask * 0.88);
    albedo += vec3(tychoRim + tychoRays) + vec3(craterBump * 0.16);
    albedo = clamp(albedo, 0.14, 1.0);

    float ndl = max(dot(bumpedN, lLocal), 0.0);
    float ndv = max(nLocal.z, 0.05);
    float lommel = ndl / (ndl + ndv * 0.52 + 0.001);
    float termSoft = smoothstep(-0.04, 0.10, dot(nLocal, lLocal));
    float oppositionSurge = 1.0 + 0.14 * pow(moonIllum, 4.0);
    float litIntensity = lommel * termSoft * 1.18 * oppositionSurge;

    float earthshineAmt = (1.0 - moonIllum) * (0.25 + 0.75 * nightFade);
    vec3 earthshine = albedo * vec3(0.0045, 0.0075, 0.0135) * earthshineAmt;

    float dayDim = mix(1.0, 0.45, 1.0 - nightFade);
    vec3 moonSurface = (albedo * litIntensity * 0.92 * atmoTint + earthshine) * dayDim;

    float limb = smoothstep(0.0, 0.18, nz);
    outMoon.discAndHalo += moonSurface * (0.86 + 0.14 * limb) * discMask * moonVis;
    outMoon.discMask = discMask * moonVis;
    outMoon.glyphBoost = clamp(discMask * (0.45 + 0.55 * litIntensity), 0.0, 1.0) * moonVis;
  }

  float coronaPower = (0.04 + 0.96 * moonIllum) * moonVis * (0.12 + 0.88 * nightFade);
  float innerHalo = exp(-max(0.0, ang - moonRadius * 0.94) * 44.0) * 0.16;
  float outerHalo = exp(-ang * 10.5) * 0.024;
  vec3 coronaTint = mix(vec3(0.68, 0.80, 1.00), vec3(1.00, 0.58, 0.26), pow(moonriseWarm, 1.2) * 0.82);
  outMoon.discAndHalo += coronaTint * (innerHalo + outerHalo) * coronaPower * (1.0 - discMask * 0.88);

  if (haloEnabled > 0.5 && moonIllum > 0.20 && nightFade > 0.30) {
    float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
    float haloAng = 0.295;
    float ringDist = ang - haloAng;
    float ringProfile = exp(-pow(ringDist / (ringDist < 0.0 ? 0.008 : 0.024), 2.0));
    float ringTheta = atan(dy, dx);
    float wisp = 0.68 + 0.20 * sin(ringTheta * 3.0 + 0.8) + 0.12 * cos(ringTheta * 7.0 - 1.4);
    vec3 ringCol = mix(vec3(0.84, 0.76, 0.72), vec3(0.58, 0.74, 0.98), smoothstep(-0.010, 0.018, ringDist));
    float haloStrength = (0.0042 + 0.0045 * isWinter) * moonIllum * nightFade * moonVis * (1.0 - horizonLow * 0.65);
    outMoon.discAndHalo += ringCol * ringProfile * wisp * haloStrength;
  }

  return outMoon;
}

// --- STEP 2C: MULTI-MAGNITUDE STARFIELD, MILKY WAY GALACTIC BAND & SHOOTING STARS ---

// Authentic O/B/A/F/G/K/M stellar blackbody color palette
vec3 starBlackbodyColor(float t) {
  if (t < 0.16) return vec3(0.64, 0.78, 1.00); // O/B blue-white (Rigel, Spica)
  if (t < 0.42) return vec3(0.84, 0.90, 1.00); // A crisp sapphire-white (Sirius, Vega)
  if (t < 0.68) return vec3(1.00, 0.98, 0.94); // F/G pure ivory-gold (Procyon, Capella)
  if (t < 0.88) return vec3(1.00, 0.84, 0.60); // K warm amber (Arcturus, Aldebaran)
  return vec3(1.00, 0.62, 0.38);               // M deep orange-red giant (Betelgeuse, Antares)
}

// Single 3D-grid star layer (zero pole pinching on the celestial sphere!)
vec3 evalStarLayer(vec3 pDir, float gridScale, float densityThresh, float sharp, float time, float horizonTwinkle, bool heroGlint) {
  vec3 gp = pDir * gridScale;
  vec3 cell = floor(gp);
  vec3 f = fract(gp);

  vec3 rnd = hash33(cell);
  if (rnd.x < densityThresh) return vec3(0.0);

  // Keep star safely inside cell interior so no neighbors clip
  vec3 starPos = 0.22 + 0.56 * hash33(cell + vec3(17.3, 41.9, 9.7));
  vec3 d = f - starPos;
  float dist2 = dot(d, d);
  if (dist2 > 0.12) return vec3(0.0);

  // Power-law stellar magnitude distribution (a few dazzling mag-1 stars, many delicate faint stars)
  float magNorm = (rnd.x - densityThresh) / (1.0 - densityThresh);
  float brightness = pow(magNorm, 2.8);

  // Atmospheric scintillation (gentle slow pulse overhead, faster chromatic shimmer near horizon)
  float twSpeed = mix(1.6, 5.2, horizonTwinkle);
  float twWave = sin(time * twSpeed + rnd.y * 62.83) * 0.5 + 0.5;
  float twWave2 = cos(time * (twSpeed * 1.47) + rnd.z * 41.2) * 0.5 + 0.5;
  float twinkle = mix(1.0, 0.58 + 0.42 * (twWave * 0.65 + twWave2 * 0.35), mix(0.28, 0.82, horizonTwinkle));

  float core = exp(-dist2 * sharp);
  float glow = core;

  // Delicate 4-point optical diffraction glint ONLY on the brightest hero stars
  if (heroGlint && magNorm > 0.74) {
    float glintAmt = (magNorm - 0.74) / 0.26;
    float spikeA = exp(-abs(d.x) * 44.0) * exp(-abs(d.y) * 9.5);
    float spikeB = exp(-abs(d.y) * 44.0) * exp(-abs(d.x) * 9.5);
    glow += (spikeA + spikeB) * 0.24 * glintAmt;
  }

  vec3 col = starBlackbodyColor(rnd.z);
  return col * glow * brightness * twinkle;
}

// Evaluate one glowing shooting star streak along unit-sphere arc [a -> b] at progress age in [0..1]
vec3 evalMeteorArc(vec3 rd, vec3 a, vec3 b, float age) {
  if (age <= 0.0 || age >= 1.0) return vec3(0.0);

  vec3 dir = b - a;
  float segLen = length(dir);
  if (segLen < 0.001) return vec3(0.0);
  vec3 axis = dir / segLen;

  // Head shoots across arc; tail trails behind it
  float headT = age;
  float tailLen = 0.28;
  float tailT = max(0.0, headT - tailLen);

  vec3 headPos = normalize(a + axis * (headT * segLen));
  // Fast early-out far from meteor head
  if (dot(rd, headPos) < 0.90) return vec3(0.0);

  // Project rd onto the chord between tail and head
  vec3 tailPos = normalize(a + axis * (tailT * segLen));
  vec3 chord = headPos - tailPos;
  float cLen = length(chord);
  if (cLen < 1e-5) return vec3(0.0);
  vec3 cDir = chord / cLen;

  float proj = clamp(dot(rd - tailPos, cDir), 0.0, cLen);
  vec3 closest = tailPos + cDir * proj;
  float perpDist = length(rd - closest);

  float fracAlong = proj / cLen; // 0 = faint tail tip, 1 = blazing incandescent head
  // Taper thickness from razor-thin tail to luminous plasma head
  float width = mix(0.00055, 0.0018, pow(fracAlong, 1.5));
  float coreLine = exp(-pow(perpDist / width, 2.0));
  float softHalo = exp(-pow(perpDist / (width * 3.8), 2.0)) * 0.28;

  // Smooth entry & burn-up envelope over its 0.65s lifetime
  float lifeEnv = smoothstep(0.0, 0.16, age) * (1.0 - smoothstep(0.58, 1.0, age));
  float tailFade = pow(fracAlong, 2.4);

  // Incandescent white-cyan ionized head -> warm amber-gold fading wake
  vec3 headCol = vec3(0.88, 0.96, 1.00);
  vec3 tailCol = vec3(1.00, 0.72, 0.42);
  vec3 col = mix(tailCol, headCol, smoothstep(0.35, 0.92, fracAlong));

  // Extra bright point flash at the very tip
  float tipDot = exp(-pow(length(rd - headPos) / 0.0028, 2.0)) * 2.2;
  return col * ((coreLine + softHalo) * tailFade * 2.8 + tipDot) * lifeEnv;
}

struct NightSpaceContribution {
  vec3 hdr;
  float starBoost;
};

NightSpaceContribution evaluateNightSpace(
  vec3 rd, vec3 sunDir, vec3 moonDir, float moonIllum,
  float timeOfDay, float season, float time, float milkyWayEnabled,
  float trigAge, vec3 trigStart, vec3 trigEnd
) {
  NightSpaceContribution outSpace;
  outSpace.hdr = vec3(0.0);
  outSpace.starBoost = 0.0;

  // Stars & Milky Way emerge naturally during Blue Hour and reach peak brilliance in Deep Night
  float nightVis = 1.0 - smoothstep(-0.14, 0.02, sunDir.y);
  if (nightVis <= 0.002 || rd.y < -0.02) return outSpace;

  // Atmospheric extinction near the horizon (stars fade & warm slightly below 12 degrees)
  float horizExt = smoothstep(0.005, 0.22, rd.y);
  float horizonTwinkle = 1.0 - smoothstep(0.04, 0.42, rd.y);

  // Moon glare washout near the Moon & overall moonlight sky-glow attenuation
  float moonUp = smoothstep(-0.04, 0.18, moonDir.y);
  float moonPower = moonIllum * moonUp;
  float moonCos = max(dot(rd, moonDir), 0.0);
  float localMoonWash = 1.0 - smoothstep(0.92, 0.996, moonCos) * moonPower * 0.92;
  float globalMoonWash = 1.0 - moonPower * 0.56; // Full Moon dims faint stars & Milky Way naturally

  // Sidereal sky rotation around a tilted Earth celestial pole (~38° latitude)
  float siderealAng = (timeOfDay / 24.0) * 6.2831853 + season * 1.15;
  float cs = cos(siderealAng), sn = sin(siderealAng);
  vec3 rotRd = vec3(rd.x * cs - rd.z * sn, rd.y, rd.x * sn + rd.z * cs);
  // Tilt into celestial frame
  float tiltC = 0.788, tiltS = 0.615;
  vec3 starRd = normalize(vec3(rotRd.x, rotRd.y * tiltC - rotRd.z * tiltS, rotRd.y * tiltS + rotRd.z * tiltC));

  // Galactic coordinate frame (sweeps diagonally across the dome at ~58° inclination)
  vec3 gNormal = normalize(vec3(0.52, 0.56, -0.64));
  vec3 gCore   = normalize(cross(gNormal, vec3(0.0, 1.0, 0.0)));
  vec3 gSide   = cross(gNormal, gCore);
  float galLat = dot(starRd, gNormal); // 0 along Galactic equator
  float galLon = atan(dot(starRd, gSide), dot(starRd, gCore));

  // 1) Multi-Magnitude 3-Layer Starfield
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
  float clarity = 1.0 + 0.25 * isWinter;

  // Hero bright stars (appear even in late Blue Hour & survive mild moonlight!)
  vec3 heroStars = evalStarLayer(starRd, 42.0, 0.945, 580.0, time, horizonTwinkle, true) * 1.85;
  // Mid-magnitude stars
  vec3 midStars  = evalStarLayer(starRd + vec3(0.37, 0.19, 0.53), 92.0, 0.920, 660.0, time * 0.85, horizonTwinkle, false) * 0.72;
  // Faint sparkling deep-field stars (richer inside the Milky Way band!)
  float mwBandBoost = exp(-pow(galLat / 0.24, 2.0));
  float faintThresh = mix(0.91, 0.84, mwBandBoost * milkyWayEnabled);
  vec3 faintStars = evalStarLayer(starRd + vec3(0.81, 0.43, 0.17), 165.0, faintThresh, 720.0, time * 0.6, horizonTwinkle, false)
                  * (0.24 + 0.34 * mwBandBoost) * globalMoonWash;

  // Horizon reddening for very low stars
  vec3 lowTint = mix(vec3(1.0, 0.76, 0.58), vec3(1.0), smoothstep(0.02, 0.18, rd.y));
  vec3 starsHdr = (heroStars + midStars * (0.45 + 0.55 * globalMoonWash) + faintStars) * lowTint * localMoonWash * clarity;

  // 2) Sweeping Milky Way Galactic Band (Visible cleanly on dark/crescent/new-moon nights!)
  vec3 milkyHdr = vec3(0.0);
  if (milkyWayEnabled > 0.5) {
    float bandEnv = exp(-pow(galLat / 0.185, 2.0));
    if (bandEnv > 0.01) {
      vec3 galP = vec3(galLon * 1.4, galLat * 5.2, 0.7);
      float cloudMacro = fbm3(starRd * 3.8 + vec3(2.1, -1.3, 4.4));
      float cloudFine  = fbm3(starRd * 9.5 + vec3(-4.2, 3.7, 1.9));

      // Great Rift dark interstellar dust lanes bisecting the bright galactic plane!
      float riftBand = exp(-pow((galLat - (cloudMacro - 0.5) * 0.08) / 0.055, 2.0));
      float riftNoise = smoothstep(0.42, 0.68, fbm3(starRd * 6.4 + vec3(7.1, 2.3, -3.5)));
      float dustAtten = 1.0 - riftBand * riftNoise * 0.82;

      // Warm golden Sagittarius Galactic Core bulge vs cool silver-blue outer spiral arms
      float coreBulge = exp(-pow(galLon - 0.35, 2.0) * 0.85) * exp(-pow(galLat / 0.13, 2.0));
      vec3 armCol  = vec3(0.011, 0.016, 0.029);
      vec3 coreCol = vec3(0.030, 0.024, 0.018);

      float cloudDensity = bandEnv * (0.45 + 0.55 * cloudMacro) * (0.65 + 0.35 * cloudFine) * dustAtten;
      // Strong moonlight washout: dramatic on New/Crescent Moon, faint whisper on Full Moon
      float mwMoonFade = pow(1.0 - moonPower * 0.82, 1.4);
      milkyHdr = (armCol * cloudDensity + coreCol * coreBulge * dustAtten * (0.55 + 0.45 * cloudFine))
               * mwMoonFade * clarity * 1.25;
    }
  }

  // 3) Shooting Stars (Periodic natural meteors every ~6.5s + instant user-triggered Meteor!)
  vec3 meteorHdr = vec3(0.0);
  if (rd.y > 0.06) {
    // Periodic natural meteor
    float period = 6.5;
    float slot = floor(time / period);
    float localT = fract(time / period);
    float duration = 0.11; // ~0.72s visible streak per 6.5s cycle
    if (localT < duration) {
      float age = localT / duration;
      vec3 mSeed = hash33(vec3(slot * 1.37, slot * 2.91, 4.17));
      float az0 = mSeed.x * 6.2831853;
      float el0 = 0.24 + mSeed.y * 0.55;
      vec3 mStart = normalize(vec3(sin(az0) * cos(el0), sin(el0), cos(az0) * cos(el0)));
      float streakAng = (mSeed.z - 0.5) * 2.4;
      vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), mStart));
      vec3 mDown  = -cross(mStart, mRight);
      vec3 mEnd   = normalize(mStart + (mRight * sin(streakAng) + mDown * (0.55 + 0.45 * cos(streakAng))) * 0.36);
      meteorHdr += evalMeteorArc(rd, mStart, mEnd, age);
    }

    // User-triggered on-demand shooting star right across the current view!
    if (trigAge >= 0.0 && trigAge <= 1.0) {
      meteorHdr += evalMeteorArc(rd, trigStart, trigEnd, trigAge) * 1.25;
    }
  }

  outSpace.hdr = (starsHdr + milkyHdr + meteorHdr) * nightVis * horizExt;
  float starLum = dot(starsHdr + meteorHdr, vec3(0.3, 0.6, 0.1));
  outSpace.starBoost = clamp(starLum * 1.6, 0.0, 1.0) * nightVis * horizExt;
  return outSpace;
}

vec3 agxDefaultContrastApprox(vec3 x) {
  vec3 x2 = x * x;
  vec3 x4 = x2 * x2;
  vec3 x6 = x4 * x2;
  return -17.86 * x6 * x + 78.01 * x6 - 126.7 * x4 * x + 92.06 * x4
         - 28.72 * x2 * x + 4.361 * x2 - 0.1718 * x + 0.002857;
}

vec3 agxToneMap(vec3 val) {
  const mat3 agxMat = mat3(
    0.842479062253094,  0.0423282422610123, 0.0423756549057051,
    0.0784335999999992, 0.878468636469772,  0.0784336,
    0.0792237451477643, 0.0791661274605434, 0.879142973793104
  );
  const mat3 agxMatInv = mat3(
     1.19687900512017,   -0.0528968517574562, -0.0529716355144438,
    -0.0980208811401368,  1.15190312990417,   -0.0980434501171241,
    -0.0990297440797205, -0.0989611768448433,  1.15107367264116
  );

  val = agxMat * max(val, vec3(1e-6));
  const float minEv = -12.47393;
  const float maxEv = 4.026069;
  val = clamp(log2(val), minEv, maxEv);
  val = (val - minEv) / (maxEv - minEv);
  val = agxDefaultContrastApprox(val);

  vec3 lumaW = vec3(0.2126, 0.7152, 0.0722);
  val = pow(max(val, vec3(0.0)), vec3(1.16));
  float luma = dot(val, lumaW);
  val = luma + 1.20 * (val - luma);

  val = agxMatInv * val;
  return clamp(val, 0.0, 1.0);
}

void main() {
  vec2 rawFrag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 frag = (rawFrag - uRes * 0.5) / uZoom + uRes * 0.5;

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
  vec3 moonDir = computeMoonDir(uTimeOfDay, uSeason);
  float moonIllum = moonIllumFraction(uMoonPhase);
  float isMorning = 1.0 - smoothstep(11.0, 13.0, uTimeOfDay);

  float az = atan(rd.x, rd.z);
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.012, 0.036);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  float nearH = ridgeProfile(az, 7.0, 4.1, -0.032, 0.020);
  float aa = 0.0018 / uZoom;

  float farMask  = 1.0 - smoothstep(farH - aa,  farH + aa,  rd.y);
  float midMask  = 1.0 - smoothstep(midH - aa,  midH + aa,  rd.y);
  float nearMask = 1.0 - smoothstep(nearH - aa, nearH + aa, rd.y);
  float groundAmt = max(farMask, max(midMask, nearMask));

  SunContribution sun = evaluateSun(rd, sunDir, uSeason, uTime, uGodRays);
  MoonContribution moon = evaluateMoon(rd, moonDir, sunDir, uMoonPhase, uSeason, uLunarHalo);
  NightSpaceContribution space;
  space.hdr = vec3(0.0);
  space.starBoost = 0.0;
  vec3 hdr;

  if (groundAmt < 0.999) {
    hdr = computePhysicalSkyHDR(rd, sunDir, moonDir, moonIllum, uSeason, isMorning);
    space = evaluateNightSpace(
      rd, sunDir, moonDir, moonIllum, uTimeOfDay, uSeason, uTime, uMilkyWay,
      uMeteorAge, uMeteorStart, uMeteorEnd
    );
    // The solid Moon sphere physically blocks background stars, Milky Way & meteors behind it!
    hdr += space.hdr * (1.0 - moon.discMask);
    hdr += sun.discAndCorona + sun.skyGodRays + moon.discAndHalo;
  } else {
    hdr = vec3(0.0);
  }

  if (groundAmt > 0.001) {
    vec3 horizHdr = computePhysicalSkyHDR(normalize(vec3(rd.x, 0.018, rd.z)), sunDir, moonDir, moonIllum, uSeason, isMorning);
    vec2 rdH = normalize(vec2(rd.x, rd.z));
    float sunAlign  = pow(max(dot(rdH, normalize(vec2(sunDir.x, sunDir.z))), 0.0), 5.0);
    float moonAlign = pow(max(dot(rdH, normalize(vec2(moonDir.x, moonDir.z))), 0.0), 4.0) * moonIllum * smoothstep(-0.04, 0.16, moonDir.y);

    float farRim  = exp(-max(0.0, farH - rd.y) * 110.0) * (sunAlign * 0.30 + moonAlign * 0.24);
    float midRim  = exp(-max(0.0, midH - rd.y) * 130.0) * (sunAlign * 0.22 + moonAlign * 0.18);
    float nearRim = exp(-max(0.0, nearH - rd.y) * 160.0) * (sunAlign * 0.14 + moonAlign * 0.12);

    float farValley  = exp(-max(0.0, rd.y - (midH - 0.004)) * 42.0);
    float midValley  = exp(-max(0.0, rd.y - (nearH - 0.004)) * 50.0);
    float nearDepth  = clamp((nearH - rd.y) * 4.5, 0.0, 1.0);

    vec3 farCol  = mix(horizHdr * 0.30, horizHdr * 0.62, clamp(farValley * 0.58 + farRim, 0.0, 1.0));
    vec3 midCol  = mix(horizHdr * 0.11, horizHdr * 0.30, clamp(midValley * 0.45 + midRim, 0.0, 1.0));
    vec3 nearCol = mix(horizHdr * (0.060 + nearRim), horizHdr * 0.022, nearDepth);

    farCol += sun.skyGodRays * 0.32;
    midCol += sun.skyGodRays * 0.12;

    vec3 mtnHdr = hdr;
    mtnHdr = mix(mtnHdr, farCol,  farMask);
    mtnHdr = mix(mtnHdr, midCol,  midMask);
    mtnHdr = mix(mtnHdr, nearCol, nearMask);
    hdr = mtnHdr;
  }

  hdr += sun.ridgeBloom;

  float dayExp = smoothstep(-0.14, 0.25, sunDir.y);
  float exposure = mix(1.95, 1.06, dayExp);
  vec3 srgb = agxToneMap(hdr * exposure);

  float vig = 1.0 - dot(ndc * vec2(0.52, 0.62), ndc * vec2(0.52, 0.62)) * 0.20;
  srgb *= clamp(vig, 0.80, 1.0);

  // --- STAGGERED PIXEL-LEVEL PURE-ASCII MATRIX ---
  float colIdx = floor(frag.x / uCellPx.x);
  float stagger = (uZoom < 1.5 && uCellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
  vec2 cellUv = fract(vec2(frag.x / uCellPx.x, frag.y / uCellPx.y + stagger));

  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float celestBoost = max(max(sun.coreMask, moon.glyphBoost * 0.72), space.starBoost * 0.85) * (1.0 - groundAmt);
  float skyPos = 1.0 + clamp(lum, 0.0, 0.999) * 9.0 + celestBoost * 5.0;
  float gndPos = 9.0 + clamp(lum * 1.4 + nearMask * 0.45, 0.0, 0.999) * 6.0;
  float glyphPos = clamp(mix(skyPos, gndPos, groundAmt), 1.0, uGlyphCount - 1.001);

  float g0 = floor(glyphPos);
  float g1 = min(uGlyphCount - 1.0, g0 + 1.0);
  float gFrac = fract(glyphPos);

  float stroke = mix(sampleAtlas(g0, cellUv), sampleAtlas(g1, cellUv), gFrac);

  float depth = uAsciiDepth;
  if (uZoom > 1.5) {
    depth = max(depth, 0.64);
  }

  vec3 bgCell = srgb * (1.0 - depth * 0.34);
  vec3 fgCell = min(srgb * (1.0 + depth * 0.42) + vec3(0.014 * depth), vec3(1.0));
  vec3 finalRgb = mix(bgCell, fgCell, stroke);

  float dither = triangularIGN(gl_FragCoord.xy) / 255.0;
  finalRgb = clamp(finalRgb + vec3(dither), 0.0, 1.0);

  outColor = vec4(finalRgb, 1.0);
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
  private uGodRays: WebGLUniformLocation | null;
  private uMoonPhase: WebGLUniformLocation | null;
  private uLunarHalo: WebGLUniformLocation | null;
  private uMilkyWay: WebGLUniformLocation | null;
  private uMeteorAge: WebGLUniformLocation | null;
  private uMeteorStart: WebGLUniformLocation | null;
  private uMeteorEnd: WebGLUniformLocation | null;
  private uYaw: WebGLUniformLocation | null;
  private uPitch: WebGLUniformLocation | null;
  private uAtlas: WebGLUniformLocation | null;
  private uGlyphCount: WebGLUniformLocation | null;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private yaw = 0.0;
  private pitch = 0.36;

  private meteorAge = -1.0;
  private meteorStart: [number, number, number] = [0, 1, 0];
  private meteorEnd: [number, number, number] = [0.2, 0.8, 0.2];

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onUpdate?: (s: SkyDomeState) => void;

  public state: SkyDomeState = {
    timeOfDay: 23.0,     // Deep Night so stars, Milky Way & Crescent Moon greet the user immediately
    timeSpeed: 0.15,
    season: 3,           // Crisp Winter night air for maximum starfield & Milky Way clarity
    density: 'pixel',
    zoom: 1,
    godRays: true,
    moonPhase: 0.12,     // Thin Waxing Crescent so Milky Way shines brightly alongside the Moon
    lunarHalo: true,
    milkyWay: true,
    phaseLabel: 'DEEP NIGHT',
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
    this.uGodRays = gl.getUniformLocation(this.program, 'uGodRays');
    this.uMoonPhase = gl.getUniformLocation(this.program, 'uMoonPhase');
    this.uLunarHalo = gl.getUniformLocation(this.program, 'uLunarHalo');
    this.uMilkyWay = gl.getUniformLocation(this.program, 'uMilkyWay');
    this.uMeteorAge = gl.getUniformLocation(this.program, 'uMeteorAge');
    this.uMeteorStart = gl.getUniformLocation(this.program, 'uMeteorStart');
    this.uMeteorEnd = gl.getUniformLocation(this.program, 'uMeteorEnd');
    this.uYaw = gl.getUniformLocation(this.program, 'uYaw');
    this.uPitch = gl.getUniformLocation(this.program, 'uPitch');
    this.uAtlas = gl.getUniformLocation(this.program, 'uAtlas');
    this.uGlyphCount = gl.getUniformLocation(this.program, 'uGlyphCount');

    this.bindPointerLook();
    this.lookAtMilkyWay();
  }

  private getSunDir(): [number, number, number] {
    const hourAngle = ((this.state.timeOfDay - 6.0) / 24.0) * Math.PI * 2;
    const s = this.state.season;
    const decl = s === 0 ? 0.02 : s === 1 ? 0.17 : s === 2 ? -0.02 : -0.17;
    const arc = s === 0 ? 0.88 : s === 1 ? 0.98 : s === 2 ? 0.82 : 0.64;
    const sx = Math.cos(hourAngle) * 0.92;
    const sy = Math.sin(hourAngle) * arc + decl;
    const sz = 0.38;
    const len = Math.hypot(sx, sy, sz) || 1;
    return [sx / len, sy / len, sz / len];
  }

  private getMoonDir(): [number, number, number] {
    const hourAngle = ((this.state.timeOfDay - 6.0) / 24.0) * Math.PI * 2 + Math.PI;
    const s = this.state.season;
    const decl = s === 0 ? 0.06 : s === 1 ? -0.08 : s === 2 ? 0.08 : 0.18;
    const arc = s === 0 ? 0.82 : s === 1 ? 0.68 : s === 2 ? 0.86 : 0.94;
    const mx = Math.cos(hourAngle) * 0.90;
    const my = Math.sin(hourAngle) * arc + decl;
    const mz = 0.42;
    const len = Math.hypot(mx, my, mz) || 1;
    return [mx / len, my / len, mz / len];
  }

  public lookAtSun(): void {
    const [sx, sy, sz] = this.getSunDir();
    this.yaw = Math.atan2(sx, sz);
    this.pitch = Math.max(0.05, Math.min(1.25, Math.asin(Math.max(-1, Math.min(1, sy)))));
  }

  public lookAtMoon(): void {
    const [mx, my, mz] = this.getMoonDir();
    this.yaw = Math.atan2(mx, mz);
    this.pitch = Math.max(0.05, Math.min(1.25, Math.asin(Math.max(-1, Math.min(1, my)))));
  }

  // Aim nicely toward the sweeping Milky Way arch above the mountain horizon
  public lookAtMilkyWay(): void {
    const [mx, , mz] = this.getMoonDir();
    this.yaw = Math.atan2(mx, mz) - 0.55;
    this.pitch = 0.34;
  }

  // Fire an immediate shooting star right across the user's current view!
  public triggerMeteor(): void {
    if (this.state.timeOfDay > 5.8 && this.state.timeOfDay < 19.2) {
      this.state.timeOfDay = 23.0;
      this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    }
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const fwd: [number, number, number] = [sy * cp, sp, cy * cp];
    const right: [number, number, number] = [cy, 0, -sy];
    const up: [number, number, number] = [-sy * sp, cp, -cy * sp];

    const flip = Math.random() > 0.5 ? 1 : -1;
    const norm = (v: [number, number, number]): [number, number, number] => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    };
    const startOffR = -0.26 * flip + (Math.random() - 0.5) * 0.14;
    const startOffU = 0.24 + (Math.random() - 0.5) * 0.12;
    const endOffR = 0.28 * flip + (Math.random() - 0.5) * 0.14;
    const endOffU = -0.10 + (Math.random() - 0.5) * 0.10;

    this.meteorStart = norm([
      fwd[0] + right[0] * startOffR + up[0] * startOffU,
      Math.max(0.14, fwd[1] + right[1] * startOffR + up[1] * startOffU),
      fwd[2] + right[2] * startOffR + up[2] * startOffU,
    ]);
    this.meteorEnd = norm([
      fwd[0] + right[0] * endOffR + up[0] * endOffU,
      Math.max(0.08, fwd[1] + right[1] * endOffR + up[1] * endOffU),
      fwd[2] + right[2] * endOffR + up[2] * endOffU,
    ]);
    this.meteorAge = 0.001;
  }

  public setMoonPhase(phase: number): void {
    this.state.moonPhase = ((phase % 1) + 1) % 1;
    if (this.state.timeOfDay > 6.8 && this.state.timeOfDay < 18.8) {
      this.state.timeOfDay = 23.0;
      this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    }
    this.onUpdate?.(this.state);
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
    if (hours >= 5.5 && hours <= 18.8) {
      this.lookAtSun();
    } else if (hours >= 18.0 && hours <= 19.0) {
      this.lookAtMoon();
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

    if (this.meteorAge > 0.0) {
      this.meteorAge += dt * 1.45; // ~0.69s bright streak
      if (this.meteorAge >= 1.0) this.meteorAge = -1.0;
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

    let cellW = 2.6, cellH = 3.6, asciiDepth = 0.22;
    if (this.state.density === 'cinema') {
      cellW = 4.4; cellH = 6.2; asciiDepth = 0.36;
    } else if (this.state.density === 'macro') {
      cellW = 8.0; cellH = 11.5; asciiDepth = 0.72;
    }

    gl.uniform2f(this.uRes, w, h);
    gl.uniform1f(this.uTime, this.elapsed);
    gl.uniform1f(this.uTimeOfDay, this.state.timeOfDay);
    gl.uniform1f(this.uSeason, this.state.season);
    gl.uniform2f(this.uCellPx, cellW, cellH);
    gl.uniform1f(this.uAsciiDepth, asciiDepth);
    gl.uniform1f(this.uZoom, this.state.zoom);
    gl.uniform1f(this.uGodRays, this.state.godRays ? 1.0 : 0.0);
    gl.uniform1f(this.uMoonPhase, this.state.moonPhase);
    gl.uniform1f(this.uLunarHalo, this.state.lunarHalo ? 1.0 : 0.0);
    gl.uniform1f(this.uMilkyWay, this.state.milkyWay ? 1.0 : 0.0);
    gl.uniform1f(this.uMeteorAge, this.meteorAge);
    gl.uniform3f(this.uMeteorStart, this.meteorStart[0], this.meteorStart[1], this.meteorStart[2]);
    gl.uniform3f(this.uMeteorEnd, this.meteorEnd[0], this.meteorEnd[1], this.meteorEnd[2]);
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, ASCII_RAMP.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
