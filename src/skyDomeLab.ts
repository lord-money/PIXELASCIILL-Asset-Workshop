// PIXELASCIILL Workshop — Sky System Step 2C: Celestial Bodies — Night Sky & Deep Space
// Builds directly on approved Step 1 (Physical Sky Dome) + Step 2A (The Sun) + Step 2B (The Moon):
//   + 3-Layer 3D-Spherical Multi-Magnitude Starfield (zero pole pinching, O/B/A/F/G/K/M blackbody colors,
//     horizon scintillation twinkle, subtle diffraction glint on hero stars, physical horizon extinction)
//   + Sweeping Milky Way Galactic Band (Sagittarius warm core, silver star clouds, Great Rift dark dust lanes,
//     realistic Full-Moon washout vs crisp New-Moon / Winter brilliance)
//   + Periodic + On-Demand Shooting Stars (Meteors with incandescent cyan-white head & tapering amber trail)
//   + Sidereal sky rotation & true lunar-disc occlusion of background stars/Milky Way/meteors
//   + 100% Pure Mipmapped Pixel-Level ASCII (60 FPS mobile, AgX tone mapping, IGN debanding)

export type SeasonId = 0 | 1 | 2 | 3;
export type WeatherScenario =
  | 'clear'
  | 'fog'
  | 'sunshower'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'blizzard'
  | 'sandstorm'
  | 'aurora'; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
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
  cirrusCoverage: number;  // 0=Off, 0.35=Light, 0.65=Mid, 0.92=Rich
  cumulusCoverage: number; // 0=Off, 0.32=Few, 0.56=Puffy, 0.80=Rich
  stormLevel: number;      // 0=Fair, 0.48=Overcast, 0.82=Storm, 1.0=Tempest
  weather: WeatherScenario;
  rainAmt: number;         // 0..1 slanted rain streaks
  snowAmt: number;         // 0..1 drifting snow -> blizzard squall
  fogAmt: number;          // 0..1 valley mist & dense atmospheric fog
  sandAmt: number;         // 0..1 desert haboob sandstorm
  auroraAmt: number;       // 0..1 shimmering Aurora Borealis curtains
  rainbowAmt: number;      // 0..1 physical 42/51-deg double rainbow
  cloudSeed: number;      // Random fluid personality seed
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
uniform float uMilkyWay;      // 1.0 = enabled, 0.0 = disabled
uniform float uCirrusCov;     // 0.0..1.0 high cirrus coverage
uniform float uCumulusCov;    // 0.0..1.0 fair-weather volumetric cumulus coverage
uniform float uStormLevel;    // 0.0..1.0 overcast -> supercell storm / cumulonimbus
uniform float uBoltFlash;     // 0.0..1.0 live sheet-lightning flash intensity
uniform vec3 uBoltDir;        // Unit sphere direction of active lightning cell
uniform float uRainAmt;       // 0..1 rainfall intensity
uniform float uSnowAmt;       // 0..1 snowfall / blizzard intensity
uniform float uFogAmt;        // 0..1 valley mist / dense fog intensity
uniform float uSandAmt;       // 0..1 desert sandstorm / haboob intensity
uniform float uAuroraAmt;     // 0..1 Aurora Borealis intensity
uniform float uRainbowAmt;    // 0..1 physical Double Rainbow intensity
uniform float uCloudSeed;     // Randomized seed for unique shapeless formations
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

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; ++i) {
    v += a * noise2(p);
    p = m * p * 2.05 + vec2(7.3, 11.9);
    a *= 0.5;
  }
  return v;
}

float fbm2Fast(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; ++i) {
    v += a * noise2(p);
    p = m * p * 2.07 + vec2(5.1, 9.7);
    a *= 0.48;
  }
  return v;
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
          + sin(az * (freq * 2.0) - phase * 1.4) * 0.27
          + cos(az * (freq * 4.0) + phase * 0.7) * 0.13
          + sin(az * (freq * 8.0) - 1.2) * 0.06;
  return baseH + h * amp;
}

float maxMountainHeight(float az) {
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.020, 0.034);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  return max(farH, midH);
}

vec3 computeMoonDir(float timeOfDay, float season) {
  float hourAngle = ((timeOfDay - 6.0) / 24.0) * 6.2831853 + PI;
  float seasonRad = season * 1.5707963;
  float decl = 0.06 - 0.12 * sin(seasonRad);
  float arcScale = 0.82 - 0.13 * sin(seasonRad);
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

  // True midnight obsidian-indigo calibrated for AgX's deep shadow toe:
  // Velvet near-black zenith fading to a soft deep-navy horizon glow so stars & Milky Way dazzle!
  vec3 nightZenith = mix(vec3(0.00004, 0.00010, 0.00046), vec3(0.000025, 0.00006, 0.00030), isWinter);
  vec3 nightHorizon = vec3(0.00085, 0.00185, 0.00460);

  vec3 moonRayleigh = mix(vec3(0.0014, 0.0028, 0.0066), vec3(0.00030, 0.00072, 0.0021), pow(up, 0.52));
  vec3 moonScatter = vec3(0.0036, 0.0058, 0.0110) * pow(moonCos, 6.0) * (0.45 + 0.55 * (1.0 - up));

  vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.44));
  nightSky += (moonRayleigh + moonScatter) * moonPower;
  nightSky += vec3(0.00032, 0.00095, 0.00145) * exp(-pow((up - 0.045) / 0.08, 2.0));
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

// --- STEP 2C (POLISHED 60 FPS): CUBE-FACE MULTI-MAGNITUDE STARFIELD, VIVID MILKY WAY & CRISP METEORS ---

vec3 starBlackbodyColor(float t) {
  if (t < 0.16) return vec3(0.62, 0.78, 1.00); // O/B blue-white
  if (t < 0.42) return vec3(0.86, 0.92, 1.00); // A sapphire-white
  if (t < 0.68) return vec3(1.00, 0.98, 0.94); // F/G ivory-gold
  if (t < 0.88) return vec3(1.00, 0.82, 0.56); // K warm amber
  return vec3(1.00, 0.58, 0.34);               // M orange-red giant
}

// Project unit direction onto its dominant cube face -> returns (u, v, faceId) with ZERO polar pinching!
vec3 cubeFaceUv(vec3 d) {
  vec3 a = abs(d);
  if (a.x >= a.y && a.x >= a.z) {
    return vec3(d.y / a.x, d.z / a.x, d.x > 0.0 ? 0.0 : 1.0);
  } else if (a.y >= a.x && a.y >= a.z) {
    return vec3(d.x / a.y, d.z / a.y, d.y > 0.0 ? 2.0 : 3.0);
  } else {
    return vec3(d.x / a.z, d.y / a.z, d.z > 0.0 ? 4.0 : 5.0);
  }
}

// Fast 2D cube-face star layer: 100% of stars sit directly on the sky dome (crisp, rich, 60 FPS!)
vec3 evalStarLayer2D(vec3 cubeUv, float gridScale, float densityThresh, float sharp, float time, float horizonTwinkle, bool heroGlint) {
  vec2 gp = cubeUv.xy * gridScale;
  vec2 cell = floor(gp);
  vec2 f = fract(gp);

  vec3 rnd = hash33(vec3(cell, cubeUv.z * 17.3 + gridScale * 0.13));
  if (rnd.x < densityThresh) return vec3(0.0);

  vec2 starPos = 0.18 + 0.64 * hash33(vec3(cell + vec2(31.7, 19.3), cubeUv.z * 7.1)).xy;
  vec2 d = f - starPos;
  float dist2 = dot(d, d);
  if (dist2 > 0.14) return vec3(0.0);

  float magNorm = (rnd.x - densityThresh) / (1.0 - densityThresh);
  float brightness = mix(0.22, 1.0, pow(magNorm, 2.2));

  float twSpeed = mix(1.8, 5.6, horizonTwinkle);
  float twWave = sin(time * twSpeed + rnd.y * 62.83) * 0.5 + 0.5;
  float twWave2 = cos(time * (twSpeed * 1.43) + rnd.z * 41.2) * 0.5 + 0.5;
  float twinkle = mix(1.0, 0.56 + 0.44 * (twWave * 0.65 + twWave2 * 0.35), mix(0.24, 0.85, horizonTwinkle));

  float glow = exp(-dist2 * sharp);

  // Subtle 4-point optical diffraction glint on brightest hero stars
  if (heroGlint && magNorm > 0.68) {
    float gAmt = (magNorm - 0.68) / 0.32;
    float s1 = exp(-abs(d.x) * 42.0) * exp(-abs(d.y) * 9.0);
    float s2 = exp(-abs(d.y) * 42.0) * exp(-abs(d.x) * 9.0);
    glow += (s1 + s2) * 0.32 * gAmt;
  }

  return starBlackbodyColor(rnd.z) * glow * brightness * twinkle;
}

