// Emerald Meadow (EM) — Stage 4: Living Seasonal Trees & Shrubs
// Weeping Willows, English Oaks (with exposed surface roots), Silver Birches,
// Wild Blackberry Brambles & Hawthorn Bushes.

import {
  WATER_LEVEL,
  WORLD_HALF_EXTENT,
  hash21,
  riverCenterX,
  riverDistance,
  terrainHeight,
  trailMaskAt,
} from './emTerrain';

export interface TreeLandmark {
  x: number;
  y: number;
  z: number;
  crownY: number;
  crownRadius: number;
  species: 'oak' | 'willow' | 'birch';
}

export interface TreeBuffers {
  points: Float32Array;
  landmarks: TreeLandmark[];
}

function pushBranch(
  out: number[],
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  r0: number, r1: number,
  steps: number,
  cr: number, cg: number, cb: number,
  isBirch: boolean,
  seed: number
): void {
  for (let i = 0; i <= steps; ++i) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const z = z0 + (z1 - z0) * t;
    const rad = r0 + (r1 - r0) * t;
    const ringPts = Math.max(2, Math.floor(rad * 12));
    for (let k = 0; k < ringPts; ++k) {
      const a = (k / ringPts) * Math.PI * 2 + hash21(seed + i * 3.1, k * 7.3) * 0.5;
      const ox = Math.cos(a) * rad;
      const oz = Math.sin(a) * rad;
      let r = cr, g = cg, b = cb;
      let glyph = 7;
      if (isBirch) {
        const band = hash21(Math.floor(y * 3.5) + seed, k);
        if (band > 0.78) {
          r = 0.14; g = 0.14; b = 0.16; glyph = 1;
        } else {
          r = 0.86; g = 0.86; b = 0.83; glyph = 12;
        }
      } else {
        const shade = 0.82 + hash21(i + seed, k * 2.1) * 0.34;
        r *= shade; g *= shade; b *= shade;
        glyph = k % 3 === 0 ? 6 : 7;
      }
      out.push(x + ox, y, z + oz, r, g, b, glyph, Math.max(0.18, rad * 0.95), t * 0.08, -1);
    }
  }
}

