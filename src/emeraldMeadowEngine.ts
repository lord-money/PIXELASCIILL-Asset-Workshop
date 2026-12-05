// PIXELASCIILL Workshop — Biome #1: Emerald Meadow (EM) Complete 5-Stage Living Ecosystem
// Stage 1: Sky, Volumetric Cumulus Clouds, Real-Time Cloud Shadows, Mist, Sun Showers, Day/Season Clock
// Stage 2: Organic Terrain, Winding River & Brook, Loam/Clay/Trails, Pebbles, Limestone Rocks, Mud Footsteps
// Stage 3: 3-Tier Grass & Wildflower Clusters with Subsurface Scattering (SSS), Wind Waves & Player Bending
// Stage 4: Living Seasonal Weeping Willows, English Oaks, Silver Birches, Blackberry Brambles & Hawthorn Bushes
// Stage 5: Active Food Chain — Deer, Horses, Rabbits, Foxes, Night Wolves, Swallows, Pheasants, Hawks, Bees, Butterflies, Grasshoppers, Fireflies & Falling Leaves

import { buildEmeraldMeadowFlora } from './emFlora';
import {
  WATER_LEVEL,
  WORLD_HALF_EXTENT,
  buildEmeraldMeadowTerrain,
  mudMaskAt,
  terrainHeight,
} from './emTerrain';
import { buildEmeraldMeadowTrees } from './emTrees';
import { EmeraldMeadowWildlife } from './emWildlife';

export type WeatherMode = 'auto' | 'clear' | 'mist' | 'rain';
export type CameraPreset = 'overlook' | 'willows' | 'oak' | 'birches' | 'meadow' | 'wildlife';

export interface EmeraldMeadowState {
  timeOfDay: number;
  timeSpeed: number;
  seasonPhase: number;
  seasonAuto: boolean;
  weather: WeatherMode;
  windStrength: number;
  fps: number;
  activeWeatherLabel: string;
  activeSeasonLabel: string;
}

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

const COMMON_GLSL = `
float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm2(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; ++i) {
    v += a * noise2(p);
    p = m * p * 2.04 + vec2(13.7, 7.3);
    a *= 0.5;
  }
  return v;
}
float cloudCoverageField(vec2 xz, float time, float wind, float rain) {
  vec2 drift = vec2(time * (1.2 + wind * 3.4), time * (0.35 + wind * 1.1));
  vec2 p = (xz + drift) * 0.0046;
  float n = fbm2(p) * 0.78 + noise2(p * 3.1 - drift * 0.003) * 0.22;
  float thresh = mix(0.51, 0.34, rain);
  return smoothstep(thresh, thresh + 0.30, n);
}
float sampleCloudShadow(vec3 pos, vec3 sunDir, float time, float wind, float rain) {
  if (sunDir.y <= 0.04) return 1.0;
  float tHit = (52.0 - pos.y) / max(sunDir.y, 0.12);
  float cov = cloudCoverageField(pos.xz + sunDir.xz * tHit, time, wind, rain);
  return mix(1.0, mix(0.46, 0.30, rain), cov);
}
vec3 seasonalMeadowBase(float s) {
  vec3 sp = vec3(0.20, 0.66, 0.18);
  vec3 su = vec3(0.14, 0.52, 0.13);
  vec3 au = vec3(0.58, 0.45, 0.15);
  vec3 wi = vec3(0.46, 0.52, 0.52);
  if (s < 1.0) return mix(sp, su, s);
  if (s < 2.0) return mix(su, au, s - 1.0);
  if (s < 3.0) return mix(au, wi, s - 2.0);
  return mix(wi, sp, s - 3.0);
}
`;

const SKY_VS = `#version 300 es
out vec2 vNdc;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vNdc = p;
  gl_Position = vec4(p, 0.9999, 1.0);
}
`;

