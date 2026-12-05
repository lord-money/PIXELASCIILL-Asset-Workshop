// Emerald Meadow (EM) — Stage 5: Active Food Chain, Wildlife, Birds, Insects & Falling Autumn Leaves

import type { FlowerCluster } from './emFlora';
import {
  WATER_LEVEL,
  WORLD_HALF_EXTENT,
  hash21,
  riverCenterX,
  terrainHeight,
} from './emTerrain';
import type { TreeLandmark } from './emTrees';

type MammalKind = 'deer' | 'horse' | 'rabbit' | 'fox' | 'wolf';
type MammalState = 'graze' | 'drink' | 'roam' | 'flee' | 'hunt';

interface Mammal {
  kind: MammalKind;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  state: MammalState;
  timer: number;
  targetX: number;
  targetZ: number;
  phase: number;
  scale: number;
}

interface Bird {
  kind: 'swallow' | 'pheasant' | 'hawk';
  x: number;
  y: number;
  z: number;
  yaw: number;
  phase: number;
  flushed: number;
  homeX: number;
  homeZ: number;
}

interface Insect {
  kind: 'bee' | 'butterfly' | 'grasshopper' | 'firefly';
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  phase: number;
  vy: number;
  vx: number;
  vz: number;
  leaping: boolean;
}

interface FallingLeaf {
  x: number;
  y: number;
  z: number;
  vy: number;
  phase: number;
  r: number;
  g: number;
  b: number;
  glyph: number;
  active: boolean;
}

export class EmeraldMeadowWildlife {
  private mammals: Mammal[] = [];
  private birds: Bird[] = [];
  private insects: Insect[] = [];
  private leaves: FallingLeaf[] = [];
  private landmarks: TreeLandmark[];

  public vertexData: Float32Array;
  public vertexCount = 0;

  constructor(flowerClusters: FlowerCluster[], landmarks: TreeLandmark[]) {
    this.landmarks = landmarks;
    this.vertexData = new Float32Array(4200 * 10);
    this.spawnAll(flowerClusters);
  }

