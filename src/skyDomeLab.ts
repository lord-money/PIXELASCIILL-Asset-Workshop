// PIXELASCIILL Workshop — Sky System Step 2A: Celestial Bodies — The Sun
// Builds directly on approved Step 1 (Physical Rayleigh/Mie/Ozone HDR + AgX + Mipmapped Pixel-HD ASCII):
//   + Physically-extinguished Solar Disc with Eddington limb darkening & horizon refraction
//   + Multi-layer Solar Corona, Mie Aureole & subtle anamorphic cinema glare
//   + Ridge-occluded Volumetric Crepuscular Rays (God Rays) pouring over mountain passes
//   + 100% Pure Pixel-Level Mipmapped ASCII (looks Ultra-HD movie at 1x, crisp ASCIIs at 4x Zoom)

export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type AsciiDensity = 'pixel' | 'cinema' | 'macro';

export interface SkyDomeState {
  timeOfDay: number;     // 0..24 hours
  timeSpeed: number;     // 0=paused, 0.35=1x, 2.2=fast
  season: SeasonId;
  density: AsciiDensity;
  zoom: 1 | 4;
  godRays: boolean;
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
uniform float uGodRays;    // 1.0 = enabled, 0.0 = disabled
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

float ridgeProfile(float az, float freq, float phase, float baseH, float amp) {
  float h = sin(az * freq + phase) * 0.52
          + sin(az * (freq * 2.13) - phase * 1.4) * 0.26
          + cos(az * (freq * 4.71) + phase * 0.7) * 0.13
          + sin(az * (freq * 9.3) - 1.2) * 0.06
          + cos(az * (freq * 19.0) + 0.5) * 0.03;
  return baseH + h * amp;
}

float maxMountainHeight(float az) {
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.012, 0.036);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  float nearH = ridgeProfile(az, 7.0, 4.1, -0.032, 0.020);
  return max(farH, max(midH, nearH));
}

vec3 computePhysicalSkyHDR(vec3 rd, vec3 sunDir, float season, float isMorning) {
  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));

  float mieScale   = 1.0 + 0.44 * isSummer + 0.16 * isAutumn - 0.34 * isWinter;
  float ozoneScale = 1.0 + 0.28 * isAutumn + 0.14 * isWinter;
  float gMie       = mix(0.76, 0.82, isSummer);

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
    vec3 msColor = mix(vec3(0.22, 0.30, 0.64), vec3(0.54, 0.64, 0.88), sunLift);
    multiScat += viewTrans * (scatR + scatM * 0.45) * msColor * (0.048 + 0.125 * sunLift);
  }

  float goldenW = smoothstep(-0.08, 0.04, sunDir.y) * (1.0 - smoothstep(0.08, 0.30, sunDir.y));
  vec3 sunIrradiance = vec3(24.0, 23.2, 22.2);
  vec3 goldenTint = mix(vec3(1.20, 0.92, 0.76), vec3(1.14, 0.98, 0.88), isMorning);
  sunIrradiance *= mix(vec3(1.0), goldenTint, goldenW * 0.58);

  vec3 hdr = sunIrradiance * (totalR * phaseR + totalM * phaseM + multiScat);

  float up = clamp(rd.y, 0.0, 1.0);
  float antiSun = max(-cosTheta, 0.0);
  float twiAmt = smoothstep(-0.14, -0.01, sunDir.y) * (1.0 - smoothstep(0.03, 0.22, sunDir.y));
  float beltArch = exp(-pow((up - 0.075) / 0.07, 2.0)) * pow(antiSun, 2.0) * twiAmt;
  hdr += vec3(0.36, 0.12, 0.20) * beltArch;

  float nightAmt = 1.0 - smoothstep(-0.16, 0.02, sunDir.y);
  vec3 nightZenith = mix(vec3(0.0045, 0.0085, 0.025), vec3(0.0025, 0.0055, 0.019), isWinter);
  vec3 nightHorizon = vec3(0.018, 0.035, 0.070);
  vec3 nightSky = mix(nightHorizon, nightZenith, pow(up, 0.48));
  nightSky += vec3(0.008, 0.022, 0.028) * exp(-pow((up - 0.045) / 0.08, 2.0));
  hdr += nightSky * nightAmt;

  return max(hdr, vec3(0.0));
}

// --- STEP 2A: PHYSICALLY-BASED SOLAR DISC, CORONA, GLARE & VOLUMETRIC CREPUSCULAR RAYS ---
struct SunContribution {
  vec3 discAndCorona;   // Occluded by mountains
  vec3 aerialRaysGlare; // Streams in front of mountains (volumetric sunlit air + optical glare)
  float coreMask;       // 0..1 intensity of solar core for dense ASCII glyph elevation
};

