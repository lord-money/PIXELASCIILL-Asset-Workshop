// PIXELASCIILL Workshop — Sky System Step 2B: Celestial Bodies — The Moon
// Builds directly on approved Step 1 (Physical Sky Dome) + Step 2A (The Sun):
//   + 3D Ray-Traced Spherical Moon with Lommel-Seeliger dusty regolith shading & opposition surge
//   + Procedural Lunar Maria (dark basaltic seas), bright highlands & micro-crater relief
//   + Full Lunar Phase Cycle (New -> Crescent -> First Quarter -> Gibbous -> Full -> Waning)
//   + Subtle Cool-Blue Earthshine (Da Vinci Glow) on the unlit lunar hemisphere
//   + Physical Atmospheric Extinction (warm amber/copper Moonrise near horizon)
//   + Silver-Blue Lunar Corona, faint 22-degree Ice Halo & Phase-Driven Night Sky / Ridge Moonlight
//   + 100% Pure Mipmapped Pixel-Level ASCII (60 FPS mobile, AgX tone mapping, IGN debanding)

export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type AsciiDensity = 'pixel' | 'cinema' | 'macro';

export interface SkyDomeState {
  timeOfDay: number;     // 0..24 hours
  timeSpeed: number;     // 0=paused, 0.35=1x, 2.2=fast
  season: SeasonId;
  density: AsciiDensity;
  zoom: 1 | 4;
  godRays: boolean;
  moonPhase: number;     // 0=New, 0.25=First Quarter, 0.5=Full, 0.75=Last Quarter
  lunarHalo: boolean;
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
uniform float uMoonPhase;  // 0..1 (0=New, 0.14=Crescent, 0.25=Half, 0.38=Gibbous, 0.5=Full, 0.75=Waning)
uniform float uLunarHalo;  // 1.0 = enabled, 0.0 = disabled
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

// Compute physical Moon direction (anti-solar nocturnal arc with gentle lunar orbital tilt)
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

// Fraction of the lunar disc illuminated by the Sun: 0.0 (New) -> 1.0 (Full)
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

  // Deep Night physical airglow + Phase-Driven Moonlight Rayleigh Scattering!
  // Full Moon casts a cool silver-cobalt atmospheric scatter; New Moon leaves the night sky ultra-dark!
  float nightAmt = 1.0 - smoothstep(-0.16, 0.02, sunDir.y);
  float moonUp = smoothstep(-0.04, 0.22, moonDir.y);
  float moonPower = moonIllum * moonUp;
  float moonCos = max(dot(viewRd, moonDir), 0.0);

  vec3 nightZenith = mix(vec3(0.0035, 0.0068, 0.020), vec3(0.0020, 0.0046, 0.015), isWinter);
  vec3 nightHorizon = vec3(0.014, 0.028, 0.056);

  // Subtle moonlight dome lift (scales smoothly from New Moon -> Full Moon)
  vec3 moonRayleigh = mix(vec3(0.024, 0.042, 0.078), vec3(0.008, 0.016, 0.036), pow(up, 0.55));
  vec3 moonScatter = vec3(0.032, 0.048, 0.078) * pow(moonCos, 3.0) * (0.4 + 0.6 * (1.0 - up));

  vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.48));
  nightSky += (moonRayleigh + moonScatter) * moonPower * 0.85;
  nightSky += vec3(0.006, 0.018, 0.024) * exp(-pow((up - 0.045) / 0.08, 2.0));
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

// --- STEP 2B: 3D SPHERICAL MOON (PHASES, MARIA, CRATERS, EARTHSHINE, CORONA & 22° HALO) ---
struct MoonContribution {
  vec3 discAndHalo;  // Rendered behind mountains
  float discMask;    // 0..1 hard lunar sphere mask (occludes background stars later in Step 2C!)
  float glyphBoost;  // Elevates lunar highlands & craters into crisp architectural ASCIIs
};