function addEnglishOak(out: number[], cx: number, cy: number, cz: number, scale: number, seed: number): TreeLandmark {
  const trunkH = 4.6 * scale;
  pushBranch(out, cx, cy - 0.2, cz, cx + 0.15 * scale, cy + trunkH, cz - 0.1 * scale,
    0.72 * scale, 0.44 * scale, 16, 0.30, 0.21, 0.13, false, seed);

  for (let r = 0; r < 6; ++r) {
    const a = (r / 6) * Math.PI * 2 + hash21(seed, r * 4.1) * 0.45;
    const len = (1.6 + hash21(seed + r, 9.2) * 1.1) * scale;
    const rx = cx + Math.cos(a) * len;
    const rz = cz + Math.sin(a) * len;
    const ry = terrainHeight(rx, rz);
    pushBranch(out, cx + Math.cos(a) * 0.45 * scale, cy + 0.55 * scale, cz + Math.sin(a) * 0.45 * scale,
      rx, ry + 0.05, rz, 0.28 * scale, 0.09 * scale, 7, 0.28, 0.19, 0.12, false, seed + r * 19);
  }

  const boughs = 7;
  for (let b = 0; b < boughs; ++b) {
    const a = (b / boughs) * Math.PI * 2 + hash21(seed + b, 3.1) * 0.4;
    const bLen = (3.4 + hash21(seed + b, 7.7) * 1.6) * scale;
    const bx = cx + Math.cos(a) * bLen;
    const by = cy + trunkH + (1.6 + hash21(b, seed) * 1.6) * scale;
    const bz = cz + Math.sin(a) * bLen;
    pushBranch(out, cx, cy + trunkH * 0.85, cz, bx, by, bz,
      0.34 * scale, 0.11 * scale, 10, 0.28, 0.20, 0.12, false, seed + 100 + b * 17);

    for (let tw = 0; tw < 3; ++tw) {
      const ta = a + (tw - 1) * 0.65;
      const tx = bx + Math.cos(ta) * 1.5 * scale;
      const ty = by + (0.7 + tw * 0.25) * scale;
      const tz = bz + Math.sin(ta) * 1.5 * scale;
      pushBranch(out, bx, by, bz, tx, ty, tz, 0.10 * scale, 0.04 * scale, 5, 0.26, 0.19, 0.12, false, seed + 300 + b * 7 + tw);
    }

    const leafCount = 95;
    for (let l = 0; l < leafCount; ++l) {
      const la = hash21(seed + b * 97 + l, 1.3) * Math.PI * 2;
      const u = hash21(seed + b * 53 + l, 5.7) * 2 - 1;
      const rad = Math.cbrt(hash21(seed + b * 29 + l, 8.9)) * 2.4 * scale;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const lx = bx + Math.cos(la) * s * rad;
      const ly = by + u * rad * 0.72 + 0.55 * scale;
      const lz = bz + Math.sin(la) * s * rad;
      const lSeed = hash21(lx * 2.1, lz * 2.1);
      const topLight = 0.78 + Math.max(0, u) * 0.34;
      const glyph = l % 4 === 0 ? 0 : (l % 4 === 1 ? 2 : (l % 4 === 2 ? 3 : 5));
      out.push(lx, ly, lz, 0.13 * topLight, 0.48 * topLight, 0.11 * topLight, glyph, 0.36 * scale, 0.55 + Math.max(0, u) * 0.4, 2.0 + lSeed);
    }
  }

  for (let l = 0; l < 110; ++l) {
    const la = hash21(seed + 700 + l, 2.1) * Math.PI * 2;
    const u = hash21(seed + 700 + l, 6.4) * 2 - 1;
    const rad = Math.cbrt(hash21(seed + 700 + l, 9.1)) * 2.8 * scale;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const lx = cx + Math.cos(la) * s * rad;
    const ly = cy + trunkH + 2.7 * scale + u * rad * 0.65;
    const lz = cz + Math.sin(la) * s * rad;
    const lSeed = hash21(lx * 1.9, lz * 1.9);
    const glyph = l % 3 === 0 ? 0 : (l % 3 === 1 ? 2 : 1);
    out.push(lx, ly, lz, 0.16, 0.54, 0.12, glyph, 0.38 * scale, 0.75, 2.0 + lSeed);
  }

  return { x: cx, y: cy, z: cz, crownY: cy + trunkH + 2.0 * scale, crownRadius: 5.2 * scale, species: 'oak' };
}

function addWeepingWillow(out: number[], cx: number, cy: number, cz: number, scale: number, seed: number): TreeLandmark {
  const trunkH = 3.8 * scale;
  const leanX = (hash21(seed, 2.1) - 0.5) * 1.4 * scale;
  const leanZ = (hash21(seed, 8.4) - 0.5) * 1.4 * scale;
  pushBranch(out, cx, cy - 0.2, cz, cx + leanX, cy + trunkH, cz + leanZ,
    0.55 * scale, 0.34 * scale, 13, 0.32, 0.25, 0.16, false, seed);

  const boughs = 7;
  for (let b = 0; b < boughs; ++b) {
    const a = (b / boughs) * Math.PI * 2 + hash21(seed + b, 4.3) * 0.4;
    const spread = (2.8 + hash21(b, seed + 1.1) * 1.5) * scale;
    const bx = cx + leanX + Math.cos(a) * spread;
    const by = cy + trunkH + (1.5 + hash21(b, seed + 5.2) * 1.1) * scale;
    const bz = cz + leanZ + Math.sin(a) * spread;
    pushBranch(out, cx + leanX, cy + trunkH * 0.92, cz + leanZ, bx, by, bz,
      0.24 * scale, 0.08 * scale, 8, 0.30, 0.24, 0.15, false, seed + 50 + b * 11);

    const curtains = 8;
    for (let c = 0; c < curtains; ++c) {
      const ca = a + (c - curtains * 0.5) * 0.26;
      const cr = spread * (0.55 + hash21(b * 13 + c, seed) * 0.55);
      const sx = cx + leanX + Math.cos(ca) * cr;
      const sz = cz + leanZ + Math.sin(ca) * cr;
      const topY = by + (0.4 - Math.abs(c - 4) * 0.12) * scale;
      const dropLen = (2.8 + hash21(c, seed + b * 7) * 2.0) * scale;
      const segs = 11;
      for (let s = 0; s < segs; ++s) {
        const frac = s / (segs - 1);
        const ly = topY - frac * dropLen;
        if (ly < WATER_LEVEL + 0.08) break;
        const lSeed = hash21(sx + s * 0.3, sz);
        const sway = 0.45 + frac * 1.65;
        const glyph = frac > 0.7 ? 14 : (s % 2 === 0 ? 7 : 10);
        out.push(sx, ly, sz, 0.20, 0.58 - frac * 0.08, 0.16, glyph, 0.28 * scale, sway, 4.0 + lSeed);
      }
    }
  }

  return { x: cx + leanX, y: cy, z: cz + leanZ, crownY: cy + trunkH + 1.4 * scale, crownRadius: 4.4 * scale, species: 'willow' };
}