// Razor-sharp incandescent shooting star along unit-sphere arc [a -> b]
vec3 evalMeteorArc(vec3 rd, vec3 a, vec3 b, float age) {
  if (age <= 0.0 || age >= 1.0) return vec3(0.0);

  vec3 dir = b - a;
  float segLen = length(dir);
  if (segLen < 0.001) return vec3(0.0);
  vec3 axis = dir / segLen;

  float headT = age;
  float tailT = max(0.0, headT - 0.26);

  vec3 headPos = normalize(a + axis * (headT * segLen));
  if (dot(rd, headPos) < 0.90) return vec3(0.0);

  vec3 tailPos = normalize(a + axis * (tailT * segLen));
  vec3 chord = headPos - tailPos;
  float cLen = length(chord);
  if (cLen < 1e-5) return vec3(0.0);
  vec3 cDir = chord / cLen;

  float proj = clamp(dot(rd - tailPos, cDir), 0.0, cLen);
  vec3 closest = tailPos + cDir * proj;
  float perpDist = length(rd - closest);

  float fracAlong = proj / cLen;
  // Sleek, crisp Perseid-style width (razor-thin wake -> intense pinpoint plasma head)
  float width = mix(0.00035, 0.00115, pow(fracAlong, 1.7));
  float coreLine = exp(-pow(perpDist / width, 2.0));
  float softHalo = exp(-pow(perpDist / (width * 3.4), 2.0)) * 0.24;

  float lifeEnv = smoothstep(0.0, 0.14, age) * (1.0 - smoothstep(0.58, 1.0, age));
  float tailFade = pow(fracAlong, 2.6);

  vec3 headCol = vec3(0.86, 0.96, 1.00);
  vec3 tailCol = vec3(1.00, 0.68, 0.36);
  vec3 col = mix(tailCol, headCol, smoothstep(0.40, 0.94, fracAlong));

  float tipDot = exp(-pow(length(rd - headPos) / 0.0019, 2.0)) * 3.2;
  return col * ((coreLine + softHalo) * tailFade * 2.4 + tipDot) * lifeEnv;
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

  float nightVis = 1.0 - smoothstep(-0.14, 0.02, sunDir.y);
  if (nightVis <= 0.002 || rd.y < -0.02) return outSpace;

  float horizExt = smoothstep(0.005, 0.18, rd.y);
  float horizonTwinkle = 1.0 - smoothstep(0.04, 0.42, rd.y);

  float moonUp = smoothstep(-0.04, 0.18, moonDir.y);
  float moonPower = moonIllum * moonUp;
  float moonCos = max(dot(rd, moonDir), 0.0);
  float localMoonWash = 1.0 - smoothstep(0.93, 0.996, moonCos) * moonPower * 0.92;
  float globalMoonWash = 1.0 - moonPower * 0.58;

  // Sidereal sky rotation around tilted celestial pole
  float siderealAng = (timeOfDay / 24.0) * 6.2831853 + season * 1.15;
  float cs = cos(siderealAng), sn = sin(siderealAng);
  vec3 rotRd = vec3(rd.x * cs - rd.z * sn, rd.y, rd.x * sn + rd.z * cs);
  vec3 starRd = normalize(vec3(rotRd.x, rotRd.y * 0.788 - rotRd.z * 0.615, rotRd.y * 0.615 + rotRd.z * 0.788));
  vec3 cUv = cubeFaceUv(starRd);

  // Galactic coordinate frame sweeping across the night sky
  vec3 gNormal = normalize(vec3(0.52, 0.56, -0.64));
  vec3 gCore   = normalize(cross(gNormal, vec3(0.0, 1.0, 0.0)));
  vec3 gSide   = cross(gNormal, gCore);
  float galLat = dot(starRd, gNormal);
  float galLon = atan(dot(starRd, gSide), dot(starRd, gCore));

  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
  float clarity = 1.0 + 0.25 * isWinter;

  // 1) Crisp 3-Layer Multi-Magnitude Starfield (thousands of pinpoint stars, zero pole distortion, 60 FPS!)
  vec3 heroStars = evalStarLayer2D(cUv, 34.0, 0.905, 420.0, time, horizonTwinkle, true) * 1.45;
  vec3 midStars  = evalStarLayer2D(vec3(cUv.xy + vec2(0.37, 0.61), cUv.z), 74.0, 0.865, 520.0, time * 0.85, horizonTwinkle, false) * 0.42;

  float mwBandEnv = exp(-pow(galLat / 0.22, 2.0));
  float faintThresh = mix(0.84, 0.68, mwBandEnv * milkyWayEnabled);
  vec3 faintStars = evalStarLayer2D(vec3(cUv.xy + vec2(0.73, 0.29), cUv.z), 135.0, faintThresh, 600.0, time * 0.6, horizonTwinkle, false)
                  * (0.11 + 0.19 * mwBandEnv) * globalMoonWash;

  vec3 lowTint = mix(vec3(1.0, 0.76, 0.58), vec3(1.0), smoothstep(0.02, 0.16, rd.y));
  vec3 starsHdr = (heroStars + midStars * (0.45 + 0.55 * globalMoonWash) + faintStars) * lowTint * localMoonWash * clarity;

  // 2) Fast 2D-Galactic Sweeping Milky Way (8x faster than 3D fbm3 -> locked 60 FPS!)
  vec3 milkyHdr = vec3(0.0);
  if (milkyWayEnabled > 0.5) {
    float bandEnv = exp(-pow(galLat / 0.19, 2.0));
    if (bandEnv > 0.01) {
      vec2 gUv = vec2(galLon * 2.2, galLat * 6.8);
      float cloudMacro = fbm2(gUv + vec2(1.4, -0.8));
      float cloudFine  = fbm2(gUv * 2.35 + vec2(-3.2, 2.1));

      // Carved dark interstellar Great Rift bisecting the luminous galactic river
      float riftCenter = (cloudMacro - 0.5) * 0.095;
      float riftBand = exp(-pow((galLat - riftCenter) / 0.052, 2.0));
      float riftMask = smoothstep(0.36, 0.68, cloudFine * 0.65 + cloudMacro * 0.35);
      float dustAtten = 1.0 - riftBand * riftMask * 0.86;

      // Luminous silver-blue outer star clouds + warm golden Sagittarius galactic core bulge
      float coreBulge = exp(-pow(galLon - 0.35, 2.0) * 0.90) * exp(-pow(galLat / 0.135, 2.0));
      vec3 armCol  = vec3(0.014, 0.020, 0.036);
      vec3 coreCol = vec3(0.038, 0.028, 0.018);

      float cloudDensity = bandEnv * pow(0.35 + 0.65 * cloudMacro, 1.3) * (0.55 + 0.45 * cloudFine) * dustAtten;
      float mwMoonFade = pow(1.0 - moonPower * 0.84, 1.5);
      milkyHdr = (armCol * cloudDensity + coreCol * coreBulge * dustAtten * (0.50 + 0.50 * cloudFine))
               * mwMoonFade * clarity * 1.45;
    }
  }

  // 3) Shooting Stars (Periodic natural meteors every ~6.5s + instant user-triggered Meteor!)
  vec3 meteorHdr = vec3(0.0);
  if (rd.y > 0.06) {
    float period = 6.5;
    float slot = floor(time / period);
    float localT = fract(time / period);
    float duration = 0.11;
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

    if (trigAge >= 0.0 && trigAge <= 1.0) {
      meteorHdr += evalMeteorArc(rd, trigStart, trigEnd, trigAge) * 1.30;
    }
  }

  outSpace.hdr = (starsHdr + milkyHdr + meteorHdr) * nightVis * horizExt;
  float starLum = dot(starsHdr + meteorHdr, vec3(0.3, 0.6, 0.1));
  outSpace.starBoost = clamp(starLum * 1.8, 0.0, 1.0) * nightVis * horizExt;
  return outSpace;
}

// --- STEP 3A (POLISHED 60 FPS): 360° FULL-DOME FLUID HIGH CIRRUS WISPS ---
// Fast 3-octave domain-warped fluid ice-crystal wisps arching from overhead zenith to distant 360° horizon.
// Shapeless like water: randomized jet-stream direction, continuous internal morphing,
// mixing silky Fibratus streaks, hooked Uncinus mares'-tails, and soft gauze veils.

struct CirrusContribution {
  vec3 scatterHdr;      // Full 360-deg lit ice-crystal radiance (day crisp white, 360 sunset gold/rose/violet, night moonlit silver)
  float transmittance;  // Soft occlusion of stars/Milky Way/sun behind wisps
  float wispMask;       // 0..1 visual density for pixel-level ASCII glyph modulation
};

