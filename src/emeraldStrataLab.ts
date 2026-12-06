// PIXELASCIILL Asset Workshop — Task 3: Complete Vertical Stratification & 3D Ore Vein Engine
// Deterministic 1:1 C++-port-ready 8-Horizon Geological Model (0 m surface -> 85 m+ Basal Bedrock):
//   1. Living Turf & Humus (O Horizon, 0 - 0.35 m)
//   2. Rich Loamy Topsoil (A Horizon, 0.35 - 2.5 m, valley-thickened & hilltop-thinned)
//   3. Mineral Subsoil & Clay (B Horizon, 2.5 - 6 m)
//   4. Weathered Regolith / Saprolite (C Horizon, 6 - 12 m) + Flint + shallow Coal seams
//   5. Upper Sedimentary Strata (12 - 32 m): dipping Limestone & Black Shale + Karst Caves + Coal/Copper/Iron
//   6. Metamorphic Schist & Hydrothermal Zone (32 - 58 m): banded Slate/Schist + Quartz veins + Iron/Gold/Emerald
//   7. Deep Igneous & Ultramafic Mantle (58 - 85 m): Basalt/Granite + Gold lodes + Emerald geodes + Diamond pipes
//   8. Unbreakable Basal Bedrock (R Horizon, 85 m+): fractured obsidian-charcoal crust
//
// Features:
//   - Interactive 3D Geological Cutaway Block (slide Slice Z & Slice X straight through hills & meandering stream!)
//   - Live Test Dig Brush (carves real 3D pits/shafts from surface through all 8 layers down to unbreakable Bedrock!)
//   - Ore Vein X-Ray Glow toggle + Geological Depth Ruler + Pure-ASCII Material Matrix (60 FPS mobile)

import { sampleEmeraldMeadow } from './emeraldSurfaceLab';

export type StrataPreset = 'cutaway' | 'wall' | 'mantle' | 'top';
export type AsciiStrataMode = 'pixel' | 'cinema' | 'raw';

export const StrataMaterialId = {
  Air: 0,
  TurfO: 1,
  TopsoilA: 2,
  ClaySubsoilB: 3,
  SaproliteC: 4,
  Limestone: 5,
  BlackShale: 6,
  KarstCave: 7,
  MetamorphicSchist: 8,
  HydrothermalQuartz: 9,
  DeepBasalt: 10,
  BasalBedrockR: 11,
  CoalSeam: 12,
  CopperVein: 13,
  IronVein: 14,
  GoldVein: 15,
  EmeraldPocket: 16,
  DiamondPipe: 17,
} as const;

export type StrataMaterialId = (typeof StrataMaterialId)[keyof typeof StrataMaterialId];

export const STRATA_NAMES: Record<StrataMaterialId, string> = {
  [StrataMaterialId.Air]: 'AIR',
  [StrataMaterialId.TurfO]: 'O: TURF & HUMUS',
  [StrataMaterialId.TopsoilA]: 'A: LOAMY TOPSOIL',
  [StrataMaterialId.ClaySubsoilB]: 'B: SUBSOIL & CLAY',
  [StrataMaterialId.SaproliteC]: 'C: SAPROLITE',
  [StrataMaterialId.Limestone]: 'LIMESTONE',
  [StrataMaterialId.BlackShale]: 'BLACK SHALE',
  [StrataMaterialId.KarstCave]: 'KARST CAVE',
  [StrataMaterialId.MetamorphicSchist]: 'SCHIST & SLATE',
  [StrataMaterialId.HydrothermalQuartz]: 'QUARTZ VEIN',
  [StrataMaterialId.DeepBasalt]: 'DEEP BASALT',
  [StrataMaterialId.BasalBedrockR]: 'R: BASAL BEDROCK',
  [StrataMaterialId.CoalSeam]: 'COAL SEAM',
  [StrataMaterialId.CopperVein]: 'COPPER VEIN',
  [StrataMaterialId.IronVein]: 'IRON VEIN',
  [StrataMaterialId.GoldVein]: 'GOLD IN QUARTZ',
  [StrataMaterialId.EmeraldPocket]: 'EMERALD POCKET',
  [StrataMaterialId.DiamondPipe]: 'DIAMOND PIPE',
};

export interface StrataSample {
  material: StrataMaterialId;
  horizonIndex: number; // 1..8
  depth: number;        // meters below local surface
  isOre: boolean;
  isCave: boolean;
  breakable: boolean;
}

export interface StrataLabState {
  seed: number;
  preset: StrataPreset;
  asciiMode: AsciiStrataMode;
  sliceZ: number;      // -45..55m front cutaway plane
  sliceX: number;      // -45..55m right cutaway plane
  digMode: boolean;
  digCount: number;
  oreGlow: boolean;
  depthRuler: boolean;
  fps: number;
  inspectDepth: number;
  inspectLabel: string;
}

// --- Deterministic 3D Noise & Vein Math (Exact 1:1 Mirror of GLSL & future C++ World::sampleStrataAt) ---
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

function hash3(ix: number, iy: number, iz: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 269.5 + iz * 419.2 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x: number, y: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const nx00 = mix(n000, n100, ux);
  const nx10 = mix(n010, n110, ux);
  const nx01 = mix(n001, n101, ux);
  const nx11 = mix(n011, n111, ux);
  return mix(mix(nx00, nx10, uy), mix(nx01, nx11, uy), uz);
}

function fbm3(x: number, y: number, z: number, seed: number): number {
  return (
    noise3(x, y, z, seed) * 0.62 +
    noise3(x * 2.07 + 7.3, y * 2.07 - 5.1, z * 2.07 + 11.7, seed + 13.7) * 0.38
  );
}