MoonContribution evaluateMoon(vec3 rd, vec3 moonDir, vec3 sunDir, float phase, float season, float haloEnabled) {
  MoonContribution outMoon;
  outMoon.discAndHalo = vec3(0.0);
  outMoon.discMask = 0.0;
  outMoon.glyphBoost = 0.0;

  if (moonDir.y < -0.08) return outMoon;

  float cosAngle = clamp(dot(rd, moonDir), -1.0, 1.0);
  // Early out outside the 22-degree lunar halo cone (cos(28 deg) ~ 0.88) for 60 FPS mobile speed!
  if (cosAngle < 0.82) return outMoon;

  float ang = acos(cosAngle);
  float horizonLow = 1.0 - smoothstep(0.0, 0.24, moonDir.y);
  float moonVis = smoothstep(-0.04, 0.015, moonDir.y);
  float moonIllum = moonIllumFraction(phase);

  // Subtle horizon Moon illusion (~20% larger near mountains) & crisp cinema angular radius (~1.45 deg)
  float moonRadius = mix(0.0245, 0.0295, horizonLow);

  // Local tangent basis on the Moon facing the viewer
  vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
  vec3 moonUp    = cross(moonDir, moonRight);
  vec3 delta     = rd - moonDir;
  float dx = dot(delta, moonRight);
  float dy = dot(delta, moonUp);

  // Physical atmospheric extinction at low elevation (silvery ivory overhead -> warm harvest amber at moonrise)
  vec3 atmoTint = mix(vec3(0.94, 0.96, 1.00), vec3(1.00, 0.64, 0.34), horizonLow * 0.82);

  // Fade lunar corona/halo subtly during bright daylight (the disc itself can still peek faintly in blue sky!)
  float nightFade = 1.0 - smoothstep(-0.04, 0.20, sunDir.y);

  // 1) 3D Spherical Lunar Disc (Only computed inside the lunar radius!)
  float edgeAA = 0.0012;
  float discMask = 1.0 - smoothstep(moonRadius - edgeAA, moonRadius + edgeAA, ang);

  if (discMask > 0.001) {
    vec2 p2 = vec2(dx, dy) / moonRadius;
    float r2 = dot(p2, p2);
    float nz = sqrt(max(0.0, 1.0 - min(r2, 1.0)));
    // Surface normal in Moon-local tangent space (X=right, Y=up, Z=toward viewer)
    vec3 nLocal = normalize(vec3(p2.x, p2.y, nz));

    // Phase-driven sunlight vector in Moon-local space:
    // phase=0 (New): sun behind moon (0, 0, -1)
    // phase=0.25 (First Quarter): sun from right (+1, 0.14, 0)
    // phase=0.50 (Full): sun from viewer (0, 0.08, +1)
    // phase=0.75 (Last Quarter): sun from left (-1, 0.14, 0)
    float pAng = phase * 6.2831853;
    vec3 lLocal = normalize(vec3(sin(pAng), 0.14 * sin(pAng * 0.5), -cos(pAng)));

    // Procedural Lunar Geography (3D spherical coordinates -> zero pole seams!)
    // Slight libration rotation so classic dark Maria sit naturally on the upper-left & center-right
    vec3 surfP = vec3(nLocal.x * 1.0 + 0.15, nLocal.y * 1.0 - 0.10, nLocal.z);
    float macroMaria = fbm3(surfP * 2.35 + vec3(1.4, -0.8, 2.2));
    float midDetail  = fbm3(surfP * 6.80 + vec3(-3.1, 4.2, 1.7));
    float fineCraters = noise3(surfP * 18.5 + vec3(7.3, -2.4, 5.1));

    // Dark basaltic seas (Mare Imbrium / Serenitatis / Tranquillitatis) vs bright dusty highlands
    float mariaMask = smoothstep(0.46, 0.64, macroMaria + (midDetail - 0.5) * 0.24);

    // Subtle Tycho-like southern bright impact crater + ejecta rays
    vec3 tychoDir = normalize(vec3(0.18, -0.56, 0.81));
    float tychoDist = acos(clamp(dot(nLocal, tychoDir), -1.0, 1.0));
    float tychoRim = exp(-pow((tychoDist - 0.095) / 0.028, 2.0)) * 0.26;
    float tychoRays = exp(-tychoDist * 3.8) * pow(0.5 + 0.5 * sin(atan(nLocal.y - tychoDir.y, nLocal.x - tychoDir.x) * 7.0), 4.0) * 0.16;

    // Crater micro-normal perturbation along the terminator (makes crescents & half moons pop in 3D!)
    float craterBump = (fineCraters - 0.5) * 0.34 + (midDetail - 0.5) * 0.22;
    vec3 bumpedN = normalize(nLocal + vec3(
      (noise3(surfP * 16.0 + vec3(0.15, 0.0, 0.0)) - fineCraters) * 0.42,
      (noise3(surfP * 16.0 + vec3(0.0, 0.15, 0.0)) - fineCraters) * 0.42,
      0.0
    ));

    // Lunar albedo: dark slate-basalt maria (0.34) vs silvery-ivory highlands (0.94)
    vec3 mariaCol    = vec3(0.32, 0.33, 0.36);
    vec3 highlandCol = vec3(0.88, 0.87, 0.84);
    vec3 albedo = mix(highlandCol, mariaCol, mariaMask * 0.82);
    albedo += vec3(tychoRim + tychoRays) + vec3(craterBump * 0.14);
    albedo = clamp(albedo, 0.16, 1.0);

    // Lommel-Seeliger lunar regolith reflectance (physically authentic flat brightness across Full Moon,
    // crisp sculpted crater contrast right along the crescent/quarter terminator!)
    float ndl = max(dot(bumpedN, lLocal), 0.0);
    float ndv = max(nLocal.z, 0.05);
    float lommel = ndl / (ndl + ndv * 0.52 + 0.001);
    // Soft terminator roll-off so shadow edge looks telescopic, not jagged
    float termSoft = smoothstep(-0.04, 0.10, dot(nLocal, lLocal));
    float oppositionSurge = 1.0 + 0.28 * pow(moonIllum, 4.0);
    float litIntensity = lommel * termSoft * 1.85 * oppositionSurge;

    // Subtle cool-blue Earthshine (Da Vinci Glow) illuminating the dark hemisphere on thin crescents!
    float earthshineAmt = (1.0 - moonIllum) * (0.35 + 0.65 * nightFade);
    vec3 earthshine = albedo * vec3(0.022, 0.036, 0.062) * earthshineAmt;

    // Final lunar surface radiance (scales gracefully with day/night exposure)
    float dayDim = mix(1.0, 0.42, 1.0 - nightFade);
    vec3 moonSurface = (albedo * litIntensity * 1.45 * atmoTint + earthshine) * dayDim;

    // Slight crisp limb softening
    float limb = smoothstep(0.0, 0.18, nz);
    outMoon.discAndHalo += moonSurface * (0.86 + 0.14 * limb) * discMask * moonVis;
    outMoon.discMask = discMask * moonVis;
    outMoon.glyphBoost = clamp(discMask * (0.45 + 0.55 * litIntensity), 0.0, 1.0) * moonVis;
  }

  // 2) Silver-Blue Lunar Corona & Atmospheric Mie Glow (proportional to phase illumination!)
  float coronaPower = (0.06 + 0.94 * moonIllum) * moonVis * (0.15 + 0.85 * nightFade);
  float innerHalo = exp(-max(0.0, ang - moonRadius * 0.92) * 32.0) * 0.52;
  float outerHalo = exp(-ang * 7.8) * 0.11;
  vec3 coronaTint = mix(vec3(0.68, 0.80, 1.00), vec3(1.00, 0.66, 0.36), horizonLow * 0.78);
  outMoon.discAndHalo += coronaTint * (innerHalo + outerHalo) * coronaPower * (1.0 - discMask * 0.85);

  // 3) Subtle 22-Degree Ice-Crystal Atmospheric Lunar Halo (crispest in Winter / humid nights!)
  if (haloEnabled > 0.5 && moonIllum > 0.18 && nightFade > 0.25) {
    float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
    float haloAng = 0.285; // ~16-22 deg cinema-framed ring
    float ringDist = ang - haloAng;
    // Sharp inner edge, softly feathered outer edge (real hexagonal ice crystal refraction!)
    float ringProfile = exp(-pow(ringDist / (ringDist < 0.0 ? 0.011 : 0.028), 2.0));
    // Subtle prismatic warmth on inner edge, icy blue on outer edge
    vec3 ringCol = mix(vec3(0.86, 0.78, 0.72), vec3(0.62, 0.78, 1.00), smoothstep(-0.014, 0.022, ringDist));
    float haloStrength = (0.036 + 0.030 * isWinter) * moonIllum * nightFade * moonVis * (1.0 - horizonLow * 0.55);
    outMoon.discAndHalo += ringCol * ringProfile * haloStrength;
  }

  return outMoon;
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
  vec3 hdr;

  if (groundAmt < 0.999) {
    hdr = computePhysicalSkyHDR(rd, sunDir, moonDir, moonIllum, uSeason, isMorning);
    // Dark lunar hemisphere subtly occludes the background night sky
    hdr *= (1.0 - moon.discMask * 0.88);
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
  float exposure = mix(2.75, 1.06, dayExp);
  vec3 srgb = agxToneMap(hdr * exposure);

  float vig = 1.0 - dot(ndc * vec2(0.52, 0.62), ndc * vec2(0.52, 0.62)) * 0.20;
  srgb *= clamp(vig, 0.80, 1.0);

  // --- STAGGERED PIXEL-LEVEL PURE-ASCII MATRIX ---
  float colIdx = floor(frag.x / uCellPx.x);
  float stagger = (uZoom < 1.5 && uCellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
  vec2 cellUv = fract(vec2(frag.x / uCellPx.x, frag.y / uCellPx.y + stagger));

  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float celestBoost = max(sun.coreMask, moon.glyphBoost * 0.72) * (1.0 - groundAmt);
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
  private uYaw: WebGLUniformLocation | null;
  private uPitch: WebGLUniformLocation | null;
  private uAtlas: WebGLUniformLocation | null;
  private uGlyphCount: WebGLUniformLocation | null;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private yaw = 0.0;
  private pitch = 0.35;

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onUpdate?: (s: SkyDomeState) => void;

  public state: SkyDomeState = {
    timeOfDay: 22.0,     // Deep Night so Step 2B Moon greets the user immediately
    timeSpeed: 0.20,
    season: 0,
    density: 'pixel',
    zoom: 1,
    godRays: true,
    moonPhase: 0.38,     // Waxing Gibbous — shows rich sculpted crater terminator + maria + corona
    lunarHalo: true,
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
    this.uYaw = gl.getUniformLocation(this.program, 'uYaw');
    this.uPitch = gl.getUniformLocation(this.program, 'uPitch');
    this.uAtlas = gl.getUniformLocation(this.program, 'uAtlas');
    this.uGlyphCount = gl.getUniformLocation(this.program, 'uGlyphCount');

    this.bindPointerLook();
    this.lookAtMoon();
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

  public setMoonPhase(phase: number): void {
    this.state.moonPhase = ((phase % 1) + 1) % 1;
    // If currently in bright daytime when user taps a Moon phase chip, switch to Night & frame Moon
    if (this.state.timeOfDay > 6.8 && this.state.timeOfDay < 18.8) {
      this.state.timeOfDay = 22.0;
      this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    }
    this.lookAtMoon();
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
    } else {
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
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, ASCII_RAMP.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