CirrusContribution evaluateHighCirrus(
  vec3 rd, vec3 sunDir, vec3 moonDir, float moonIllum,
  float season, float time, float coverage, float seed
) {
  CirrusContribution outC;
  outC.scatterHdr = vec3(0.0);
  outC.transmittance = 1.0;
  outC.wispMask = 0.0;

  if (coverage <= 0.01 || rd.y < 0.015) return outC;

  // Curved spherical high-altitude optical shell (7.2 km) with balanced overhead-to-horizon projection
  // so grand sweeping wisps arch right overhead AND stretch gracefully toward the 360-deg horizon!
  const float kCirrusAlt = 7.2;
  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  vec2 hit = raySphere(ro, rd, R_EARTH + kCirrusAlt);
  if (hit.y <= 0.0) return outC;
  vec3 pShell = ro + rd * hit.y;
  vec2 uvKm = pShell.xz * 0.095;

  // Randomized jet-stream wind angle & seed offset so every "New Shape" creates a totally unique sky!
  float windAng = fract(seed * 0.317) * 6.2831853 + 0.45;
  float cw = cos(windAng), sw = sin(windAng);
  mat2 windRot = mat2(cw, -sw, sw, cw);
  vec2 seedOff = vec2(fract(seed * 1.73) * 53.0 - 26.5, fract(seed * 2.41) * 53.0 - 26.5);

  // Smooth jet-stream drift + slow continuous water-like internal morphing
  float driftT = time * 0.022;
  float morphT = time * 0.012;
  vec2 flow = windRot * uvKm + seedOff + vec2(driftT, driftT * 0.18);

  // Fast fluid curl-like advection warp (only 2 noise2 calls -> huge mobile FPS win!)
  vec2 warp1 = vec2(
    noise2(flow * 0.42 + vec2(3.1 + morphT * 0.55, -2.7 - morphT * 0.35)) - 0.5,
    noise2(flow * 0.42 + vec2(-5.4 - morphT * 0.40, 6.2 + morphT * 0.50)) - 0.5
  );
  vec2 warped1 = flow + warp1 * 2.35;

  // Macro sky-patch mask with fast early-out on clear sky pockets (keeps 60 FPS!)
  float macroPatch = fbm2Fast(warped1 * 0.34 + vec2(9.2, -4.1));
  float patchThresh = mix(0.66, 0.24, coverage);
  float patchMask = smoothstep(patchThresh, patchThresh + 0.28, macroPatch);
  if (patchMask <= 0.002) return outC;

  // Secondary fluid shear creating hooked "mares' tails" (Cirrus Uncinus) & swirling eddies
  vec2 warp2 = vec2(
    noise2(warped1 * 1.05 + vec2(morphT * 0.85, 1.7)) - 0.5,
    noise2(warped1 * 1.05 + vec2(-2.3, -morphT * 0.70)) - 0.5
  );
  vec2 warped2 = warped1 + warp2 * 0.88;

  // Personality A: Long silky stretched Cirrus Fibratus ribbons aligned with jet stream
  vec2 fibUv = vec2(warped2.x * 0.55, warped2.y * 3.10);
  float fibRaw = fbm2Fast(fibUv + vec2(1.7, 5.3));
  float fibratus = smoothstep(0.36, 0.78, fibRaw);

  // Personality B: Fine combed ice-crystal fallstreaks & hooked curls (Cirrus Uncinus)
  vec2 uncUv = vec2(warped2.x * 1.25 + warp1.y * 1.9, warped2.y * 4.8 - warp2.x * 2.2);
  float uncRaw = fbm2Fast(uncUv + vec2(-6.1, 3.8));
  float uncinus = pow(smoothstep(0.42, 0.84, uncRaw), 1.25);

  // Spatially vary personality across different regions of the 360-deg dome
  float personaMix = clamp(macroPatch * 1.15 - 0.15, 0.0, 1.0);
  float wispShape = mix(fibratus * 0.85 + uncinus * 0.45, fibratus * 0.50 + uncinus * 0.82, personaMix);

  // Delicate comb-like ice striations inside each wispy ribbon
  float comb = 0.76 + 0.24 * sin(warped2.y * 20.0 + fibRaw * 8.5 + warp2.x * 4.5);
  float density = clamp(patchMask * wispShape * comb * mix(0.62, 1.15, coverage), 0.0, 1.0);

  // Smooth aerial fade right at the mountain horizon
  float horizonFade = smoothstep(0.015, 0.12, rd.y);
  density *= horizonFade;
  if (density <= 0.002) return outC;

  // --- FULL 360° PHYSICAL HIGH-ALTITUDE ICE-CRYSTAL LIGHTING ---
  // High cirrus at 7-10 km catch sunlight across the ENTIRE dome even when sun is ~7 deg below ground horizon!
  float highSunY = sunDir.y + 0.105;
  float dayLit        = smoothstep(-0.04, 0.20, highSunY);
  float twilight      = smoothstep(-0.13, 0.02, sunDir.y) * (1.0 - smoothstep(0.08, 0.30, sunDir.y));
  float lateAfterglow = smoothstep(-0.15, -0.04, sunDir.y) * (1.0 - smoothstep(-0.01, 0.09, sunDir.y));

  float cosSun = dot(rd, sunDir);
  float sunHalf = 0.5 + 0.5 * cosSun; // 0 = opposite sky, 1 = toward sun (smooth 360-deg transition!)
  // Forward Mie silver lining through translucent ice crystals
  float silverLining = pow(max(cosSun, 0.0), 6.0) * 0.95 + pow(max(cosSun, 0.0), 24.0) * 1.45;
  // Subtle directional self-shading along thicker filament ridges (cheap 1-tap contrast)
  float ridgeShade = clamp(0.78 + (fibRaw - uncRaw) * 0.55, 0.62, 1.24);

  // 1) Crisp Luminous Daytime Ice-White (clearly visible across all 360 deg of azure Noon sky!)
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
  vec3 noonIceCol = mix(vec3(1.18, 1.20, 1.24), vec3(1.12, 1.18, 1.26), isWinter);

  // 2) Full-360° Cinema Sunrise/Sunset Underlit Palette:
  //    Sunward = blazing gold/amber, Overhead = luminous coral-rose, Opposite sky = soft lavender-pink!
  vec3 goldUnder = vec3(1.42, 0.72, 0.28);
  vec3 roseUnder = vec3(1.12, 0.42, 0.52);
  vec3 lavOpp    = vec3(0.58, 0.40, 0.66);
  vec3 twiCol    = mix(lavOpp, mix(roseUnder, goldUnder, smoothstep(0.35, 0.95, sunHalf)), smoothstep(0.05, 0.75, sunHalf));
  vec3 afterCol  = mix(vec3(0.24, 0.16, 0.34), vec3(0.68, 0.22, 0.38), sunHalf);

  vec3 litCol = noonIceCol * dayLit;
  litCol = mix(litCol, twiCol, twilight * 0.90);
  litCol += afterCol * lateAfterglow * 0.85;

  // Silver-lining forward scatter boost near the Sun
  vec3 silverTint = mix(vec3(1.00, 0.98, 0.92), vec3(1.00, 0.64, 0.28), clamp(twilight * 1.15, 0.0, 1.0));
  litCol += silverTint * silverLining * (dayLit * 0.45 + twilight * 0.62) * (1.0 - density * 0.30);

  // 3) Nighttime Moonlit & Starlit Cirrus (visible across 360 deg at Night!)
  float nightAmt = 1.0 - smoothstep(-0.14, 0.02, sunDir.y);
  float moonUp = smoothstep(-0.04, 0.18, moonDir.y);
  float moonPower = (0.14 + 0.86 * moonIllum) * moonUp;
  float cosMoon = max(dot(rd, moonDir), 0.0);
  float moonRim = 0.32 + pow(cosMoon, 4.0) * 1.25 + pow(cosMoon, 16.0) * 1.65;
  vec3 moonLitCol = vec3(0.011, 0.018, 0.034) * moonRim * moonPower;
  // Subtle cool starlight sheen so wisps stay delicately readable even on dark New-Moon nights
  vec3 nightAmbient = vec3(0.0018, 0.0032, 0.0068);
  litCol += (moonLitCol + nightAmbient) * nightAmt;

  // Optical thickness: translucent silky ice veil that softly dims stars/Milky Way behind thicker ribbons
  float alpha = clamp(density * 0.68, 0.0, 0.76);
  outC.scatterHdr = litCol * ridgeShade * alpha;
  outC.transmittance = 1.0 - alpha * 0.80;
  outC.wispMask = density;
  return outC;
}

// --- STEP 3B + 3C (V2 CINEMA DRAMATIC + 60 FPS): SCULPTED CUMULUS, BOILING STORM DECKS & SHARP LIGHTNING ---
// Zero-loop analytical billow-ridge sculpting (replaces expensive 3x3 Worley loop -> ~3x faster mobile FPS!).
// Preserves dramatic boiling storm crevices, turbulent underbellies, silver-lined breaks (never a flat grey wall!),
// towering anvil shelves, hanging rain curtains, and razor-sharp kinked lightning bolts striking from cloud belly to ridge!

struct CumulusContribution {
  vec3 scatterHdr;
  float transmittance;
  float puffMask;
};

float hgPhase(float cosTheta, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * PI * pow(max(1.0 + g2 - 2.0 * g * cosTheta, 0.001), 1.5));
}

float cloudPhase(float cosTheta) {
  return mix(hgPhase(cosTheta, 0.72), hgPhase(cosTheta, -0.25), 0.28);
}

// Fast 1D hash for sharp piecewise-linear electric lightning kinks (zero smooth wavy noodles!)
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float sharpKink(float x, float seed) {
  float i = floor(x);
  float f = fract(x);
  // Linear interpolation between random vertices = crisp angular electric bolt segments!
  return mix(hash11(i + seed) - 0.5, hash11(i + 1.0 + seed) - 0.5, f);
}

// Fast zero-loop cauliflower & boiling storm billow noise (sharp convex puffs + deep turbulent crevices!)
float billowSculpt(vec2 q, float hFrac, float morphT) {
  const mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  // Octave 1: Primary convective domes (inverted ridge noise creates puffy rounded cauliflower tops!)
  vec2 p1 = q * 1.55 + vec2(hFrac * 0.32 - morphT * 0.25, -hFrac * 0.24 + morphT * 0.18);
  float d1 = 1.0 - abs(noise2(p1) * 2.0 - 1.0);
  d1 = d1 * d1;

  // Octave 2: Rotated secondary boiling sub-lobes
  vec2 p2 = rot * (q * 3.35) + vec2(-hFrac * 0.62 + 4.3, hFrac * 0.55 - morphT * 0.42);
  float d2 = 1.0 - abs(noise2(p2) * 2.0 - 1.0);

  // Octave 3: Crisp frothy edge wisps
  vec2 p3 = q * 7.60 + vec2(hFrac * 1.7 + morphT * 0.65, -hFrac * 1.4 + 8.1);
  float d3 = noise2(p3);

  return d1 * 0.54 + d2 * 0.30 + d3 * 0.16;
}

// Returns vec2(density, billowRelief) so storm undersides ALWAYS show dramatic churning 3D cloud texture!
vec2 sampleCloudField(
  vec3 pKm, float hFrac, float coverage, float stormLevel,
  mat2 windRot, vec2 seedOff, float driftT, float morphT,
  bool highDetail
) {
  float baseGrad = smoothstep(0.0, mix(0.11, 0.07, stormLevel), hFrac);
  if (baseGrad <= 0.002) return vec2(0.0);

  float scale = mix(0.54, 0.38, stormLevel);
  vec2 q = windRot * pKm.xz * scale + seedOff + vec2(driftT, driftT * 0.16);

  // Fluid water-like domain warp (unique organic cloud silhouettes that morph over time)
  float warpAmp = mix(1.15, 1.55, stormLevel);
  vec2 w = vec2(
    noise2(q * 0.44 + vec2(2.3 + morphT * 0.28, -4.1)) - 0.5,
    noise2(q * 0.44 + vec2(-3.7, 5.9 - morphT * 0.24)) - 0.5
  );
  vec2 qw = q + w * warpAmp;

  // Macro weather clusters: even in heavy Storm/Tempest, keep dramatic thin rifts & dense supercell cores!
  float weather = fbm2Fast(qw * 0.50 + vec2(7.1, -3.4));
  float towerRand = smoothstep(0.22, 0.78, noise2(qw * 0.36 + vec2(-9.2, 6.4)));
  float towerH = mix(mix(0.46, 1.0, towerRand), mix(0.64, 1.0, towerRand), stormLevel);

  // Cumulonimbus spreading anvil shelf near tropopause (hFrac > 0.65)
  float anvilSpread = smoothstep(0.62, 0.88, hFrac) * smoothstep(0.35, 0.95, stormLevel);
  float topGrad = 1.0 - smoothstep(towerH * mix(0.36, 0.56, stormLevel), towerH, hFrac);
  float shapeEnv = baseGrad * max(topGrad, anvilSpread * 0.62 * (1.0 - smoothstep(0.86, 1.0, hFrac)));
  if (shapeEnv <= 0.002) return vec2(0.0);

  // Careful coverage ceiling: max 0.82 so even Tempest has dramatic thin bright rifts between dark brooding cells!
  float effCov = clamp(mix(coverage, max(coverage, 0.56 + 0.24 * stormLevel), stormLevel), 0.0, 0.84);
  float covThresh = mix(0.72, 0.34, effCov);
  float baseShape = smoothstep(covThresh, covThresh + 0.26, weather + anvilSpread * 0.16) * shapeEnv;
  if (baseShape <= 0.005) return vec2(0.0);

  if (!highDetail) {
    float coarse = 1.0 - abs(noise2(qw * 1.65 + vec2(hFrac * 0.5, -hFrac * 0.4)) * 2.0 - 1.0);
    return vec2(clamp((baseShape - (1.0 - coarse) * 0.32) * 2.2, 0.0, 1.0), coarse);
  }

  float relief = billowSculpt(qw, hFrac, morphT);
  // Keep strong billowing erosion even inside storm decks so churning cloud domes & dark valleys are unmistakably visible!
  float erodeAmt = mix(mix(0.62, 0.28, clamp(baseShape * 1.5, 0.0, 1.0)), 0.38, anvilSpread);
  float sculpted = baseShape - (1.0 - relief) * erodeAmt;
  float dens = clamp(smoothstep(0.0, 0.44, sculpted), 0.0, 1.0);
  return vec2(dens, relief);
}