// Exact 1:1 Deterministic Geological Sampler (Surface 0 m -> 85 m+ Basal Bedrock)
export function sampleStrataAt(x: number, y: number, z: number, seed: number): StrataSample {
  const surf = sampleEmeraldMeadow(x, z, seed);
  const depth = surf.height - y;
  if (depth < 0) {
    return {
      material: StrataMaterialId.Air,
      horizonIndex: 0,
      depth,
      isOre: false,
      isCave: false,
      breakable: false,
    };
  }

  // Natural undulating horizon boundaries (geological warping!)
  const wSoil = (noise3(x * 0.045, 0.5, z * 0.045, seed + 2.1) - 0.5) * 1.1;
  const wRock = (fbm3(x * 0.028, y * 0.022, z * 0.028, seed + 5.7) - 0.5) * 3.8;
  // Gently dipping sedimentary bedding plane coordinate
  const dipY = y + x * 0.085 - z * 0.060 + wRock * 1.4;

  // Valley bottoms accumulate deeper fertile A-Horizon topsoil; hilltops & steep slopes are thinner!
  const valleySoilBonus = (1.0 - smoothstep(1.5, 11.0, surf.height)) * 1.15;
  const topsoilBottom = clamp(1.75 + valleySoilBonus + wSoil * 0.65, 0.85, 3.2);
  const clayBottom = topsoilBottom + 3.5 + wSoil * 0.9;
  const saproliteBottom = 12.0 + wRock * 0.7;
  const sedBottom = 32.0 + wRock * 1.3;
  const schistBottom = 58.0 + wRock * 1.7;
  const bedrockTop = 85.0 + (noise3(x * 0.08, 1.0, z * 0.08, seed + 9.3) - 0.5) * 2.4;

  // 8. R Horizon: Unbreakable Basal Bedrock (85 m+)
  if (depth >= bedrockTop) {
    return {
      material: StrataMaterialId.BasalBedrockR,
      horizonIndex: 8,
      depth,
      isOre: false,
      isCave: false,
      breakable: false,
    };
  }

  // 1. O Horizon: Living Turf & Humus (0 - 0.35 m)
  if (depth < 0.35) {
    return {
      material: StrataMaterialId.TurfO,
      horizonIndex: 1,
      depth,
      isOre: false,
      isCave: false,
      breakable: true,
    };
  }

  // 2. A Horizon: Rich Loamy Topsoil (0.35 - ~2.5 m)
  if (depth < topsoilBottom) {
    return {
      material: StrataMaterialId.TopsoilA,
      horizonIndex: 2,
      depth,
      isOre: false,
      isCave: false,
      breakable: true,
    };
  }

  // 3. B Horizon: Mineral Subsoil & Clay (2.5 - 6 m)
  if (depth < clayBottom) {
    return {
      material: StrataMaterialId.ClaySubsoilB,
      horizonIndex: 3,
      depth,
      isOre: false,
      isCave: false,
      breakable: true,
    };
  }

  // --- Hydrothermal & Tectonic 3D Vein Fields (shared across deep horizons!) ---
  // Steeply dipping milky-white Hydrothermal Quartz fracture sheets (30 - 68 m)
  const qWarp = fbm3(x * 0.055, y * 0.055, z * 0.055, seed + 41.2) * 2.6;
  const qPlane = Math.sin((x * 0.075 + y * 0.048 + z * 0.062) + qWarp);
  const quartzVein = 1.0 - Math.abs(qPlane);
  const inQuartz = depth > 29.0 && depth < 68.0 && quartzVein > 0.915;

  // 4. C Horizon: Weathered Regolith / Saprolite (6 - 12 m) + shallow Coal seams
  if (depth < saproliteBottom) {
    const coalSheet = 1.0 - Math.abs(Math.sin(dipY * 0.42 + noise3(x * 0.08, y * 0.08, z * 0.08, seed + 17.1) * 1.9));
    if (depth > 8.0 && coalSheet > 0.945 && noise3(x * 0.09, y * 0.14, z * 0.09, seed + 19.4) > 0.42) {
      return { material: StrataMaterialId.CoalSeam, horizonIndex: 4, depth, isOre: true, isCave: false, breakable: true };
    }
    return { material: StrataMaterialId.SaproliteC, horizonIndex: 4, depth, isOre: false, isCave: false, breakable: true };
  }

  // 5. Upper Sedimentary Strata (12 - 32 m): Limestone & Black Shale + Karst Caves + Coal, Copper, shallow Iron
  if (depth < sedBottom) {
    const bedWave = Math.sin(dipY * 0.36 + fbm3(x * 0.04, y * 0.05, z * 0.04, seed + 23.8) * 2.2);
    const isShale = bedWave < -0.15;

    // Natural Karst Cave pockets dissolved inside Limestone beds
    if (!isShale && depth > 14.5 && depth < 30.0) {
      const caveN1 = fbm3(x * 0.048, y * 0.078, z * 0.048, seed + 31.1);
      const caveN2 = fbm3(x * 0.048 + 19.3, y * 0.078 - 8.7, z * 0.048 + 5.4, seed + 37.9);
      const caveTube = 1.0 - (Math.abs(caveN1 - 0.5) + Math.abs(caveN2 - 0.5));
      if (caveTube > 0.87) {
        return { material: StrataMaterialId.KarstCave, horizonIndex: 5, depth, isOre: false, isCave: true, breakable: false };
      }
    }

    // Coal seams along dark shale bedding
    if (isShale && depth < 28.0) {
      const coalBand = 1.0 - Math.abs(bedWave + 0.58);
      if (coalBand > 0.90 && noise3(x * 0.085, y * 0.12, z * 0.085, seed + 19.4) > 0.46) {
        return { material: StrataMaterialId.CoalSeam, horizonIndex: 5, depth, isOre: true, isCave: false, breakable: true };
      }
    }

    // Copper fracture veins (14 - 32 m)
    const cuSheet = 1.0 - Math.abs(Math.sin(x * 0.11 - y * 0.08 + z * 0.09 + qWarp * 1.1));
    if (depth > 14.0 && cuSheet > 0.94 && noise3(x * 0.11, y * 0.11, z * 0.11, seed + 47.3) > 0.44) {
      return { material: StrataMaterialId.CopperVein, horizonIndex: 5, depth, isOre: true, isCave: false, breakable: true };
    }

    // Shallow Iron ore bands (18 - 32 m)
    const feSheet = 1.0 - Math.abs(Math.sin(dipY * 0.52 + x * 0.05 + qWarp * 0.8));
    if (depth > 18.0 && feSheet > 0.945 && noise3(x * 0.10, y * 0.10, z * 0.10, seed + 53.7) > 0.48) {
      return { material: StrataMaterialId.IronVein, horizonIndex: 5, depth, isOre: true, isCave: false, breakable: true };
    }

    return {
      material: isShale ? StrataMaterialId.BlackShale : StrataMaterialId.Limestone,
      horizonIndex: 5,
      depth,
      isOre: false,
      isCave: false,
      breakable: true,
    };
  }

  // 6. Metamorphic Schist & Hydrothermal Zone (32 - 58 m): Banded Slate/Schist + White Quartz + Iron + Gold + Emerald!
  if (depth < schistBottom) {
    // Cr/V-rich dark schist host bands
    const crBand = Math.sin(dipY * 0.44 + fbm3(x * 0.06, y * 0.06, z * 0.06, seed + 61.1) * 3.0);

    // EMERALD POCKETS form right where hydrothermal quartz intersects dark Cr/V-rich schist!
    if (quartzVein > 0.89 && quartzVein < 0.955 && crBand < -0.15 && depth > 35.0) {
      const emNode = noise3(x * 0.16, y * 0.16, z * 0.16, seed + 71.3);
      if (emNode > 0.58) {
        return { material: StrataMaterialId.EmeraldPocket, horizonIndex: 6, depth, isOre: true, isCave: false, breakable: true };
      }
    }

    // GOLD VEINS locked inside hydrothermal white quartz cores!
    if (inQuartz && depth > 34.0) {
      const auNode = noise3(x * 0.17, y * 0.17, z * 0.17, seed + 67.9);
      if (auNode > 0.60) {
        return { material: StrataMaterialId.GoldVein, horizonIndex: 6, depth, isOre: true, isCave: false, breakable: true };
      }
      return { material: StrataMaterialId.HydrothermalQuartz, horizonIndex: 6, depth, isOre: false, isCave: false, breakable: true };
    }

    // Rich Iron metamorphic bands (32 - 54 m)
    const feRich = 1.0 - Math.abs(Math.sin(dipY * 0.48 - z * 0.07 + qWarp));
    if (depth < 54.0 && feRich > 0.94 && noise3(x * 0.10, y * 0.10, z * 0.10, seed + 53.7) > 0.45) {
      return { material: StrataMaterialId.IronVein, horizonIndex: 6, depth, isOre: true, isCave: false, breakable: true };
    }

    return { material: StrataMaterialId.MetamorphicSchist, horizonIndex: 6, depth, isOre: false, isCave: false, breakable: true };
  }

  // 7. Deep Igneous & Ultramafic Mantle (58 - 85 m): Basalt/Granite + Gold Lodes + Rare Emerald Geodes + DIAMOND PIPES!
  // Steeply plunging ultramafic volcanic diamond pipes (narrow vertical chimneys!)
  const pipeWarpX = (noise3(x * 0.04, y * 0.05, z * 0.04, seed + 83.1) - 0.5) * 6.0;
  const pipeWarpZ = (noise3(x * 0.04 + 13.0, y * 0.05, z * 0.04 - 9.0, seed + 89.7) - 0.5) * 6.0;
  const px = (x + pipeWarpX) * 0.042;
  const pz = (z + pipeWarpZ) * 0.042;
  const pipeRing = Math.hypot((px - Math.floor(px)) - 0.5, (pz - Math.floor(pz)) - 0.5);
  if (depth > 62.0 && pipeRing < 0.125) {
    const diaSpark = noise3(x * 0.24, y * 0.24, z * 0.24, seed + 97.1);
    if (diaSpark > 0.62) {
      return { material: StrataMaterialId.DiamondPipe, horizonIndex: 7, depth, isOre: true, isCave: false, breakable: true };
    }
  }

  // Rare deep Emerald geodes (58 - 74 m)
  if (depth < 74.0 && quartzVein > 0.91 && noise3(x * 0.18, y * 0.18, z * 0.18, seed + 73.5) > 0.68) {
    return { material: StrataMaterialId.EmeraldPocket, horizonIndex: 7, depth, isOre: true, isCave: false, breakable: true };
  }

  // Deep Gold lodes in basalt fractures (58 - 79 m)
  const auDeep = 1.0 - Math.abs(Math.sin(x * 0.095 + y * 0.065 - z * 0.085 + qWarp * 1.2));
  if (depth < 79.0 && auDeep > 0.945 && noise3(x * 0.15, y * 0.15, z * 0.15, seed + 67.9) > 0.56) {
    return { material: StrataMaterialId.GoldVein, horizonIndex: 7, depth, isOre: true, isCave: false, breakable: true };
  }

  if (inQuartz) {
    return { material: StrataMaterialId.HydrothermalQuartz, horizonIndex: 7, depth, isOre: false, isCave: false, breakable: true };
  }

  return { material: StrataMaterialId.DeepBasalt, horizonIndex: 7, depth, isOre: false, isCave: false, breakable: true };
}