function addSilverBirch(out: number[], cx: number, cy: number, cz: number, scale: number, seed: number): TreeLandmark {
  const trunkH = 6.2 * scale;
  const bendX = (hash21(seed, 3.3) - 0.5) * 0.7 * scale;
  const bendZ = (hash21(seed, 7.1) - 0.5) * 0.7 * scale;
  pushBranch(out, cx, cy - 0.15, cz, cx + bendX, cy + trunkH, cz + bendZ,
    0.24 * scale, 0.08 * scale, 16, 0.86, 0.86, 0.83, true, seed);

  for (let b = 0; b < 6; ++b) {
    const hFrac = 0.48 + (b / 6) * 0.48;
    const a = b * 2.399 + hash21(seed, b) * 0.5;
    const ox = cx + bendX * hFrac;
    const oy = cy + trunkH * hFrac;
    const oz = cz + bendZ * hFrac;
    const bLen = (1.35 + (1.0 - hFrac) * 1.1) * scale;
    const bx = ox + Math.cos(a) * bLen;
    const by = oy + 0.95 * scale;
    const bz = oz + Math.sin(a) * bLen;
    pushBranch(out, ox, oy, oz, bx, by, bz, 0.08 * scale, 0.03 * scale, 5, 0.78, 0.78, 0.75, true, seed + 80 + b);

    for (let l = 0; l < 42; ++l) {
      const la = hash21(seed + b * 37 + l, 1.9) * Math.PI * 2;
      const u = hash21(seed + b * 19 + l, 4.2) * 2 - 1;
      const rad = Math.cbrt(hash21(seed + b * 11 + l, 7.6)) * 1.35 * scale;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const lx = bx + Math.cos(la) * s * rad;
      const ly = by + u * rad * 0.82;
      const lz = bz + Math.sin(la) * s * rad;
      const lSeed = hash21(lx * 3.1, lz * 3.1);
      const glyph = l % 3 === 0 ? 8 : (l % 3 === 1 ? 15 : 10);
      out.push(lx, ly, lz, 0.28, 0.66, 0.18, glyph, 0.26 * scale, 1.25, 4.0 + lSeed);
    }
  }

  return { x: cx + bendX, y: cy, z: cz + bendZ, crownY: cy + trunkH * 0.78, crownRadius: 2.3 * scale, species: 'birch' };
}

function addShrub(
  out: number[],
  cx: number, cy: number, cz: number,
  isBramble: boolean,
  seed: number
): void {
  const rad = isBramble ? 1.05 : 1.35;
  const pts = isBramble ? 54 : 68;
  for (let i = 0; i < pts; ++i) {
    const a = hash21(seed + i * 2.3, 1.7) * Math.PI * 2;
    const u = hash21(seed + i * 5.1, 4.9);
    const r = Math.cbrt(hash21(seed + i * 7.7, 9.3)) * rad;
    const sx = cx + Math.cos(a) * r;
    const sy = cy + u * rad * (isBramble ? 0.65 : 0.92) + 0.12;
    const sz = cz + Math.sin(a) * r;
    const lSeed = hash21(sx * 2.7, sz * 2.7);
    const isBerryOrBloom = i % 9 === 0;
    if (isBerryOrBloom) {
      const cr = isBramble ? 0.26 : 0.92;
      const cg = isBramble ? 0.12 : 0.26;
      const cb = isBramble ? 0.34 : 0.24;
      out.push(sx, sy, sz, cr, cg, cb, 8, 0.22, 0.55, 2.0 + lSeed);
    } else {
      const cr = isBramble ? 0.12 : 0.16;
      const cg = isBramble ? 0.36 : 0.44;
      const cb = isBramble ? 0.10 : 0.12;
      out.push(sx, sy, sz, cr, cg, cb, i % 2 === 0 ? 5 : 2, 0.27, 0.42, 2.0 + lSeed);
    }
  }
}