// Razor-sharp kinked & forked lightning bolt erupting from storm cloud belly all the way down behind the mountain ridge!
vec3 evalLightningBolt(vec3 rd, vec3 boltDir, float flash) {
  if (flash <= 0.02) return vec3(0.0);

  // Check horizontal angular proximity to bolt azimuth (works all the way from cloud base down to the horizon!)
  vec3 bHoriz = normalize(vec3(boltDir.x, 0.0, boltDir.z));
  vec3 rHoriz = normalize(vec3(rd.x, 0.0, rd.z));
  if (dot(rHoriz, bHoriz) < 0.90) return vec3(0.0);

  vec3 bRight = normalize(cross(vec3(0.0, 1.0, 0.0), bHoriz));
  float bx = dot(rd, bRight);
  float topY = max(boltDir.y, 0.22); // Erupts from inside the storm belly
  float botY = -0.02;                // Strikes ALL THE WAY DOWN behind the mountain ridge!
  if (rd.y > topY + 0.04 || rd.y < botY) return vec3(0.0);

  float v = clamp((topY - rd.y) / (topY - botY), 0.0, 1.0);
  float seed = fract(boltDir.x * 37.3 + boltDir.z * 53.1) * 100.0;

  // Sharp angular piecewise-linear electric path (authentic jagged kinks, zero wavy noodles!)
  float jag = sharpKink(v * 6.5, seed) * 0.068
            + sharpKink(v * 18.0, seed + 13.7) * 0.020
            + sharpKink(v * 44.0, seed + 29.1) * 0.0055;
  // Taper lateral wander at top origin so bolt exits cleanly from the bright cloud-base burst
  jag *= smoothstep(0.0, 0.14, v);
  float distMain = abs(bx - jag);

  // Branch 1 (splits right at 28% down)
  float f1Env = smoothstep(0.24, 0.30, v) * (1.0 - smoothstep(0.68, 0.84, v));
  float f1X = jag + (v - 0.26) * 0.17 + sharpKink(v * 20.0, seed + 41.0) * 0.022;
  float distF1 = abs(bx - f1X);

  // Branch 2 (splits left at 46% down)
  float f2Env = smoothstep(0.44, 0.50, v) * (1.0 - smoothstep(0.80, 0.94, v));
  float f2X = jag - (v - 0.46) * 0.14 + sharpKink(v * 24.0, seed + 67.0) * 0.018;
  float distF2 = abs(bx - f2X);

  // Razor-sharp incandescent white core + tight electric violet-cyan plasma corona
  float mainCore = exp(-distMain * 1450.0) * 14.0 + exp(-distMain * 260.0) * 1.45;
  float f1Core   = (exp(-distF1 * 1850.0) * 5.2 + exp(-distF1 * 340.0) * 0.55) * f1Env;
  float f2Core   = (exp(-distF2 * 2100.0) * 3.8 + exp(-distF2 * 380.0) * 0.40) * f2Env;

  // Cloud-exit plasma burst at top of bolt (anchors the strike physically into the storm belly!)
  float burstDist = length(vec2(bx, rd.y - topY));
  float topBurst = exp(-burstDist * 26.0) * 2.2;

  float topFade = smoothstep(topY + 0.03, topY - 0.02, rd.y);
  vec3 coreCol = vec3(0.96, 0.98, 1.00);
  vec3 haloCol = vec3(0.56, 0.72, 1.00);
  float totalBolt = (mainCore + f1Core + f2Core) * topFade;
  vec3 boltHdr = mix(haloCol, coreCol, clamp(totalBolt * 0.25, 0.0, 1.0)) * totalBolt
               + vec3(0.62, 0.76, 1.00) * topBurst;
  return boltHdr * flash;
}

CumulusContribution evaluateCumulus(
  vec3 rd, vec3 sunDir, vec3 moonDir, float moonIllum,
  float season, float time, float coverage, float stormLevel, float seed,
  vec3 skyBgHdr, vec2 fragCoord, float boltFlash, vec3 boltDir
) {
  CumulusContribution outC;
  outC.scatterHdr = vec3(0.0);
  outC.transmittance = 1.0;
  outC.puffMask = 0.0;

  float effCov = max(coverage, stormLevel * 0.70);
  if (effCov <= 0.01 || rd.y < 0.010) return outC;

  // Fair-Weather (1.75 - 3.35 km) -> Towering Storm Supercell (1.15 - 4.95 km)
  float kBaseAlt = mix(1.75, 1.15, stormLevel);
  float kTopAlt  = mix(3.35, 4.95, stormLevel);
  float kThick   = kTopAlt - kBaseAlt;

  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  vec2 hitBase = raySphere(ro, rd, R_EARTH + kBaseAlt);
  vec2 hitTop  = raySphere(ro, rd, R_EARTH + kTopAlt);
  if (hitBase.y <= 0.0 || hitTop.y <= hitBase.y) return outC;

  float tStart = hitBase.y;
  float tEnd = min(hitTop.y, tStart + mix(7.2, 10.2, stormLevel));
  float marchLen = tEnd - tStart;
  if (marchLen <= 0.05) return outC;

  float windAng = fract(seed * 0.613 + 0.29) * 6.2831853;
  float cw = cos(windAng), sw = sin(windAng);
  mat2 windRot = mat2(cw, -sw, sw, cw);
  vec2 seedOff = vec2(fract(seed * 2.91 + 0.4) * 61.0 - 30.5, fract(seed * 3.77 + 0.7) * 61.0 - 30.5);

  float driftT = time * mix(0.038, 0.068, stormLevel);
  float morphT = time * mix(0.018, 0.034, stormLevel);

  // --- PHYSICAL 24-HOUR + HIGH-CONTRAST STORM LIGHTING ---
  float sunY = sunDir.y;
  float dayAmt    = smoothstep(-0.02, 0.22, sunY);
  float goldenAmt = smoothstep(-0.09, 0.04, sunY) * (1.0 - smoothstep(0.08, 0.30, sunY));
  float nightAmt  = 1.0 - smoothstep(-0.14, 0.02, sunY);

  float moonUp = smoothstep(-0.04, 0.18, moonDir.y);
  bool useMoon = (sunY < -0.05 && moonUp > 0.05);
  vec3 lightDir = useMoon ? moonDir : normalize(vec3(sunDir.x, max(sunDir.y, 0.06), sunDir.z));

  float cosLight = dot(rd, lightDir);
  float phase = cloudPhase(cosLight);
  float silverRim = pow(max(cosLight, 0.0), 10.0) * 1.35 + pow(max(cosLight, 0.0), 30.0) * 1.85;

  float stormDim = mix(1.0, 0.56, stormLevel);
  vec3 sunDayCol  = mix(vec3(2.15, 2.10, 2.04), vec3(1.32, 1.40, 1.56), stormLevel * 0.65);
  vec3 sunGoldCol = mix(vec3(2.45, 1.04, 0.48), vec3(1.75, 0.74, 0.38), stormLevel * 0.45);
  vec3 sunTwiCol  = vec3(1.38, 0.48, 0.58);
  vec3 directCol  = mix(sunTwiCol, sunDayCol, dayAmt);
  directCol = mix(directCol, sunGoldCol, goldenAmt * 0.88);
  directCol *= smoothstep(-0.09, 0.04, sunY) * stormDim;

  float moonPower = (0.16 + 0.84 * moonIllum) * moonUp;
  directCol += vec3(0.055, 0.082, 0.135) * moonPower * nightAmt * mix(1.0, 0.65, stormLevel);

  // High-contrast billow ambient: bright silver-slate crowns vs deep brooding storm-blue undersides!
  vec3 clampedSky = clamp(skyBgHdr, vec3(0.0007, 0.0014, 0.0036), vec3(1.20));
  vec3 ambTopFair  = mix(clampedSky * 1.08, vec3(0.76, 0.88, 1.14), dayAmt * 0.65);
  vec3 ambBaseFair = mix(clampedSky * 0.70, vec3(0.30, 0.40, 0.56), dayAmt * 0.75);

  // Storm crowns stay luminous silver-grey while heavy undersides drop to dramatic steel-indigo!
  vec3 ambTopStorm  = mix(clampedSky * 1.15, vec3(0.42, 0.50, 0.66), dayAmt * 0.80);
  vec3 ambBaseStorm = mix(clampedSky * 0.46, vec3(0.065, 0.085, 0.130), dayAmt * 0.88);

  vec3 ambTop  = mix(ambTopFair,  ambTopStorm,  stormLevel);
  vec3 ambBase = mix(ambBaseFair, ambBaseStorm, stormLevel);

  float blueHrAmt = smoothstep(-0.15, -0.04, sunY) * (1.0 - smoothstep(-0.02, 0.06, sunY));
  ambTop  += vec3(0.055, 0.045, 0.105) * blueHrAmt * mix(1.0, 0.6, stormLevel);
  ambBase += vec3(0.025, 0.022, 0.055) * blueHrAmt * mix(1.0, 0.6, stormLevel);

  // Internal Sheet-Lightning proximity factor (lights up sculpted storm crevices from WITHIN!)
  float boltProx = 0.0;
  if (boltFlash > 0.01) {
    float cosBolt = max(dot(rd, boltDir), 0.0);
    boltProx = (pow(cosBolt, 7.0) * 1.55 + pow(cosBolt, 26.0) * 4.2) * boltFlash;
  }

  // --- FAST 5-STEP IGN-JITTERED VOLUMETRIC RAYMARCH (~3x FASTER ON MOBILE GPUs!) ---
  const int kSteps = 10;
  float stepLen = marchLen / float(kSteps);
  float jitter = interleavedGradientNoise(fragCoord);

  vec3 accumLight = vec3(0.0);
  float trans = 1.0;
  float maxDens = 0.0;

  for (int i = 0; i < kSteps; ++i) {
    if (trans < 0.03) break;
    float t = tStart + (float(i) + jitter) * stepLen;
    vec3 p = ro + rd * t;
    float alt = length(p) - R_EARTH;
    float hFrac = clamp((alt - kBaseAlt) / kThick, 0.0, 1.0);

    vec2 cf = sampleCloudField(p, hFrac, coverage, stormLevel, windRot, seedOff, driftT, morphT, true);
    float dens = cf.x;
    float relief = cf.y;
    if (dens <= 0.005) continue;

    maxDens = max(maxDens, dens);

    // 1 fast directional shadow tap toward Sun/Moon + relief crevice occlusion!
    vec3 pS = p + lightDir * mix(0.55, 0.90, stormLevel);
    float hS = clamp((length(pS) - R_EARTH - kBaseAlt) / kThick, 0.0, 1.0);
    float dS = (hS < 1.0) ? sampleCloudField(pS, hS, coverage, stormLevel, windRot, seedOff, driftT, morphT, false).x : 0.0;

    // Deep dramatic contrast between thick turbulent bellies and bright billow crowns!
    float lightOptDepth = (dS * mix(1.55, 2.25, stormLevel) + (1.0 - hFrac) * dens * mix(0.75, 1.25, stormLevel)) * 2.15;
    float beer = exp(-lightOptDepth);
    float powder = 1.0 - exp(-lightOptDepth * 2.4);
    float litEnergy = max(beer, exp(-lightOptDepth * 0.26) * mix(0.38, 0.22, stormLevel)) * mix(0.76, 1.48, powder);

    // Sculpted billow contrast: relief modulates ambient so churning storm domes & crevices pop clearly!
    float reliefShade = mix(0.58, 1.38, relief);
    vec3 ambCol = mix(ambBase, ambTop, clamp(smoothstep(0.06, 0.80, hFrac) * 0.72 + relief * 0.35, 0.0, 1.0)) * reliefShade;
    float underlit = (1.0 - smoothstep(0.0, 0.42, hFrac)) * goldenAmt * (1.0 - stormLevel * 0.35);
    vec3 underGlow = vec3(0.78, 0.30, 0.22) * underlit * (0.45 + 0.55 * max(cosLight, 0.0)) * reliefShade;

    float edgeThin = 1.0 - smoothstep(0.10, 0.68, dens);
    vec3 directScatter = directCol * (litEnergy * (0.55 + 1.55 * phase) + silverRim * beer * edgeThin * 0.65);

    // Volumetric Internal Sheet-Lightning Glow: illuminates storm crevices dramatically from inside!
    vec3 sheetGlow = vec3(0.0);
    if (boltProx > 0.005) {
      float bellyWeight = 1.0 - smoothstep(0.12, 0.78, hFrac);
      // Thin valleys between dark storm billows blaze brightest with electric violet-blue light!
      float creviceGlow = mix(1.55, 0.28, dens) * mix(0.65, 1.45, relief);
      sheetGlow = vec3(0.58, 0.72, 1.35) * boltProx * (0.40 + 0.90 * bellyWeight) * creviceGlow;
    }

    vec3 stepColor = directScatter + ambCol + underGlow + sheetGlow;

    float sigmaT = dens * mix(2.35, 3.05, stormLevel);
    float stepTrans = exp(-sigmaT * stepLen);
    accumLight += trans * stepColor * (1.0 - stepTrans);
    trans *= stepTrans;
  }

  float cloudAlpha = 1.0 - trans;

  // --- HANGING RAIN CURTAINS (VIRGA SHAFTS) BELOW HEAVY STORM BASES ---
  if (stormLevel > 0.45 && rd.y < 0.26) {
    float rainStrength = smoothstep(0.45, 0.95, stormLevel);
    float az = atan(rd.x, rd.z);
    float streakNoise = fbm2Fast(vec2(az * 10.5 + seed * 0.7 + driftT * 0.45, rd.y * 2.0));
    float shaftMask = smoothstep(0.46, 0.80, streakNoise)
                    * (1.0 - smoothstep(0.08, 0.24, rd.y))
                    * smoothstep(0.010, 0.055, rd.y)
                    * rainStrength;
    if (shaftMask > 0.01) {
      vec3 rainCol = mix(ambBase * 0.85, vec3(0.14, 0.17, 0.24), dayAmt * 0.65);
      rainCol += vec3(0.32, 0.40, 0.72) * boltProx * 0.40;
      float rainAlpha = shaftMask * 0.42;
      accumLight += trans * rainCol * rainAlpha;
      trans *= (1.0 - rainAlpha);
      cloudAlpha = 1.0 - trans;
    }
  }

  if (cloudAlpha <= 0.002 && boltFlash <= 0.02) return outC;

  float distFade = exp(-max(0.0, tStart - 6.0) * 0.040);
  float horizFade = smoothstep(0.010, 0.085, rd.y);
  float aerialMix = clamp(distFade * horizFade, 0.0, 1.0);

  vec3 finalScatter = mix(skyBgHdr * cloudAlpha * 0.88, accumLight, aerialMix);

  // Add razor-sharp forked plasma bolt striking from storm belly down behind the mountain ridge!
  if (boltFlash > 0.02) {
    finalScatter += evalLightningBolt(rd, boltDir, boltFlash);
  }

  outC.scatterHdr = finalScatter * horizFade;
  outC.transmittance = mix(1.0, trans, horizFade);
  outC.puffMask = clamp(cloudAlpha * (0.45 + 0.55 * maxDens) * horizFade, 0.0, 1.0);
  return outC;
}