  private spawnAll(flowers: FlowerCluster[]): void {
    for (let i = 0; i < 5; ++i) {
      const x = -18 + (hash21(i, 1.3) - 0.5) * 14;
      const z = 8 + (hash21(i, 2.7) - 0.5) * 14;
      this.mammals.push({
        kind: 'deer', x, z, yaw: hash21(i, 9.1) * 6.28, speed: 0,
        state: 'graze', timer: 2 + i, targetX: x, targetZ: z, phase: i * 1.4, scale: i === 0 ? 1.12 : 0.94,
      });
    }

    for (let i = 0; i < 3; ++i) {
      const x = 22 + (hash21(i, 4.1) - 0.5) * 16;
      const z = -18 + (hash21(i, 8.2) - 0.5) * 16;
      this.mammals.push({
        kind: 'horse', x, z, yaw: hash21(i, 3.7) * 6.28, speed: 0,
        state: 'roam', timer: 3 + i * 1.5, targetX: x + 6, targetZ: z + 4, phase: i * 2.1, scale: 1.0 + i * 0.06,
      });
    }

    for (let i = 0; i < 8; ++i) {
      const x = -32 + hash21(i * 3.1, 14.2) * 64;
      const z = -32 + hash21(i * 5.7, 22.9) * 64;
      this.mammals.push({
        kind: 'rabbit', x, z, yaw: hash21(i, 7.3) * 6.28, speed: 0,
        state: 'graze', timer: 1.5 + hash21(i, 4.4) * 3, targetX: x, targetZ: z, phase: i * 1.7, scale: 0.9 + hash21(i, 6.2) * 0.2,
      });
    }

    for (let i = 0; i < 2; ++i) {
      const x = -24 + i * 48;
      const z = -22 + i * 40;
      this.mammals.push({
        kind: 'fox', x, z, yaw: i * 3.1, speed: 0,
        state: 'hunt', timer: 4, targetX: x, targetZ: z, phase: i * 2.5, scale: 1.0,
      });
    }

    for (let i = 0; i < 2; ++i) {
      const x = -54 + i * 108;
      const z = -30 + i * 56;
      this.mammals.push({
        kind: 'wolf', x, z, yaw: i * 2.4, speed: 0,
        state: 'roam', timer: 5, targetX: x, targetZ: z + 18, phase: i * 1.9, scale: 1.08,
      });
    }

    for (let i = 0; i < 6; ++i) {
      const hx = -20 + hash21(i, 31.1) * 40;
      const hz = -24 + hash21(i, 44.2) * 48;
      this.birds.push({
        kind: 'swallow', x: hx, y: terrainHeight(hx, hz) + 2.6, z: hz,
        yaw: i, phase: i * 1.3, flushed: 0, homeX: hx, homeZ: hz,
      });
    }
    for (let i = 0; i < 4; ++i) {
      const hx = -24 + i * 14;
      const hz = -16 + (i % 2) * 26;
      this.birds.push({
        kind: 'pheasant', x: hx, y: terrainHeight(hx, hz) + 0.35, z: hz,
        yaw: i * 1.5, phase: i * 2.0, flushed: 0, homeX: hx, homeZ: hz,
      });
    }
    for (let i = 0; i < 2; ++i) {
      this.birds.push({
        kind: 'hawk', x: i * 18, y: 27 + i * 4, z: -10 + i * 20,
        yaw: i * 3.14, phase: i * 3.14, flushed: 0, homeX: i * 14 - 7, homeZ: i * 12 - 6,
      });
    }

    const fCount = Math.max(1, flowers.length);
    for (let i = 0; i < 22; ++i) {
      const fc = flowers[i % fCount] || { x: -10, y: 3, z: -10 };
      this.insects.push({
        kind: 'bee', x: fc.x, y: fc.y + 0.6, z: fc.z,
        homeX: fc.x, homeZ: fc.z, phase: i * 1.7, vy: 0, vx: 0, vz: 0, leaping: false,
      });
    }
    for (let i = 0; i < 14; ++i) {
      const fc = flowers[(i * 3) % fCount] || { x: 8, y: 3, z: 6 };
      this.insects.push({
        kind: 'butterfly', x: fc.x, y: fc.y + 0.9, z: fc.z,
        homeX: fc.x, homeZ: fc.z, phase: i * 2.3, vy: 0, vx: 0, vz: 0, leaping: false,
      });
    }
    for (let i = 0; i < 14; ++i) {
      const gx = -26 + hash21(i, 62.1) * 52;
      const gz = -26 + hash21(i, 78.4) * 52;
      this.insects.push({
        kind: 'grasshopper', x: gx, y: terrainHeight(gx, gz) + 0.16, z: gz,
        homeX: gx, homeZ: gz, phase: i, vy: 0, vx: 0, vz: 0, leaping: false,
      });
    }
    for (let i = 0; i < 38; ++i) {
      const fx = -34 + hash21(i, 81.9) * 68;
      const fz = -34 + hash21(i, 95.3) * 68;
      this.insects.push({
        kind: 'firefly', x: fx, y: terrainHeight(fx, fz) + 0.9, z: fz,
        homeX: fx, homeZ: fz, phase: i * 1.13, vy: 0, vx: 0, vz: 0, leaping: false,
      });
    }

    for (let i = 0; i < 150; ++i) {
      this.leaves.push({
        x: 0, y: -100, z: 0, vy: 0, phase: i * 0.77,
        r: 0.92, g: 0.54, b: 0.12, glyph: i % 2 === 0 ? 10 : 14, active: false,
      });
    }
  }