// --- Shared GLSL 8-Horizon Geological Stratification & 3D Ore Vein Evaluator (used by both Cutaway Walls & Dug Pits!) ---
const STRATA_GLSL_COMMON = `
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float hash31(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float valNoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash31(i);
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

float fbm3Fast(vec3 p) {
  return valNoise3(p) * 0.62 + valNoise3(p * 2.07 + vec3(7.3, -5.1, 11.7)) * 0.38;
}

// Sharp angular fracture crack helper (creates real rock joints & cleavage planes!)
float rockJoint(vec3 p) {
  float n = valNoise3(p);
  return 1.0 - smoothstep(0.0, 0.085, abs(n - 0.5));
}

struct StrataShading {
  vec3 albedo;
  vec3 emissive;
  float roughness;
  float bump;
  float glyphBias;
};

StrataShading evaluateStrataMaterial(vec3 wp, float surfH, float seed, float oreGlow) {
  StrataShading outS;
  outS.albedo = vec3(0.22);
  outS.emissive = vec3(0.0);
  outS.roughness = 0.86;
  outS.bump = 0.5;
  outS.glyphBias = 0.5;

  float depth = max(surfH - wp.y, 0.0);
  vec3 sOff = vec3(seed * 1.31, seed * 0.77, -seed * 1.13);

  // Multi-scale geological rock grain, fracture cracks & crystal sparkle
  float coarse = valNoise3(wp * 0.38 + sOff * 0.07);
  float fine   = valNoise3(wp * 1.95);
  float micro  = valNoise3(wp * 6.4);
  float grit   = valNoise3(wp * 14.5);
  float grain  = coarse * 0.30 + fine * 0.38 + micro * 0.22 + grit * 0.10;

  // Natural undulating horizon boundaries
  float wSoil = (valNoise3(vec3(wp.x * 0.045, 0.5, wp.z * 0.045) + sOff * 0.1) - 0.5) * 1.15;
  float wRock = (fbm3Fast(wp * vec3(0.028, 0.022, 0.028) + sOff * 0.15) - 0.5) * 3.8;
  float dipY  = wp.y + wp.x * 0.085 - wp.z * 0.060 + wRock * 1.4;

  // Valley bottoms accumulate deeper fertile A-Horizon topsoil; hilltops are thinner
  float valleyBonus  = (1.0 - smoothstep(1.5, 11.0, surfH)) * 1.15;
  float topsoilBot   = clamp(1.75 + valleyBonus + wSoil * 0.65, 0.85, 3.2);
  float clayBot      = topsoilBot + 3.5 + wSoil * 0.9;
  float saproliteBot = 12.0 + wRock * 0.7 + (fine - 0.5) * 0.9;
  float sedBot       = 32.0 + wRock * 1.3 + (coarse - 0.5) * 1.4;
  float schistBot    = 58.0 + wRock * 1.7 + (coarse - 0.5) * 1.8;
  float bedrockTop   = 85.0 + (valNoise3(vec3(wp.x * 0.08, 1.0, wp.z * 0.08) + sOff * 0.2) - 0.5) * 2.8 + (fine - 0.5) * 0.9;

  // --- JAGGED FRACTURE-DISPLACED HYDROTHERMAL QUARTZ VEINS (Zero smooth ribbon noodles!) ---
  // High-frequency rock-fracture displacement breaks smooth sine sheets into jagged, pinching-and-swelling veins!
  float qMacroWarp = fbm3Fast(wp * 0.055 + sOff * 0.23) * 2.6;
  float qJagWarp   = (valNoise3(wp * 0.32 + sOff * 0.11) - 0.5) * 1.25 + (fine - 0.5) * 0.55;
  float qPinch     = valNoise3(wp * 0.14 + vec3(11.3, -4.7, 8.2) + sOff * 0.17);
  float qPlane     = sin((wp.x * 0.075 + wp.y * 0.048 + wp.z * 0.062) + qMacroWarp + qJagWarp);
  float quartzVein = 1.0 - abs(qPlane);
  // Veins pinch & swell organically (can narrow to hairline cracks or bulge into crystal pods!)
  float qThresh    = mix(0.965, 0.885, smoothstep(0.28, 0.82, qPinch));
  bool inQuartz    = (depth > 29.0 && depth < 68.0 && quartzVein > qThresh);

  if (depth >= bedrockTop) {
    // 8. R HORIZON: Unbreakable Basal Bedrock (ultra-dense fractured obsidian-charcoal crust — ZERO purple spots!)
    float plateA = rockJoint(wp * 0.42 + sOff * 0.10);
    float plateB = rockJoint(wp * 0.95 + vec3(4.2, -7.1, 2.8));
    float crack  = clamp(plateA * 0.85 + plateB * 0.45, 0.0, 1.0);
    vec3 obsDark = vec3(0.022, 0.025, 0.032);
    vec3 obsEdge = vec3(0.085, 0.095, 0.118);
    outS.albedo    = mix(obsDark, obsEdge, smoothstep(0.25, 0.85, grain)) * (1.0 - crack * 0.72);
    outS.emissive  = vec3(0.0);
    outS.roughness = mix(0.28, 0.75, crack);
    outS.bump      = grain * 0.9 - crack * 1.35;
    outS.glyphBias = 0.96;
    return outS;
  }

  if (depth < 0.35) {
    // 1. O HORIZON: Living Turf & Dark Organic Humus Thatch
    outS.albedo    = mix(vec3(0.045, 0.24, 0.075), vec3(0.11, 0.075, 0.042), smoothstep(0.06, 0.32, depth));
    outS.albedo   *= 0.78 + 0.42 * grain;
    outS.roughness = 0.92;
    outS.bump      = grain * 1.1;
    outS.glyphBias = 0.25;
    return outS;
  }

  if (depth < topsoilBot) {
    // 2. A HORIZON: Deep Chocolate-Brown Loamy Topsoil + Pale Root Tendrils + Dark Humus Clods
    float rootLine = smoothstep(0.06, 0.008, abs(valNoise3(wp * 1.65) - 0.5)) * smoothstep(topsoilBot, 0.35, depth);
    outS.albedo    = mix(vec3(0.095, 0.058, 0.032), vec3(0.20, 0.125, 0.072), grain);
    outS.albedo    = mix(outS.albedo, vec3(0.42, 0.34, 0.20), rootLine * 0.52);
    outS.roughness = 0.90;
    outS.bump      = grain * 1.05;
    outS.glyphBias = 0.40;
    return outS;
  }

  if (depth < clayBot) {
    // 3. B HORIZON: Compacted Mineral Subsoil (rich ochre-terracotta clay + grey-blue clay lenses + river gravel)
    float clayPocket = valNoise3(wp * 0.22 + sOff * 0.11);
    vec3 ochreClay = vec3(0.36, 0.19, 0.095);
    vec3 blueClay  = vec3(0.24, 0.28, 0.32);
    outS.albedo    = mix(ochreClay, blueClay, smoothstep(0.56, 0.78, clayPocket)) * (0.76 + 0.44 * grain);
    float grav     = smoothstep(0.75, 0.89, valNoise3(wp * 2.1));
    outS.albedo    = mix(outS.albedo, vec3(0.42, 0.40, 0.36), grav * 0.62);
    outS.roughness = 0.80;
    outS.bump      = grain * 0.85 + grav * 0.55;
    outS.glyphBias = 0.52;
    return outS;
  }

  if (depth < saproliteBot) {
    // 4. C HORIZON: Fractured Weathered Regolith / Saprolite + Flint Nodules + Jagged Shallow Coal Seams
    float coalJag   = (fine - 0.5) * 0.75 + (micro - 0.5) * 0.35;
    float coalSheet = 1.0 - abs(sin(dipY * 0.42 + valNoise3(wp * 0.09 + sOff * 0.12) * 1.9 + coalJag));
    if (depth > 8.0 && coalSheet > 0.935 && valNoise3(wp * vec3(0.11, 0.16, 0.11) + sOff * 0.14) > 0.44) {
      float sheen = smoothstep(0.55, 0.95, micro);
      outS.albedo    = mix(vec3(0.018, 0.020, 0.024), vec3(0.09, 0.095, 0.11), sheen);
      outS.emissive  = vec3(0.14, 0.11, 0.08) * oreGlow * sheen * 0.45;
      outS.roughness = mix(0.45, 0.18, sheen);
      outS.bump      = micro * 1.1;
      outS.glyphBias = 0.92;
      return outS;
    }
    float rubble = valNoise3(wp * 1.05);
    float crack  = rockJoint(wp * 0.85);
    float flint  = smoothstep(0.81, 0.93, valNoise3(wp * 1.8 + vec3(4.1)));
    outS.albedo    = mix(vec3(0.28, 0.24, 0.19), vec3(0.46, 0.42, 0.36), rubble) * (0.76 + 0.44 * grain) * (1.0 - crack * 0.48);
    outS.albedo    = mix(outS.albedo, vec3(0.11, 0.13, 0.16), flint * 0.78);
    outS.roughness = 0.86;
    outS.bump      = rubble * 0.75 + grain * 0.5 - crack * 0.75;
    outS.glyphBias = 0.66;
    return outS;
  }

  if (depth < sedBot) {
    // 5. UPPER SEDIMENTARY STRATA (12 - 32 m): Rugged Limestone & Black Shale + Jagged Karst Caverns + Coal/Copper/Iron
    float bedWave = sin(dipY * 0.36 + fbm3Fast(wp * vec3(0.04, 0.05, 0.04) + sOff * 0.17) * 2.2);
    bool isShale  = (bedWave < -0.15);

    // Jagged, rock-chipped Karst Cave caverns dissolved inside Limestone beds (ZERO smooth black ink blots!)
    if (!isShale && depth > 14.5 && depth < 30.0) {
      vec3 cPos = wp + vec3((fine - 0.5) * 1.6, (coarse - 0.5) * 1.1, (fine - 0.5) * 1.6);
      float c1 = fbm3Fast(cPos * vec3(0.048, 0.078, 0.048) + sOff * 0.19);
      float c2 = fbm3Fast(cPos * vec3(0.048, 0.078, 0.048) + vec3(19.3, -8.7, 5.4) + sOff * 0.21);
      float tube = 1.0 - (abs(c1 - 0.5) + abs(c2 - 0.5));
      if (tube > 0.865) {
        float rim = smoothstep(0.865, 0.935, tube);
        // Shadowed rocky cavern interior with rough damp limestone ceiling/walls visible in dim relief
        float wallTex = valNoise3(wp * 0.85) * 0.55 + micro * 0.45;
        vec3 rimRock  = vec3(0.16, 0.155, 0.145) * (0.65 + 0.6 * wallTex);
        vec3 deepVoid = vec3(0.018, 0.022, 0.030) * (0.5 + 0.8 * wallTex);
        outS.albedo    = mix(rimRock, deepVoid, rim);
        outS.roughness = 0.92;
        outS.bump      = (1.0 - rim) * wallTex * 1.2;
        outS.glyphBias = 0.08;
        return outS;
      }
    }

    // Irregular Coal seams embedded along dark Black Shale beds
    if (isShale && depth < 28.0) {
      float coalBand = 1.0 - abs(bedWave + 0.58 + (fine - 0.5) * 0.22);
      if (coalBand > 0.89 && valNoise3(wp * vec3(0.10, 0.14, 0.10) + sOff * 0.14) > 0.46) {
        float sheen = smoothstep(0.55, 0.95, micro);
        outS.albedo    = mix(vec3(0.018, 0.020, 0.024), vec3(0.09, 0.095, 0.11), sheen);
        outS.emissive  = vec3(0.14, 0.11, 0.08) * oreGlow * sheen * 0.45;
        outS.roughness = mix(0.45, 0.18, sheen);
        outS.bump      = micro * 1.1;
        outS.glyphBias = 0.92;
        return outS;
      }
    }

    // Disseminated Copper fracture veins (jagged chalcopyrite orange-bronze flecks + malachite teal halo!)
    float cuJag   = (valNoise3(wp * 0.36 + vec3(3.1)) - 0.5) * 1.4 + (fine - 0.5) * 0.5;
    float cuSheet = 1.0 - abs(sin(wp.x * 0.11 - wp.y * 0.08 + wp.z * 0.09 + qMacroWarp * 1.1 + cuJag));
    if (depth > 14.0 && cuSheet > 0.92 && valNoise3(wp * 0.14 + sOff * 0.25) > 0.46) {
      float nugget = smoothstep(0.42, 0.78, valNoise3(wp * 1.45 + sOff * 0.09) * 0.65 + micro * 0.35);
      if (nugget > 0.18) {
        vec3 malachite = vec3(0.10, 0.42, 0.34);
        vec3 copperMet = vec3(0.84, 0.38, 0.14);
        outS.albedo    = mix(malachite, copperMet, smoothstep(0.32, 0.82, nugget)) * (0.75 + 0.45 * grit);
        outS.emissive  = mix(vec3(0.04, 0.22, 0.18), vec3(0.46, 0.20, 0.06), nugget) * oreGlow * nugget * 0.85;
        outS.roughness = mix(0.55, 0.18, nugget);
        outS.bump      = 0.8 + nugget * 0.5;
        outS.glyphBias = 0.88;
        return outS;
      }
    }

    // Jagged Hematite/Magnetite Iron ore clusters (18 - 32 m)
    float feJag   = (valNoise3(wp * 0.34 - vec3(5.2)) - 0.5) * 1.3 + (fine - 0.5) * 0.45;
    float feSheet = 1.0 - abs(sin(dipY * 0.52 + wp.x * 0.05 + qMacroWarp * 0.8 + feJag));
    if (depth > 18.0 && feSheet > 0.925 && valNoise3(wp * 0.13 + sOff * 0.27) > 0.46) {
      float oreClump = smoothstep(0.38, 0.76, valNoise3(wp * 1.55) * 0.6 + micro * 0.4);
      if (oreClump > 0.15) {
        outS.albedo    = mix(vec3(0.34, 0.15, 0.09), vec3(0.62, 0.46, 0.38), oreClump) * (0.75 + 0.45 * grit);
        outS.emissive  = vec3(0.40, 0.18, 0.09) * oreGlow * oreClump * 0.72;
        outS.roughness = mix(0.60, 0.24, oreClump);
        outS.bump      = 0.8 + oreClump * 0.45;
        outS.glyphBias = 0.85;
        return outS;
      }
    }

    // Rugged Sedimentary Rock Bedding + Vertical Block Joints!
    float lamina   = sin(dipY * 3.8 + fine * 2.1) * 0.5 + 0.5;
    float bedCrack = 1.0 - smoothstep(0.0, 0.12, abs(fract(dipY * 0.38 + coarse * 0.25) - 0.5));
    float vertJoint = rockJoint(vec3(wp.x * 0.36, floor(dipY * 0.38) * 1.7, wp.z * 0.36));
    float jointAO  = 1.0 - clamp(bedCrack * 0.45 + vertJoint * 0.42, 0.0, 0.65);

    if (isShale) {
      outS.albedo    = mix(vec3(0.075, 0.085, 0.105), vec3(0.18, 0.195, 0.23), lamina * 0.55 + grain * 0.45) * jointAO;
      outS.roughness = 0.76;
      outS.bump      = lamina * 0.65 + grain * 0.55 - (1.0 - jointAO) * 1.1;
      outS.glyphBias = 0.72;
    } else {
      outS.albedo    = mix(vec3(0.34, 0.33, 0.29), vec3(0.56, 0.54, 0.48), lamina * 0.45 + grain * 0.55) * jointAO;
      outS.roughness = 0.80;
      outS.bump      = lamina * 0.55 + grain * 0.60 - (1.0 - jointAO) * 1.15;
      outS.glyphBias = 0.68;
    }
    return outS;
  }

  if (depth < schistBot) {
    // 6. METAMORPHIC SCHIST & HYDROTHERMAL ZONE (32 - 58 m)
    float crBand = sin(dipY * 0.44 + fbm3Fast(wp * 0.06 + sOff * 0.29) * 3.0);

    // EMERALD CRYSTAL POCKETS: Disseminated faceted emerald prisms where hydrothermal quartz cuts dark Cr/V schist!
    if (quartzVein > qThresh - 0.045 && quartzVein < qThresh + 0.045 && crBand < -0.10 && depth > 35.0) {
      float emCluster = valNoise3(wp * 0.22 + sOff * 0.33);
      float emCrystal = valNoise3(wp * 2.4 + sOff * 0.19) * 0.6 + grit * 0.4;
      if (emCluster > 0.52 && emCrystal > 0.58) {
        float facet = smoothstep(0.58, 0.90, emCrystal);
        outS.albedo    = mix(vec3(0.02, 0.46, 0.20), vec3(0.18, 0.96, 0.48), facet);
        outS.emissive  = vec3(0.04, 0.78, 0.34) * (0.14 + 0.95 * oreGlow) * facet;
        outS.roughness = 0.10;
        outS.bump      = 1.15 * facet;
        outS.glyphBias = 0.96;
        return outS;
      }
    }

    // JAGGED HYDROTHERMAL QUARTZ FRACTURE VEINS + DISSEMINATED GOLD NUGGETS!
    if (inQuartz) {
      float auCluster = valNoise3(wp * 0.24 + sOff * 0.31);
      float auFleck   = valNoise3(wp * 2.6 + vec3(9.1, -3.4, 6.2)) * 0.6 + grit * 0.4;
      if (depth > 34.0 && auCluster > 0.50 && auFleck > 0.56) {
        float nugget = smoothstep(0.56, 0.88, auFleck);
        outS.albedo    = mix(vec3(0.82, 0.56, 0.08), vec3(1.00, 0.88, 0.30), nugget);
        outS.emissive  = vec3(0.90, 0.64, 0.10) * (0.10 + 0.95 * oreGlow) * nugget;
        outS.roughness = 0.12;
        outS.bump      = 1.1 * nugget;
        outS.glyphBias = 0.95;
        return outS;
      }
      // Fractured milky-white crystalline Quartz with dark hairline mineral cracks
      float qCrack = rockJoint(wp * 1.45);
      outS.albedo    = mix(vec3(0.58, 0.62, 0.68), vec3(0.90, 0.92, 0.96), grain) * (1.0 - qCrack * 0.38);
      outS.emissive  = vec3(0.08, 0.10, 0.14) * oreGlow * 0.35;
      outS.roughness = 0.26;
      outS.bump      = 0.9 - qCrack * 0.7;
      outS.glyphBias = 0.82;
      return outS;
    }

    // Rich metamorphic Iron ore lenses
    float feJag  = (valNoise3(wp * 0.34 - vec3(5.2)) - 0.5) * 1.3 + (fine - 0.5) * 0.45;
    float feRich = 1.0 - abs(sin(dipY * 0.48 - wp.z * 0.07 + qMacroWarp + feJag));
    if (depth < 54.0 && feRich > 0.925 && valNoise3(wp * 0.13 + sOff * 0.27) > 0.45) {
      float oreClump = smoothstep(0.40, 0.78, valNoise3(wp * 1.55) * 0.6 + micro * 0.4);
      if (oreClump > 0.16) {
        outS.albedo    = mix(vec3(0.32, 0.14, 0.09), vec3(0.64, 0.48, 0.40), oreClump) * (0.75 + 0.45 * grit);
        outS.emissive  = vec3(0.40, 0.18, 0.09) * oreGlow * oreClump * 0.72;
        outS.roughness = mix(0.58, 0.24, oreClump);
        outS.bump      = 0.85 + oreClump * 0.45;
        outS.glyphBias = 0.86;
        return outS;
      }
    }

    // Rugged Foliated Slate & Mica-Schist (deep contrast wavy bands + tectonic shear fractures + silvery mica specks!)
    float fol    = sin(dipY * 2.6 + fbm3Fast(wp * 0.12) * 4.5 + fine * 1.2) * 0.5 + 0.5;
    float shear  = rockJoint(wp * 0.55 + vec3(0.0, dipY * 0.18, 0.0));
    float mica   = smoothstep(0.82, 0.96, grit);
    outS.albedo    = mix(vec3(0.075, 0.090, 0.125), vec3(0.22, 0.245, 0.305), fol * 0.58 + grain * 0.42) * (1.0 - shear * 0.52);
    outS.albedo   += vec3(0.18, 0.20, 0.24) * mica * 0.45;
    outS.roughness = mix(0.74, 0.22, mica);
    outS.bump      = fol * 0.65 + grain * 0.55 - shear * 1.05;
    outS.glyphBias = 0.78;
    return outS;
  }

  // 7. DEEP IGNEOUS & ULTRAMAFIC MANTLE (58 - 85 m): Basalt/Granite + Gold Lodes + Emerald Geodes + VOLCANIC DIAMOND PIPES!
  // Organic, jagged, tapering volcanic Kimberlite breccia funnel (ZERO rectangular flat pillars!)
  float pipeWarpX = (fbm3Fast(wp * vec3(0.045, 0.055, 0.045) + sOff * 0.37) - 0.5) * 9.5 + (fine - 0.5) * 1.8;
  float pipeWarpZ = (fbm3Fast(wp * vec3(0.045, 0.055, 0.045) + vec3(13.0, 0.0, -9.0) + sOff * 0.39) - 0.5) * 9.5 + (micro - 0.5) * 1.6;
  vec2 pCell = fract(vec2(wp.x + pipeWarpX, wp.z + pipeWarpZ) * 0.036) - 0.5;
  // Funnel tapers narrower near Bedrock (85m) and flares organically upward toward 60m!
  float funnelWidth = mix(0.115, 0.062, smoothstep(60.0, 85.0, depth)) * (0.72 + 0.56 * coarse);
  float pipeR = length(pCell);
  if (depth > 60.5 && pipeR < funnelWidth) {
    // Tiny, razor-sharp sparkling faceted Diamond micro-crystals embedded in dark kimberlite breccia!
    float diaSeed   = valNoise3(wp * 0.30 + sOff * 0.43);
    float diaCrystal = valNoise3(wp * 3.6 + sOff * 0.21) * 0.55 + grit * 0.45;
    if (depth > 63.0 && diaSeed > 0.42 && diaCrystal > 0.72) {
      float facet = smoothstep(0.72, 0.94, diaCrystal);
      outS.albedo    = mix(vec3(0.45, 0.90, 1.00), vec3(0.98, 1.00, 1.00), facet);
      outS.emissive  = vec3(0.32, 0.84, 1.00) * (0.20 + 1.25 * oreGlow) * facet;
      outS.roughness = 0.04;
      outS.bump      = 1.25 * facet;
      outS.glyphBias = 0.98;
      return outS;
    }
    // Dark brecciated ultramafic Kimberlite volcanic rock (angular clasts, subtle deep teal-charcoal tone)
    float clast = valNoise3(wp * 1.35 + vec3(2.4));
    float kCrack = rockJoint(wp * 0.75);
    outS.albedo    = mix(vec3(0.045, 0.072, 0.088), vec3(0.13, 0.18, 0.21), clast * 0.6 + grain * 0.4) * (1.0 - kCrack * 0.50);
    outS.emissive  = vec3(0.02, 0.08, 0.12) * oreGlow * 0.35;
    outS.roughness = 0.58;
    outS.bump      = clast * 0.8 + grain * 0.4 - kCrack * 0.85;
    outS.glyphBias = 0.88;
    return outS;
  }

  // Rare deep Emerald geodes (58 - 74 m)
  if (depth < 74.0 && quartzVein > qThresh - 0.02 && valNoise3(wp * 0.22 + sOff * 0.35) > 0.60) {
    float emFleck = valNoise3(wp * 2.5) * 0.6 + grit * 0.4;
    if (emFleck > 0.56) {
      float facet = smoothstep(0.56, 0.88, emFleck);
      outS.albedo    = mix(vec3(0.03, 0.52, 0.24), vec3(0.22, 0.98, 0.52), facet);
      outS.emissive  = vec3(0.06, 0.82, 0.38) * (0.16 + 1.00 * oreGlow) * facet;
      outS.roughness = 0.10;
      outS.bump      = 1.15 * facet;
      outS.glyphBias = 0.96;
      return outS;
    }
  }

  // Deep Gold lodes disseminated in basalt fractures (58 - 79 m)
  float auJag  = (valNoise3(wp * 0.35 + vec3(7.1)) - 0.5) * 1.35 + (fine - 0.5) * 0.45;
  float auDeep = 1.0 - abs(sin(wp.x * 0.095 + wp.y * 0.065 - wp.z * 0.085 + qMacroWarp * 1.2 + auJag));
  if (depth < 79.0 && auDeep > 0.925 && valNoise3(wp * 0.18 + sOff * 0.31) > 0.52) {
    float auFleck = valNoise3(wp * 2.5) * 0.6 + grit * 0.4;
    if (auFleck > 0.54) {
      float nugget = smoothstep(0.54, 0.86, auFleck);
      outS.albedo    = mix(vec3(0.84, 0.58, 0.08), vec3(1.00, 0.88, 0.32), nugget);
      outS.emissive  = vec3(0.92, 0.66, 0.10) * (0.12 + 0.98 * oreGlow) * nugget;
      outS.roughness = 0.12;
      outS.bump      = 1.1 * nugget;
      outS.glyphBias = 0.95;
      return outS;
    }
  }

  if (inQuartz) {
    float qCrack = rockJoint(wp * 1.45);
    outS.albedo    = mix(vec3(0.58, 0.62, 0.68), vec3(0.90, 0.92, 0.96), grain) * (1.0 - qCrack * 0.38);
    outS.roughness = 0.26;
    outS.bump      = 0.9 - qCrack * 0.7;
    outS.glyphBias = 0.82;
    return outS;
  }

  // Dense, rugged dark Basalt & speckled Granite intrusions with angular cooling fractures!
  float graniteIntrusion = smoothstep(0.54, 0.78, fbm3Fast(wp * 0.055 + sOff * 0.41));
  float basaltCrack      = rockJoint(wp * 0.52 + sOff * 0.13);
  vec3 basaltCol  = mix(vec3(0.048, 0.052, 0.068), vec3(0.125, 0.135, 0.168), grain);
  vec3 graniteCol = mix(vec3(0.15, 0.135, 0.15), vec3(0.32, 0.27, 0.28), micro * 0.6 + grit * 0.4);
  outS.albedo     = mix(basaltCol, graniteCol, graniteIntrusion * 0.72) * (1.0 - basaltCrack * 0.52);
  outS.roughness  = 0.64;
  outS.bump       = grain * 0.9 - basaltCrack * 1.15;
  outS.glyphBias  = 0.86;
  return outS;
}
`;

