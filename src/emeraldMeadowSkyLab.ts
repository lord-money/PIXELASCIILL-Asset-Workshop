// PIXELASCIILL Workshop — Biome #1: Emerald Meadow (EM)
// Stage 1: Living Sky, Volumetric Cumulus Clouds, Real-Time Cloud Shadows,
// Dynamic Weather (Morning Mist, Sun Showers, Wind Waves), & Master Day/Season Clock.
// Pure WebGL2 (GLSL ES 3.00) — 1:1 portable to native Android OpenGL ES 3.0.

export type WeatherMode = 'auto' | 'clear' | 'mist' | 'rain';
export type SeasonId = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter

export interface SkyLabState {
  timeOfDay: number;       // 0..24 hours
  timeSpeed: number;       // 0=paused, 0.22=1x calm, 1.4=fast
  season: SeasonId;        // 0..3
  weather: WeatherMode;
  windStrength: number;    // 0..1
  fps: number;
  activeWeatherLabel: string;
}

// Exact 16-glyph 5x7 pure-ASCII atlas shared with native Android engine:
// 0:'@' 1:'#' 2:'W' 3:'M' 4:'%' 5:'&' 6:'H' 7:'|'
// 8:'*' 9:'+' 10:'~' 11:':' 12:'I' 13:'N' 14:'v' 15:'^'
const ATLAS_GLYPHS: readonly (readonly number[])[] = [
  [14, 17, 23, 21, 23, 16, 14], // 0 '@'
  [10, 10, 31, 10, 31, 10, 10], // 1 '#'
  [17, 17, 17, 21, 21, 27, 17], // 2 'W'
  [17, 27, 21, 21, 17, 17, 17], // 3 'M'
  [25, 25,  2,  4,  8, 19, 19], // 4 '%'
  [12, 18, 20,  8, 21, 18, 13], // 5 '&'
  [17, 17, 17, 31, 17, 17, 17], // 6 'H'
  [ 4,  4,  4,  4,  4,  4,  4], // 7 '|'
  [ 0, 21, 14, 31, 14, 21,  0], // 8 '*'
  [ 0,  4,  4, 31,  4,  4,  0], // 9 '+'
  [ 0,  0, 10, 21,  0,  0,  0], // 10 '~'
  [ 0,  4,  0,  0,  0,  4,  0], // 11 ':'
  [14,  4,  4,  4,  4,  4, 14], // 12 'I'
  [17, 25, 21, 19, 17, 17, 17], // 13 'N'
  [ 0,  0, 17, 17, 17, 10,  4], // 14 'v'
  [ 4, 10, 17,  0,  0,  0,  0], // 15 '^'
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
uniform float uTimeOfDay;
uniform float uSeason;
uniform float uWind;
uniform float uRain;
uniform float uMist;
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

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; ++i) {
    v += a * noise2(p);
    p = m * p * 2.04 + vec2(13.7, 7.3);
    a *= 0.5;
  }
  return v;
}

float sampleAtlas(float glyphId, vec2 uv) {
  float u = (glyphId + clamp(uv.x, 0.02, 0.98)) / uGlyphCount;
  float v = clamp(uv.y, 0.02, 0.98);
  return texture(uAtlas, vec2(u, v)).r;
}

float riverCenterX(float z) {
  return sin(z * 0.024) * 26.0 + cos(z * 0.011 + 1.2) * 14.0;
}

float terrainHeight(vec2 xz) {
  float h = fbm2(xz * 0.012 + vec2(4.2, 1.8)) * 16.5;
  h += (noise2(xz * 0.038 + vec2(9.1, 3.4)) - 0.5) * 3.2;

  float rDist = abs(xz.x - riverCenterX(xz.y));
  float valleyFlat = smoothstep(8.0, 42.0, rDist);
  h = mix(2.2, h + 1.5, valleyFlat);

  float channel = 1.0 - smoothstep(3.2, 9.2, rDist);
  h -= channel * 2.65;
  return h;
}

vec3 terrainNormal(vec2 xz) {
  const float e = 0.45;
  float hL = terrainHeight(xz - vec2(e, 0.0));
  float hR = terrainHeight(xz + vec2(e, 0.0));
  float hD = terrainHeight(xz - vec2(0.0, e));
  float hU = terrainHeight(xz + vec2(0.0, e));
  return normalize(vec3(hL - hR, 2.0 * e, hD - hU));
}