  public update(
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    timeOfDay: number,
    seasonPhase: number,
    wind: number,
    rain: number
  ): void {
    const isNight = timeOfDay < 6.0 || timeOfDay > 19.2;
    const isDuskOrNight = timeOfDay < 6.5 || timeOfDay > 18.4;
    const bound = WORLD_HALF_EXTENT * 0.80;

    for (const m of this.mammals) {
      m.timer -= dt;
      const distPlayer = Math.hypot(m.x - playerX, m.z - playerZ);

      if (m.kind === 'wolf') {
        const orbitR = isNight ? 36 : 68;
        const ang = elapsed * 0.08 + m.phase;
        m.targetX = Math.cos(ang) * orbitR;
        m.targetZ = Math.sin(ang) * orbitR;
        m.state = 'roam';
      } else if (m.kind === 'fox') {
        let nearest: Mammal | null = null;
        let bestD = 999;
        for (const other of this.mammals) {
          if (other.kind !== 'rabbit') continue;
          const d = Math.hypot(other.x - m.x, other.z - m.z);
          if (d < bestD) { bestD = d; nearest = other; }
        }
        if (distPlayer < 9.0) {
          m.state = 'flee';
          const away = Math.atan2(m.x - playerX, m.z - playerZ);
          m.targetX = m.x + Math.sin(away) * 18;
          m.targetZ = m.z + Math.cos(away) * 18;
          m.timer = 2.0;
        } else if (nearest && bestD < 28) {
          m.state = 'hunt';
          m.targetX = nearest.x;
          m.targetZ = nearest.z;
        } else {
          m.state = 'roam';
        }
      } else {
        let threatX = playerX;
        let threatZ = playerZ;
        let threatDist = distPlayer;
        if (m.kind === 'rabbit') {
          for (const pred of this.mammals) {
            if (pred.kind !== 'fox' && pred.kind !== 'wolf') continue;
            const d = Math.hypot(pred.x - m.x, pred.z - m.z);
            if (d < threatDist) { threatDist = d; threatX = pred.x; threatZ = pred.z; }
          }
        }
        const fleeR = m.kind === 'rabbit' ? 8.5 : 10.5;
        if (threatDist < fleeR) {
          m.state = 'flee';
          const away = Math.atan2(m.x - threatX, m.z - threatZ);
          m.targetX = Math.max(-bound, Math.min(bound, m.x + Math.sin(away) * 20));
          m.targetZ = Math.max(-bound, Math.min(bound, m.z + Math.cos(away) * 20));
          m.timer = 2.4;
        } else if (m.timer <= 0) {
          const r = hash21(elapsed + m.phase, m.x);
          if (r < 0.30) {
            const tz = Math.max(-bound, Math.min(bound, m.z + (r - 0.15) * 26));
            m.targetX = riverCenterX(tz) + (m.x >= riverCenterX(tz) ? 5.2 : -5.2);
            m.targetZ = tz;
            m.state = 'drink';
            m.timer = 7.0;
          } else if (r < 0.68) {
            m.state = 'graze';
            m.timer = 4.0 + r * 4.0;
          } else {
            m.state = 'roam';
            m.targetX = Math.max(-bound, Math.min(bound, m.x + (hash21(m.z, elapsed) - 0.5) * 24));
            m.targetZ = Math.max(-bound, Math.min(bound, m.z + (hash21(elapsed, m.x) - 0.5) * 24));
            m.timer = 5.5;
          }
        }
      }

      const dx = m.targetX - m.x;
      const dz = m.targetZ - m.z;
      const dist = Math.hypot(dx, dz);
      const maxSpd = m.kind === 'horse' ? 6.2 : (m.kind === 'deer' ? 5.2 : (m.kind === 'fox' ? 5.0 : (m.kind === 'wolf' ? 4.8 : 4.2)));
      let desiredSpd = 0;
      if (m.state === 'flee') desiredSpd = maxSpd;
      else if (m.state === 'hunt') desiredSpd = maxSpd * 0.78;
      else if ((m.state === 'roam' || m.state === 'drink') && dist > 1.2) desiredSpd = maxSpd * 0.42;

      m.speed += (desiredSpd - m.speed) * Math.min(1, dt * 6.0);
      if (m.speed > 0.15 && dist > 0.4) {
        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - m.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        m.yaw += diff * Math.min(1, dt * 5.5);

        const nx = m.x + Math.sin(m.yaw) * m.speed * dt;
        const nz = m.z + Math.cos(m.yaw) * m.speed * dt;
        if (terrainHeight(nx, nz) > WATER_LEVEL - 0.05) {
          m.x = Math.max(-bound, Math.min(bound, nx));
          m.z = Math.max(-bound, Math.min(bound, nz));
        }
        m.phase += m.speed * dt * (m.kind === 'rabbit' ? 2.6 : 1.6);
      }
    }

    for (const b of this.birds) {
      if (b.kind === 'swallow') {
        const t = elapsed * 0.95 + b.phase;
        b.x = b.homeX + Math.sin(t) * 18.0;
        b.z = b.homeZ + Math.sin(t * 2.0) * 11.0;
        b.y = terrainHeight(b.x, b.z) + 1.8 + Math.sin(t * 3.2) * 1.1;
        b.yaw = Math.atan2(Math.cos(t) * 18.0, Math.cos(t * 2.0) * 22.0);
      } else if (b.kind === 'hawk') {
        const t = elapsed * 0.22 + b.phase;
        b.x = b.homeX + Math.cos(t) * 26.0;
        b.z = b.homeZ + Math.sin(t) * 26.0;
        b.y = 26.0 + Math.sin(t * 1.5) * 3.0;
        b.yaw = Math.atan2(-Math.sin(t), Math.cos(t));
      } else {
        const dp = Math.hypot(b.x - playerX, b.z - playerZ);
        if (b.flushed <= 0 && dp < 7.5) {
          b.flushed = 3.6;
          b.yaw = Math.atan2(b.x - playerX, b.z - playerZ);
        }
        if (b.flushed > 0) {
          b.flushed -= dt;
          b.x += Math.sin(b.yaw) * 8.5 * dt;
          b.z += Math.cos(b.yaw) * 8.5 * dt;
          const arc = Math.sin((b.flushed / 3.6) * Math.PI);
          b.y = terrainHeight(b.x, b.z) + 0.35 + arc * 7.5;
        } else {
          b.y = terrainHeight(b.x, b.z) + 0.30;
        }
      }
    }

    for (const ins of this.insects) {
      if (ins.kind === 'bee' || ins.kind === 'butterfly') {
        const spd = ins.kind === 'bee' ? 3.2 : 1.4;
        const rad = ins.kind === 'bee' ? 1.1 : 2.1;
        const t = elapsed * spd + ins.phase;
        ins.x = ins.homeX + Math.cos(t) * rad;
        ins.z = ins.homeZ + Math.sin(t * 1.3) * rad;
        ins.y = terrainHeight(ins.x, ins.z) + (ins.kind === 'bee' ? 0.55 : 0.95) + Math.sin(t * 2.6) * 0.28;
      } else if (ins.kind === 'grasshopper') {
        const dp = Math.hypot(ins.x - playerX, ins.z - playerZ);
        if (!ins.leaping && dp < 3.4) {
          ins.leaping = true;
          const away = Math.atan2(ins.x - playerX, ins.z - playerZ) + (hash21(elapsed, ins.phase) - 0.5) * 0.8;
          ins.vx = Math.sin(away) * 4.4;
          ins.vz = Math.cos(away) * 4.4;
          ins.vy = 3.8;
        }
        if (ins.leaping) {
          ins.x += ins.vx * dt;
          ins.z += ins.vz * dt;
          ins.vy -= 14.0 * dt;
          ins.y += ins.vy * dt;
          const gy = terrainHeight(ins.x, ins.z) + 0.14;
          if (ins.y <= gy) {
            ins.y = gy;
            ins.leaping = false;
            ins.vy = 0;
          }
        } else {
          ins.y = terrainHeight(ins.x, ins.z) + 0.14;
        }
      } else if (ins.kind === 'firefly') {
        const t = elapsed * 0.85 + ins.phase;
        ins.x = ins.homeX + Math.sin(t) * 2.8;
        ins.z = ins.homeZ + Math.cos(t * 0.8) * 2.8;
        ins.y = terrainHeight(ins.x, ins.z) + 0.85 + Math.sin(t * 2.1) * 0.45;
      }
    }

    const isAutumnFall = seasonPhase >= 2.0 && seasonPhase <= 3.15;
    for (let i = 0; i < this.leaves.length; ++i) {
      const lf = this.leaves[i];
      if (!isAutumnFall) {
        lf.active = false;
        continue;
      }
      if (!lf.active && this.landmarks.length > 0) {
        const lm = this.landmarks[i % this.landmarks.length];
        const a = hash21(i + elapsed, 4.1) * Math.PI * 2;
        const r = Math.sqrt(hash21(i, elapsed * 0.3 + 2.2)) * lm.crownRadius;
        lf.x = lm.x + Math.cos(a) * r;
        lf.z = lm.z + Math.sin(a) * r;
        lf.y = lm.crownY + (hash21(i * 3.1, elapsed) - 0.3) * 2.2;
        lf.vy = -0.65 - hash21(i, 8.8) * 0.65;
        lf.active = true;
        if (lm.species === 'oak') {
          lf.r = 0.82; lf.g = 0.32; lf.b = 0.10;
        } else {
          lf.r = 0.94; lf.g = 0.72; lf.b = 0.14;
        }
      }
      if (lf.active) {
        lf.x += (0.8 + wind * 2.8 + Math.sin(elapsed * 2.4 + lf.phase) * 0.9) * dt;
        lf.z += (0.3 + wind * 0.9 + Math.cos(elapsed * 2.1 + lf.phase) * 0.7) * dt;
        lf.y += lf.vy * dt;
        if (lf.y <= terrainHeight(lf.x, lf.z) + 0.08) {
          lf.active = false;
        }
      }
    }

    let ptr = 0;
    const pushPt = (x: number, y: number, z: number, r: number, g: number, b: number, glyph: number, size: number) => {
      if (ptr + 10 > this.vertexData.length) return;
      this.vertexData[ptr++] = x;
      this.vertexData[ptr++] = y;
      this.vertexData[ptr++] = z;
      this.vertexData[ptr++] = r;
      this.vertexData[ptr++] = g;
      this.vertexData[ptr++] = b;
      this.vertexData[ptr++] = glyph;
      this.vertexData[ptr++] = size;
      this.vertexData[ptr++] = 0;
      this.vertexData[ptr++] = -1;
    };

    for (const m of this.mammals) {
      if (m.kind === 'wolf' && !isDuskOrNight) continue;
      const gy = terrainHeight(m.x, m.z);
      const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw);
      const hop = m.kind === 'rabbit' ? Math.abs(Math.sin(m.phase)) * 0.32 * Math.min(1, m.speed) : 0;
      const headDip = (m.state === 'graze' || m.state === 'drink') ? -0.35 : 0;
      const legSwing = Math.sin(m.phase) * 0.22 * Math.min(1, m.speed);
      const sc = m.scale;

      if (m.kind === 'deer' || m.kind === 'horse') {
        const isHorse = m.kind === 'horse';
        const cr = isHorse ? 0.46 : 0.64;
        const cg = isHorse ? 0.28 : 0.44;
        const cb = isHorse ? 0.16 : 0.26;
        const h = (isHorse ? 1.25 : 0.95) * sc;
        const len = (isHorse ? 0.72 : 0.52) * sc;
        pushPt(m.x, gy + h, m.z, cr, cg, cb, 3, 0.46 * sc);
        pushPt(m.x + sy * len * 0.6, gy + h, m.z + cy * len * 0.6, cr * 1.05, cg * 1.05, cb * 1.05, 1, 0.42 * sc);
        pushPt(m.x - sy * len * 0.6, gy + h, m.z - cy * len * 0.6, cr * 0.92, cg * 0.92, cb * 0.92, 1, 0.42 * sc);
        pushPt(m.x + sy * (len + 0.22 * sc), gy + h + (0.48 + headDip) * sc, m.z + cy * (len + 0.22 * sc), cr, cg, cb, 0, 0.34 * sc);
        if (m.kind === 'deer' && sc > 1.05) {
          pushPt(m.x + sy * (len + 0.24 * sc), gy + h + (0.82 + headDip) * sc, m.z + cy * (len + 0.24 * sc), 0.78, 0.72, 0.62, 2, 0.26);
        }
        pushPt(m.x + sy * (len * 0.55 + legSwing), gy + h * 0.42, m.z + cy * (len * 0.55 + legSwing), cr * 0.7, cg * 0.7, cb * 0.7, 7, 0.28 * sc);
        pushPt(m.x - sy * (len * 0.55 + legSwing), gy + h * 0.42, m.z - cy * (len * 0.55 + legSwing), cr * 0.7, cg * 0.7, cb * 0.7, 7, 0.28 * sc);
      } else if (m.kind === 'fox' || m.kind === 'wolf') {
        const isWolf = m.kind === 'wolf';
        const cr = isWolf ? 0.54 : 0.86;
        const cg = isWolf ? 0.56 : 0.36;
        const cb = isWolf ? 0.60 : 0.14;
        const h = (isWolf ? 0.68 : 0.46) * sc;
        pushPt(m.x, gy + h, m.z, cr, cg, cb, 3, 0.34 * sc);
        pushPt(m.x + sy * 0.36 * sc, gy + h + 0.12 * sc, m.z + cy * 0.36 * sc, cr * 1.08, cg * 1.08, cb * 1.08, 0, 0.28 * sc);
        pushPt(m.x - sy * 0.44 * sc, gy + h, m.z - cy * 0.44 * sc, isWolf ? 0.42 : 0.94, isWolf ? 0.44 : 0.92, isWolf ? 0.48 : 0.88, 10, 0.26 * sc);
      } else {
        pushPt(m.x, gy + 0.22 + hop, m.z, 0.66, 0.58, 0.48, 0, 0.24 * sc);
        pushPt(m.x - sy * 0.16, gy + 0.20 + hop, m.z - cy * 0.16, 0.95, 0.95, 0.96, 8, 0.16 * sc);
      }
    }