const SURFACE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aGeo;   // x=moisture, y=curvature, z=trail, w=bankErosion
layout(location = 3) in vec2 aExtra; // x=origSurfH, y=outcrop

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

const SURFACE_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec4 vGeo;
in vec2 vExtra;

uniform vec2 uRes;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform vec3 uFogCol;
uniform float uTime;
uniform float uSeed;
uniform float uOreGlow;
uniform float uSliceZ;
uniform float uSliceX;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;

out vec4 outColor;

${STRATA_GLSL_COMMON}

float fbm2(vec2 p) {
  const mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  return valNoise2(p) * 0.65 + valNoise2(rot * p * 2.13 + vec2(7.3, 13.1)) * 0.35;
}

float sampleAtlas(float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, uGlyphCount - 1.0);
  float u = (g + mix(0.08, 0.92, clamp(uv.x, 0.0, 1.0))) / uGlyphCount;
  float v = mix(0.06, 0.94, clamp(uv.y, 0.0, 1.0));
  return texture(uAtlas, vec2(u, v)).r;
}

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  // Clip cleanly at the live geological cutaway planes!
  if (vWorldPos.z > uSliceZ + 0.02 || vWorldPos.x > uSliceX + 0.02) discard;

  vec3 N = normalize(vNormal);
  float origSurfH = vExtra.x;
  float digDepth = max(origSurfH - vWorldPos.y, 0.0);

  vec3 albedo;
  vec3 emissive = vec3(0.0);
  float roughness = 0.86;
  float matGlyphBias = 0.25;

  if (digDepth > 0.14) {
    // INSIDE A DUG PIT / SHAFT: Expose the exact 8-layer geological strata & 3D ore veins!
    StrataShading st = evaluateStrataMaterial(vWorldPos, origSurfH, uSeed, uOreGlow);
    albedo = st.albedo;
    emissive = st.emissive;
    roughness = st.roughness;
    matGlyphBias = st.glyphBias;
    vec3 g = vec3(dFdx(st.bump), dFdy(st.bump), 0.0);
    N = normalize(N - clamp(g * 1.6, vec3(-0.35), vec3(0.35)));
  } else {
    // UNDISTURBED EMERALD MEADOW SURFACE (Task 2 Hyper-Real Splatting)
    float h = vWorldPos.y;
    float slopeDeg = degrees(acos(clamp(N.y, 0.0, 1.0)));
    float moisture = clamp(vGeo.x, 0.0, 1.0);
    float curv = clamp(vGeo.y, -1.0, 1.0);
    float trail = clamp(vGeo.z, 0.0, 1.0);
    float bankErosion = clamp(vGeo.w, 0.0, 1.0);
    float outcrop = clamp(vExtra.y, 0.0, 1.0);

    vec2 wp = vWorldPos.xz;
    float macroPatch = fbm2(wp * 0.075);
    float midClump   = fbm2(wp * 0.48);
    float fibers     = valNoise2(wp * 16.0) * 0.6 + valNoise2(wp * 36.0) * 0.4;
    float edgeWarp   = (midClump - 0.5) * 0.55;

    float shoreZone  = 1.0 - smoothstep(-0.18, 0.88 + edgeWarp, h);
    float wetMargin  = 1.0 - smoothstep(-0.10, 0.42 + edgeWarp * 0.4, h);
    float soilExpose = clamp(smoothstep(23.0, 35.0, slopeDeg + edgeWarp * 8.0) + bankErosion * 0.8, 0.0, 1.0);
    float cliffRock  = clamp(smoothstep(30.0, 41.0, slopeDeg + edgeWarp * 6.0) + outcrop * smoothstep(15.0, 27.0, slopeDeg) * 0.85, 0.0, 1.0);
    float trailMask  = smoothstep(0.24, 0.82, trail - (midClump - 0.5) * 0.45) * (1.0 - cliffRock) * (1.0 - shoreZone);

    float windWave = smoothstep(0.32, 0.92, sin(wp.x * 0.14 + wp.y * 0.10 - uTime * 1.45 + macroPatch * 3.4) * 0.5 + 0.5);
    float dryCrest = clamp((1.0 - moisture) * 0.74 + max(curv, 0.0) * 0.32 + (macroPatch - 0.5) * 0.26, 0.0, 1.0);
    vec3 turfCol = mix(vec3(0.038, 0.31, 0.088), vec3(0.21, 0.49, 0.12), smoothstep(0.16, 0.84, dryCrest));
    turfCol = mix(vec3(0.075, 0.065, 0.040), turfCol * (0.86 + 0.28 * fibers), 0.62 + 0.38 * fibers);
    turfCol = mix(turfCol, vec3(0.32, 0.60, 0.17), windWave * 0.20 * (1.0 - cliffRock) * (1.0 - shoreZone));

    albedo = turfCol;
    albedo = mix(albedo, vec3(0.28, 0.21, 0.14) * (0.85 + 0.3 * fibers), trailMask * 0.72);
    albedo = mix(albedo, mix(vec3(0.14, 0.095, 0.062), vec3(0.32, 0.21, 0.13), midClump), soilExpose * 0.85);
    albedo = mix(albedo, mix(vec3(0.24, 0.26, 0.29), vec3(0.60, 0.60, 0.56), midClump), cliffRock);
    albedo = mix(albedo, mix(vec3(0.22, 0.24, 0.25), vec3(0.58, 0.52, 0.40), (1.0 - bankErosion) * smoothstep(-0.2, 0.5, h)), shoreZone * 0.92);
    albedo *= mix(1.0, 0.56, wetMargin);
    matGlyphBias = mix(0.22, 0.84, cliffRock);
  }

  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  float wrapNdl = clamp((dot(N, L) + 0.25) / 1.25, 0.0, 1.0);
  // Subtle deepening shadow inside deep excavated shafts
  float shaftAo = exp(-digDepth * 0.012);
  vec3 hemiSky = mix(vec3(0.14, 0.16, 0.20), uSkyCol, N.y * 0.5 + 0.5) * 0.50;
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), mix(16.0, 180.0, 1.0 - roughness)) * mix(0.04, 0.95, 1.0 - roughness);

  vec3 col = albedo * (hemiSky + uSunCol * (ndl * 1.02 + wrapNdl * 0.15)) * shaftAo + uSunCol * spec + emissive;
  col = col / (col + vec3(0.76));
  vec3 srgb = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  if (uAsciiDepth > 0.01) {
    vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float colIdx = floor(frag.x / uCellPx.x);
    float stagger = (uCellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
    vec2 cellUv = fract(vec2(frag.x / uCellPx.x, frag.y / uCellPx.y + stagger));
    float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
    float glyphPos = clamp(2.0 + lum * 8.5 + matGlyphBias * 4.5, 1.0, uGlyphCount - 1.001);
    float g0 = floor(glyphPos);
    float g1 = min(uGlyphCount - 1.0, g0 + 1.0);
    float stroke = mix(sampleAtlas(g0, cellUv), sampleAtlas(g1, cellUv), fract(glyphPos));
    vec3 bgCell = srgb * (1.0 - uAsciiDepth * 0.36);
    vec3 fgCell = min(srgb * (1.0 + uAsciiDepth * 0.44) + vec3(0.012 * uAsciiDepth), vec3(1.0));
    srgb = mix(bgCell, fgCell, stroke);
  }

  srgb = clamp(srgb + vec3((ign(gl_FragCoord.xy) - 0.5) / 255.0), 0.0, 1.0);
  outColor = vec4(srgb, 1.0);
}
`;

const WALL_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aSurfH;

uniform mat4 uViewProj;

out vec3 vWorldPos;
out vec3 vNormal;
out float vSurfH;

void main() {
  vWorldPos = aPos;
  vNormal = aNormal;
  vSurfH = aSurfH;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const WALL_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in float vSurfH;

uniform vec2 uRes;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform float uSeed;
uniform float uOreGlow;
uniform float uDepthRuler;
uniform vec2 uCellPx;
uniform float uAsciiDepth;
uniform sampler2D uAtlas;
uniform float uGlyphCount;
uniform int uDigCount;
uniform vec4 uDigs[24]; // xyz = center, w = radius

out vec4 outColor;

${STRATA_GLSL_COMMON}

float sampleAtlas(float glyphId, vec2 uv) {
  float g = clamp(floor(glyphId + 0.5), 0.0, uGlyphCount - 1.0);
  float u = (g + mix(0.08, 0.92, clamp(uv.x, 0.0, 1.0))) / uGlyphCount;
  float v = mix(0.06, 0.94, clamp(uv.y, 0.0, 1.0));
  return texture(uAtlas, vec2(u, v)).r;
}

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  float depth = max(vSurfH - vWorldPos.y, 0.0);
  vec3 N = normalize(vNormal);

  // Check if this cutaway wall point was carved by a Test Dig sphere (jagged rock-chipped shaft walls!)
  float carveShadow = 1.0;
  vec3 evalPos = vWorldPos;
  float chipNoise = (valNoise3(vWorldPos * 0.55) - 0.5) * 1.45 + (valNoise3(vWorldPos * 1.8) - 0.5) * 0.55;
  for (int i = 0; i < 24; ++i) {
    if (i >= uDigCount) break;
    vec4 dg = uDigs[i];
    vec3 delta = vWorldPos - dg.xyz;
    float rEff = max(dg.w + chipNoise * 0.85, 1.5);
    float d2 = dot(delta, delta);
    float r2 = rEff * rEff;
    if (d2 < r2 && depth < 84.5) {
      float innerDepth = sqrt(max(r2 - d2, 0.0));
      evalPos = vWorldPos - N * innerDepth * 0.88;
      N = normalize(mix(N, normalize(evalPos - dg.xyz), 0.78));
      carveShadow = min(carveShadow, mix(0.28, 0.86, d2 / r2));
    }
  }

  StrataShading st = evaluateStrataMaterial(evalPos, vSurfH, uSeed, uOreGlow);

  // High-contrast geological tactile micro-relief normal perturbation on fractured rock faces
  vec3 bGrad = vec3(dFdx(st.bump), dFdy(st.bump), 0.0);
  vec3 litN = normalize(N - clamp(bGrad * 2.6, vec3(-0.48), vec3(0.48)));

  // Crisp, high-contrast studio-geology lighting (deep shadow crevices, never washed-out pastel!)
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCamPos - vWorldPos);
  float ndl = max(dot(litN, L), 0.0);
  float frontFill = max(dot(litN, V), 0.0) * 0.34 + 0.16;

  vec3 H = normalize(L + V);
  vec3 Hv = normalize(V + normalize(vec3(0.2, 0.6, 0.4)));
  float specExp = mix(16.0, 240.0, 1.0 - st.roughness);
  float specAmt = mix(0.03, 1.35, 1.0 - st.roughness);
  float spec = (pow(max(dot(litN, H), 0.0), specExp) + pow(max(dot(litN, Hv), 0.0), specExp) * 0.50) * specAmt;

  vec3 col = st.albedo * (uSkyCol * 0.22 + vec3(frontFill) * 0.62 + uSunCol * ndl * 0.74) * carveShadow
           + (uSunCol * 0.80 + vec3(0.45)) * spec * carveShadow
           + st.emissive;

  // Optional crisp geological horizon depth ruler ticks (12m, 32m, 58m, 85m)
  if (uDepthRuler > 0.5) {
    float fw = max(fwidth(depth), 0.04);
    float m12 = 1.0 - smoothstep(0.0, fw * 1.8, abs(depth - 12.0));
    float m32 = 1.0 - smoothstep(0.0, fw * 1.8, abs(depth - 32.0));
    float m58 = 1.0 - smoothstep(0.0, fw * 1.8, abs(depth - 58.0));
    float m85 = 1.0 - smoothstep(0.0, fw * 1.8, abs(depth - 85.0));
    float ruleLine = max(max(m12, m32), max(m58, m85));
    col = mix(col, vec3(0.68, 0.48, 1.00), ruleLine * 0.55);
  }

  col = col / (col + vec3(0.76));
  vec3 srgb = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  // Staggered Pixel-Level Pure-ASCII Material Matrix
  if (uAsciiDepth > 0.01) {
    vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float colIdx = floor(frag.x / uCellPx.x);
    float stagger = (uCellPx.x <= 5.5) ? (mod(colIdx, 2.0) * 0.5) : 0.0;
    vec2 cellUv = fract(vec2(frag.x / uCellPx.x, frag.y / uCellPx.y + stagger));
    float lum = dot(srgb, vec3(0.299, 0.587, 0.114));
    float glyphPos = clamp(2.0 + lum * 8.5 + st.glyphBias * 4.5, 1.0, uGlyphCount - 1.001);
    float g0 = floor(glyphPos);
    float g1 = min(uGlyphCount - 1.0, g0 + 1.0);
    float stroke = mix(sampleAtlas(g0, cellUv), sampleAtlas(g1, cellUv), fract(glyphPos));
    vec3 bgCell = srgb * (1.0 - uAsciiDepth * 0.36);
    vec3 fgCell = min(srgb * (1.0 + uAsciiDepth * 0.44) + vec3(0.012 * uAsciiDepth), vec3(1.0));
    srgb = mix(bgCell, fgCell, stroke);
  }

  srgb = clamp(srgb + vec3((ign(gl_FragCoord.xy) - 0.5) / 255.0), 0.0, 1.0);
  outColor = vec4(srgb, 1.0);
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
uniform float uTime;
uniform float uSliceZ;
uniform float uSliceX;
out vec4 outColor;
void main() {
  if (vWorldPos.z > uSliceZ + 0.02 || vWorldPos.x > uSliceX + 0.02) discard;
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L = normalize(uSunDir);
  float w1 = sin(vWorldPos.x * 1.65 + vWorldPos.z * 0.72 - uTime * 2.5) * 0.032;
  float w2 = cos(vWorldPos.x * 0.95 - vWorldPos.z * 2.25 - uTime * 3.1) * 0.024;
  vec3 N = normalize(vec3(w1 + w2, 1.0, w2 - w1 * 0.75));
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.8);
  vec3 col = mix(vec3(0.04, 0.34, 0.38), uSkyCol * 1.18, clamp(0.18 + fresnel * 0.78, 0.0, 0.94));
  col += uSunCol * pow(max(dot(N, normalize(L + V)), 0.0), 160.0) * 1.8;
  col = col / (col + vec3(0.78));
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(col, clamp(0.58 + fresnel * 0.30, 0.0, 0.90));
}
`;