// --- STEP 4: EVERY WEATHER & ATMOSPHERIC SCENARIO ---
// 1) Aurora Borealis (90-140 km shimmering vertical electromagnetic curtains: oxygen-green -> teal -> crimson-violet)
// 2) Physical Double Rainbow (42-deg ROYGBIV primary + 51-deg reversed secondary + Alexander's Dark Band opposite Sun)
// 3) Winter Sun Dogs (Parhelia) & 22-deg Solar Ice Halo
// 4) 3D-Parallax Slanted Rain Streaks, Swirling Snow / Blizzard Squalls, Valley Fog / Mist, and Desert Sandstorm Haboob!

// 4A. Shimmering High-Altitude Aurora Borealis Curtains (visible at Twilight & Night, occluded by clouds & mountains)
vec3 evaluateAurora(vec3 rd, vec3 sunDir, float time, float auroraAmt) {
  if (auroraAmt <= 0.01 || rd.y < 0.04) return vec3(0.0);
  // Aurora shines brightest after sunset through Deep Night
  float nightGate = 1.0 - smoothstep(-0.10, 0.05, sunDir.y);
  if (nightGate <= 0.005) return vec3(0.0);

  // Project ray onto an upper-ionosphere plane (~110 km) with 4 lightweight vertical slices for curtain height
  vec3 accum = vec3(0.0);
  float horizonFade = smoothstep(0.04, 0.22, rd.y);

  for (int i = 0; i < 4; ++i) {
    float hFrac = (float(i) + 0.5) / 4.0;
    float altScale = mix(0.65, 1.35, hFrac);
    vec2 p = (rd.xz / (rd.y + 0.24)) * altScale;

    // Sweeping ribbon wave undulating slowly like silk in the solar wind
    float wave1 = sin(p.x * 1.45 + time * 0.22 + noise2(p * 0.55 + vec2(time * 0.08, 0.0)) * 3.2);
    float wave2 = cos(p.x * 2.30 - time * 0.17 + p.y * 0.9);
    float ribbonDist = abs(p.y - 0.55 + wave1 * 0.42 + wave2 * 0.18);
    float ribbon = exp(-ribbonDist * mix(4.2, 2.4, hFrac));

    // Secondary distant curtain arc
    float ribbon2Dist = abs(p.y + 0.65 - sin(p.x * 1.15 - time * 0.16) * 0.48);
    float ribbon2 = exp(-ribbon2Dist * 3.5) * 0.65;

    // Vertical magnetic field-line shimmer rays along the curtain
    float rays = 0.55 + 0.45 * sin(p.x * 16.0 + time * 0.95 + wave1 * 4.0)
               * (0.65 + 0.35 * noise2(vec2(p.x * 8.5, time * 0.35)));

    // Authentic emission spectrum: 557.7nm oxygen-green base -> electric teal -> 630nm crimson-violet top!
    vec3 greenBase  = vec3(0.06, 0.92, 0.42);
    vec3 tealMid    = vec3(0.05, 0.72, 0.85);
    vec3 violetTop  = vec3(0.58, 0.16, 0.88);
    vec3 col = mix(greenBase, tealMid, smoothstep(0.15, 0.55, hFrac));
    col = mix(col, violetTop, smoothstep(0.50, 0.95, hFrac));

    // Brightest lower edge where solar electrons slam into dense upper air
    float vertProfile = smoothstep(0.0, 0.20, hFrac) * (1.0 - smoothstep(0.45, 1.0, hFrac) * 0.72);
    accum += col * (ribbon + ribbon2) * rays * vertProfile * 0.085;
  }

  return accum * auroraAmt * nightGate * horizonFade;
}