export function buildEmeraldMeadowTrees(
  rockCenters: Array<{ x: number; y: number; z: number; radius: number }>
): TreeBuffers {
  const pts: number[] = [];
  const landmarks: TreeLandmark[] = [];
  const extent = WORLD_HALF_EXTENT * 0.72;

  const willowZs = [-48, -26, -6, 16, 36, 54];
  willowZs.forEach((z, idx) => {
    const side = idx % 2 === 0 ? 1 : -1;
    const x = riverCenterX(z) + side * (5.6 + hash21(idx, 12.4) * 2.2);
    const y = terrainHeight(x, z);
    if (y >= WATER_LEVEL + 0.1) {
      landmarks.push(addWeepingWillow(pts, x, y, z, 0.92 + hash21(idx, 5.1) * 0.28, 100 + idx * 31));
    }
  });

  const oakSpots: Array<[number, number, number]> = [
    [-28, -8, 1.18],
    [34, 18, 1.12],
    [-34, 34, 1.05],
    [26, -42, 1.08],
  ];
  oakSpots.forEach(([ox, oz, sc], idx) => {
    const oy = terrainHeight(ox, oz);
    if (oy > WATER_LEVEL + 0.6 && riverDistance(ox, oz) > 12) {
      landmarks.push(addEnglishOak(pts, ox, oy, oz, sc, 400 + idx * 47));
      addShrub(pts, ox + 2.6, terrainHeight(ox + 2.6, oz + 1.8), oz + 1.8, true, 900 + idx * 13);
      addShrub(pts, ox - 2.4, terrainHeight(ox - 2.4, oz - 2.1), oz - 2.1, false, 950 + idx * 17);
    }
  });

  const birchGroves: Array<[number, number]> = [
    [-16, -42],
    [42, -16],
    [-44, 14],
    [18, 46],
  ];
  birchGroves.forEach(([gx, gz], gi) => {
    const count = 3 + (gi % 2);
    for (let k = 0; k < count; ++k) {
      const a = (k / count) * Math.PI * 2 + gi * 0.8;
      const r = 1.8 + hash21(gi * 11 + k, 4.4) * 2.6;
      const bx = Math.max(-extent, Math.min(extent, gx + Math.cos(a) * r));
      const bz = Math.max(-extent, Math.min(extent, gz + Math.sin(a) * r));
      const by = terrainHeight(bx, bz);
      if (by > WATER_LEVEL + 0.5 && riverDistance(bx, bz) > 10 && trailMaskAt(bx, bz) < 0.35) {
        landmarks.push(addSilverBirch(pts, bx, by, bz, 0.88 + hash21(gi, k * 7.1) * 0.32, 700 + gi * 41 + k * 13));
      }
    }
    addShrub(pts, gx + 1.5, terrainHeight(gx + 1.5, gz - 1.4), gz - 1.4, true, 1200 + gi * 19);
  });

  for (let i = 0; i < Math.min(rockCenters.length, 16); ++i) {
    const rc = rockCenters[i];
    const a = hash21(i, 61.3) * Math.PI * 2;
    const sx = rc.x + Math.cos(a) * (rc.radius + 0.85);
    const sz = rc.z + Math.sin(a) * (rc.radius + 0.85);
    const sy = terrainHeight(sx, sz);
    if (sy > WATER_LEVEL + 0.3) {
      addShrub(pts, sx, sy, sz, i % 2 === 0, 1500 + i * 23);
    }
  }

  return {
    points: new Float32Array(pts),
    landmarks,
  };
}