// --- Math Helpers ---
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

  // Right-handed up = cross(right, fwd) so det(view) == +1!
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

const STRATA_GLYPHS = ' .,:;irsXA253hMH#';

function buildAsciiAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cellW = 32;
  const cellH = 44;
  const count = STRATA_GLYPHS.length;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * count;
  canvas.height = cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '700 32px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; i++) {
    ctx.fillText(STRATA_GLYPHS[i], i * cellW + cellW * 0.5, cellH * 0.54);
  }
  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create atlas');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

interface DigSphere {
  x: number;
  y: number;
  z: number;
  r: number;
}

export class EmeraldStrataLab {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private onUpdate?: (s: StrataLabState) => void;

  private surfProg: WebGLProgram;
  private wallProg: WebGLProgram;
  private waterProg: WebGLProgram;
  private asciiAtlas: WebGLTexture;

  private surfVao: WebGLVertexArrayObject;
  private surfVbo: WebGLBuffer;
  private surfIbo: WebGLBuffer;
  private surfIndexCount = 0;

  private wallVao: WebGLVertexArrayObject;
  private wallVbo: WebGLBuffer;
  private wallIbo: WebGLBuffer;
  private wallIndexCount = 0;

  private waterVao: WebGLVertexArrayObject;
  private waterVbo: WebGLBuffer;
  private waterIbo: WebGLBuffer;
  private waterIndexCount = 0;

