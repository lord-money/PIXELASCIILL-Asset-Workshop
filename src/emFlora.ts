// Emerald Meadow (EM) — Stage 3: 3-Tier Grass & Wildflower Flora
// Tier 1: Base Turf (Kentucky Bluegrass & Perennial Ryegrass)
// Tier 2: Clustered Wildflowers (White/Red Clover, Dandelions, Oxeye Daisies, Wild Buttercups)
// Tier 3: Tall Grasses (Tall Fescue, Timothy Grass, Foxtail with swaying seed heads)

import {
  WATER_LEVEL,
  WORLD_HALF_EXTENT,
  hash21,
  mudMaskAt,
  noise2,
  terrainHeight,
  trailMaskAt,
} from './emTerrain';

export interface FlowerCluster {
  x: number;
  y: number;
  z: number;
  kind: 'white_clover' | 'red_clover' | 'dandelion' | 'daisy' | 'buttercup';
}

export interface FloraBuffers {
  points: Float32Array;
  flowerClusters: FlowerCluster[];
}

export function buildEmeraldMeadowFlora(): FloraBuffers {
  const pts: number[] = [];
  const flowerClusters: FlowerCluster[] = [];
  const extent = WORLD_HALF_EXTENT * 0.84;

  const kinds: FlowerCluster['kind'][] = [
    'white_clover',
    'red_clover',
    'dandelion',
    'daisy',
    'buttercup',
  ];

  for (let c = 0; c < 68; ++c) {
    const cx = -extent + hash21(c * 5.17, 13.4) * extent * 2;
    const cz = -extent + hash21(c * 9.31, 47.8) * extent * 2;
    const cy = terrainHeight(cx, cz);
    if (cy < WATER_LEVEL + 0.35 || mudMaskAt(cx, cz) > 0.45 || trailMaskAt(cx, cz) > 0.35) continue;

    const kind = kinds[c % kinds.length];
    flowerClusters.push({ x: cx, y: cy, z: cz, kind });

    const count = 18 + Math.floor(hash21(c, 71.2) * 18);
    for (let i = 0; i < count; ++i) {
      const ang = hash21(c * 41.3 + i, 2.7) * Math.PI * 2;
      const rad = Math.sqrt(hash21(c * 17.9 + i, 8.3)) * 2.6;
      const fx = cx + Math.cos(ang) * rad;
      const fz = cz + Math.sin(ang) * rad;
      const fy = terrainHeight(fx, fz);
      if (fy < WATER_LEVEL + 0.25 || trailMaskAt(fx, fz) > 0.45) continue;

      const stemH = 0.24 + hash21(i, c * 3.1) * 0.22;
      pts.push(fx, fy + stemH * 0.45, fz, 0.16, 0.50, 0.14, 7, 0.22, 0.45, 0);

      let r = 0.96, g = 0.96, b = 0.94;
      let glyph = 8;
      if (kind === 'red_clover') { r = 0.88; g = 0.28; b = 0.46; glyph = 8; }
      else if (kind === 'dandelion') { r = 0.99; g = 0.82; b = 0.14; glyph = 8; }
      else if (kind === 'daisy') { r = 0.98; g = 0.98; b = 0.96; glyph = 9; }
      else if (kind === 'buttercup') { r = 0.98; g = 0.78; b = 0.10; glyph = 15; }
      pts.push(fx, fy + stemH, fz, r, g, b, glyph, 0.26, 0.85, 1);
    }
  }

  const step = 1.15;
  for (let z = -extent; z <= extent; z += step) {
    for (let x = -extent; x <= extent; x += step) {
      const jx = x + (hash21(x * 1.7, z * 2.3) - 0.5) * step * 0.92;
      const jz = z + (hash21(z * 2.9, x * 1.3) - 0.5) * step * 0.92;
      const y = terrainHeight(jx, jz);
      if (y < WATER_LEVEL + 0.18) continue;

      const mud = mudMaskAt(jx, jz);
      const trail = trailMaskAt(jx, jz);
      if (mud > 0.65 || trail > 0.52) continue;

      const patch = noise2(jx * 0.08 + 11.4, jz * 0.08 + 4.9);
      const rnd = hash21(jx * 3.1, jz * 4.7);

      if (patch > 0.48 && rnd > 0.28) {
        const tallH = 0.52 + hash21(jx, jz * 7.1) * 0.44;
        const isFoxtail = rnd > 0.74;
        const baseG = 0.44 + patch * 0.18;

        pts.push(jx, y + tallH * 0.25, jz, 0.14, baseG * 0.85, 0.10, 7, 0.26, 0.25, 0);
        pts.push(jx, y + tallH * 0.62, jz, 0.20, baseG * 1.05, 0.13, 12, 0.25, 0.70, 0);
        const sr = isFoxtail ? 0.68 : 0.36;
        const sg = isFoxtail ? 0.72 : baseG * 1.24;
        const sb = isFoxtail ? 0.24 : 0.16;
        pts.push(jx, y + tallH, jz, sr, sg, sb, isFoxtail ? 15 : 10, 0.28, 1.35, 0);
      } else if (rnd > 0.32) {
        const h = 0.16 + rnd * 0.14;
        pts.push(jx, y + h, jz, 0.16, 0.46 + patch * 0.18, 0.12, rnd > 0.65 ? 2 : 15, 0.24, 0.35, 0);
      }
    }
  }

  return {
    points: new Float32Array(pts),
    flowerClusters,
  };
}