    for (const b of this.birds) {
      const flap = Math.sin(elapsed * (b.kind === 'hawk' ? 4.0 : 16.0) + b.phase);
      const rx = Math.cos(b.yaw), rz = -Math.sin(b.yaw);
      const span = b.kind === 'hawk' ? 0.95 : (b.kind === 'pheasant' ? 0.45 : 0.38);
      const r = b.kind === 'pheasant' ? 0.72 : (b.kind === 'hawk' ? 0.48 : 0.20);
      const g = b.kind === 'pheasant' ? 0.38 : (b.kind === 'hawk' ? 0.30 : 0.28);
      const bl = b.kind === 'pheasant' ? 0.16 : (b.kind === 'hawk' ? 0.20 : 0.44);
      pushPt(b.x, b.y, b.z, r, g, bl, b.kind === 'pheasant' && b.flushed <= 0 ? 0 : 14, b.kind === 'hawk' ? 0.42 : 0.24);
      if (b.kind !== 'pheasant' || b.flushed > 0) {
        pushPt(b.x + rx * span, b.y + flap * 0.25, b.z + rz * span, r * 0.85, g * 0.85, bl * 0.85, 10, 0.24);
        pushPt(b.x - rx * span, b.y + flap * 0.25, b.z - rz * span, r * 0.85, g * 0.85, bl * 0.85, 10, 0.24);
      }
    }