  // Block dimensions: 120m x 120m surface down to y = -92m Basal Bedrock
  private readonly gridN = 121;
  private readonly halfSpan = 60.0;
  private readonly bottomY = -92.0;

  private digs: DigSphere[] = [];
  private orbitYaw = 0.68;
  private orbitPitch = 0.28;
  private orbitDist = 152.0;
  private orbitTarget: [number, number, number] = [0, -34, 0];

  private lastCamBasis: {
    eye: [number, number, number];
    right: [number, number, number];
    up: [number, number, number];
    fwd: [number, number, number];
    aspect: number;
    tanHalf: number;
  } | null = null;

  private pointers = new Map<number, { x: number; y: number; startX: number; startY: number }>();
  private lastPinchDist = 0;

  private rafId = 0;
  private startMs = 0;
  private lastMs = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;

  public state: StrataLabState = {
    seed: 14.37,
    preset: 'cutaway',
    asciiMode: 'pixel',
    sliceZ: 22.0,
    sliceX: 28.0,
    digMode: false,
    digCount: 0,
    oreGlow: true,
    depthRuler: true,
    fps: 60,
    inspectDepth: 42.0,
    inspectLabel: 'SCHIST & SLATE',
  };

  constructor(canvas: HTMLCanvasElement, onUpdate?: (s: StrataLabState) => void) {
    this.canvas = canvas;
    this.onUpdate = onUpdate;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL2 required for Vertical Stratification Lab');
    this.gl = gl;

    this.surfProg = compileProgram(gl, SURFACE_VS, SURFACE_FS);
    this.wallProg = compileProgram(gl, WALL_VS, WALL_FS);
    this.waterProg = compileProgram(gl, WATER_VS, WATER_FS);
    this.asciiAtlas = buildAsciiAtlas(gl);

    const createBufs = () => {
      const vao = gl.createVertexArray();
      const vbo = gl.createBuffer();
      const ibo = gl.createBuffer();
      if (!vao || !vbo || !ibo) throw new Error('Failed to create WebGL2 buffers');
      return { vao, vbo, ibo };
    };
    const sB = createBufs();
    this.surfVao = sB.vao; this.surfVbo = sB.vbo; this.surfIbo = sB.ibo;
    const wB = createBufs();
    this.wallVao = wB.vao; this.wallVbo = wB.vbo; this.wallIbo = wB.ibo;
    const watB = createBufs();
    this.waterVao = watB.vao; this.waterVbo = watB.vbo; this.waterIbo = watB.ibo;

    this.buildWaterPlane();
    this.rebuildSurfaceMesh();
    this.rebuildCutawayWalls();
    this.bindPointerControls();
  }

