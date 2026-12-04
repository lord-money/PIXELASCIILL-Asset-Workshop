// Builds a dense 3D voxel tree from the palette-indexed photo grid
// (public/assets/trees/photo-tree.json). Pure functions, no WebGL.

export interface PhotoTreeGrid {
  format: 'PIXELASCIILL_TREE_GRID_V1';
  name: string;
  w: number;
  h: number;
  upscale: number;
  palette: string[];
  leafCount: number; // palette[0..leafCount-1] are foliage, the rest are bark
  rows: string[];
}

export interface BuiltTree {
  count: number;
  dims: { x: number; y: number; z: number };
  positions: Float32Array;
  colors: Float32Array;
  glyphs: Float32Array;
}

function hash3(x: number, y: number, z: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash3(xi, yi, seed), b = hash3(xi + 1, yi, seed);
  const c = hash3(xi, yi + 1, seed), d = hash3(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function decodeRows(grid: PhotoTreeGrid): Int16Array {
  const { w, h, rows } = grid;
  const idx = new Int16Array(w * h).fill(-1);
  for (let j = 0; j < h; j++) {
    let i = 0;
    const row = rows[j];
    let p = 0;
    while (p < row.length) {
      const ch = row[p++];
      let num = '';
      while (p < row.length && row[p] >= '0' && row[p] <= '9') num += row[p++];
      const run = num ? parseInt(num, 10) : 1;
      const v = ch === '.' ? -1 : ch.charCodeAt(0) - 65;
      for (let k = 0; k < run && i < w; k++) idx[j * w + i++] = v;
    }
  }
  return idx;
}

// Chamfer distance to the nearest empty cell (inside the mask), in cell units.
function distance(mask: Uint8Array, w: number, h: number): Float32Array {
  const d = new Float32Array(w * h);
  const BIG = 1e6;
  for (let i = 0; i < w * h; i++) d[i] = mask[i] ? BIG : 0;
  const S = 1, D = 1.4142;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!mask[i]) continue;
    let m = d[i];
    if (x > 0) m = Math.min(m, d[i - 1] + S); else m = Math.min(m, S);
    if (y > 0) m = Math.min(m, d[i - w] + S); else m = Math.min(m, S);
    if (x > 0 && y > 0) m = Math.min(m, d[i - w - 1] + D);
    if (x < w - 1 && y > 0) m = Math.min(m, d[i - w + 1] + D);
    d[i] = m;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (!mask[i]) continue;
    let m = d[i];
    if (x < w - 1) m = Math.min(m, d[i + 1] + S); else m = Math.min(m, S);
    if (y < h - 1) m = Math.min(m, d[i + w] + S); else m = Math.min(m, S);
    if (x < w - 1 && y < h - 1) m = Math.min(m, d[i + w + 1] + D);
    if (x > 0 && y < h - 1) m = Math.min(m, d[i + w - 1] + D);
    d[i] = m;
  }
  return d;
}