float cloudCoverageField(vec2 xz, float time, float wind, float rain) {
  vec2 drift = vec2(time * (1.2 + wind * 3.4), time * (0.35 + wind * 1.1));
  vec2 p = (xz + drift) * 0.0046;
  float base = fbm2(p);
  float detail = noise2(p * 3.1 - drift * 0.003);
  float n = base * 0.78 + detail * 0.22;
  float thresh = mix(0.51, 0.34, rain);
  return smoothstep(thresh, thresh + 0.30, n);
}

float cloudDensity3D(vec3 p, float time, float wind, float rain) {
  float hNorm = clamp((p.y - 44.0) / 26.0, 0.0, 1.0);
  if (hNorm <= 0.0 || hNorm >= 1.0) return 0.0;
  float flatBottom = smoothstep(0.0, 0.16, hNorm);
  float fluffyTop = 1.0 - smoothstep(0.45, 1.0, hNorm);
  float cov = cloudCoverageField(p.xz, time, wind, rain);
  float billow = noise2(p.xz * 0.015 + vec2(hNorm * 1.4, time * 0.06));
  float d = (cov - (1.0 - flatBottom * fluffyTop) * 0.55) + (billow - 0.5) * 0.18 * fluffyTop;
  return clamp(d * 1.65, 0.0, 1.0);
}

float sampleCloudShadow(vec3 pos, vec3 sunDir, float time, float wind, float rain) {
  if (sunDir.y <= 0.04) return 1.0;
  float tHit = (52.0 - pos.y) / max(sunDir.y, 0.12);
  vec2 cloudXZ = pos.xz + sunDir.xz * tHit;
  float cov = cloudCoverageField(cloudXZ, time, wind, rain);
  return mix(1.0, mix(0.44, 0.30, rain), cov);
}

vec3 evalSky(vec3 rd, vec3 sunDir, float dayAmt, float goldenAmt, float nightAmt,
             float rain, float season) {
  float up = clamp(rd.y, 0.0, 1.0);

  vec3 noonZenith = mix(vec3(0.09, 0.34, 0.78), vec3(0.14, 0.36, 0.68), smoothstep(2.0, 3.0, season));
  vec3 noonHorizon = vec3(0.56, 0.78, 0.96);

  vec3 goldZenith = vec3(0.18, 0.16, 0.38);
  vec3 goldHorizon = vec3(0.98, 0.50, 0.24);

  vec3 nightZenith = vec3(0.015, 0.025, 0.060);
  vec3 nightHorizon = vec3(0.045, 0.065, 0.115);

  vec3 zenith = mix(nightZenith, noonZenith, dayAmt);
  vec3 horizon = mix(nightHorizon, noonHorizon, dayAmt);
  zenith = mix(zenith, goldZenith, goldenAmt * 0.85);
  horizon = mix(horizon, goldHorizon, goldenAmt * 0.92);

  vec3 rainSky = mix(vec3(0.22, 0.27, 0.33), vec3(0.04, 0.05, 0.08), nightAmt);
  zenith = mix(zenith, rainSky * 0.78, rain * 0.72);
  horizon = mix(horizon, rainSky * 1.12, rain * 0.68);

  vec3 col = mix(horizon, zenith, pow(up, 0.54));

  float sunDot = dot(rd, sunDir);
  float sunHorizonGlow = pow(max(sunDot, 0.0), 5.0) * goldenAmt * (1.0 - rain * 0.65);
  col += vec3(0.95, 0.36, 0.28) * sunHorizonGlow * 0.42 * (1.0 - up * 0.75);

  if (sunDir.y > -0.14) {
    float halo = pow(max(sunDot, 0.0), 28.0) * (1.0 - rain * 0.75);
    vec3 sunCol = mix(vec3(1.0, 0.97, 0.88), vec3(1.0, 0.62, 0.26), goldenAmt);
    col += sunCol * halo * 0.55;
    if (sunDot > 0.9982) {
      col = mix(col, sunCol * 1.25, (1.0 - rain * 0.80));
    }
  }

  vec3 moonDir = normalize(vec3(-sunDir.x, -sunDir.y, -sunDir.z));
  float moonDot = dot(rd, moonDir);
  if (moonDir.y > -0.1 && nightAmt > 0.1) {
    col += vec3(0.60, 0.72, 0.92) * pow(max(moonDot, 0.0), 40.0) * 0.28 * nightAmt * (1.0 - rain * 0.8);
    if (moonDot > 0.9986) {
      col = mix(col, vec3(0.88, 0.92, 0.98), nightAmt * (1.0 - rain * 0.85));
    }
  }

  return col;
}