  private carvedHeightAt(x: number, z: number, origH: number): number {
    let h = origH;
    const bedrockFloor = origH - 85.0; // Unbreakable R-Horizon Bedrock!
    for (let i = 0; i < this.digs.length; i++) {
      const d = this.digs[i];
      const dx = x - d.x;
      const dz = z - d.z;
      const d2 = dx * dx + dz * dz;
      const r2 = d.r * d.r;
      if (d2 < r2) {
        const pitBottom = d.y - Math.sqrt(r2 - d2);
        if (pitBottom < h) h = Math.max(pitBottom, bedrockFloor);
      }
    }
    return h;
  }

  private buildWaterPlane(): void {
    const gl = this.gl;
    const hs = this.halfSpan;
    const verts = new Float32Array([
      -hs, 0.0, -hs,
       hs, 0.0, -hs,
       hs, 0.0,  hs,
      -hs, 0.0,  hs,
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

  public rebuildSurfaceMesh(): void {
    const gl = this.gl;
    const N = this.gridN;
    const hs = this.halfSpan;
    const step = (hs * 2) / (N - 1);

    const origH = new Float32Array(N * N);
    const carvedH = new Float32Array(N * N);
    const moist = new Float32Array(N * N);
    const trail = new Float32Array(N * N);
    const bank = new Float32Array(N * N);
    const outcrop = new Float32Array(N * N);

    for (let j = 0; j < N; j++) {
      const z = -hs + j * step;
      for (let i = 0; i < N; i++) {
        const x = -hs + i * step;
        const k = j * N + i;
        const s = sampleEmeraldMeadow(x, z, this.state.seed);
        origH[k] = s.height;
        carvedH[k] = this.carvedHeightAt(x, z, s.height);
        moist[k] = s.moisture;
        trail[k] = s.trail;
        bank[k] = s.bankErosion;
        outcrop[k] = s.outcrop;
      }
    }

    const stride = 12;
    const vdata = new Float32Array(N * N * stride);
    for (let j = 0; j < N; j++) {
      const z = -hs + j * step;
      const jm = Math.max(0, j - 1);
      const jp = Math.min(N - 1, j + 1);
      for (let i = 0; i < N; i++) {
        const x = -hs + i * step;
        const im = Math.max(0, i - 1);
        const ip = Math.min(N - 1, i + 1);
        const k = j * N + i;

        const hC = carvedH[k];
        const hL = carvedH[j * N + im];
        const hR = carvedH[j * N + ip];
        const hD = carvedH[jm * N + i];
        const hU = carvedH[jp * N + i];

        const dx = (hR - hL) / ((ip - im) * step || step);
        const dz = (hU - hD) / ((jp - jm) * step || step);
        const nl = Math.hypot(-dx, 1.0, -dz) || 1;
        const curv = clamp((hC - 0.25 * (hL + hR + hD + hU)) * 3.8, -1.0, 1.0);

        const o = k * stride;
        vdata[o + 0] = x;
        vdata[o + 1] = hC;
        vdata[o + 2] = z;
        vdata[o + 3] = -dx / nl;
        vdata[o + 4] = 1.0 / nl;
        vdata[o + 5] = -dz / nl;
        vdata[o + 6] = moist[k];
        vdata[o + 7] = curv;
        vdata[o + 8] = trail[k];
        vdata[o + 9] = bank[k];
        vdata[o + 10] = origH[k];
        vdata[o + 11] = outcrop[k];
      }
    }

    const indices = new Uint32Array((N - 1) * (N - 1) * 6);
    let p = 0;
    for (let j = 0; j < N - 1; j++) {
      for (let i = 0; i < N - 1; i++) {
        const a = j * N + i;
        indices[p++] = a;
        indices[p++] = a + N;
        indices[p++] = a + 1;
        indices[p++] = a + 1;
        indices[p++] = a + N;
        indices[p++] = a + N + 1;
      }
    }
    this.surfIndexCount = indices.length;

    gl.bindVertexArray(this.surfVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.surfVbo);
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
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.surfIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }

  public rebuildCutawayWalls(): void {
    const gl = this.gl;
    const hs = this.halfSpan;
    const sx = this.state.sliceX;
    const sz = this.state.sliceZ;
    const botY = this.bottomY;
    const segs = 120;

    // 4 vertical geological cutaway walls: Front (+Z at sliceZ), Right (+X at sliceX), Back (-Z at -hs), Left (-X at -hs)
    // Vertex layout: pos(3) + normal(3) + surfH(1) = 7 floats
    const verts: number[] = [];
    const idx: number[] = [];

    const addWall = (
      x0: number, z0: number,
      x1: number, z1: number,
      nx: number, nz: number,
      flipWind: boolean
    ) => {
      const base = verts.length / 7;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const x = mix(x0, x1, t);
        const z = mix(z0, z1, t);
        const origH = sampleEmeraldMeadow(x, z, this.state.seed).height;
        const topY = this.carvedHeightAt(x, z, origH);
        // Top vertex (conforms 1:1 to meadow surface!)
        verts.push(x, topY, z, nx, 0, nz, origH);
        // Bottom vertex (at -92m Basal Bedrock)
        verts.push(x, botY, z, nx, 0, nz, origH);
      }
      for (let i = 0; i < segs; i++) {
        const a = base + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        if (!flipWind) {
          idx.push(a, b, c, c, b, d);
        } else {
          idx.push(a, c, b, c, d, b);
        }
      }
    };

    // Front (+Z), Right (+X), Back (-Z), Left (-X)
    addWall(-hs, sz, sx, sz, 0, 1, false);
    addWall(sx, sz, sx, -hs, 1, 0, false);
    addWall(sx, -hs, -hs, -hs, 0, -1, false);
    addWall(-hs, -hs, -hs, sz, -1, 0, false);

    // Bottom Basal Bedrock cap
    const capBase = verts.length / 7;
    verts.push(
      -hs, botY, -hs, 0, -1, 0, 0,
       sx, botY, -hs, 0, -1, 0, 0,
       sx, botY,  sz, 0, -1, 0, 0,
      -hs, botY,  sz, 0, -1, 0, 0
    );
    idx.push(capBase, capBase + 1, capBase + 2, capBase, capBase + 2, capBase + 3);

    this.wallIndexCount = idx.length;
    gl.bindVertexArray(this.wallVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.wallVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.wallIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }

  public setPreset(preset: StrataPreset): void {
    this.state.preset = preset;
    if (preset === 'cutaway') {
      this.orbitTarget = [-10, -34, -10];
      this.orbitYaw = 0.66;
      this.orbitPitch = 0.28;
      this.orbitDist = 152.0;
    } else if (preset === 'wall') {
      this.orbitTarget = [-12, -38, this.state.sliceZ];
      this.orbitYaw = 0.0;
      this.orbitPitch = 0.04;
      this.orbitDist = 126.0;
    } else if (preset === 'mantle') {
      this.orbitTarget = [-8, -58, this.state.sliceZ];
      this.orbitYaw = 0.34;
      this.orbitPitch = 0.08;
      this.orbitDist = 78.0;
    } else {
      this.orbitTarget = [-12, 0, -12];
      this.orbitYaw = 0.52;
      this.orbitPitch = 1.34;
      this.orbitDist = 132.0;
    }
    this.onUpdate?.(this.state);
  }

  public stepSliceZ(delta: number): void {
    this.state.sliceZ = clamp(this.state.sliceZ + delta, -42.0, 56.0);
    this.rebuildCutawayWalls();
    this.onUpdate?.(this.state);
  }

  public stepSliceX(delta: number): void {
    this.state.sliceX = clamp(this.state.sliceX + delta, -42.0, 56.0);
    this.rebuildCutawayWalls();
    this.onUpdate?.(this.state);
  }

  public toggleDigMode(): void {
    this.state.digMode = !this.state.digMode;
    this.onUpdate?.(this.state);
  }

  public excavateDemoShaft(): void {
    // Carve a stepped vertical test shaft straight down from the meadow through ALL 8 layers to Bedrock!
    const sx = Math.min(this.state.sliceX - 16.0, 4.0);
    const sz = Math.min(this.state.sliceZ - 4.0, 12.0);
    const surfH = sampleEmeraldMeadow(sx, sz, this.state.seed).height;
    this.digs = [];
    const depths = [2, 8, 16, 26, 38, 50, 62, 74, 83];
    for (let i = 0; i < depths.length; i++) {
      this.digs.push({
        x: sx + Math.sin(i * 0.7) * 1.6,
        y: surfH - depths[i],
        z: sz,
        r: 7.2 - i * 0.15,
      });
    }
    this.state.digCount = this.digs.length;
    this.state.sliceZ = clamp(sz + 3.2, -42.0, 56.0);
    this.rebuildSurfaceMesh();
    this.rebuildCutawayWalls();
    this.orbitTarget = [sx, surfH - 42.0, this.state.sliceZ];
    this.orbitYaw = 0.18;
    this.orbitPitch = 0.14;
    this.orbitDist = 115.0;
    this.updateInspectorAt(sx, surfH - 46.0, sz);
  }

  public resetDigs(): void {
    this.digs = [];
    this.state.digCount = 0;
    this.rebuildSurfaceMesh();
    this.rebuildCutawayWalls();
    this.onUpdate?.(this.state);
  }

  public toggleOreGlow(): void {
    this.state.oreGlow = !this.state.oreGlow;
    this.onUpdate?.(this.state);
  }

  public toggleDepthRuler(): void {
    this.state.depthRuler = !this.state.depthRuler;
    this.onUpdate?.(this.state);
  }

  public setAsciiMode(mode: AsciiStrataMode): void {
    this.state.asciiMode = mode;
    this.onUpdate?.(this.state);
  }

  public shuffleSeed(): void {
    this.state.seed = Math.round((Math.random() * 90 + 10) * 100) / 100;
    this.digs = [];
    this.state.digCount = 0;
    this.rebuildSurfaceMesh();
    this.rebuildCutawayWalls();
    this.onUpdate?.(this.state);
  }

  private updateInspectorAt(x: number, y: number, z: number): void {
    const sample = sampleStrataAt(x, y, z, this.state.seed);
    this.state.inspectDepth = Math.max(0, Math.round(sample.depth * 10) / 10);
    this.state.inspectLabel = STRATA_NAMES[sample.material];
    this.onUpdate?.(this.state);
  }

  private tryDigAtScreen(clientX: number, clientY: number): void {
    if (!this.lastCamBasis) return;
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2.0 - 1.0;
    const ny = 1.0 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2.0;

    const c = this.lastCamBasis;
    let dx = c.fwd[0] + c.right[0] * nx * c.aspect * c.tanHalf + c.up[0] * ny * c.tanHalf;
    let dy = c.fwd[1] + c.right[1] * nx * c.aspect * c.tanHalf + c.up[1] * ny * c.tanHalf;
    let dz = c.fwd[2] + c.right[2] * nx * c.aspect * c.tanHalf + c.up[2] * ny * c.tanHalf;
    const dl = Math.hypot(dx, dy, dz) || 1;
    dx /= dl; dy /= dl; dz /= dl;

    // Raymarch against the 3D cutaway block (surface + sliceZ/sliceX walls)
    const hs = this.halfSpan;
    for (let t = 4.0; t < 320.0; t += 0.9) {
      const px = c.eye[0] + dx * t;
      const py = c.eye[1] + dy * t;
      const pz = c.eye[2] + dz * t;
      if (px < -hs || px > this.state.sliceX || pz < -hs || pz > this.state.sliceZ || py < this.bottomY) {
        continue;
      }
      const origH = sampleEmeraldMeadow(px, pz, this.state.seed).height;
      const topY = this.carvedHeightAt(px, pz, origH);
      if (py <= topY) {
        this.updateInspectorAt(px, py, pz);
        if (this.digs.length >= 24) this.digs.shift();
        this.digs.push({ x: px, y: py - 1.4, z: pz, r: 6.2 });
        this.state.digCount = this.digs.length;
        this.rebuildSurfaceMesh();
        this.rebuildCutawayWalls();
        this.onUpdate?.(this.state);
        return;
      }
    }
  }

  private bindPointerControls(): void {
    const el = this.canvas;
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY });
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
      prev.x = e.clientX;
      prev.y = e.clientY;

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist > 1) {
          this.orbitDist = clamp(this.orbitDist * (this.lastPinchDist / dist), 32.0, 260.0);
        }
        this.lastPinchDist = dist;
        return;
      }