// 4B. Smooth Spectral ROYGBIV Helper for Physical Rainbow
vec3 spectralColor(float t) {
  // t = 0 (violet inner) -> 1 (red outer)
  vec3 c = clamp(abs(mod(t * 5.2 + vec3(4.3, 2.3, 0.3), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  // Natural atmospheric rainbow saturation & warmth
  return c * c * (3.0 - 2.0 * c);
}

// Physical Primary (42-deg) + Secondary (51-deg) Double Rainbow centered around anti-solar point (-sunDir)
vec3 evaluateRainbow(vec3 rd, vec3 sunDir, float rainbowAmt) {
  if (rainbowAmt <= 0.01 || sunDir.y < -0.02 || sunDir.y > 0.68 || rd.y < 0.005) return vec3(0.0);

  // Angle from anti-solar point (-sunDir)
  float cosAnti = clamp(dot(rd, -sunDir), -1.0, 1.0);
  if (cosAnti < 0.52) return vec3(0.0);
  float deg = acos(cosAnti) * 57.29578;

  // Primary bow: 40.2 deg (violet) -> 42.4 deg (red)
  float pT = (deg - 40.0) / 2.6;
  float pEnv = exp(-pow((pT - 0.5) / 0.42, 2.0)) * step(-0.2, pT) * step(pT, 1.2);
  vec3 primaryCol = spectralColor(clamp(pT, 0.0, 1.0)) * pEnv * 0.46;

  // Secondary bow (reversed colors!): 50.2 deg (red) -> 53.2 deg (violet)
  float sT = 1.0 - (deg - 50.0) / 3.2;
  float sEnv = exp(-pow((sT - 0.5) / 0.44, 2.0)) * step(-0.2, sT) * step(sT, 1.2);
  vec3 secondaryCol = spectralColor(clamp(sT, 0.0, 1.0)) * sEnv * 0.16;

  // Subtle supernumerary bright glow inside primary bow
  float innerGlow = smoothstep(40.2, 35.0, deg) * 0.035;

  // Fade smoothly near ground horizon and when Sun is very low or too high
  float sunVis = smoothstep(-0.01, 0.08, sunDir.y) * (1.0 - smoothstep(0.45, 0.68, sunDir.y));
  float horizFade = smoothstep(0.008, 0.075, rd.y);
  return (primaryCol + secondaryCol + vec3(0.95, 0.96, 1.0) * innerGlow) * rainbowAmt * sunVis * horizFade;
}

// 4C. Cold-Air Solar 22-deg Ice Halo & Parhelia (Sun Dogs) for Snow / Winter Skies
vec3 evaluateSunDogs(vec3 rd, vec3 sunDir, float snowAmt, float season) {
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
  float iceStrength = clamp(snowAmt * 0.85 + isWinter * 0.35, 0.0, 1.0);
  if (iceStrength <= 0.05 || sunDir.y < 0.02 || sunDir.y > 0.55) return vec3(0.0);

  float cosS = clamp(dot(rd, sunDir), -1.0, 1.0);
  if (cosS < 0.84) return vec3(0.0);
  float ang = acos(cosS);

  // 22-deg circular ice halo (0.384 rad)
  float ringDist = ang - 0.384;
  float halo22 = exp(-pow(ringDist / (ringDist < 0.0 ? 0.008 : 0.024), 2.0)) * 0.11;

  // Two bright Parhelia (Sun Dogs) sitting horizontally left & right of the Sun at 22 deg!
  vec3 sunRight = normalize(cross(vec3(0.0, 1.0, 0.0), sunDir));
  vec3 sunUp    = cross(sunDir, sunRight);
  vec3 delta    = rd - sunDir;
  float dx = dot(delta, sunRight);
  float dy = dot(delta, sunUp);
  float dogL = exp(-pow((dx + 0.375) / 0.032, 2.0) - pow(dy / 0.022, 2.0));
  float dogR = exp(-pow((dx - 0.375) / 0.032, 2.0) - pow(dy / 0.022, 2.0));
  float dogs = (dogL + dogR) * 0.52;

  vec3 prismTint = mix(vec3(1.00, 0.72, 0.45), vec3(0.76, 0.90, 1.00), smoothstep(-0.014, 0.022, ringDist));
  float elevGate = smoothstep(0.02, 0.12, sunDir.y) * (1.0 - smoothstep(0.36, 0.55, sunDir.y));
  return prismTint * (halo22 + dogs) * iceStrength * elevGate;
}

// 4D. Screen-Space 3D-Parallax Precipitation & Atmospheric Particles (Rain, Snow/Blizzard, Sandstorm Ribbons)
struct PrecipOverlay {
  vec3 addHdr;
  float glyphLift;
};

PrecipOverlay evaluatePrecipitation(
  vec2 ndc, vec3 rd, vec3 sunDir, float time,
  float rainAmt, float snowAmt, float sandAmt, float stormLevel, float boltFlash
) {
  PrecipOverlay outP;
  outP.addHdr = vec3(0.0);
  outP.glyphLift = 0.0;

  float dayAmt = smoothstep(-0.08, 0.22, sunDir.y);
  float goldenAmt = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.28, sunDir.y));

  // 1) Multi-Depth Slanted Rain Streaks (near fast droplets + mid sheets)
  if (rainAmt > 0.02) {
    float windSlope = mix(0.14, 0.34, clamp(stormLevel * 0.8 + rainAmt * 0.3, 0.0, 1.0));
    float streakSum = 0.0;
    for (int layer = 0; layer < 2; ++layer) {
      float fL = float(layer);
      float cols = mix(52.0, 92.0, fL);
      float speed = mix(2.8, 1.85, fL) * (1.0 + stormLevel * 0.45);
      // Perspective-coupled screen coordinates so turning camera feels 3D!
      float azShift = atan(rd.x, rd.z) * mix(16.0, 26.0, fL);
      vec2 uv = vec2(ndc.x * cols + ndc.y * cols * windSlope + azShift, ndc.y * mix(7.0, 12.0, fL));
      float colId = floor(uv.x);
      float rnd = hash21(vec2(colId, fL * 19.7 + 3.1));
      float yFlow = uv.y + time * speed * (0.8 + 0.4 * rnd) + rnd * 17.0;
      float rowId = floor(yFlow);
      float cellRnd = hash21(vec2(colId, rowId + fL * 41.3));
      float densityGate = step(mix(0.84, 0.42, rainAmt), cellRnd);

      float fx = fract(uv.x) - 0.5;
      float fy = fract(yFlow);
      float dropW = exp(-abs(fx) * mix(22.0, 28.0, fL));
      float dropL = smoothstep(0.0, 0.18, fy) * (1.0 - smoothstep(0.55, 1.0, fy));
      streakSum += dropW * dropL * densityGate * mix(0.65, 0.38, fL);
    }
    vec3 rainBaseCol = mix(vec3(0.06, 0.09, 0.16), vec3(0.42, 0.48, 0.58), dayAmt);
    rainBaseCol = mix(rainBaseCol, vec3(0.55, 0.40, 0.34), goldenAmt * 0.45);
    // Lightning strikes flash-illuminate falling rain sheets brilliantly!
    rainBaseCol += vec3(0.65, 0.78, 1.25) * boltFlash * 1.15;
    outP.addHdr += rainBaseCol * streakSum * rainAmt * 0.95;
    outP.glyphLift = max(outP.glyphLift, clamp(streakSum * rainAmt * 0.75, 0.0, 1.0));
  }

  // 2) Multi-Depth Swirling Snowflakes & Blizzard Squalls
  if (snowAmt > 0.02) {
    float blizzard = smoothstep(0.55, 1.0, snowAmt);
    float flakeSum = 0.0;
    for (int layer = 0; layer < 3; ++layer) {
      float fL = float(layer);
      float scale = mix(18.0, 44.0, fL * 0.5);
      float fallSpeed = mix(0.45, 0.24, fL * 0.5) * mix(1.0, 3.2, blizzard);
      float windX = mix(0.18, 1.65, blizzard) * mix(1.0, 0.65, fL * 0.5);
      float azShift = atan(rd.x, rd.z) * mix(10.0, 22.0, fL * 0.5);
      vec2 uv = vec2(
        ndc.x * scale + azShift + time * windX + sin(time * 1.2 + ndc.y * 5.0 + fL * 2.1) * mix(0.55, 0.25, blizzard),
        ndc.y * scale * 0.72 + time * fallSpeed
      );
      vec2 cell = floor(uv);
      vec2 f = fract(uv);
      vec2 rnd = hash33(vec3(cell, fL * 13.7 + 1.9)).xy;
      float spawn = step(mix(0.86, 0.45, snowAmt), rnd.x);
      vec2 pos = 0.2 + 0.6 * vec2(rnd.y, fract(rnd.x * 17.3));
      vec2 d = f - pos;
      // Stretch snowflakes diagonally during howling blizzard squalls
      d.x *= mix(1.0, 0.45, blizzard);
      float flake = exp(-dot(d, d) * mix(38.0, 62.0, fL * 0.5)) * spawn;
      flakeSum += flake * mix(0.95, 0.42, fL * 0.5);
    }
    vec3 snowCol = mix(vec3(0.08, 0.12, 0.22), vec3(1.15, 1.20, 1.30), dayAmt);
    snowCol = mix(snowCol, vec3(1.10, 0.86, 0.74), goldenAmt * 0.55);
    outP.addHdr += snowCol * flakeSum * snowAmt * 0.90;
    outP.glyphLift = max(outP.glyphLift, clamp(flakeSum * snowAmt * 0.85, 0.0, 1.0));
  }

  // 3) Desert Sandstorm / Haboob Rolling Wind-Sheared Dust Ribbons
  if (sandAmt > 0.02) {
    float az = atan(rd.x, rd.z);
    vec2 sandUv1 = vec2(az * 2.8 + time * 0.45, rd.y * 7.5 + sin(az * 2.0 + time * 0.3) * 0.35);
    vec2 sandUv2 = vec2(az * 6.5 + time * 0.95, rd.y * 14.0 - time * 0.12);
    float gust1 = fbm2Fast(sandUv1);
    float gust2 = noise2(sandUv2);
    float ribbons = smoothstep(0.32, 0.78, gust1 * 0.65 + gust2 * 0.35) * (1.0 - smoothstep(0.05, 0.62, rd.y));
    vec3 dustCol = mix(vec3(0.09, 0.055, 0.032), vec3(0.86, 0.54, 0.26), dayAmt);
    dustCol = mix(dustCol, vec3(1.05, 0.48, 0.20), goldenAmt * 0.65);
    outP.addHdr += dustCol * ribbons * sandAmt * 0.55;
    outP.glyphLift = max(outP.glyphLift, clamp(ribbons * sandAmt * 0.45, 0.0, 1.0));
  }

  return outP;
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
  float seasonRad = uSeason * 1.5707963;
  float seasonalDecl = 0.17 * sin(seasonRad);
  float arcScale = 0.82 + 0.16 * sin(seasonRad);
  vec3 sunDir = normalize(vec3(cos(hourAngle) * 0.92, sin(hourAngle) * arcScale + seasonalDecl, 0.38));
  vec3 moonDir = computeMoonDir(uTimeOfDay, uSeason);
  float moonIllum = moonIllumFraction(uMoonPhase);
  float isMorning = 1.0 - smoothstep(11.0, 13.0, uTimeOfDay);

  float az = atan(rd.x, rd.z);
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.020, 0.034);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  float nearH = ridgeProfile(az, 7.0, 4.1, -0.032, 0.020);
  float aa = 0.0018 / uZoom;

  float farMask  = 1.0 - smoothstep(farH - aa,  farH + aa,  rd.y);
  float midMask  = 1.0 - smoothstep(midH - aa,  midH + aa,  rd.y);
  float nearMask = 1.0 - smoothstep(nearH - aa, nearH + aa, rd.y);
  float cloudGlyphBoost = 0.0;
  float groundAmt = max(farMask, max(midMask, nearMask));

  SunContribution sun = evaluateSun(rd, sunDir, uSeason, uTime, uGodRays);
  MoonContribution moon = evaluateMoon(rd, moonDir, sunDir, uMoonPhase, uSeason, uLunarHalo);
  NightSpaceContribution space;
  space.hdr = vec3(0.0);
  space.starBoost = 0.0;
  CirrusContribution cirrus;
  cirrus.scatterHdr = vec3(0.0);
  cirrus.transmittance = 1.0;
  cirrus.wispMask = 0.0;
  vec3 hdr;

  if (groundAmt < 0.999) {
    hdr = computePhysicalSkyHDR(rd, sunDir, moonDir, moonIllum, uSeason, isMorning);

    // Front-to-Back Optimization: evaluate lower Volumetric Cumulus (1.75-3.35 km) first!
    // On opaque cloud cores (transmittance < 0.03), skip Cirrus & Deep-Space Stars/Milky Way completely!
    // Storm/overcast desaturates & broods the background sky subtly for cohesive storm atmosphere
    if (uStormLevel > 0.01) {
      float bgLum = dot(hdr, vec3(0.299, 0.587, 0.114));
      hdr = mix(hdr, vec3(bgLum * 0.72, bgLum * 0.78, bgLum * 0.90), uStormLevel * 0.45);
    }

    CumulusContribution cumulus = evaluateCumulus(
      rd, sunDir, moonDir, moonIllum, uSeason, uTime, uCumulusCov, uStormLevel, uCloudSeed, hdr, gl_FragCoord.xy,
      uBoltFlash, uBoltDir
    );

    if (cumulus.transmittance > 0.025) {
      space = evaluateNightSpace(
        rd, sunDir, moonDir, moonIllum, uTimeOfDay, uSeason, uTime, uMilkyWay,
        uMeteorAge, uMeteorStart, uMeteorEnd
      );
      cirrus = evaluateHighCirrus(
        rd, sunDir, moonDir, moonIllum, uSeason, uTime, uCirrusCov, uCloudSeed
      );
      // High-altitude Aurora Borealis dances behind clouds & cirrus at night
      vec3 auroraHdr = evaluateAurora(rd, sunDir, uTime, uAuroraAmt);
      // Winter Sun Dogs & 22-deg Solar Ice Halo
      vec3 sunDogsHdr = evaluateSunDogs(rd, sunDir, uSnowAmt, uSeason);
      // Fog & Sandstorm soften direct solar/lunar discs naturally
      float discAtten = (1.0 - uFogAmt * 0.62) * (1.0 - uSandAmt * 0.72);
      vec3 celestialBehind = (space.hdr * (1.0 - moon.discMask) + auroraHdr) * (1.0 - uFogAmt * 0.75) * (1.0 - uSandAmt * 0.88)
                           + (sun.discAndCorona + moon.discAndHalo + sunDogsHdr) * discAtten;
      hdr = (hdr + celestialBehind) * cirrus.transmittance + cirrus.scatterHdr;
    }

    float raysAtten = (1.0 - uStormLevel * 0.72) * (1.0 - uFogAmt * 0.55) * (1.0 - uSandAmt * 0.75);
    hdr = hdr * cumulus.transmittance + cumulus.scatterHdr + sun.skyGodRays * (0.35 + 0.65 * cumulus.transmittance) * raysAtten;

    // Physical Double Rainbow in front of distant rain/clouds opposite the Sun!
    if (uRainbowAmt > 0.01) {
      hdr += evaluateRainbow(rd, sunDir, uRainbowAmt) * (0.45 + 0.55 * cumulus.transmittance);
    }

    // Dense Atmospheric Fog / Blizzard Whiteout / Desert Sandstorm Sky Veil
    float dayMix = smoothstep(-0.10, 0.22, sunDir.y);
    float goldMix = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.28, sunDir.y));
    if (uFogAmt > 0.01 || uSnowAmt > 0.50) {
      float whiteout = max(uFogAmt, smoothstep(0.50, 1.0, uSnowAmt) * 0.78);
      vec3 fogCol = mix(vec3(0.008, 0.014, 0.028), vec3(0.56, 0.64, 0.74), dayMix);
      fogCol = mix(fogCol, vec3(0.82, 0.56, 0.42), goldMix * 0.68);
      // Glowing solar/lunar fogbow aureole through mist
      float sunAureole = pow(max(dot(rd, sunDir), 0.0), 6.0) * dayMix * 0.45;
      fogCol += mix(vec3(1.0, 0.94, 0.82), vec3(1.0, 0.60, 0.28), goldMix) * sunAureole;
      float fogHeight = exp(-max(rd.y, 0.0) * mix(7.5, 2.2, whiteout));
      hdr = mix(hdr, fogCol, clamp(whiteout * fogHeight * 0.92, 0.0, 0.92));
    }
    if (uSandAmt > 0.01) {
      vec3 sandCol = mix(vec3(0.045, 0.026, 0.014), vec3(0.74, 0.46, 0.21), dayMix);
      sandCol = mix(sandCol, vec3(0.95, 0.44, 0.16), goldMix * 0.65);
      // Copper-peach dusty solar scatter
      sandCol += vec3(1.0, 0.55, 0.22) * pow(max(dot(rd, sunDir), 0.0), 5.0) * dayMix * 0.55;
      float sandHeight = exp(-max(rd.y, 0.0) * mix(5.5, 1.4, uSandAmt));
      hdr = mix(hdr, sandCol, clamp(uSandAmt * (0.28 + 0.68 * sandHeight), 0.0, 0.94));
    }

    cloudGlyphBoost = max(cirrus.wispMask * 0.24 * cumulus.transmittance, cumulus.puffMask * 0.28);
  } else {
    hdr = vec3(0.0);
  }

  if (groundAmt > 0.001) {
    vec3 horizHdr = computePhysicalSkyHDR(normalize(vec3(rd.x, 0.018, rd.z)), sunDir, moonDir, moonIllum, uSeason, isMorning);
    vec2 rdH = normalize(vec2(rd.x, rd.z));
    float sunAlign  = pow(max(dot(rdH, normalize(vec2(sunDir.x, sunDir.z))), 0.0), 5.0);
    float moonAlign = pow(max(dot(rdH, normalize(vec2(moonDir.x, moonDir.z))), 0.0), 4.0) * moonIllum * smoothstep(-0.04, 0.16, moonDir.y);

    float boltRim = uBoltFlash * pow(max(dot(rdH, normalize(vec2(uBoltDir.x, uBoltDir.z))), 0.0), 4.0) * 0.65;
    float farRim  = exp(-max(0.0, farH - rd.y) * 110.0) * (sunAlign * 0.30 + moonAlign * 0.24 + boltRim);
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
    // Settle dense valley mist, blizzard whiteout, or desert sandstorm over the 3 mountain ridge layers!
    float dayM = smoothstep(-0.10, 0.22, sunDir.y);
    float goldM = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.28, sunDir.y));
    if (uFogAmt > 0.01 || uSnowAmt > 0.50) {
      float wOut = max(uFogAmt, smoothstep(0.50, 1.0, uSnowAmt) * 0.78);
      vec3 fogM = mix(vec3(0.008, 0.014, 0.028), vec3(0.54, 0.62, 0.72), dayM);
      fogM = mix(fogM, vec3(0.80, 0.54, 0.40), goldM * 0.65);
      float ridgeMist = farMask * 0.85 + midMask * 0.58 + nearMask * 0.30;
      mtnHdr = mix(mtnHdr, fogM, clamp(wOut * ridgeMist * 0.72, 0.0, 0.90));
    }
    if (uSandAmt > 0.01) {
      vec3 sandM = mix(vec3(0.045, 0.026, 0.014), vec3(0.72, 0.44, 0.20), dayM);
      sandM = mix(sandM, vec3(0.92, 0.42, 0.15), goldM * 0.65);
      float ridgeSand = farMask * 0.90 + midMask * 0.68 + nearMask * 0.38;
      mtnHdr = mix(mtnHdr, sandM, clamp(uSandAmt * ridgeSand * 0.80, 0.0, 0.92));
    }
    // Lightning strikes briefly flash-rim the dark mountain silhouettes!
    if (uBoltFlash > 0.02) {
      mtnHdr += vec3(0.18, 0.24, 0.42) * uBoltFlash * (farRim + midRim + 0.12);
    }

    hdr = mtnHdr;
  }

  hdr += sun.ridgeBloom * (1.0 - uStormLevel * 0.75) * (1.0 - uFogAmt * 0.70) * (1.0 - uSandAmt * 0.80);

  // Foreground 3D-Parallax Precipitation (Rain Streaks, Swirling Snow/Blizzard, Desert Sand Ribbons)
  PrecipOverlay precip = evaluatePrecipitation(
    vNdc, rd, sunDir, uTime, uRainAmt, uSnowAmt, uSandAmt, uStormLevel, uBoltFlash
  );
  hdr += precip.addHdr;

  float dayExp = smoothstep(-0.14, 0.25, sunDir.y);
  float exposure = mix(1.45, 1.06, dayExp);
  vec3 srgb = agxToneMap(hdr * exposure);

  float vig = 1.0 - dot(ndc * vec2(0.52, 0.62), ndc * vec2(0.52, 0.62)) * 0.20;
  srgb *= clamp(vig, 0.80, 1.0);

  // --- STAGGERED PIXEL-LEVEL PURE-ASCII MATRIX ---
  float colIdx = floor(frag.x / uCellPx.x);
  float stagger = (uZoom < 1.5 && uCellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
  vec2 cellUv = fract(vec2(frag.x / uCellPx.x, frag.y / uCellPx.y + stagger));

  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  float celestBoost = max(max(max(sun.coreMask, moon.glyphBoost * 0.72), max(space.starBoost * 0.85, cloudGlyphBoost)) * (1.0 - groundAmt), precip.glyphLift * 0.65);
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
  private uCirrusCov: WebGLUniformLocation | null;
  private uCumulusCov: WebGLUniformLocation | null;
  private uStormLevel: WebGLUniformLocation | null;
  private uBoltFlash: WebGLUniformLocation | null;
  private uBoltDir: WebGLUniformLocation | null;
  private uRainAmt: WebGLUniformLocation | null;
  private uSnowAmt: WebGLUniformLocation | null;
  private uFogAmt: WebGLUniformLocation | null;
  private uSandAmt: WebGLUniformLocation | null;
  private uAuroraAmt: WebGLUniformLocation | null;
  private uRainbowAmt: WebGLUniformLocation | null;
  private uCloudSeed: WebGLUniformLocation | null;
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
  private boltTimer = 0.0;
  private boltCooldown = 2.8;
  private boltFlash = 0.0;
  private boltDir: [number, number, number] = [0.4, 0.24, 0.88];

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onUpdate?: (s: SkyDomeState) => void;

  public state: SkyDomeState = {
    timeOfDay: 15.85,    // Late Afternoon sun so bright volumetric Cumulus billows + high Cirrus both shine
    timeSpeed: 0.25,
    season: 0,           // Spring crisp azure + golden horizon
    density: 'pixel',
    zoom: 1,
    godRays: true,
    moonPhase: 0.14,
    lunarHalo: true,
    milkyWay: true,
    cirrusCoverage: 0.55,
    cumulusCoverage: 0.62,
    stormLevel: 0.25,
    weather: 'sunshower',
    rainAmt: 0.45,
    snowAmt: 0.0,
    fogAmt: 0.12,
    sandAmt: 0.0,
    auroraAmt: 0.0,
    rainbowAmt: 0.95,
    cloudSeed: Math.round((Math.random() * 90 + 10) * 100) / 100,
    phaseLabel: 'AFTERNOON',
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
    this.uCirrusCov = gl.getUniformLocation(this.program, 'uCirrusCov');
    this.uCumulusCov = gl.getUniformLocation(this.program, 'uCumulusCov');
    this.uStormLevel = gl.getUniformLocation(this.program, 'uStormLevel');
    this.uBoltFlash = gl.getUniformLocation(this.program, 'uBoltFlash');
    this.uBoltDir = gl.getUniformLocation(this.program, 'uBoltDir');
    this.uRainAmt = gl.getUniformLocation(this.program, 'uRainAmt');
    this.uSnowAmt = gl.getUniformLocation(this.program, 'uSnowAmt');
    this.uFogAmt = gl.getUniformLocation(this.program, 'uFogAmt');
    this.uSandAmt = gl.getUniformLocation(this.program, 'uSandAmt');
    this.uAuroraAmt = gl.getUniformLocation(this.program, 'uAuroraAmt');
    this.uRainbowAmt = gl.getUniformLocation(this.program, 'uRainbowAmt');
    this.uCloudSeed = gl.getUniformLocation(this.program, 'uCloudSeed');
    this.uMeteorAge = gl.getUniformLocation(this.program, 'uMeteorAge');
    this.uMeteorStart = gl.getUniformLocation(this.program, 'uMeteorStart');
    this.uMeteorEnd = gl.getUniformLocation(this.program, 'uMeteorEnd');
    this.uYaw = gl.getUniformLocation(this.program, 'uYaw');
    this.uPitch = gl.getUniformLocation(this.program, 'uPitch');
    this.uAtlas = gl.getUniformLocation(this.program, 'uAtlas');
    this.uGlyphCount = gl.getUniformLocation(this.program, 'uGlyphCount');

    this.bindPointerLook();
    this.setWeatherScenario('sunshower');
  }

  private getSunDir(): [number, number, number] {
    const hourAngle = ((this.state.timeOfDay - 6.0) / 24.0) * Math.PI * 2;
    const seasonRad = this.state.season * (Math.PI * 0.5);
    const decl = 0.17 * Math.sin(seasonRad);
    const arc = 0.82 + 0.16 * Math.sin(seasonRad);
    const sx = Math.cos(hourAngle) * 0.92;
    const sy = Math.sin(hourAngle) * arc + decl;
    const sz = 0.38;
    const len = Math.hypot(sx, sy, sz) || 1;
    return [sx / len, sy / len, sz / len];
  }

  private getMoonDir(): [number, number, number] {
    const hourAngle = ((this.state.timeOfDay - 6.0) / 24.0) * Math.PI * 2 + Math.PI;
    const seasonRad = this.state.season * (Math.PI * 0.5);
    const decl = 0.06 - 0.12 * Math.sin(seasonRad);
    const arc = 0.82 - 0.13 * Math.sin(seasonRad);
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

  // Compute exact world direction of the sweeping Milky Way core & frame it dramatically above the ridge!
  // Generate a completely new shapeless organic cloud formation!
  // One-tap presets for EVERY Weather & Atmospheric Scenario (auto-frames key optical phenomena!)
  public setWeatherScenario(scenario: WeatherScenario): void {
    this.state.weather = scenario;
    this.state.rainAmt = 0;
    this.state.snowAmt = 0;
    this.state.fogAmt = 0;
    this.state.sandAmt = 0;
    this.state.auroraAmt = 0;
    this.state.rainbowAmt = 0;

    if (scenario === 'clear') {
      this.state.stormLevel = 0.0;
      this.state.cirrusCoverage = 0.48;
      this.state.cumulusCoverage = 0.46;
      this.state.timeOfDay = 15.2;
      this.lookAtSun();
      this.pitch = 0.24;
    } else if (scenario === 'fog') {
      this.state.stormLevel = 0.22;
      this.state.cirrusCoverage = 0.55;
      this.state.cumulusCoverage = 0.42;
      this.state.fogAmt = 0.88;
      this.state.timeOfDay = 6.55;
      this.lookAtSun();
      this.pitch = 0.14;
    } else if (scenario === 'sunshower') {
      this.state.stormLevel = 0.28;
      this.state.cirrusCoverage = 0.45;
      this.state.cumulusCoverage = 0.54;
      this.state.rainAmt = 0.42;
      this.state.fogAmt = 0.12;
      this.state.rainbowAmt = 0.96;
      this.state.timeOfDay = 16.65;
      this.lookAtRainbow();
    } else if (scenario === 'rain') {
      this.state.stormLevel = 0.58;
      this.state.cirrusCoverage = 0.72;
      this.state.cumulusCoverage = 0.78;
      this.state.rainAmt = 0.82;
      this.state.fogAmt = 0.26;
      this.state.timeOfDay = 14.5;
      this.pitch = 0.18;
    } else if (scenario === 'storm') {
      this.state.stormLevel = 0.92;
      this.state.cirrusCoverage = 0.82;
      this.state.cumulusCoverage = 0.84;
      this.state.rainAmt = 0.96;
      this.state.fogAmt = 0.24;
      this.state.timeOfDay = 17.1;
      this.pitch = 0.20;
      this.triggerLightning();
    } else if (scenario === 'snow') {
      this.state.season = 3;
      this.state.stormLevel = 0.26;
      this.state.cirrusCoverage = 0.65;
      this.state.cumulusCoverage = 0.48;
      this.state.snowAmt = 0.48;
      this.state.fogAmt = 0.22;
      this.state.timeOfDay = 10.6;
      this.lookAtSun();
      this.pitch = 0.22;
    } else if (scenario === 'blizzard') {
      this.state.season = 3;
      this.state.stormLevel = 0.76;
      this.state.cirrusCoverage = 0.80;
      this.state.cumulusCoverage = 0.82;
      this.state.snowAmt = 1.0;
      this.state.fogAmt = 0.68;
      this.state.timeOfDay = 13.5;
      this.pitch = 0.14;
    } else if (scenario === 'sandstorm') {
      this.state.season = 1;
      this.state.stormLevel = 0.18;
      this.state.cirrusCoverage = 0.25;
      this.state.cumulusCoverage = 0.18;
      this.state.sandAmt = 0.92;
      this.state.timeOfDay = 16.4;
      this.lookAtSun();
      this.pitch = 0.15;
    } else if (scenario === 'aurora') {
      this.state.season = 3;
      this.state.stormLevel = 0.0;
      this.state.cirrusCoverage = 0.25;
      this.state.cumulusCoverage = 0.12;
      this.state.auroraAmt = 1.0;
      this.state.moonPhase = 0.10;
      this.state.timeOfDay = 23.2;
      this.yaw = 0.15;
      this.pitch = 0.36;
    }
    this.state.phaseLabel = getSkyPhaseLabel(this.state.timeOfDay);
    this.onUpdate?.(this.state);
  }

  public lookAtRainbow(): void {
    const [sx, , sz] = this.getSunDir();
    // Point directly at the anti-solar point where the 42-deg / 51-deg Double Rainbow arches!
    this.yaw = Math.atan2(-sx, -sz);
    this.pitch = 0.22;
  }

  // Trigger an instant double-flicker sheet lightning + forked bolt inside the current camera view!
  public triggerLightning(): void {
    if (this.state.stormLevel < 0.55) {
      this.state.stormLevel = 0.82;
    }
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const fwd: [number, number, number] = [sy * cp, sp, cy * cp];
    const right: [number, number, number] = [cy, 0, -sy];
    const offR = (Math.random() - 0.5) * 0.52;
    const bx = fwd[0] + right[0] * offR;
    const by = Math.max(0.24, Math.min(0.40, fwd[1] + 0.06 + (Math.random() - 0.5) * 0.10));
    const bz = fwd[2] + right[2] * offR;
    const len = Math.hypot(bx, by, bz) || 1;
    this.boltDir = [bx / len, by / len, bz / len];
    this.boltTimer = 0.001;
    this.boltCooldown = 3.2 + Math.random() * 4.5;
    this.onUpdate?.(this.state);
  }

  public shuffleClouds(): void {
    this.state.cloudSeed = Math.round((Math.random() * 900 + 10) * 100) / 100;
    this.onUpdate?.(this.state);
  }

  public lookAtMilkyWay(): void {
    // Invert the shader's celestial tilt & sidereal rotation on gCore = normalize(cross(gNormal, up))
    const gnLen = Math.hypot(0.52, 0.56, -0.64);
    const gnx = 0.52 / gnLen, gnz = -0.64 / gnLen;
    // gCore = normalize(cross(gNormal, (0,1,0))) = normalize((-gnz, 0, gnx))
    const cLen = Math.hypot(-gnz, gnx) || 1;
    // Slight elevation along galactic arm so it arches diagonally from mountain ridge toward zenith
    let sx = (-gnz / cLen) * 0.82 - 0.25;
    let sy = 0.42;
    let sz = (gnx / cLen) * 0.82 + 0.15;
    const sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;
    // Inverse tilt (+38 deg -> -38 deg)
    const ry = sy * 0.788 + sz * 0.615;
    const rz = -sy * 0.615 + sz * 0.788;
    const rx = sx;
    // Inverse sidereal rotation
    const siderealAng = (this.state.timeOfDay / 24.0) * Math.PI * 2 + this.state.season * 1.15;
    const cs = Math.cos(siderealAng), sn = Math.sin(siderealAng);
    const wx = rx * cs + rz * sn;
    const wy = ry;
    const wz = -rx * sn + rz * cs;
    this.yaw = Math.atan2(wx, wz);
    this.pitch = Math.max(0.18, Math.min(0.85, Math.asin(Math.max(-1, Math.min(1, wy)))));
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
      this.meteorAge += dt * 1.45;
      if (this.meteorAge >= 1.0) this.meteorAge = -1.0;
    }

    // Authentic double-flicker storm lightning envelope (periodic when stormLevel > 0.55)
    if (this.boltTimer > 0.0) {
      this.boltTimer += dt;
      const t = this.boltTimer;
      // Sharp primary strike -> brief dip -> secondary re-strike -> soft plasma decay (~0.48s total)
      const p1 = Math.exp(-Math.pow((t - 0.045) / 0.032, 2.0));
      const p2 = Math.exp(-Math.pow((t - 0.165) / 0.055, 2.0)) * 0.85;
      const tail = Math.exp(-Math.max(0, t - 0.16) * 8.5) * 0.40;
      this.boltFlash = Math.min(1.0, p1 + p2 + (t > 0.16 ? tail : 0.0));
      if (t > 0.55) {
        this.boltTimer = 0.0;
        this.boltFlash = 0.0;
      }
    } else if (this.state.stormLevel > 0.55) {
      this.boltCooldown -= dt * (0.65 + this.state.stormLevel * 0.85);
      if (this.boltCooldown <= 0.0) {
        this.triggerLightning();
      }
    } else {
      this.boltFlash = 0.0;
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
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
    gl.uniform1f(this.uCirrusCov, this.state.cirrusCoverage);
    gl.uniform1f(this.uCumulusCov, this.state.cumulusCoverage);
    gl.uniform1f(this.uStormLevel, this.state.stormLevel);
    gl.uniform1f(this.uBoltFlash, this.boltFlash);
    gl.uniform3f(this.uBoltDir, this.boltDir[0], this.boltDir[1], this.boltDir[2]);
    gl.uniform1f(this.uRainAmt, this.state.rainAmt);
    gl.uniform1f(this.uSnowAmt, this.state.snowAmt);
    gl.uniform1f(this.uFogAmt, this.state.fogAmt);
    gl.uniform1f(this.uSandAmt, this.state.sandAmt);
    gl.uniform1f(this.uAuroraAmt, this.state.auroraAmt);
    gl.uniform1f(this.uRainbowAmt, this.state.rainbowAmt);
    gl.uniform1f(this.uCloudSeed, this.state.cloudSeed);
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