    for (const ins of this.insects) {
      if (ins.kind === 'bee') {
        if (isNight || rain > 0.35 || seasonPhase >= 2.8) continue;
        pushPt(ins.x, ins.y, ins.z, 0.98, 0.84, 0.14, 11, 0.13);
      } else if (ins.kind === 'butterfly') {
        if (isNight || rain > 0.25 || seasonPhase >= 2.7) continue;
        pushPt(ins.x, ins.y, ins.z, 0.98, 0.48, 0.08, 2, 0.20);
      } else if (ins.kind === 'grasshopper') {
        if (seasonPhase >= 2.9) continue;
        pushPt(ins.x, ins.y, ins.z, 0.46, 0.74, 0.22, 15, 0.14);
      } else if (ins.kind === 'firefly') {
        if (!isDuskOrNight || rain > 0.4 || seasonPhase >= 3.0) continue;
        const glow = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 3.8 + ins.phase), 2);
        pushPt(ins.x, ins.y, ins.z, 0.96 * glow, 0.94 * glow, 0.28 * glow, 8, 0.20 * glow + 0.08);
      }
    }

    for (const lf of this.leaves) {
      if (!lf.active) continue;
      pushPt(lf.x, lf.y, lf.z, lf.r, lf.g, lf.b, lf.glyph, 0.24);
    }

    this.vertexCount = ptr / 10;
  }
}