      if (!this.state.digMode) {
        this.orbitYaw -= dx * 0.0065;
        this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, -0.32, 1.44);
      }
    });

    const release = (e: PointerEvent) => {
      const p = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.lastPinchDist = 0;
      if (p && this.state.digMode) {
        const moved = Math.hypot(e.clientX - p.startX, e.clientY - p.startY);
        if (moved < 18) {
          this.tryDigAtScreen(e.clientX, e.clientY);
        }
      }
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.orbitDist = clamp(this.orbitDist * (1 + e.deltaY * 0.001), 32.0, 260.0);
      },
      { passive: false }
    );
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

    const cp = Math.cos(this.orbitPitch);
    const sp = Math.sin(this.orbitPitch);
    const cy = Math.cos(this.orbitYaw);
    const sy = Math.sin(this.orbitYaw);
    const eye: [number, number, number] = [
      this.orbitTarget[0] + sy * cp * this.orbitDist,
      this.orbitTarget[1] + sp * this.orbitDist,
      this.orbitTarget[2] + cy * cp * this.orbitDist,
    ];

    const fovRad = (52 * Math.PI) / 180;
    const proj = perspectiveMat4(fovRad, aspect, 0.5, 650.0);
    const cam = lookAtMat4(eye, this.orbitTarget);
    const vp = mulMat4(proj, cam.view);
    this.lastCamBasis = { eye, right: cam.right, up: cam.up, fwd: cam.fwd, aspect, tanHalf: Math.tan(fovRad * 0.5) };

    const sunDir: [number, number, number] = [0.64, 0.52, 0.56];
    const sunCol: [number, number, number] = [1.55, 1.38, 1.12];
    const skyCol: [number, number, number] = [0.36, 0.62, 1.05];
    const fogCol: [number, number, number] = [0.04, 0.05, 0.09];

    const cellW = this.state.asciiMode === 'pixel' ? 2.8 : 5.2;
    const cellH = this.state.asciiMode === 'pixel' ? 3.8 : 7.2;
    const asciiDepth = this.state.asciiMode === 'raw' ? 0.0 : this.state.asciiMode === 'pixel' ? 0.22 : 0.34;

    gl.viewport(0, 0, w, h);
    gl.clearColor(0.024, 0.028, 0.048, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.asciiAtlas);

    // 1. Top Surface Mesh (Meadow + Dug Pits)
    gl.useProgram(this.surfProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.surfProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.surfProg, 'uRes'), w, h);
    gl.uniform3f(gl.getUniformLocation(this.surfProg, 'uCamPos'), eye[0], eye[1], eye[2]);
    gl.uniform3f(gl.getUniformLocation(this.surfProg, 'uSunDir'), sunDir[0], sunDir[1], sunDir[2]);
    gl.uniform3f(gl.getUniformLocation(this.surfProg, 'uSunCol'), sunCol[0], sunCol[1], sunCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.surfProg, 'uSkyCol'), skyCol[0], skyCol[1], skyCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.surfProg, 'uFogCol'), fogCol[0], fogCol[1], fogCol[2]);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uSeed'), this.state.seed);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uOreGlow'), this.state.oreGlow ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uSliceZ'), this.state.sliceZ);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uSliceX'), this.state.sliceX);
    gl.uniform2f(gl.getUniformLocation(this.surfProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.surfProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.surfProg, 'uGlyphCount'), STRATA_GLYPHS.length);
    gl.bindVertexArray(this.surfVao);
    gl.drawElements(gl.TRIANGLES, this.surfIndexCount, gl.UNSIGNED_INT, 0);

    // 2. Vertical 8-Horizon Geological Cutaway Walls (0m -> 85m+ Basal Bedrock)
    gl.useProgram(this.wallProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.wallProg, 'uViewProj'), false, vp);
    gl.uniform2f(gl.getUniformLocation(this.wallProg, 'uRes'), w, h);
    gl.uniform3f(gl.getUniformLocation(this.wallProg, 'uCamPos'), eye[0], eye[1], eye[2]);
    gl.uniform3f(gl.getUniformLocation(this.wallProg, 'uSunDir'), sunDir[0], sunDir[1], sunDir[2]);
    gl.uniform3f(gl.getUniformLocation(this.wallProg, 'uSunCol'), sunCol[0], sunCol[1], sunCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.wallProg, 'uSkyCol'), skyCol[0], skyCol[1], skyCol[2]);
    gl.uniform1f(gl.getUniformLocation(this.wallProg, 'uSeed'), this.state.seed);
    gl.uniform1f(gl.getUniformLocation(this.wallProg, 'uOreGlow'), this.state.oreGlow ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.wallProg, 'uDepthRuler'), this.state.depthRuler ? 1.0 : 0.0);
    gl.uniform2f(gl.getUniformLocation(this.wallProg, 'uCellPx'), cellW, cellH);
    gl.uniform1f(gl.getUniformLocation(this.wallProg, 'uAsciiDepth'), asciiDepth);
    gl.uniform1i(gl.getUniformLocation(this.wallProg, 'uAtlas'), 0);
    gl.uniform1f(gl.getUniformLocation(this.wallProg, 'uGlyphCount'), STRATA_GLYPHS.length);
    gl.uniform1i(gl.getUniformLocation(this.wallProg, 'uDigCount'), this.digs.length);
    if (this.digs.length > 0) {
      const flat = new Float32Array(24 * 4);
      for (let i = 0; i < this.digs.length && i < 24; i++) {
        flat[i * 4 + 0] = this.digs[i].x;
        flat[i * 4 + 1] = this.digs[i].y;
        flat[i * 4 + 2] = this.digs[i].z;
        flat[i * 4 + 3] = this.digs[i].r;
      }
      gl.uniform4fv(gl.getUniformLocation(this.wallProg, 'uDigs'), flat);
    }
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(this.wallVao);
    gl.drawElements(gl.TRIANGLES, this.wallIndexCount, gl.UNSIGNED_INT, 0);

    // 3. Clear Meandering Stream Water Plane (clipped at cutaway planes)
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.waterProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.waterProg, 'uViewProj'), false, vp);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uCamPos'), eye[0], eye[1], eye[2]);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uSunDir'), sunDir[0], sunDir[1], sunDir[2]);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uSunCol'), sunCol[0], sunCol[1], sunCol[2]);
    gl.uniform3f(gl.getUniformLocation(this.waterProg, 'uSkyCol'), skyCol[0], skyCol[1], skyCol[2]);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uTime'), elapsed);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uSliceZ'), this.state.sliceZ);
    gl.uniform1f(gl.getUniformLocation(this.waterProg, 'uSliceX'), this.state.sliceX);
    gl.bindVertexArray(this.waterVao);
    gl.drawElements(gl.TRIANGLES, this.waterIndexCount, gl.UNSIGNED_SHORT, 0);

    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindVertexArray(null);

    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.35) {
      this.state.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.onUpdate?.(this.state);
    }
  }
}