function localMax(d: Float32Array, w: number, h: number, rad: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let m = 0;
    for (let yy = Math.max(0, y - rad); yy <= Math.min(h - 1, y + rad); yy++)
      for (let xx = Math.max(0, x - rad); xx <= Math.min(w - 1, x + rad); xx++)
        if (d[yy * w + xx] > m) m = d[yy * w + xx];
    out[y * w + x] = m;
  }
  return out;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function buildPhotoTree(grid: PhotoTreeGrid): BuiltTree {
  const cw = grid.w, ch = grid.h, S = grid.upscale;
  const idx = decodeRows(grid);
  const all = new Uint8Array(cw * ch);
  const bark = new Uint8Array(cw * ch);
  for (let i = 0; i < idx.length; i++) {
    if (idx[i] >= 0) all[i] = 1;
    if (idx[i] >= grid.leafCount) bark[i] = 1;
  }
  const dAll = distance(all, cw, ch);
  const dBark = distance(bark, cw, ch);
  const rBark = localMax(dBark, cw, ch, 4);

  const W = cw * S, H = ch * S;
  const DEPTH = Math.round(Math.max(cw, ch) * S * 0.46);   // z extent of the canopy
  const zc = DEPTH >> 1;
  // solid[z][y][x] flattened as x + W*(y + H*z)
  const solid = new Uint8Array(W * H * DEPTH);
  const colorIdx = new Int16Array(W * H * DEPTH).fill(-1);
  const shade = new Float32Array(W * H * DEPTH);
  const at = (x: number, y: number, z: number) => x + W * (y + H * z);

  for (let sy = 0; sy < H; sy++) {
    for (let sx = 0; sx < W; sx++) {
      const cx = Math.floor(sx / S), cy = Math.floor(sy / S);
      const ci = cy * cw + cx;
      const p = idx[ci];
      if (p < 0) continue;
      const fx = (sx + 0.5) / S, fy = (sy + 0.5) / S;
      const clump = valueNoise(fx * 0.35, fy * 0.35, 11) * 0.6 + valueNoise(fx * 0.9, fy * 0.9, 29) * 0.4;
      const isBark = p >= grid.leafCount;
      const dEdge = dAll[ci];
      // Foliage envelope: dome that thickens away from the silhouette edge
      const tt = Math.min(1, dEdge / 15);
      const dome = Math.sqrt(Math.max(0, 1 - (1 - tt) * (1 - tt)));       // round falloff at the silhouette
      const envHalf = Math.max(1.5, Math.min(zc - 2, (zc - 2) * dome * (0.78 + 0.45 * clump)));

      if (!isBark) {
        const hd = envHalf;
        const z0 = Math.max(0, Math.round(zc - hd));
        const z1 = Math.min(DEPTH - 1, Math.round(zc + hd));
        for (let z = z0; z <= z1; z++) {
          const k = at(sx, sy, z);
          solid[k] = 1; colorIdx[k] = p;
          shade[k] = 0.62 + 0.38 * (z - z0) / Math.max(1, z1 - z0); // back dark, front bright
        }
      } else {
        // Branch / trunk: round cross-section
        const dt = Math.max(0.5, dBark[ci]), r = Math.max(dt, rBark[ci]);
        const half = Math.sqrt(Math.max(0.25, dt * (2 * r - dt))) * S * 1.05;
        const inCanopy = dEdge > 3.2;
        const centre = zc + (inCanopy ? 0 : 0);
        const z0 = Math.max(0, Math.round(centre - half));
        const z1 = Math.min(DEPTH - 1, Math.round(centre + half));
        for (let z = z0; z <= z1; z++) {
          const k = at(sx, sy, z);
          solid[k] = 1; colorIdx[k] = p;
          shade[k] = 0.7 + 0.3 * (z - z0) / Math.max(1, z1 - z0);
        }
        if (inCanopy) {
          // leaves behind the branch so the back of the canopy stays full
          const lp = Math.min(grid.leafCount - 1, 2);
          const bz1 = Math.max(0, Math.round(zc - envHalf) + 3);
          for (let z = Math.max(0, Math.round(zc - envHalf)); z <= Math.min(bz1, z0 - 1); z++) {
            const k = at(sx, sy, z);
            solid[k] = 1; colorIdx[k] = lp; shade[k] = 0.55;
          }
        }
      }
    }
  }

  // Keep only surface voxels (any 6-neighbour empty)
  const pos: number[] = [], col: number[] = [], gl: number[] = [];
  const pal = grid.palette.map(hexToRgb);
  let maxX = 0, maxY = 0, maxZ = 0;
  for (let z = 0; z < DEPTH; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = at(x, y, z);
    if (!solid[k]) continue;
    const surf =
      x === 0 || !solid[k - 1] || x === W - 1 || !solid[k + 1] ||
      y === 0 || !solid[k - W] || y === H - 1 || !solid[k + W] ||
      z === 0 || !solid[k - W * H] || z === DEPTH - 1 || !solid[k + W * H];
    if (!surf) continue;
    const c = pal[colorIdx[k]];
    const jitter = 0.9 + 0.2 * hash3(x, y, z);
    const f = Math.min(1.25, shade[k] * jitter);
    col.push(Math.min(1, c[0] / 255 * f), Math.min(1, c[1] / 255 * f), Math.min(1, c[2] / 255 * f));
    // world: x right, y up (image rows run downward), z toward viewer
    const wx = x - W / 2, wy = H - 1 - y, wz = z - zc;
    pos.push(wx, wy, wz);
    const lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    const r = hash3(x * 7, y * 3, z * 5);
    const isBark = colorIdx[k] >= grid.leafCount;
    let g = 5;
    if (isBark) g = r < 0.4 ? 10 : r < 0.6 ? 9 : 5;
    else if (lum < 0.22) g = r < 0.5 ? 2 : 5;
    else if (lum > 0.42) g = r < 0.25 ? 9 : 5;
    gl.push(g);
    if (x > maxX) maxX = x; if (y > maxY) maxY = y; if (z > maxZ) maxZ = z;
  }
  return {
    count: gl.length,
    dims: { x: W, y: H, z: DEPTH },
    positions: new Float32Array(pos),
    colors: new Float32Array(col),
    glyphs: new Float32Array(gl),
  };
}