vec4 marchClouds(vec3 ro, vec3 rd, vec3 sunDir, float dayAmt, float goldenAmt,
                 float nightAmt, float rain, float time, float wind) {
  if (rd.y <= 0.035) return vec4(0.0);

  float tMin = (44.0 - ro.y) / rd.y;
  float tMax = (70.0 - ro.y) / rd.y;
  if (tMin < 0.0 || tMin > 520.0) return vec4(0.0);
  tMax = min(tMax, 560.0);

  const int kSteps = 10;
  float stepLen = (tMax - tMin) / float(kSteps);
  float trans = 1.0;
  vec3 accum = vec3(0.0);

  vec3 litDay = mix(vec3(0.98, 0.99, 1.00), vec3(0.62, 0.68, 0.76), rain * 0.72);
  vec3 litGold = vec3(1.00, 0.68, 0.42);
  vec3 litNight = vec3(0.14, 0.18, 0.28);
  vec3 cloudSun = mix(litNight, litDay, dayAmt);
  cloudSun = mix(cloudSun, litGold, goldenAmt * 0.82);

  vec3 cloudShade = mix(vec3(0.05, 0.07, 0.12), vec3(0.42, 0.50, 0.62), dayAmt);
  cloudShade = mix(cloudShade, vec3(0.36, 0.22, 0.34), goldenAmt * 0.72);
  cloudShade = mix(cloudShade, vec3(0.18, 0.22, 0.27), rain * 0.65);

  float sunForward = pow(max(dot(rd, sunDir), 0.0), 6.0);

  for (int i = 0; i < kSteps; ++i) {
    float t = tMin + (float(i) + 0.5) * stepLen;
    vec3 p = ro + rd * t;
    float d = cloudDensity3D(p, time, wind, rain);
    if (d > 0.01) {
      float hFrac = clamp((p.y - 44.0) / 26.0, 0.0, 1.0);
      float sunOcc = cloudDensity3D(p + sunDir * 8.5, time, wind, rain);
      float light = clamp(0.38 + hFrac * 0.55 - sunOcc * 0.48 + sunForward * 0.28, 0.0, 1.2);
      vec3 cCol = mix(cloudShade, cloudSun, clamp(light, 0.0, 1.0));
      float a = clamp(d * 0.44, 0.0, 0.85);
      accum += trans * cCol * a;
      trans *= (1.0 - a);
      if (trans < 0.04) break;
    }
  }

  float horizonFade = smoothstep(0.035, 0.16, rd.y);
  return vec4(accum * horizonFade, (1.0 - trans) * horizonFade);
}