SunContribution evaluateSun(vec3 rd, vec3 sunDir, float season, float time, float raysEnabled) {
  SunContribution outSun;
  outSun.discAndCorona = vec3(0.0);
  outSun.aerialRaysGlare = vec3(0.0);
  outSun.coreMask = 0.0;

  if (sunDir.y < -0.10) return outSun;

  float isSummer = 1.0 - smoothstep(0.0, 1.0, abs(season - 1.0));
  float isAutumn = 1.0 - smoothstep(0.0, 1.0, abs(season - 2.0));
  float isWinter = 1.0 - smoothstep(0.0, 1.0, abs(season - 3.0));
  float mieScale   = 1.0 + 0.44 * isSummer + 0.16 * isAutumn - 0.34 * isWinter;
  float ozoneScale = 1.0 + 0.28 * isAutumn + 0.14 * isWinter;

  // Compute physical atmospheric transmittance directly through the observer's air column to the sun
  vec3 ro = vec3(0.0, R_EARTH + 0.15, 0.0);
  vec3 clampedSun = normalize(vec3(sunDir.x, max(sunDir.y, 0.004), sunDir.z));
  vec3 sunTrans = sunTransmittance(ro, clampedSun, mieScale, ozoneScale);
  // Warm spectral richness at ultra-low sunrise/sunset elevations
  float horizonLow = 1.0 - smoothstep(0.0, 0.22, sunDir.y);
  vec3 discColor = mix(vec3(1.00, 0.97, 0.91), vec3(1.00, 0.42, 0.12), horizonLow * 0.65);
  vec3 solarLight = max(sunTrans, vec3(0.06, 0.018, 0.005) * smoothstep(-0.04, 0.06, sunDir.y)) * discColor;

  // Local tangent frame around sunDir for anisotropic horizon flattening & radial rays
  vec3 worldUp = vec3(0.0, 1.0, 0.0);
  vec3 sunRight = normalize(cross(worldUp, sunDir));
  vec3 sunUp    = cross(sunDir, sunRight);

  vec3 delta = rd - sunDir;
  float dx = dot(delta, sunRight);
  float dy = dot(delta, sunUp);
  float cosAngle = clamp(dot(rd, sunDir), -1.0, 1.0);
  float ang = acos(cosAngle);

  // Subtle atmospheric refraction flattens the solar disc vertically when touching the horizon
  float flattenY = 1.0 + horizonLow * 0.14;
  float ellipAng = length(vec2(dx, dy * flattenY));

  // Cinema-balanced solar angular radius (~1.05° base, swells subtly ~20% via horizon illusion)
  float sunRadius = mix(0.0175, 0.0215, horizonLow);
  float sunVis = smoothstep(-0.04, 0.02, sunDir.y);

  // 1) Crisp Solar Disc with Eddington Limb Darkening (blazing white core -> warm golden rim)
  float edgeAA = 0.0014;
  float discMask = 1.0 - smoothstep(sunRadius - edgeAA, sunRadius + edgeAA, ellipAng);
  float rNorm = clamp(ellipAng / sunRadius, 0.0, 1.0);
  float mu = sqrt(max(0.0, 1.0 - rNorm * rNorm));
  // Physical solar limb darkening curve (u = 0.6) + subtle chromatic edge warmth
  vec3 limbDark = vec3(
    mix(0.55, 1.0, pow(mu, 0.45)),
    mix(0.38, 1.0, pow(mu, 0.62)),
    mix(0.22, 1.0, pow(mu, 0.85))
  );
  vec3 discHdr = solarLight * limbDark * 42.0 * discMask * sunVis;

  // 2) Multi-Layered Solar Corona & Mie Atmospheric Aureole
  float innerCorona = exp(-ang * 44.0) * 5.2;
  float midCorona   = exp(-ang * 13.5) * 1.15;
  float outerAureole = exp(-ang * 4.2) * (0.28 + 0.34 * horizonLow);

  // Subtle shimmering radial corona filaments
  float rayTheta = atan(dy, dx);
  float shimmer = 0.88 + 0.12 * sin(rayTheta * 12.0 + time * 0.45) * cos(rayTheta * 7.0 - time * 0.30);
  vec3 coronaCol = mix(vec3(1.00, 0.94, 0.82), vec3(1.00, 0.58, 0.24), horizonLow * 0.85);
  vec3 coronaHdr = solarLight * coronaCol * (innerCorona * shimmer + midCorona + outerAureole) * sunVis;

  outSun.discAndCorona = discHdr + coronaHdr;
  outSun.coreMask = clamp(discMask + innerCorona * 0.25, 0.0, 1.0) * sunVis;

  // 3) Ridge-Occluded Volumetric Crepuscular Rays (God Rays) + Subtle Anamorphic Lens Glare
  // Check whether the sun itself is peering above/near the mountain ridge at the sun's azimuth
  float sunAz = atan(sunDir.x, sunDir.z);
  float ridgeAtSun = maxMountainHeight(sunAz);
  float sunClear = smoothstep(ridgeAtSun - 0.035, ridgeAtSun + 0.025, sunDir.y);

  // Subtle horizontal anamorphic optical streak (only when sun is directly visible)
  if (sunClear > 0.01 && cosAngle > 0.35) {
    float anam = exp(-abs(dy) * 75.0) * exp(-abs(dx) * 4.5) * 0.42;
    float diag1 = exp(-abs(dx * 0.707 + dy * 0.707) * 95.0) * exp(-ang * 9.0) * 0.14;
    float diag2 = exp(-abs(dx * 0.707 - dy * 0.707) * 95.0) * exp(-ang * 9.0) * 0.14;
    vec3 flareTint = mix(vec3(1.0, 0.94, 0.84), vec3(1.0, 0.66, 0.36), horizonLow);
    outSun.aerialRaysGlare += solarLight * flareTint * (anam + diag1 + diag2) * sunClear * sunVis;
  }

  // Volumetric God Rays: march 6 samples from current ray toward sunDir checking mountain pass occlusion
  if (raysEnabled > 0.5 && cosAngle > 0.25) {
    float raySpread = pow(max(cosAngle, 0.0), 4.5);
    float rayShafts = 0.0;
    const int kRaySamples = 6;
    for (int i = 1; i <= kRaySamples; ++i) {
      float frac = float(i) / float(kRaySamples + 1);
      vec3 sampleDir = normalize(mix(rd, sunDir, frac * 0.88));
      float sAz = atan(sampleDir.x, sampleDir.z);
      float sRidge = maxMountainHeight(sAz);
      // Soft volumetric transmittance over mountain ridges & gaps
      float passOpen = smoothstep(sRidge - 0.012, sRidge + 0.018, sampleDir.y);
      // Subtle atmospheric shaft modulation (drifting air density streams)
      float shaftPattern = 0.58
                         + 0.24 * sin(rayTheta * 9.0 + time * 0.12)
                         + 0.18 * cos(rayTheta * 17.0 - time * 0.08 + 1.4);
      rayShafts += passOpen * shaftPattern;
    }
    rayShafts /= float(kRaySamples);

    // Strongest at sunrise, golden hour & sunset when low sunlight slices through mountain passes
    float rayStrength = mix(0.22, 0.72, horizonLow) * smoothstep(-0.04, 0.04, sunDir.y);
    // Fade gracefully if sun is buried far below the mountains
    float ridgeFade = smoothstep(ridgeAtSun - 0.05, ridgeAtSun + 0.03, sunDir.y);
    vec3 rayCol = mix(vec3(1.00, 0.95, 0.84), vec3(1.00, 0.60, 0.26), horizonLow * 0.88);
    outSun.aerialRaysGlare += solarLight * rayCol * rayShafts * raySpread * rayStrength * ridgeFade;
  }

  return outSun;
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
  val = luma + 1.18 * (val - luma);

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
  float isMorning = 1.0 - smoothstep(11.0, 13.0, uTimeOfDay);

  // 1) Base Physical Sky Dome
  vec3 hdr = computePhysicalSkyHDR(rd, sunDir, uSeason, isMorning);

  // 2) Add Solar Disc & Corona BEHIND the mountain ridges
  SunContribution sun = evaluateSun(rd, sunDir, uSeason, uTime, uGodRays);
  hdr += sun.discAndCorona;

  // 3) 3-Layer Atmospheric Mountain Ridges with Valley Mist & Sunward Crest Rim-Scatter
  float az = atan(rd.x, rd.z);
  float farH  = ridgeProfile(az, 3.0, 0.7,  0.012, 0.036);
  float midH  = ridgeProfile(az, 5.0, 2.4, -0.008, 0.028);
  float nearH = ridgeProfile(az, 7.0, 4.1, -0.032, 0.020);

  vec3 horizHdr = computePhysicalSkyHDR(normalize(vec3(rd.x, 0.018, rd.z)), sunDir, uSeason, isMorning);
  float sunAlign = pow(max(dot(normalize(vec3(rd.x, 0.0, rd.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0), 4.0);
  float aa = 0.0018 / uZoom;

  float farMask  = 1.0 - smoothstep(farH - aa,  farH + aa,  rd.y);
  float midMask  = 1.0 - smoothstep(midH - aa,  midH + aa,  rd.y);
  float nearMask = 1.0 - smoothstep(nearH - aa, nearH + aa, rd.y);

  float farRim  = exp(-max(0.0, farH - rd.y) * 90.0) * sunAlign * 0.34;
  float midRim  = exp(-max(0.0, midH - rd.y) * 110.0) * sunAlign * 0.26;
  float nearRim = exp(-max(0.0, nearH - rd.y) * 140.0) * sunAlign * 0.18;

  float farValley  = exp(-max(0.0, rd.y - (midH - 0.004)) * 38.0);
  float midValley  = exp(-max(0.0, rd.y - (nearH - 0.004)) * 45.0);
  float nearDepth  = clamp((nearH - rd.y) * 4.5, 0.0, 1.0);

  vec3 farCol  = mix(horizHdr * 0.40, horizHdr * 0.76, clamp(farValley * 0.65 + farRim, 0.0, 1.0));
  vec3 midCol  = mix(horizHdr * 0.15, horizHdr * 0.44, clamp(midValley * 0.55 + midRim, 0.0, 1.0));
  vec3 nearCol = mix(horizHdr * (0.095 + nearRim), horizHdr * 0.038, nearDepth);

  hdr = mix(hdr, farCol,  farMask);
  hdr = mix(hdr, midCol,  midMask);
  hdr = mix(hdr, nearCol, nearMask);
  float groundAmt = max(farMask, max(midMask, nearMask));

  // 4) Add Volumetric Crepuscular Rays & Optical Glare IN FRONT of mountain silhouettes!
  hdr += sun.aerialRaysGlare;

  // Cinema Auto-Exposure + AgX Filmic Tone Mapping
  float dayExp = smoothstep(-0.14, 0.25, sunDir.y);
  float exposure = mix(2.85, 1.08, dayExp);
  vec3 srgb = agxToneMap(hdr * exposure);

  float vig = 1.0 - dot(ndc * vec2(0.52, 0.62), ndc * vec2(0.52, 0.62)) * 0.20;
  srgb *= clamp(vig, 0.80, 1.0);

  // --- STAGGERED PIXEL-LEVEL PURE-ASCII MATRIX ---
  float colIdx = floor(frag.x / uCellPx.x);
  float stagger = (uZoom < 1.5 && uCellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
  vec2 cellUv = fract(vec2(frag.x / uCellPx.x, frag.y / uCellPx.y + stagger));

  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
  // Solar core & corona smoothly climb to the densest luminous ASCII glyphs (#, &, W, M, @)!
  float sunBoost = sun.coreMask * (1.0 - groundAmt);
  float skyPos = 1.0 + clamp(lum, 0.0, 0.999) * 9.0 + sunBoost * 5.0;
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

  // Triangular IGN 1-LSB 8-bit debanding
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
  private uYaw: WebGLUniformLocation | null;
  private uPitch: WebGLUniformLocation | null;
  private uAtlas: WebGLUniformLocation | null;
  private uGlyphCount: WebGLUniformLocation | null;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private yaw = 1.18;
  private pitch = 0.14;

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onUpdate?: (s: SkyDomeState) => void;

  public state: SkyDomeState = {
    timeOfDay: 6.45, // Sun just clearing the eastern mountain ridge with volumetric god rays
    timeSpeed: 0.35,
    season: 0,
    density: 'pixel',
    zoom: 1,
    godRays: true,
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
    this.uGodRays = gl.getUniformLocation(this.program, 'uGodRays');
    this.uYaw = gl.getUniformLocation(this.program, 'uYaw');
    this.uPitch = gl.getUniformLocation(this.program, 'uPitch');
    this.uAtlas = gl.getUniformLocation(this.program, 'uAtlas');
    this.uGlyphCount = gl.getUniformLocation(this.program, 'uGlyphCount');

    this.bindPointerLook();
    this.lookAtSun();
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

  public lookAtSun(): void {
    const [sx, sy, sz] = this.getSunDir();
    this.yaw = Math.atan2(sx, sz);
    this.pitch = Math.max(0.05, Math.min(1.25, Math.asin(Math.max(-1, Math.min(1, sy)))));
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
    if (hours >= 5.2 && hours <= 19.2) {
      this.lookAtSun();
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

    let cellW = 3.0, cellH = 4.2, asciiDepth = 0.22;
    if (this.state.density === 'cinema') {
      cellW = 5.0; cellH = 7.0; asciiDepth = 0.36;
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
    gl.uniform1f(this.uGodRays, this.state.godRays ? 1.0 : 0.0);
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, ASCII_RAMP.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