const SKY_FS = `#version 300 es
precision highp float;
${COMMON_GLSL}
uniform vec3 uCamRight, uCamUp, uCamFwd;
uniform float uAspect, uTanHalf, uTime, uSeason, uWind, uRain, uDay, uGolden, uNight, uGlyphCount;
uniform vec3 uSunDir, uSkyZenith, uSkyHorizon;
uniform sampler2D uAtlas;
in vec2 vNdc;
out vec4 outColor;

float cloudDensity3D(vec3 p) {
  float hNorm = clamp((p.y - 44.0) / 26.0, 0.0, 1.0);
  if (hNorm <= 0.0 || hNorm >= 1.0) return 0.0;
  float flatBot = smoothstep(0.0, 0.16, hNorm);
  float flufTop = 1.0 - smoothstep(0.45, 1.0, hNorm);
  float cov = cloudCoverageField(p.xz, uTime, uWind, uRain);
  float billow = noise2(p.xz * 0.015 + vec2(hNorm * 1.4, uTime * 0.06));
  return clamp(((cov - (1.0 - flatBot * flufTop) * 0.55) + (billow - 0.5) * 0.18 * flufTop) * 1.65, 0.0, 1.0);
}

void main() {
  vec3 rd = normalize(uCamFwd + uCamRight * (vNdc.x * uAspect * uTanHalf) + uCamUp * (vNdc.y * uTanHalf));
  float up = clamp(rd.y, 0.0, 1.0);
  vec3 col = mix(uSkyHorizon, uSkyZenith, pow(up, 0.54));

  float sunDot = dot(rd, uSunDir);
  vec3 sunCol = mix(vec3(1.0, 0.97, 0.88), vec3(1.0, 0.60, 0.24), uGolden);
  col += vec3(0.95, 0.36, 0.28) * pow(max(sunDot, 0.0), 5.0) * uGolden * (1.0 - uRain * 0.65) * 0.40 * (1.0 - up * 0.75);
  if (uSunDir.y > -0.14) {
    col += sunCol * pow(max(sunDot, 0.0), 28.0) * 0.55 * (1.0 - uRain * 0.75);
    if (sunDot > 0.9982) col = mix(col, sunCol * 1.25, 1.0 - uRain * 0.80);
  }
  vec3 moonDir = -uSunDir;
  float moonDot = dot(rd, moonDir);
  if (moonDir.y > -0.1 && uNight > 0.1) {
    col += vec3(0.60, 0.72, 0.92) * pow(max(moonDot, 0.0), 40.0) * 0.28 * uNight * (1.0 - uRain * 0.8);
    if (moonDot > 0.9986) col = mix(col, vec3(0.88, 0.92, 0.98), uNight * (1.0 - uRain * 0.85));
  }

  if (uNight > 0.15 && rd.y > 0.05) {
    vec2 suv = vec2(atan(rd.z, rd.x) * 26.0, asin(clamp(rd.y, -1.0, 1.0)) * 44.0);
    vec2 sc = floor(suv);
    vec2 sl = fract(suv);
    float r = hash21(sc);
    if (r > 0.968) {
      float tw = 0.55 + 0.45 * sin(uTime * 2.5 + r * 95.0);
      float gid = (r > 0.986) ? 8.0 : 9.0;
      float st = texture(uAtlas, vec2((gid + clamp(sl.x, 0.02, 0.98)) / uGlyphCount, clamp(1.0 - sl.y, 0.02, 0.98))).r;
      col += vec3(0.84, 0.90, 1.0) * st * tw * uNight * (1.0 - uRain * 0.85);
    }
  }

  if (rd.y > 0.035) {
    float tMin = 40.0 / rd.y;
    float tMax = min(66.0 / rd.y, 520.0);
    if (tMin < 500.0) {
      float stepLen = (tMax - tMin) / 9.0;
      float trans = 1.0;
      vec3 acc = vec3(0.0);
      vec3 cSun = mix(vec3(0.14, 0.18, 0.28), mix(vec3(0.98, 0.99, 1.0), vec3(0.62, 0.68, 0.76), uRain * 0.72), uDay);
      cSun = mix(cSun, vec3(1.0, 0.68, 0.42), uGolden * 0.82);
      vec3 cShd = mix(vec3(0.05, 0.07, 0.12), vec3(0.42, 0.50, 0.62), uDay);
      cShd = mix(cShd, vec3(0.36, 0.22, 0.34), uGolden * 0.72);
      float fwdScat = pow(max(sunDot, 0.0), 6.0);
      for (int i = 0; i < 9; ++i) {
        vec3 p = rd * (tMin + (float(i) + 0.5) * stepLen) + vec3(0.0, 4.0, 0.0);
        float d = cloudDensity3D(p);
        if (d > 0.01) {
          float hFrac = clamp((p.y - 44.0) / 26.0, 0.0, 1.0);
          float occ = cloudDensity3D(p + uSunDir * 8.5);
          float l = clamp(0.38 + hFrac * 0.55 - occ * 0.48 + fwdScat * 0.28, 0.0, 1.0);
          float a = clamp(d * 0.45, 0.0, 0.85);
          acc += trans * mix(cShd, cSun, l) * a;
          trans *= (1.0 - a);
          if (trans < 0.05) break;
        }
      }
      float alpha = (1.0 - trans) * smoothstep(0.035, 0.16, rd.y);
      vec2 cl = fract(gl_FragCoord.xy / vec2(7.0, 9.0));
      float gid = (alpha > 0.68) ? 0.0 : ((alpha > 0.42) ? 1.0 : 4.0);
      float st = texture(uAtlas, vec2((gid + clamp(cl.x, 0.02, 0.98)) / uGlyphCount, clamp(1.0 - cl.y, 0.02, 0.98))).r;
      vec3 cloudRgb = acc * (0.76 + 0.28 * st);
      col = col * (1.0 - alpha) + cloudRgb * smoothstep(0.035, 0.16, rd.y);
    }
  }

  float fh = hash21(vec2(floor(uTime * 0.35), 9.0));
  if (uRain > 0.45 && fh > 0.88) {
    col += vec3(0.45, 0.52, 0.65) * pow(max(0.0, sin(fract(uTime * 0.35) * 18.0)), 6.0) * 0.28 * uRain;
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const TERRAIN_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 aWeights;

uniform vec3 uCamPos, uCamRight, uCamUp, uCamFwd;
uniform float uAspect, uTanHalf, uNear, uFar;

out vec3 vPos;
out vec3 vNormal;
out vec4 vWeights;
out float vDist;

void main() {
  vec3 rel = aPos - uCamPos;
  float vx = dot(rel, uCamRight);
  float vy = dot(rel, uCamUp);
  float vz = dot(rel, uCamFwd);
  float clipZ = ((uFar + uNear) * vz - 2.0 * uFar * uNear) / (uFar - uNear);
  gl_Position = vec4(vx / (uAspect * uTanHalf), vy / uTanHalf, clipZ, vz);
  vPos = aPos;
  vNormal = aNormal;
  vWeights = aWeights;
  vDist = length(rel);
}
`;