void main() {
  float cellH = clamp(floor(uRes.y / 118.0), 6.0, 11.0);
  float cellW = floor(cellH * 0.72);
  vec2 cellPx = vec2(max(cellW, 5.0), max(cellH, 6.0));
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cellIdx = floor(frag / cellPx);
  vec2 cellUv = fract(frag / cellPx);
  vec2 cellCenter = (cellIdx + 0.5) * cellPx;

  vec2 ndc = vec2((cellCenter.x / uRes.x) * 2.0 - 1.0, 1.0 - (cellCenter.y / uRes.y) * 2.0);
  float aspect = uRes.x / max(uRes.y, 1.0);
  float tanHalf = 0.68;

  float cy = cos(uYaw), sy = sin(uYaw);
  float cp = cos(uPitch), sp = sin(uPitch);
  vec3 fwd = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 up = vec3(-sy * sp, cp, -cy * sp);

  vec3 rd = normalize(fwd + right * (ndc.x * aspect * tanHalf) + up * (ndc.y * tanHalf));

  vec3 ro = vec3(-22.0, 0.0, -34.0);
  ro.y = terrainHeight(ro.xz) + 3.2;

  float hourAngle = ((uTimeOfDay - 6.0) / 24.0) * 6.2831853;
  float seasonTilt = (uSeason < 0.5) ? 0.85 : ((uSeason < 1.5) ? 0.96 : ((uSeason < 2.5) ? 0.78 : 0.58));
  vec3 sunDir = normalize(vec3(cos(hourAngle) * 0.88, sin(hourAngle) * seasonTilt, 0.36));

  float dayAmt = smoothstep(-0.08, 0.24, sunDir.y);
  float goldenAmt = clamp(1.0 - abs(sunDir.y - 0.08) * 4.4, 0.0, 1.0) * smoothstep(-0.14, 0.02, sunDir.y);
  float nightAmt = 1.0 - dayAmt;

  float flashHash = hash21(vec2(floor(uTime * 0.35), 9.0));
  float lightning = (uRain > 0.45 && flashHash > 0.88)
                        ? pow(max(0.0, sin(fract(uTime * 0.35) * 18.0)), 6.0) * 0.28 * uRain
                        : 0.0;

  vec3 skyCol = evalSky(rd, sunDir, dayAmt, goldenAmt, nightAmt, uRain, uSeason);
  vec4 clouds = marchClouds(ro, rd, sunDir, dayAmt, goldenAmt, nightAmt, uRain, uTime, uWind);
  vec3 finalCol = skyCol * (1.0 - clouds.a) + clouds.rgb + vec3(0.45, 0.52, 0.65) * lightning;

  float glyphId = 11.0;
  float asciiMix = 0.22;

  if (nightAmt > 0.15 && rd.y > 0.06 && clouds.a < 0.35) {
    float sr = hash21(cellIdx + floor(vec2(uYaw * 18.0, uPitch * 18.0)));
    if (sr > 0.972) {
      float tw = 0.55 + 0.45 * sin(uTime * 2.6 + sr * 90.0);
      finalCol += vec3(0.85, 0.90, 1.0) * tw * nightAmt * (1.0 - clouds.a) * (1.0 - uRain * 0.85);
      glyphId = (sr > 0.988) ? 8.0 : 9.0;
      asciiMix = 0.92;
    }
  }
  if (clouds.a > 0.12) {
    glyphId = (clouds.a > 0.72) ? 0.0 : ((clouds.a > 0.48) ? 1.0 : ((clouds.a > 0.26) ? 4.0 : 10.0));
    asciiMix = mix(0.28, 0.74, clouds.a);
  }

  float tHit = -1.0;
  float waterLevel = 1.65;
  bool hitWater = false;

  if (rd.y < 0.28) {
    float t = 1.2;
    for (int i = 0; i < 68; ++i) {
      vec3 p = ro + rd * t;
      float th = terrainHeight(p.xz);
      if (p.y <= waterLevel && th < waterLevel) {
        tHit = t;
        hitWater = true;
        break;
      }
      if (p.y <= th) {
        float tLo = t - max(0.35, t * 0.045);
        float tHi = t;
        for (int b = 0; b < 4; ++b) {
          float tm = 0.5 * (tLo + tHi);
          vec3 pm = ro + rd * tm;
          if (pm.y <= terrainHeight(pm.xz)) tHi = tm;
          else tLo = tm;
        }
        tHit = 0.5 * (tLo + tHi);
        break;
      }
      float stepSz = max(0.45, (p.y - th) * 0.48);
      t += min(stepSz, 9.5);
      if (t > 240.0) break;
    }
  }

  if (tHit > 0.0) {
    vec3 hitPos = ro + rd * tHit;
    float cloudShadow = sampleCloudShadow(hitPos, sunDir, uTime, uWind, uRain);

    vec3 sunCol = mix(vec3(0.14, 0.18, 0.30), vec3(1.00, 0.98, 0.93), dayAmt);
    sunCol = mix(sunCol, vec3(1.00, 0.62, 0.30), goldenAmt * 0.85);
    sunCol *= (1.0 - uRain * 0.55);

    vec3 skyAmb = mix(vec3(0.08, 0.11, 0.20), vec3(0.36, 0.46, 0.60), dayAmt);
    skyAmb = mix(skyAmb, vec3(0.42, 0.28, 0.30), goldenAmt * 0.55);

    vec3 springGrass = vec3(0.20, 0.66, 0.18);
    vec3 summerGrass = vec3(0.14, 0.52, 0.13);
    vec3 autumnGrass = vec3(0.58, 0.46, 0.14);
    vec3 winterGrass = vec3(0.44, 0.50, 0.48);
    vec3 meadowBase = (uSeason < 1.0) ? mix(springGrass, summerGrass, uSeason)
                     : ((uSeason < 2.0) ? mix(summerGrass, autumnGrass, uSeason - 1.0)
                                        : mix(autumnGrass, winterGrass, clamp(uSeason - 2.0, 0.0, 1.0)));

    vec3 surfCol = vec3(0.0);
    if (hitWater) {
      vec2 flowUv = hitPos.xz * 0.65 + vec2(0.0, uTime * 1.15);
      float rip = noise2(flowUv) * 0.6 + noise2(flowUv * 2.3 - uTime * 0.7) * 0.4;
      vec3 wn = normalize(vec3((rip - 0.5) * 0.18, 1.0, (noise2(flowUv + 4.1) - 0.5) * 0.18));
      vec3 reflDir = reflect(rd, wn);
      vec3 reflCol = evalSky(reflDir, sunDir, dayAmt, goldenAmt, nightAmt, uRain, uSeason);
      float fresnel = pow(1.0 - max(dot(-rd, wn), 0.0), 3.2);
      vec3 waterTint = mix(vec3(0.07, 0.24, 0.30), reflCol, clamp(0.28 + fresnel * 0.68, 0.0, 0.92));

      vec3 halfV = normalize(sunDir - rd);
      float spec = pow(max(dot(wn, halfV), 0.0), 64.0) * dayAmt * cloudShadow * (1.0 - uRain * 0.7);
      surfCol = waterTint * (0.45 + 0.55 * cloudShadow) + sunCol * spec * 1.1;
      glyphId = (rip > 0.55) ? 10.0 : 15.0;
      asciiMix = 0.78;
    } else {
      vec3 N = terrainNormal(hitPos.xz);
      float slope = 1.0 - N.y;
      float rDist = abs(hitPos.x - riverCenterX(hitPos.z));

      float mudMask = 1.0 - smoothstep(4.0, 11.2, rDist);
      float clayMask = smoothstep(0.16, 0.32, slope);

      float windPhase = dot(hitPos.xz, vec2(0.16, 0.09)) - uTime * (1.6 + uWind * 3.8);
      float windWave = sin(windPhase + noise2(hitPos.xz * 0.05) * 3.5) * 0.5 + 0.5;
      float gust = windWave * (0.25 + uWind * 0.75);

      float patchN = fbm2(hitPos.xz * 0.09);
      vec3 turfCol = mix(meadowBase * 0.72, meadowBase * 1.24, patchN);
      turfCol = mix(turfCol, turfCol * vec3(1.26, 1.32, 0.88), gust * 0.36);

      float flCluster = noise2(hitPos.xz * 0.14 + vec2(31.2, 17.4));
      float flDot = hash21(floor(hitPos.xz * 1.6));
      if (uSeason < 1.8 && mudMask < 0.25 && flCluster > 0.64 && flDot > 0.86) {
        turfCol = (flDot > 0.94) ? vec3(0.96, 0.84, 0.22) : vec3(0.95, 0.96, 0.92);
      }

      vec3 loamCol = vec3(0.24, 0.17, 0.11);
      vec3 clayCol = vec3(0.42, 0.33, 0.24);
      vec3 albedo = mix(turfCol, clayCol, clayMask * 0.75);
      albedo = mix(albedo, loamCol, mudMask * 0.82);

      float ndl = max(dot(N, sunDir), 0.0) * cloudShadow;
      float sss = pow(max(dot(rd, sunDir), 0.0), 4.0) * (1.0 - mudMask) * (0.25 + goldenAmt * 0.85) * cloudShadow;
      vec3 greenBounce = meadowBase * 0.22 * dayAmt;
      vec3 lit = albedo * (skyAmb * (0.65 + 0.35 * N.y) + greenBounce + sunCol * ndl * 1.15);
      lit += vec3(0.55, 0.78, 0.16) * sss * 0.32;

      if (uRain > 0.05) {
        vec3 halfV = normalize(sunDir - rd);
        float wetSpec = pow(max(dot(N, halfV), 0.0), 22.0) * uRain * (0.35 + mudMask * 0.65);
        lit *= (1.0 - uRain * 0.18 * mudMask);
        lit += vec3(0.65, 0.74, 0.82) * wetSpec * 0.45;
      }

      surfCol = lit;

      float gRnd = hash21(floor(hitPos.xz * 2.2));
      if (mudMask > 0.5) {
        glyphId = (gRnd > 0.5) ? 1.0 : 11.0;
      } else if (gust > 0.62) {
        glyphId = (gRnd > 0.5) ? 10.0 : 15.0;
      } else {
        glyphId = (gRnd < 0.35) ? 2.0 : ((gRnd < 0.68) ? 15.0 : 8.0);
      }
      asciiMix = mix(0.84, 0.42, smoothstep(18.0, 140.0, tHit));
    }

    float valleyMist = exp(-max(0.0, hitPos.y - 2.2) * 0.26) * (1.0 - exp(-tHit * 0.022)) * uMist;
    float distHaze = clamp(1.0 - exp(-tHit * (0.0042 + uRain * 0.0055)), 0.0, 0.88);
    vec3 fogCol = mix(skyCol, vec3(0.76, 0.84, 0.90) * (0.28 + 0.72 * dayAmt), clamp(valleyMist, 0.0, 0.85));
    finalCol = mix(surfCol, fogCol, clamp(max(distHaze, valleyMist * 0.88), 0.0, 0.94));
    if (valleyMist > 0.35) {
      glyphId = 10.0;
    }
  }

  if (nightAmt > 0.25 && rd.y < 0.12 && uRain < 0.5) {
    float ffHash = hash21(cellIdx + floor(vec2(uYaw * 12.0, 5.0)));
    if (ffHash > 0.986) {
      float pulse = pow(0.5 + 0.5 * sin(uTime * 3.4 + ffHash * 80.0), 3.0);
      finalCol += vec3(0.95, 0.92, 0.34) * pulse * nightAmt * 0.95;
      glyphId = 8.0;
      asciiMix = 0.96;
    }
  }

  if (uRain > 0.05) {
    float slant = cellIdx.x + floor(cellIdx.y * (0.22 + uWind * 0.35));
    float rainColHash = hash21(vec2(slant, floor(uTime * 16.0 + hash21(vec2(slant, 3.0)) * 12.0)));
    if (rainColHash > mix(0.995, 0.90, uRain)) {
      finalCol = mix(finalCol, vec3(0.74, 0.84, 0.94), 0.48 * uRain);
      glyphId = 7.0;
      asciiMix = 0.95;
    }
  }

  float stroke = sampleAtlas(glyphId, cellUv);
  vec3 asciiLit = mix(finalCol * 0.54, min(finalCol * 1.28, vec3(1.0)), stroke);
  vec3 outRgb = mix(finalCol, asciiLit, asciiMix);

  outColor = vec4(clamp(outRgb, 0.0, 1.0), 1.0);
}
`;

export class EmeraldMeadowSkyLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private atlasTex: WebGLTexture;

  private uRes: WebGLUniformLocation | null;
  private uTime: WebGLUniformLocation | null;
  private uTimeOfDay: WebGLUniformLocation | null;
  private uSeason: WebGLUniformLocation | null;
  private uWind: WebGLUniformLocation | null;
  private uRain: WebGLUniformLocation | null;
  private uMist: WebGLUniformLocation | null;
  private uYaw: WebGLUniformLocation | null;
  private uPitch: WebGLUniformLocation | null;
  private uAtlas: WebGLUniformLocation | null;
  private uGlyphCount: WebGLUniformLocation | null;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private yaw = 0.25;
  private pitch = 0.04;
  private autoPan = true;

  private rainSmooth = 0;
  private mistSmooth = 0.35;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onStateChange?: (s: SkyLabState) => void;

  public state: SkyLabState = {
    timeOfDay: 7.4,
    timeSpeed: 0.22,
    season: 0,
    weather: 'auto',
    windStrength: 0.45,
    fps: 60,
    activeWeatherLabel: 'Morning Mist',
  };

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;

  constructor(canvas: HTMLCanvasElement, onStateChange?: (s: SkyLabState) => void) {
    this.canvas = canvas;
    this.onStateChange = onStateChange;

    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) {
      throw new Error('WebGL2 is required for PIXELASCIILL Workshop');
    }
    this.gl = gl;
    this.program = this.linkProgram(VS_SRC, FS_SRC);
    this.atlasTex = this.buildAtlasTexture();

    this.uRes = gl.getUniformLocation(this.program, 'uRes');
    this.uTime = gl.getUniformLocation(this.program, 'uTime');
    this.uTimeOfDay = gl.getUniformLocation(this.program, 'uTimeOfDay');
    this.uSeason = gl.getUniformLocation(this.program, 'uSeason');
    this.uWind = gl.getUniformLocation(this.program, 'uWind');
    this.uRain = gl.getUniformLocation(this.program, 'uRain');
    this.uMist = gl.getUniformLocation(this.program, 'uMist');
    this.uYaw = gl.getUniformLocation(this.program, 'uYaw');
    this.uPitch = gl.getUniformLocation(this.program, 'uPitch');
    this.uAtlas = gl.getUniformLocation(this.program, 'uAtlas');
    this.uGlyphCount = gl.getUniformLocation(this.program, 'uGlyphCount');

    this.bindPointerLook();
  }

  private compileShader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const s = gl.createShader(type);
    if (!s) throw new Error('Failed to create shader');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s) || 'Unknown shader compile error';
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
    if (!p) throw new Error('Failed to create program');
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p) || 'Unknown link error';
      gl.deleteProgram(p);
      throw new Error(log);
    }
    return p;
  }

  private buildAtlasTexture(): WebGLTexture {
    const gl = this.gl;
    const count = ATLAS_GLYPHS.length;
    const w = count * 5;
    const h = 7;
    const rgba = new Uint8Array(w * h * 4);

    for (let g = 0; g < count; ++g) {
      const rows = ATLAS_GLYPHS[g];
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
    if (!tex) throw new Error('Failed to create atlas texture');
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
      this.autoPan = false;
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
      this.yaw += dx * 0.0048;
      this.pitch = Math.max(-0.55, Math.min(0.85, this.pitch - dy * 0.0042));
    });
    const endDrag = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private resizeIfNeeded(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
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
    if (this.autoPan) {
      this.yaw += dt * 0.045;
    }
    if (this.state.timeSpeed > 0) {
      this.state.timeOfDay = (this.state.timeOfDay + dt * this.state.timeSpeed) % 24;
    }

    let targetRain = 0;
    let targetMist = 0;
    const hr = this.state.timeOfDay;
    if (this.state.weather === 'rain') {
      targetRain = 0.85;
      targetMist = 0.25;
      this.state.activeWeatherLabel = 'Sun Shower';
    } else if (this.state.weather === 'mist') {
      targetRain = 0.0;
      targetMist = 0.92;
      this.state.activeWeatherLabel = 'Morning Mist';
    } else if (this.state.weather === 'clear') {
      targetRain = 0.0;
      targetMist = 0.06;
      this.state.activeWeatherLabel = 'Fair Cumulus';
    } else {
      const dawnMist = Math.max(0, 1 - Math.abs(hr - 6.6) / 2.2);
      const showerWave = Math.sin(this.elapsed * 0.045 + 0.6);
      const passingShower = showerWave > 0.72 ? (showerWave - 0.72) / 0.28 : 0;
      targetMist = Math.min(1, dawnMist * 0.88 + passingShower * 0.22);
      targetRain = passingShower * 0.78;
      if (targetRain > 0.22) this.state.activeWeatherLabel = 'Sun Shower';
      else if (targetMist > 0.30) this.state.activeWeatherLabel = 'Morning Mist';
      else this.state.activeWeatherLabel = 'Fair Cumulus';
    }

    const blend = Math.min(1, dt * 1.8);
    this.rainSmooth += (targetRain - this.rainSmooth) * blend;
    this.mistSmooth += (targetMist - this.mistSmooth) * blend;

    this.fpsAccum += dt;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.4) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.onStateChange?.(this.state);
    }
  }

  private render(): void {
    this.resizeIfNeeded();
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);

    gl.uniform2f(this.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uTime, this.elapsed);
    gl.uniform1f(this.uTimeOfDay, this.state.timeOfDay);
    gl.uniform1f(this.uSeason, this.state.season);
    gl.uniform1f(this.uWind, this.state.windStrength);
    gl.uniform1f(this.uRain, this.rainSmooth);
    gl.uniform1f(this.uMist, this.mistSmooth);
    gl.uniform1f(this.uYaw, this.yaw);
    gl.uniform1f(this.uPitch, this.pitch);
    gl.uniform1i(this.uAtlas, 0);
    gl.uniform1f(this.uGlyphCount, ATLAS_GLYPHS.length);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
