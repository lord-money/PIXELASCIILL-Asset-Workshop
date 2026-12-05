// Emerald Meadow (EM) — Stage 2: Organic Terrain, Rivers, Brooks, Ground Layers,
// Pebbles, Limestone Outcrops, Dirt Game Trails, & Dynamic Mud Footsteps.

export const WATER_LEVEL = 1.65;
export const WORLD_HALF_EXTENT = 92;

function fract(x: number): number {
  return x - Math.floor(x);
}

export function hash21(x: number, y: number): number {
  let px = fract(x * 127.1);
  let py = fract(y * 311.7);
  const d = px * (py + 34.23) + py * (px + 34.23);
  px += d;
  py += d;
  return fract(px * py);
}

export function noise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash21(ix, iy);
  const b = hash21(ix + 1, iy);
  const c = hash21(ix, iy + 1);
  const d = hash21(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2(x: number, y: number): number {
  let v = 0;
  let a = 0.5;
  let px = x;
  let py = y;
  for (let i = 0; i < 4; ++i) {
    v += a * noise2(px, py);
    const nx = 0.8 * px - 0.6 * py;
    const ny = 0.6 * px + 0.8 * py;
    px = nx * 2.04 + 13.7;
    py = ny * 2.04 + 7.3;
    a *= 0.5;
  }
  return v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function riverCenterX(z: number): number {
  return Math.sin(z * 0.024) * 24.0 + Math.cos(z * 0.011 + 1.2) * 12.0;
}

export function brookCenterZ(x: number): number {
  return -12.0 + Math.sin(x * 0.042 + 0.8) * 11.0;
}

export function trailCenterX(z: number): number {
  return riverCenterX(z) - 22.0 + Math.sin(z * 0.055 + 2.1) * 7.5;
}

export function riverDistance(x: number, z: number): number {
  return Math.abs(x - riverCenterX(z));
}

export function brookDistance(x: number, z: number): number {
  const rx = riverCenterX(z);
  if (x < rx - 2.0) return 999.0;
  return Math.abs(z - brookCenterZ(x));
}

export function trailMaskAt(x: number, z: number): number {
  const d = Math.abs(x - trailCenterX(z));
  return 1.0 - smoothstep(0.85, 2.35, d);
}

export function mudMaskAt(x: number, z: number): number {
  const rd = riverDistance(x, z);
  const bd = brookDistance(x, z);
  const rMud = 1.0 - smoothstep(3.8, 10.2, rd);
  const bMud = 1.0 - smoothstep(1.4, 4.4, bd);
  return Math.max(rMud, bMud * 0.85);
}

export function terrainHeight(x: number, z: number): number {
  let h = fbm2(x * 0.012 + 4.2, z * 0.012 + 1.8) * 15.5;
  h += (noise2(x * 0.036 + 9.1, z * 0.036 + 3.4) - 0.5) * 2.8;

  const rDist = riverDistance(x, z);
  const valleyFlat = smoothstep(8.0, 40.0, rDist);
  h = 2.25 * (1.0 - valleyFlat) + (h + 1.4) * valleyFlat;

  const rChannel = 1.0 - smoothstep(3.2, 9.0, rDist);
  h -= rChannel * 2.55;

  const bDist = brookDistance(x, z);
  const bChannel = 1.0 - smoothstep(1.1, 3.6, bDist);
  h -= bChannel * 1.15;

  h -= trailMaskAt(x, z) * 0.12;
  return h;
}

export function terrainNormal(x: number, z: number): [number, number, number] {
  const e = 0.45;
  const hL = terrainHeight(x - e, z);
  const hR = terrainHeight(x + e, z);
  const hD = terrainHeight(x, z - e);
  const hU = terrainHeight(x, z + e);
  const nx = hL - hR;
  const ny = 2.0 * e;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

export interface TerrainMeshBuffers {
  vertices: Float32Array;
  indices: Uint32Array;
  waterVertices: Float32Array;
  waterIndices: Uint32Array;
  debrisPoints: Float32Array;
  rockCenters: Array<{ x: number; y: number; z: number; radius: number }>;
}

export function buildEmeraldMeadowTerrain(gridN = 128): TerrainMeshBuffers {
  const extent = WORLD_HALF_EXTENT;
  const step = (extent * 2) / (gridN - 1);
  const verts = new Float32Array(gridN * gridN * 10);

  let vi = 0;
  for (let gz = 0; gz < gridN; ++gz) {
    const z = -extent + gz * step;
    for (let gx = 0; gx < gridN; ++gx) {
      const x = -extent + gx * step;
      const y = terrainHeight(x, z);
      const [nx, ny, nz] = terrainNormal(x, z);
      const slope = 1.0 - ny;
      const mud = mudMaskAt(x, z);
      const clay = smoothstep(0.14, 0.30, slope);
      const trail = trailMaskAt(x, z) * (1.0 - mud * 0.8);
      const richness = fbm2(x * 0.08 + 2.3, z * 0.08 + 5.7);

      verts[vi++] = x;
      verts[vi++] = y;
      verts[vi++] = z;
      verts[vi++] = nx;
      verts[vi++] = ny;
      verts[vi++] = nz;
      verts[vi++] = mud;
      verts[vi++] = clay;
      verts[vi++] = trail;
      verts[vi++] = richness;
    }
  }

  const indices = new Uint32Array((gridN - 1) * (gridN - 1) * 6);
  let ii = 0;
  for (let gz = 0; gz < gridN - 1; ++gz) {
    for (let gx = 0; gx < gridN - 1; ++gx) {
      const i0 = gz * gridN + gx;
      const i1 = i0 + 1;
      const i2 = i0 + gridN;
      const i3 = i2 + 1;
      indices[ii++] = i0;
      indices[ii++] = i2;
      indices[ii++] = i1;
      indices[ii++] = i1;
      indices[ii++] = i2;
      indices[ii++] = i3;
    }
  }

  const wVerts: number[] = [];
  const wIndices: number[] = [];
  const wStep = 1.5;
  const wGrid = Math.floor((extent * 2) / wStep);
  for (let gz = 0; gz < wGrid; ++gz) {
    const z0 = -extent + gz * wStep;
    const z1 = z0 + wStep;
    for (let gx = 0; gx < wGrid; ++gx) {
      const x0 = -extent + gx * wStep;
      const x1 = x0 + wStep;
      const hMin = Math.min(
        terrainHeight(x0, z0),
        terrainHeight(x1, z0),
        terrainHeight(x0, z1),
        terrainHeight(x1, z1)
      );
      if (hMin > WATER_LEVEL + 0.15) continue;

      const base = wVerts.length / 4;
      const d0 = Math.max(0, WATER_LEVEL - terrainHeight(x0, z0));
      const d1 = Math.max(0, WATER_LEVEL - terrainHeight(x1, z0));
      const d2 = Math.max(0, WATER_LEVEL - terrainHeight(x0, z1));
      const d3 = Math.max(0, WATER_LEVEL - terrainHeight(x1, z1));

      wVerts.push(x0, WATER_LEVEL, z0, d0);
      wVerts.push(x1, WATER_LEVEL, z0, d1);
      wVerts.push(x0, WATER_LEVEL, z1, d2);
      wVerts.push(x1, WATER_LEVEL, z1, d3);

      wIndices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  }

  const debris: number[] = [];
  const rockCenters: Array<{ x: number; y: number; z: number; radius: number }> = [];

  for (let i = 0; i < 420; ++i) {
    const z = -extent * 0.85 + hash21(i * 1.37, 19.1) * extent * 1.7;
    const side = hash21(i * 2.13, 7.7) > 0.5 ? 1 : -1;
    const offset = 3.6 + hash21(i * 3.71, 41.3) * 5.2;
    const x = riverCenterX(z) + side * offset;
    const y = terrainHeight(x, z);
    if (y < WATER_LEVEL - 0.15) continue;
    const shade = 0.42 + hash21(i, 91.2) * 0.24;
    const sz = 0.16 + hash21(i, 53.4) * 0.16;
    debris.push(x, y + sz * 0.35, z, shade * 0.96, shade * 0.98, shade * 1.02, 0, sz, 0, -1);
  }

  for (let i = 0; i < 34; ++i) {
    const x = -extent * 0.78 + hash21(i * 4.17, 11.3) * extent * 1.56;
    const z = -extent * 0.78 + hash21(i * 7.23, 29.9) * extent * 1.56;
    if (riverDistance(x, z) < 11.5 || trailMaskAt(x, z) > 0.35) continue;
    const y = terrainHeight(x, z);
    const rad = 0.75 + hash21(i, 83.1) * 1.15;
    rockCenters.push({ x, y, z, radius: rad });

    const pts = Math.floor(42 + rad * 38);
    for (let k = 0; k < pts; ++k) {
      const a = hash21(i * 31.1 + k, 3.7) * Math.PI * 2;
      const u = hash21(i * 17.3 + k, 8.9);
      const el = Math.acos(1.0 - u * 0.92);
      const lump = 0.82 + 0.32 * noise2(Math.cos(a) * 2.2 + i, Math.sin(a) * 2.2);
      const rx = Math.sin(el) * Math.cos(a) * rad * lump;
      const ry = Math.cos(el) * rad * 0.62 * lump;
      const rz = Math.sin(el) * Math.sin(a) * rad * lump;
      const topBias = Math.max(0, Math.cos(el));
      const moss = topBias > 0.65 && hash21(k, i * 5.1) > 0.45 ? 1 : 0;
      const r = moss ? 0.24 : 0.60 + topBias * 0.16;
      const g = moss ? 0.48 : 0.61 + topBias * 0.16;
      const b = moss ? 0.20 : 0.58 + topBias * 0.14;
      const glyph = moss ? 2 : (k % 3 === 0 ? 1 : 0);
      debris.push(x + rx, y + ry + 0.08, z + rz, r, g, b, glyph, 0.22 + rad * 0.08, 0, -1);
    }
  }

  return {
    vertices: verts,
    indices,
    waterVertices: new Float32Array(wVerts),
    waterIndices: new Uint32Array(wIndices),
    debrisPoints: new Float32Array(debris),
    rockCenters,
  };
}