const TERRAIN_FS = `#version 300 es
precision highp float;
${COMMON_GLSL}
uniform sampler2D uAtlas;
uniform float uGlyphCount, uTime, uSeason, uWind, uRain, uMist, uDay, uGolden;
uniform vec3 uCamPos, uSunDir, uSunCol, uAmbCol, uFogCol;
uniform vec4 uFootprints[12];

in vec3 vPos;
in vec3 vNormal;
in vec4 vWeights;
in float vDist;
out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  float mud = vWeights.x;
  float clay = vWeights.y;
  float trail = vWeights.z;
  float rich = vWeights.w;

  float fpMask = 0.0;
  for (int i = 0; i < 12; ++i) {
    if (uFootprints[i].w > 0.5) {
      float d = length(vPos.xz - uFootprints[i].xy);
      fpMask = max(fpMask, (1.0 - smoothstep(0.18, 0.42, d)) * (1.0 - uFootprints[i].z));
    }
  }

  vec3 meadowBase = seasonalMeadowBase(uSeason);
  float windPhase = dot(vPos.xz, vec2(0.18, 0.11)) - uTime * (1.7 + uWind * 3.8);
  float gust = (sin(windPhase + noise2(vPos.xz * 0.06) * 3.2) * 0.5 + 0.5) * (0.25 + uWind * 0.75);

  vec3 turfCol = mix(meadowBase * 0.72, meadowBase * 1.24, rich);
  turfCol = mix(turfCol, turfCol * vec3(1.22, 1.28, 0.88), gust * 0.32);

  vec3 loamCol = vec3(0.22, 0.15, 0.10);
  vec3 clayCol = vec3(0.44, 0.34, 0.24);
  vec3 trailCol = vec3(0.36, 0.27, 0.17);

  vec3 albedo = mix(turfCol, clayCol, clay * 0.78);
  albedo = mix(albedo, trailCol, trail * 0.85);
  albedo = mix(albedo, loamCol, mud * 0.86);
  albedo = mix(albedo, vec3(0.12, 0.09, 0.06), fpMask * 0.75);

  float cloudShd = sampleCloudShadow(vPos, uSunDir, uTime, uWind, uRain);
  float ndl = max(dot(N, uSunDir), 0.0) * cloudShd;
  vec3 greenBounce = meadowBase * 0.20 * uDay;
  vec3 lit = albedo * (uAmbCol * (0.65 + 0.35 * N.y) + greenBounce + uSunCol * ndl * 1.15);

  float puddle = clamp((uRain * 0.85 + fpMask * 0.55) * mud, 0.0, 1.0);
  if (puddle > 0.05) {
    vec3 V = normalize(uCamPos - vPos);
    vec3 H = normalize(uSunDir + V);
    float spec = pow(max(dot(N, H), 0.0), 32.0) * puddle;
    lit = mix(lit, lit * 0.75 + uFogCol * 0.28, puddle * 0.45);
    lit += uSunCol * spec * 0.65;
  }

  vec2 grid = vPos.xz * 4.5;
  vec2 cell = floor(grid);
  vec2 loc = fract(grid);
  float rnd = hash21(cell);
  float gid = (mud > 0.45 || trail > 0.45)
                  ? ((rnd > 0.5) ? 1.0 : 11.0)
                  : ((gust > 0.62) ? 10.0 : ((rnd < 0.38) ? 2.0 : ((rnd < 0.72) ? 15.0 : 8.0)));
  float stroke = texture(uAtlas, vec2((gid + clamp(loc.x, 0.02, 0.98)) / uGlyphCount, clamp(1.0 - loc.y, 0.02, 0.98))).r;
  vec3 asciiCol = mix(lit * 0.62, min(lit * 1.28, vec3(1.0)), stroke);
  float asciiVis = 1.0 - smoothstep(14.0, 52.0, vDist);
  vec3 surf = mix(lit * 0.94, asciiCol, 0.26 + 0.74 * asciiVis);

  float valleyMist = exp(-max(0.0, vPos.y - 2.1) * 0.28) * (1.0 - exp(-vDist * 0.026)) * uMist;
  float distFog = clamp(1.0 - exp(-vDist * (0.0065 + uRain * 0.006)), 0.0, 0.90);
  vec3 mistCol = mix(uFogCol, vec3(0.78, 0.85, 0.91) * (0.28 + 0.72 * uDay), clamp(valleyMist, 0.0, 0.85));
  vec3 finalCol = mix(surf, mistCol, clamp(max(distFog, valleyMist * 0.90), 0.0, 0.95));

  outColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`;

const POINTS_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aColor;
layout(location=2) in float aGlyph;
layout(location=3) in float aSize;
layout(location=4) in float aWind;
layout(location=5) in float aSeasonTag;

${COMMON_GLSL}

uniform vec3 uCamPos, uCamRight, uCamUp, uCamFwd, uPlayerPos, uSunDir, uSunCol, uAmbCol, uFogCol;
uniform float uAspect, uTanHalf, uNear, uFar, uProjScale, uTime, uSeason, uWind, uRain, uMist, uDay, uGolden;

out vec3 vColor;
out float vGlyph;
out float vPtSize;

void main() {
  vec3 pos = aPos;
  vec3 col = aColor;
  float sizeScale = 1.0;

  if (aSeasonTag >= -0.2) {
    if (aSeasonTag < 0.5) {
      if (uSeason >= 1.0 && uSeason < 2.0) {
        col = mix(col, vec3(0.62, 0.50, 0.16), (uSeason - 1.0) * 0.85);
      } else if (uSeason >= 2.0 && uSeason < 3.0) {
        col = mix(vec3(0.62, 0.50, 0.16), vec3(0.56, 0.62, 0.64), (uSeason - 2.0) * 0.85);
      } else if (uSeason >= 3.0) {
        col = mix(vec3(0.56, 0.62, 0.64), col, uSeason - 3.0);
      }
    } else if (aSeasonTag < 1.5) {
      float bloom = (uSeason < 2.0) ? smoothstep(0.0, 0.25, uSeason) : (1.0 - smoothstep(2.0, 2.65, uSeason));
      sizeScale *= bloom;
    } else {
      bool isGoldSpecies = (aSeasonTag >= 3.5);
      float leafSeed = fract(aSeasonTag);

      if (uSeason < 1.0) {
        float bud = smoothstep(leafSeed * 0.55, leafSeed * 0.55 + 0.35, uSeason);
        sizeScale *= bud;
        col = mix(vec3(0.46, 0.84, 0.22), col, smoothstep(0.25, 0.95, uSeason));
      } else if (uSeason < 2.0) {
        sizeScale *= 1.0;
      } else if (uSeason < 3.0) {
        float aut = uSeason - 2.0;
        vec3 autCol = isGoldSpecies
                          ? mix(vec3(0.95, 0.78, 0.14), vec3(0.88, 0.52, 0.10), leafSeed)
                          : mix(vec3(0.86, 0.44, 0.10), vec3(0.72, 0.18, 0.12), leafSeed);
        col = mix(col, autCol, smoothstep(0.0, 0.55, aut + leafSeed * 0.25));
        float dropThreshold = 0.22 + leafSeed * 0.74;
        float remain = 1.0 - smoothstep(dropThreshold - 0.08, dropThreshold + 0.06, aut);
        sizeScale *= remain;
      } else {
        float lateBud = smoothstep(3.82 + leafSeed * 0.16, 4.0, uSeason);
        sizeScale *= lateBud;
        col = vec3(0.42, 0.78, 0.20);
      }
    }
  } else if (uSeason >= 2.5 && uSeason <= 3.7 && aPos.y > 2.2) {
    float frost = sin(clamp((uSeason - 2.5) / 1.2, 0.0, 1.0) * 3.14159) * 0.28;
    col = mix(col, vec3(0.86, 0.92, 0.98), frost);
  }

  if (sizeScale <= 0.02) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vColor = vec3(0.0);
    vGlyph = aGlyph;
    vPtSize = 0.0;
    return;
  }

  if (aWind > 0.01) {
    float wavePhase = dot(pos.xz, vec2(0.18, 0.11)) - uTime * (1.7 + uWind * 3.8);
    float gust = sin(wavePhase + noise2(pos.xz * 0.06) * 3.2) * 0.65 + sin(uTime * 3.2 + pos.x * 0.8 + pos.z * 0.7) * 0.35;
    float amp = (0.04 + uWind * 0.20) * aWind;
    pos.x += gust * amp;
    pos.z += gust * amp * 0.55;
    pos.y -= abs(gust) * amp * 0.14;
  }

  if (aSeasonTag >= -0.2 && aSeasonTag < 1.5 && aWind > 0.1) {
    vec2 toPt = pos.xz - uPlayerPos.xz;
    float d2 = dot(toPt, toPt);
    if (d2 < 2.25 && d2 > 0.0001) {
      float d = sqrt(d2);
      float push = (1.0 - d / 1.5) * aWind * 0.52;
      vec2 dir = toPt / d;
      pos.x += dir.x * push;
      pos.z += dir.y * push;
      pos.y -= push * 0.32;
    }
  }

  vec3 rel = pos - uCamPos;
  float vx = dot(rel, uCamRight);
  float vy = dot(rel, uCamUp);
  float vz = dot(rel, uCamFwd);
  float clipZ = ((uFar + uNear) * vz - 2.0 * uFar * uNear) / (uFar - uNear);
  gl_Position = vec4(vx / (uAspect * uTanHalf), vy / uTanHalf, clipZ, vz);

  float dist = max(0.25, vz);
  float ptSz = clamp((aSize * sizeScale * uProjScale) / dist, 1.8, 42.0);
  gl_PointSize = ptSz;
  vPtSize = ptSz;
  vGlyph = floor(aGlyph + 0.5);

  float cloudShd = sampleCloudShadow(pos, uSunDir, uTime, uWind, uRain);
  vec3 viewDir = normalize(rel);
  float sss = pow(max(dot(viewDir, uSunDir), 0.0), 3.5) * (aSeasonTag >= -0.2 ? 1.0 : 0.0) * (0.28 + uGolden * 0.90) * cloudShd;
  vec3 greenBounce = seasonalMeadowBase(uSeason) * 0.18 * uDay;
  vec3 lit = col * (uAmbCol * 0.85 + greenBounce + uSunCol * (0.42 + 0.58 * cloudShd) * 0.78);
  lit += vec3(0.62, 0.84, 0.18) * sss * 0.36;

  if (uRain > 0.1 && aSeasonTag >= -0.2 && aSeasonTag < 1.5) {
    lit += vec3(0.35, 0.45, 0.52) * uRain * 0.14 * aWind;
  }

  float euclid = length(rel);
  float valleyMist = exp(-max(0.0, pos.y - 2.1) * 0.28) * (1.0 - exp(-euclid * 0.026)) * uMist;
  float distFog = clamp(1.0 - exp(-euclid * (0.0065 + uRain * 0.006)), 0.0, 0.90);
  vec3 mistCol = mix(uFogCol, vec3(0.78, 0.85, 0.91) * (0.28 + 0.72 * uDay), clamp(valleyMist, 0.0, 0.85));
  vColor = mix(clamp(lit, 0.0, 1.0), mistCol, clamp(max(distFog, valleyMist * 0.90), 0.0, 0.95));
}
`;

const POINTS_FS = `#version 300 es
precision mediump float;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
in vec3 vColor;
in float vGlyph;
in float vPtSize;
out vec4 outColor;
void main() {
  if (vPtSize < 1.0) discard;
  if (vPtSize >= 3.6) {
    float u = (vGlyph + clamp(gl_PointCoord.x, 0.01, 0.99)) / uGlyphCount;
    float v = clamp(gl_PointCoord.y, 0.01, 0.99);
    if (texture(uAtlas, vec2(u, v)).r < 0.5) discard;
  } else {
    vec2 d = gl_PointCoord - 0.5;
    if (dot(d, d) > 0.30) discard;
  }
  outColor = vec4(vColor, 1.0);
}
`;

const WATER_VS = `#version 300 es
layout(location=0) in vec4 aPosDepth;
uniform vec3 uCamPos, uCamRight, uCamUp, uCamFwd;
uniform float uAspect, uTanHalf, uNear, uFar, uTime;
out vec3 vPos;
out float vDepth;
out float vDist;
void main() {
  vec3 p = aPosDepth.xyz;
  p.y += sin(p.x * 1.4 + uTime * 2.2) * 0.025 + cos(p.z * 1.1 - uTime * 1.8) * 0.02;
  vec3 rel = p - uCamPos;
  float vx = dot(rel, uCamRight);
  float vy = dot(rel, uCamUp);
  float vz = dot(rel, uCamFwd);
  float clipZ = ((uFar + uNear) * vz - 2.0 * uFar * uNear) / (uFar - uNear);
  gl_Position = vec4(vx / (uAspect * uTanHalf), vy / uTanHalf, clipZ, vz);
  vPos = p;
  vDepth = aPosDepth.w;
  vDist = length(rel);
}
`;

const WATER_FS = `#version 300 es
precision highp float;
${COMMON_GLSL}
uniform sampler2D uAtlas;
uniform float uGlyphCount, uTime, uWind, uRain, uMist, uDay;
uniform vec3 uCamPos, uSunDir, uSunCol, uAmbCol, uFogCol;
in vec3 vPos;
in float vDepth;
in float vDist;
out vec4 outColor;
void main() {
  vec2 flow = vPos.xz * 4.2 + vec2(0.0, uTime * 1.25);
  vec2 cell = floor(flow);
  vec2 loc = fract(flow);
  float rnd = hash21(cell);
  float gid = (rnd < 0.65) ? 10.0 : ((rnd < 0.88) ? 15.0 : 11.0);
  float stroke = texture(uAtlas, vec2((gid + clamp(loc.x, 0.02, 0.98)) / uGlyphCount, clamp(1.0 - loc.y, 0.02, 0.98))).r;

  float cloudShd = sampleCloudShadow(vPos, uSunDir, uTime, uWind, uRain);
  vec3 V = normalize(uCamPos - vPos);
  vec3 H = normalize(uSunDir + V);
  float spec = pow(max(H.y, 0.0), 42.0) * max(uSunDir.y, 0.0) * cloudShd * (1.0 - uRain * 0.7);

  vec3 shallowCol = vec3(0.14, 0.36, 0.38);
  vec3 deepCol = vec3(0.05, 0.18, 0.28);
  vec3 base = mix(shallowCol, deepCol, clamp(vDepth * 0.55, 0.0, 1.0));
  vec3 lit = mix(base * 0.78, base * 1.35, stroke * 0.72) * (uAmbCol + uSunCol * 0.58 * cloudShd);
  lit += uSunCol * spec * (0.55 + 0.45 * stroke);

  float valleyMist = exp(-max(0.0, vPos.y - 2.1) * 0.28) * (1.0 - exp(-vDist * 0.026)) * uMist;
  float distFog = clamp(1.0 - exp(-vDist * (0.0065 + uRain * 0.006)), 0.0, 0.90);
  vec3 mistCol = mix(uFogCol, vec3(0.78, 0.85, 0.91) * (0.28 + 0.72 * uDay), clamp(valleyMist, 0.0, 0.85));
  vec3 finalCol = mix(lit, mistCol, clamp(max(distFog, valleyMist * 0.90), 0.0, 0.94));
  float alpha = clamp(0.62 + vDepth * 0.18, 0.60, 0.88);
  outColor = vec4(clamp(finalCol, 0.0, 1.0), alpha);
}
`;

const RAIN_VS = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const RAIN_FS = `#version 300 es
precision mediump float;
uniform vec2 uRes;
uniform float uTime, uWind, uRain, uGlyphCount;
uniform sampler2D uAtlas;
out vec4 outColor;
float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
void main() {
  if (uRain <= 0.04) discard;
  vec2 cellPx = vec2(9.0, 15.0);
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cell = floor(frag / cellPx);
  vec2 loc = fract(frag / cellPx);
  float slant = cell.x + floor(cell.y * (0.18 + uWind * 0.34));
  float tStep = floor(uTime * 17.0 + hash21(vec2(slant, 5.0)) * 14.0);
  float r = hash21(vec2(slant, tStep + cell.y * 0.15));
  if (r < mix(0.996, 0.915, uRain)) discard;
  float st = texture(uAtlas, vec2((7.0 + clamp(loc.x, 0.02, 0.98)) / uGlyphCount, clamp(loc.y, 0.02, 0.98))).r;
  if (st < 0.5) discard;
  outColor = vec4(0.76, 0.86, 0.95, 0.42 * uRain);
}
`;

export class EmeraldMeadowEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private atlasTex: WebGLTexture;

  private skyProg: WebGLProgram;
  private terrProg: WebGLProgram;
  private ptsProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private rainProg: WebGLProgram;

  private terrVbo: WebGLBuffer;
  private terrIbo: WebGLBuffer;
  private terrIdxCount: number;
  private waterVbo: WebGLBuffer;
  private waterIbo: WebGLBuffer;
  private waterIdxCount: number;

  private staticPtsVbo: WebGLBuffer;
  private staticPtsCount: number;
  private wildlifeVbo: WebGLBuffer;
  private wildlife: EmeraldMeadowWildlife;

  private px = -14.0;
  private py = 5.0;
  private pz = -24.0;
  private yaw = 0.42;
  private pitch = -0.06;
  private walkCycle = 0;
  private keys = new Set<string>();
  public joyX = 0;
  public joyY = 0;
  private autoTour = false;

  private footprints = new Float32Array(12 * 4);
  private fpNext = 0;
  private lastFpX = 0;
  private lastFpZ = 0;

  private rafId = 0;
  private running = false;
  private lastTs = 0;
  private elapsed = 0;
  private rainSmooth = 0;
  private mistSmooth = 0.45;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private onStateChange?: (s: EmeraldMeadowState) => void;

  public state: EmeraldMeadowState = {
    timeOfDay: 7.4,
    timeSpeed: 0.20,
    seasonPhase: 0.35,
    seasonAuto: false,
    weather: 'auto',
    windStrength: 0.48,
    fps: 60,
    activeWeatherLabel: 'Morning Mist',
    activeSeasonLabel: 'Spring',
  };

  private dragging = false;
  private lastPx = 0;
  private lastPy = 0;

  constructor(canvas: HTMLCanvasElement, onStateChange?: (s: EmeraldMeadowState) => void) {
    this.canvas = canvas;
    this.onStateChange = onStateChange;

    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is required for PIXELASCIILL Workshop');
    this.gl = gl;

    this.atlasTex = this.buildAtlasTexture();
    this.skyProg = this.linkProgram(SKY_VS, SKY_FS);
    this.terrProg = this.linkProgram(TERRAIN_VS, TERRAIN_FS);
    this.ptsProg = this.linkProgram(POINTS_VS, POINTS_FS);
    this.waterProg = this.linkProgram(WATER_VS, WATER_FS);
    this.rainProg = this.linkProgram(RAIN_VS, RAIN_FS);

    const terrain = buildEmeraldMeadowTerrain(128);
    const flora = buildEmeraldMeadowFlora();
    const trees = buildEmeraldMeadowTrees(terrain.rockCenters);
    this.wildlife = new EmeraldMeadowWildlife(flora.flowerClusters, trees.landmarks);

    this.terrVbo = this.uploadBuf(gl.ARRAY_BUFFER, terrain.vertices, gl.STATIC_DRAW);
    this.terrIbo = this.uploadBuf(gl.ELEMENT_ARRAY_BUFFER, terrain.indices, gl.STATIC_DRAW);
    this.terrIdxCount = terrain.indices.length;

    this.waterVbo = this.uploadBuf(gl.ARRAY_BUFFER, terrain.waterVertices, gl.STATIC_DRAW);
    this.waterIbo = this.uploadBuf(gl.ELEMENT_ARRAY_BUFFER, terrain.waterIndices, gl.STATIC_DRAW);
    this.waterIdxCount = terrain.waterIndices.length;

    const totalFloats = terrain.debrisPoints.length + flora.points.length + trees.points.length;
    const merged = new Float32Array(totalFloats);
    merged.set(terrain.debrisPoints, 0);
    merged.set(flora.points, terrain.debrisPoints.length);
    merged.set(trees.points, terrain.debrisPoints.length + flora.points.length);
    this.staticPtsVbo = this.uploadBuf(gl.ARRAY_BUFFER, merged, gl.STATIC_DRAW);
    this.staticPtsCount = totalFloats / 10;

    this.wildlifeVbo = this.uploadBuf(gl.ARRAY_BUFFER, this.wildlife.vertexData, gl.STREAM_DRAW);

    this.setPreset('overlook');
    this.bindInputs();
  }

  private uploadBuf(target: number, data: ArrayBufferView, usage: number): WebGLBuffer {
    const gl = this.gl;
    const buf = gl.createBuffer();
    if (!buf) throw new Error('Failed to create GL buffer');
    gl.bindBuffer(target, buf);
    gl.bufferData(target, data, usage);
    return buf;
  }

  private compileShader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const s = gl.createShader(type);
    if (!s) throw new Error('Shader alloc failed');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s) || 'Unknown shader error';
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  }

  private linkProgram(vs: string, fs: string): WebGLProgram {
    const gl = this.gl;
    const v = this.compileShader(gl.VERTEX_SHADER, vs);
    const f = this.compileShader(gl.FRAGMENT_SHADER, fs);
    const p = gl.createProgram();
    if (!p) throw new Error('Program alloc failed');
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.linkProgram(p);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p) || 'Program link failed';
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
          rgba[idx] = on; rgba[idx + 1] = on; rgba[idx + 2] = on; rgba[idx + 3] = 255;
        }
      }
    }
    const tex = gl.createTexture();
    if (!tex) throw new Error('Atlas alloc failed');
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    return tex;
  }

  public setPreset(preset: CameraPreset): void {
    this.autoTour = false;
    if (preset === 'overlook') {
      this.px = -16; this.pz = -26; this.yaw = 0.42; this.pitch = -0.10;
    } else if (preset === 'willows') {
      this.px = -2; this.pz = -12; this.yaw = 0.30; this.pitch = -0.05;
    } else if (preset === 'oak') {
      this.px = -20; this.pz = -17; this.yaw = -0.72; this.pitch = 0.08;
    } else if (preset === 'birches') {
      this.px = -10; this.pz = -33; this.yaw = -0.58; this.pitch = 0.06;
    } else if (preset === 'meadow') {
      this.px = -14; this.pz = 4; this.yaw = 0.65; this.pitch = -0.16;
    } else if (preset === 'wildlife') {
      this.px = -12; this.pz = 2; this.yaw = -0.50; this.pitch = -0.08;
    }
    this.py = Math.max(WATER_LEVEL + 0.6, terrainHeight(this.px, this.pz)) + 1.85;
  }

  private bindInputs(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.autoTour = false;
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
      this.pitch = Math.max(-1.15, Math.min(1.15, this.pitch - dy * 0.0042));
    });
    const end = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);

    window.addEventListener('keydown', (e) => this.keys.add(e.code));
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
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
    }
    if (this.state.seasonAuto) {
      this.state.seasonPhase = (this.state.seasonPhase + dt * 0.085) % 4.0;
    }

    const sIdx = Math.floor(this.state.seasonPhase) % 4;
    this.state.activeSeasonLabel = ['Spring', 'Summer', 'Autumn', 'Winter'][sIdx];

    let fwd = this.joyY;
    let strafe = this.joyX;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;

    const mag = Math.hypot(fwd, strafe);
    if (mag > 0.05) {
      const nF = fwd / Math.max(1, mag);
      const nS = strafe / Math.max(1, mag);
      const spd = this.keys.has('ShiftLeft') ? 8.5 : 4.8;
      const dx = (Math.sin(this.yaw) * nF + Math.cos(this.yaw) * nS) * spd * dt;
      const dz = (Math.cos(this.yaw) * nF - Math.sin(this.yaw) * nS) * spd * dt;
      const lim = WORLD_HALF_EXTENT * 0.80;
      this.px = Math.max(-lim, Math.min(lim, this.px + dx));
      this.pz = Math.max(-lim, Math.min(lim, this.pz + dz));
      this.walkCycle += Math.hypot(dx, dz) * 1.65;

      if (mudMaskAt(this.px, this.pz) > 0.35 && Math.hypot(this.px - this.lastFpX, this.pz - this.lastFpZ) > 0.85) {
        const idx = this.fpNext * 4;
        this.footprints[idx] = this.px;
        this.footprints[idx + 1] = this.pz;
        this.footprints[idx + 2] = 0.0;
        this.footprints[idx + 3] = 1.0;
        this.fpNext = (this.fpNext + 1) % 12;
        this.lastFpX = this.px;
        this.lastFpZ = this.pz;
      }
    } else if (this.autoTour) {
      this.yaw += dt * 0.05;
    }

    for (let i = 0; i < 12; ++i) {
      if (this.footprints[i * 4 + 3] > 0.5) {
        this.footprints[i * 4 + 2] = Math.min(1.0, this.footprints[i * 4 + 2] + dt * 0.04);
      }
    }

    const groundY = Math.max(WATER_LEVEL - 0.1, terrainHeight(this.px, this.pz));
    const bob = mag > 0.05 ? Math.abs(Math.sin(this.walkCycle)) * 0.08 : 0;
    const targetY = groundY + 1.72 + bob;
    this.py += (targetY - this.py) * Math.min(1, dt * 12.0);

    let targetRain = 0;
    let targetMist = 0;
    const hr = this.state.timeOfDay;
    if (this.state.weather === 'rain') {
      targetRain = 0.85; targetMist = 0.25; this.state.activeWeatherLabel = 'Sun Shower';
    } else if (this.state.weather === 'mist') {
      targetRain = 0.0; targetMist = 0.92; this.state.activeWeatherLabel = 'Morning Mist';
    } else if (this.state.weather === 'clear') {
      targetRain = 0.0; targetMist = 0.05; this.state.activeWeatherLabel = 'Fair Cumulus';
    } else {
      const dawnMist = Math.max(0, 1 - Math.abs(hr - 6.6) / 2.2);
      const shower = Math.sin(this.elapsed * 0.045 + 0.6);
      const pass = shower > 0.72 ? (shower - 0.72) / 0.28 : 0;
      targetMist = Math.min(1, dawnMist * 0.88 + pass * 0.22);
      targetRain = pass * 0.78;
      if (targetRain > 0.22) this.state.activeWeatherLabel = 'Sun Shower';
      else if (targetMist > 0.30) this.state.activeWeatherLabel = 'Morning Mist';
      else this.state.activeWeatherLabel = 'Fair Cumulus';
    }
    const wb = Math.min(1, dt * 1.8);
    this.rainSmooth += (targetRain - this.rainSmooth) * wb;
    this.mistSmooth += (targetMist - this.mistSmooth) * wb;

    this.wildlife.update(dt, this.elapsed, this.px, this.pz, this.state.timeOfDay, this.state.seasonPhase, this.state.windStrength, this.rainSmooth);

    this.fpsAccum += dt;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.35) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.onStateChange?.(this.state);
    }
  }

  private render(): void {
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    gl.viewport(0, 0, w, h);
    gl.clearDepth(1.0);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    const aspect = w / Math.max(1, h);
    const tanHalf = 0.70;
    const nearP = 0.15;
    const farP = 180.0;
    const projScale = h / (2.0 * tanHalf);

    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const fx = sy * cp, fy = sp, fz = cy * cp;
    const rx = cy, rz = -sy;
    const ux = -sy * sp, uy = cp, uz = -cy * sp;

    const hourAng = ((this.state.timeOfDay - 6.0) / 24.0) * Math.PI * 2;
    const tilt = 0.84 + 0.12 * Math.sin(this.state.seasonPhase * Math.PI * 0.5);
    const sx = Math.cos(hourAng) * 0.88;
    const sySun = Math.sin(hourAng) * tilt;
    const sz = 0.36;
    const slen = Math.hypot(sx, sySun, sz) || 1;
    const sunX = sx / slen, sunY = sySun / slen, sunZ = sz / slen;

    const dayAmt = Math.max(0, Math.min(1, (sunY + 0.08) / 0.32));
    const goldenAmt = Math.max(0, Math.min(1, 1 - Math.abs(sunY - 0.08) * 4.4)) * Math.max(0, Math.min(1, (sunY + 0.14) / 0.16));
    const nightAmt = 1 - dayAmt;

    const mix3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
      a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
    ];
    let zenith = mix3([0.015, 0.025, 0.06], [0.09, 0.34, 0.78], dayAmt);
    let horizon = mix3([0.045, 0.065, 0.115], [0.56, 0.78, 0.96], dayAmt);
    zenith = mix3(zenith, [0.18, 0.16, 0.38], goldenAmt * 0.85);
    horizon = mix3(horizon, [0.98, 0.50, 0.24], goldenAmt * 0.92);
    const rainTone = mix3([0.22, 0.27, 0.33], [0.04, 0.05, 0.08], nightAmt);
    zenith = mix3(zenith, [rainTone[0] * 0.78, rainTone[1] * 0.78, rainTone[2] * 0.78], this.rainSmooth * 0.72);
    horizon = mix3(horizon, [rainTone[0] * 1.12, rainTone[1] * 1.12, rainTone[2] * 1.12], this.rainSmooth * 0.68);

    let sunCol = mix3([0.14, 0.18, 0.30], [1.0, 0.98, 0.93], dayAmt);
    sunCol = mix3(sunCol, [1.0, 0.62, 0.30], goldenAmt * 0.85);
    sunCol = [sunCol[0] * (1 - this.rainSmooth * 0.55), sunCol[1] * (1 - this.rainSmooth * 0.55), sunCol[2] * (1 - this.rainSmooth * 0.55)];

    let ambCol = mix3([0.10, 0.13, 0.22], [0.38, 0.48, 0.62], dayAmt);
    ambCol = mix3(ambCol, [0.42, 0.28, 0.30], goldenAmt * 0.55);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);

    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(this.skyProg);
    gl.uniform3f(gl.getUniformLocation(this.skyProg, 'uCamRight'), rx, 0, rz);
    gl.uniform3f(gl.getUniformLocation(this.skyProg, 'uCamUp'), ux, uy, uz);
    gl.uniform3f(gl.getUniformLocation(this.skyProg, 'uCamFwd'), fx, fy, fz);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTanHalf'), tanHalf);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uTime'), this.elapsed);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uWind'), this.state.windStrength);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uRain'), this.rainSmooth);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uDay'), dayAmt);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uGolden'), goldenAmt);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uNight'), nightAmt);
    gl.uniform3f(gl.getUniformLocation(this.skyProg, 'uSunDir'), sunX, sunY, sunZ);
    gl.uniform3f(gl.getUniformLocation(this.skyProg, 'uSkyZenith'), zenith[0], zenith[1], zenith[2]);
    gl.uniform3f(gl.getUniformLocation(this.skyProg, 'uSkyHorizon'), horizon[0], horizon[1], horizon[2]);
    gl.uniform1i(gl.getUniformLocation(this.skyProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uGlyphCount'), ATLAS_GLYPHS.length);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.useProgram(this.terrProg);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uCamPos'), this.px, this.py, this.pz);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uCamRight'), rx, 0, rz);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uCamUp'), ux, uy, uz);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uCamFwd'), fx, fy, fz);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uAspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uTanHalf'), tanHalf);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uNear'), nearP);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uFar'), farP);
    gl.uniform1i(gl.getUniformLocation(this.terrProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uGlyphCount'), ATLAS_GLYPHS.length);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uTime'), this.elapsed);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uWind'), this.state.windStrength);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uRain'), this.rainSmooth);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uMist'), this.mistSmooth);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uDay'), dayAmt);
    gl.uniform1f(gl.getUniformLocation(this.terrProg, 'uGolden'), goldenAmt);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uSunDir'), sunX, sunY, sunZ);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uSunCol'), sunCol[0], sunCol[1], sunCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uAmbCol'), ambCol[0], ambCol[1], ambCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.terrProg, 'uFogCol'), horizon[0], horizon[1], horizon[2]);
    gl.uniform4fv(gl.getUniformLocation(this.terrProg, 'uFootprints'), this.footprints);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.terrVbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.terrIbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
    gl.disableVertexAttribArray(3);
    gl.disableVertexAttribArray(4);
    gl.disableVertexAttribArray(5);
    gl.drawElements(gl.TRIANGLES, this.terrIdxCount, gl.UNSIGNED_INT, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);

    gl.useProgram(this.ptsProg);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uCamPos'), this.px, this.py, this.pz);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uCamRight'), rx, 0, rz);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uCamUp'), ux, uy, uz);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uCamFwd'), fx, fy, fz);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uPlayerPos'), this.px, this.py, this.pz);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uAspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uTanHalf'), tanHalf);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uNear'), nearP);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uFar'), farP);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uProjScale'), projScale);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uTime'), this.elapsed);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uSeason'), this.state.seasonPhase);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uWind'), this.state.windStrength);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uRain'), this.rainSmooth);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uMist'), this.mistSmooth);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uDay'), dayAmt);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uGolden'), goldenAmt);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uSunDir'), sunX, sunY, sunZ);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uSunCol'), sunCol[0], sunCol[1], sunCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uAmbCol'), ambCol[0], ambCol[1], ambCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.ptsProg, 'uFogCol'), horizon[0], horizon[1], horizon[2]);
    gl.uniform1i(gl.getUniformLocation(this.ptsProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.ptsProg, 'uGlyphCount'), ATLAS_GLYPHS.length);

    const bindPointCloud = (vbo: WebGLBuffer) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 40, 24);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 40, 28);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 40, 32);
      gl.enableVertexAttribArray(5);
      gl.vertexAttribPointer(5, 1, gl.FLOAT, false, 40, 36);
    };

    bindPointCloud(this.staticPtsVbo);
    gl.drawArrays(gl.POINTS, 0, this.staticPtsCount);

    if (this.wildlife.vertexCount > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.wildlifeVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.wildlife.vertexData.subarray(0, this.wildlife.vertexCount * 10));
      bindPointCloud(this.wildlifeVbo);
      gl.drawArrays(gl.POINTS, 0, this.wildlife.vertexCount);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.waterProg);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uCamPos'), this.px, this.py, this.pz);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uCamRight'), rx, 0, rz);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uCamUp'), ux, uy, uz);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uCamFwd'), fx, fy, fz);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uAspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uTanHalf'), tanHalf);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uNear'), nearP);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uFar'), farP);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uTime'), this.elapsed);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uWind'), this.state.windStrength);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uRain'), this.rainSmooth);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uMist'), this.mistSmooth);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uDay'), dayAmt);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uSunDir'), sunX, sunY, sunZ);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uSunCol'), sunCol[0], sunCol[1], sunCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uAmbCol'), ambCol[0], ambCol[1], ambCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uFogCol'), horizon[0], horizon[1], horizon[2]);
    gl.uniform1i(gl.getUniformLocation(this.waterProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uGlyphCount'), ATLAS_GLYPHS.length);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.waterVbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.waterIbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    for (let i = 1; i <= 5; ++i) gl.disableVertexAttribArray(i);
    gl.drawElements(gl.TRIANGLES, this.waterIdxCount, gl.UNSIGNED_INT, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);

    if (this.rainSmooth > 0.04) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.rainProg);
      gl.uniform2f(gl.getUniformLocation(this.rainProg, 'uRes'), w, h);
      gl.uniform1f(gl.getUniformLocation(this.rainProg, 'uTime'), this.elapsed);
      gl.uniform1f(gl.getUniformLocation(this.rainProg, 'uWind'), this.state.windStrength);
      gl.uniform1f(gl.getUniformLocation(this.rainProg, 'uRain'), this.rainSmooth);
      gl.uniform1i(gl.getUniformLocation(this.rainProg, 'uAtlas'), 0);
      gl.uniform1f(gl.getUniformLocation(this.rainProg, 'uGlyphCount'), ATLAS_GLYPHS.length);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
}
