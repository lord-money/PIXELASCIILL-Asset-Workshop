// hMASH STUDIO — Pure-ASCII Animated Opening Intro Screen
// 1920x1080 virtual coordinate space scaled crisply to any mobile or desktop screen.
// Zero external image assets: 100% procedural vector silhouettes + live ASCII glyph matrices.

const VW = 1920;
const VH = 1080;

const ASCII_FILL_CHARS = ':;{}[]|=-~.+!i';
const MATRIX_CHARS = 'XI|:.;+T#=';
const DECODE_CHARS = 'HMASH01/:;[]{}|=-*+';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeOutExpo(t: number): number {
  const c = clamp(t, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeInOutQuad(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function hash2(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

interface MatrixCell {
  x: number;
  y: number;
  baseAlpha: number;
  seed: number;
  delay: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  glyph: string;
  color: string;
}

interface LetterDef {
  id: string;
  cx: number;
  cy: number;
  startTime: number;
  drawPath: (ctx: CanvasRenderingContext2D) => void;
}

// Exact geometric paths matching the hMASH monogram silhouette in 1920x1080 space
function pathSmallH(ctx: CanvasRenderingContext2D): void {
  const x0 = 394, x1 = 552;
  const y0 = 446, y1 = 572;
  const stem = 42;
  const barY0 = 496, barY1 = 524;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0 + stem, y0);
  ctx.lineTo(x0 + stem, barY0);
  ctx.lineTo(x1 - stem, barY0);
  ctx.lineTo(x1 - stem, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 - stem, y1);
  ctx.lineTo(x1 - stem, barY1);
  ctx.lineTo(x0 + stem, barY1);
  ctx.lineTo(x0 + stem, y1);
  ctx.lineTo(x0, y1);
  ctx.closePath();
}

function pathM(ctx: CanvasRenderingContext2D): void {
  const x0 = 584, x1 = 838;
  const y0 = 396, y1 = 572;
  const stem = 48;
  const midX = (x0 + x1) * 0.5;
  ctx.beginPath();
  ctx.moveTo(x0, y1);
  ctx.lineTo(x0, y0);
  ctx.lineTo(x0 + stem, y0);
  ctx.lineTo(midX, 492);
  ctx.lineTo(x1 - stem, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 - stem, y1);
  ctx.lineTo(x1 - stem, 466);
  ctx.lineTo(midX, 550);
  ctx.lineTo(x0 + stem, 466);
  ctx.lineTo(x0 + stem, y1);
  ctx.closePath();
}

function pathAOuter(ctx: CanvasRenderingContext2D): void {
  const cx = 988;
  const y0 = 396, y1 = 572;
  const halfW = 136;
  const legW = 52;
  ctx.beginPath();
  ctx.moveTo(cx, y0);
  ctx.lineTo(cx + halfW, y1);
  ctx.lineTo(cx + halfW - legW, y1);
  ctx.lineTo(cx, 462);
  ctx.lineTo(cx - halfW + legW, y1);
  ctx.lineTo(cx - halfW, y1);
  ctx.closePath();
}

function pathATriangle(ctx: CanvasRenderingContext2D): void {
  const cx = 988;
  ctx.beginPath();
  ctx.moveTo(cx, 498);
  ctx.lineTo(cx + 54, 572);
  ctx.lineTo(cx - 54, 572);
  ctx.closePath();
}

function pathS(ctx: CanvasRenderingContext2D): void {
  // Sleek futuristic geometric S with sharp angled terminals
  ctx.beginPath();
  ctx.moveTo(1338, 396);
  ctx.lineTo(1182, 396);
  ctx.quadraticCurveTo(1126, 396, 1126, 444);
  ctx.quadraticCurveTo(1126, 496, 1184, 496);
  ctx.lineTo(1264, 496);
  ctx.quadraticCurveTo(1284, 496, 1284, 514);
  ctx.quadraticCurveTo(1284, 532, 1264, 532);
  ctx.lineTo(1148, 532);
  ctx.lineTo(1122, 572);
  ctx.lineTo(1272, 572);
  ctx.quadraticCurveTo(1334, 572, 1334, 518);
  ctx.quadraticCurveTo(1334, 462, 1272, 462);
  ctx.lineTo(1192, 462);
  ctx.quadraticCurveTo(1174, 462, 1174, 448);
  ctx.quadraticCurveTo(1174, 434, 1192, 434);
  ctx.lineTo(1312, 434);
  ctx.closePath();
}

function pathBigH(ctx: CanvasRenderingContext2D): void {
  const x0 = 1354, x1 = 1556;
  const y0 = 396, y1 = 572;
  const stem = 48;
  const barY0 = 466, barY1 = 502;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0 + stem, y0);
  ctx.lineTo(x0 + stem, barY0);
  ctx.lineTo(x1 - stem, barY0);
  ctx.lineTo(x1 - stem, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 - stem, y1);
  ctx.lineTo(x1 - stem, barY1);
  ctx.lineTo(x0 + stem, barY1);
  ctx.lineTo(x0 + stem, y1);
  ctx.lineTo(x0, y1);
  ctx.closePath();
}

// Draw crisp four-point star reticle (✦)
function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  glow: number
): void {
  ctx.save();
  ctx.shadowColor = '#a855f7';
  ctx.shadowBlur = glow;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.quadraticCurveTo(cx + rx * 0.16, cy - ry * 0.16, cx + rx, cy);
  ctx.quadraticCurveTo(cx + rx * 0.16, cy + ry * 0.16, cx, cy + ry);
  ctx.quadraticCurveTo(cx - rx * 0.16, cy + ry * 0.16, cx - rx, cy);
  ctx.quadraticCurveTo(cx - rx * 0.16, cy - ry * 0.16, cx, cy - ry);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Draw a partial polyline by normalized progress [0..1]
function strokePartialPolyline(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  progress: number
): void {
  const p = clamp(progress, 0, 1);
  if (p <= 0 || pts.length < 2) return;

  let total = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(l);
    total += l;
  }

  let remaining = total * p;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < segLens.length; i++) {
    const l = segLens[i];
    if (remaining >= l) {
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      remaining -= l;
    } else {
      const f = remaining / Math.max(0.0001, l);
      ctx.lineTo(
        lerp(pts[i][0], pts[i + 1][0], f),
        lerp(pts[i][1], pts[i + 1][1], f)
      );
      break;
    }
  }
  ctx.stroke();
}

// Geometric squared sans-serif glyphs for "S T U D I O"
function drawStudioGlyph(
  ctx: CanvasRenderingContext2D,
  ch: string,
  cx: number,
  cy: number,
  w: number,
  h: number
): void {
  const x0 = cx - w * 0.5;
  const x1 = cx + w * 0.5;
  const y0 = cy - h * 0.5;
  const y1 = cy + h * 0.5;
  const r = 6;
  ctx.beginPath();

  switch (ch) {
    case 'S':
      ctx.moveTo(x1, y0 + r);
      ctx.lineTo(x1, y0 + 2);
      ctx.quadraticCurveTo(x1, y0, x1 - r, y0);
      ctx.lineTo(x0 + r, y0);
      ctx.quadraticCurveTo(x0, y0, x0, y0 + r);
      ctx.lineTo(x0, cy - 2);
      ctx.quadraticCurveTo(x0, cy, x0 + r, cy);
      ctx.lineTo(x1 - r, cy);
      ctx.quadraticCurveTo(x1, cy, x1, cy + r);
      ctx.lineTo(x1, y1 - r);
      ctx.quadraticCurveTo(x1, y1, x1 - r, y1);
      ctx.lineTo(x0 + r, y1);
      ctx.quadraticCurveTo(x0, y1, x0, y1 - r);
      break;
    case 'T':
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y0);
      ctx.moveTo(cx, y0);
      ctx.lineTo(cx, y1);
      break;
    case 'U':
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0, y1 - r);
      ctx.quadraticCurveTo(x0, y1, x0 + r, y1);
      ctx.lineTo(x1 - r, y1);
      ctx.quadraticCurveTo(x1, y1, x1, y1 - r);
      ctx.lineTo(x1, y0);
      break;
    case 'D':
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1 - r - 2, y0);
      ctx.quadraticCurveTo(x1, y0, x1, y0 + r + 2);
      ctx.lineTo(x1, y1 - r - 2);
      ctx.quadraticCurveTo(x1, y1, x1 - r - 2, y1);
      ctx.lineTo(x0, y1);
      ctx.closePath();
      break;
    case 'I':
      ctx.moveTo(cx, y0);
      ctx.lineTo(cx, y1);
      break;
    case 'O':
      ctx.moveTo(x0 + r, y0);
      ctx.lineTo(x1 - r, y0);
      ctx.quadraticCurveTo(x1, y0, x1, y0 + r);
      ctx.lineTo(x1, y1 - r);
      ctx.quadraticCurveTo(x1, y1, x1 - r, y1);
      ctx.lineTo(x0 + r, y1);
      ctx.quadraticCurveTo(x0, y1, x0, y1 - r);
      ctx.lineTo(x0, y0 + r);
      ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
      ctx.closePath();
      break;
  }
  ctx.stroke();
}

export class HmashStudioIntro {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private startTime = performance.now();
  private rafId = 0;
  private fullExitCycle = false;

  // Precomputed background ASCII matrix cells & offscreen crisp ASCII letter pattern
  private matrixCells: MatrixCell[] = [];
  private sparks: Spark[] = [];
  private triangleBurstFired = false;
  private slashBurstFired = false;
  private asciiFillCanvas: HTMLCanvasElement;
  private letters: LetterDef[];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;

    this.letters = [
      { id: 'h', cx: 473, cy: 509, startTime: 0.72, drawPath: pathSmallH },
      { id: 'M', cx: 711, cy: 484, startTime: 0.84, drawPath: pathM },
      { id: 'A', cx: 988, cy: 484, startTime: 0.96, drawPath: pathAOuter },
      { id: 'S', cx: 1230, cy: 484, startTime: 1.08, drawPath: pathS },
      { id: 'H', cx: 1455, cy: 484, startTime: 1.20, drawPath: pathBigH },
    ];

    this.asciiFillCanvas = this.buildAsciiFillLayer();
    this.buildBackgroundMatrix();
  }

  public setFullExitCycle(enabled: boolean): void {
    this.fullExitCycle = enabled;
    this.replay();
  }

  public isFullExitCycle(): boolean {
    return this.fullExitCycle;
  }

  public replay(): void {
    this.startTime = performance.now();
    this.sparks = [];
    this.triangleBurstFired = false;
    this.slashBurstFired = false;
  }

  public start(): void {
    const loop = (now: number) => {
      this.render(now);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  // Pre-renders the bright white monolith texture filled with dense dark monospace ASCII glyphs
  private buildAsciiFillLayer(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = 1220;
    c.height = 220;
    const g = c.getContext('2d')!;

    // Subtle cool silver-white metallic gradient matching 8304.png
    const grad = g.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#eef0f6');
    grad.addColorStop(1, '#dce0ec');
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);

    // Dense crisp dark ASCII character grid carved into the white letter bodies
    g.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';

    const stepX = 11;
    const stepY = 12;
    for (let row = 0; row * stepY < c.height + stepY; row++) {
      for (let col = 0; col * stepX < c.width + stepX; col++) {
        const h = hash2(col * 3 + 7, row * 5 + 13);
        const ch = ASCII_FILL_CHARS[Math.floor(h * ASCII_FILL_CHARS.length)];
        const shade = Math.floor(24 + h * 48);
        g.fillStyle = `rgba(${shade}, ${shade}, ${shade + 12}, ${0.58 + h * 0.30})`;
        g.fillText(ch, col * stepX + 5, row * stepY + 6);
      }
    }
    return c;
  }

  // Builds the 4 corner + top/bottom cardinal purple ASCII matrix fields matching 8304.png
  private buildBackgroundMatrix(): void {
    const cells: MatrixCell[] = [];
    const stepX = 18;
    const stepY = 18;

    for (let y = 14; y < VH - 14; y += stepY) {
      for (let x = 14; x < VW - 14; x += stepX) {
        let alpha = 0;

        // 1. Four outer corner ASCII fields
        const dxEdge = Math.min(x, VW - x);
        const dyEdge = Math.min(y, VH - y);
        if (dxEdge < 360 && dyEdge < 260) {
          const fx = clamp(1 - dxEdge / 360, 0, 1);
          const fy = clamp(1 - dyEdge / 260, 0, 1);
          alpha = Math.max(alpha, fx * fy * 0.72);
        }

        // 2. Top & bottom center delicate ASCII curtains flanking the cardinal stars
        const dxCenter = Math.abs(x - VW * 0.5);
        if (dxCenter > 76 && dxCenter < 390) {
          const centerEnv = Math.sin(((dxCenter - 76) / 314) * Math.PI);
          if (y < 190) {
            alpha = Math.max(alpha, centerEnv * (1 - y / 190) * 0.42);
          } else if (y > VH - 190) {
            alpha = Math.max(alpha, centerEnv * (1 - (VH - y) / 190) * 0.42);
          }
        }

        if (alpha > 0.05) {
          const seed = hash2(x, y);
          // Slight natural organic sparsity at outer feather edge
          if (alpha > 0.14 || seed > 0.35) {
            const distFromCenter = Math.hypot(x - VW * 0.5, y - VH * 0.5) / 1100;
            cells.push({
              x,
              y,
              baseAlpha: alpha,
              seed,
              delay: 0.18 + (1 - distFromCenter) * 0.45 + seed * 0.2,
            });
          }
        }
      }
    }
    this.matrixCells = cells;
  }

  private spawnBurst(cx: number, cy: number, count: number, color: string): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 290;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 11 + Math.random() * 9,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.55,
        glyph: MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)],
        color,
      });
    }
  }

  private render(now: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.floor(window.innerWidth * dpr));
    const ch = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }

    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, cw, ch);

    // Fit 1920x1080 composition cleanly inside any desktop or mobile viewport
    const scale = Math.min(cw / VW, ch / VH);
    const ox = (cw - VW * scale) * 0.5;
    const oy = (ch - VH * scale) * 0.5;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    let t = (now - this.startTime) * 0.001;
    if (this.fullExitCycle && t > 6.4) {
      this.replay();
      t = 0;
    }

    // Optional clean cinematic fade-out in Full Intro mode (5.2s -> 6.0s)
    let masterAlpha = 1;
    if (this.fullExitCycle && t > 5.2) {
      masterAlpha = 1 - easeInOutQuad((t - 5.2) / 0.8);
    }
    ctx.globalAlpha = masterAlpha;

    // 1. Subtle deep radial violet vignette behind wordmark
    const bgGlow = easeOutCubic((t - 0.5) / 1.4);
    if (bgGlow > 0) {
      const rad = ctx.createRadialGradient(VW * 0.5, VH * 0.48, 30, VW * 0.5, VH * 0.48, 680);
      rad.addColorStop(0, `rgba(124, 58, 237, ${0.11 * bgGlow})`);
      rad.addColorStop(0.55, `rgba(76, 29, 149, ${0.04 * bgGlow})`);
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, VW, VH);
    }

    // 2. Corner & edge purple ASCII matrix fields
    this.drawBackgroundMatrix(ctx, t);

    // 3. Outer HUD brackets, side chevrons, and 4 cardinal stars
    this.drawHudFrame(ctx, t);

    // 4. Centerpiece hMASH ASCII monoliths + violet A-triangle + razor slash cuts
    this.drawWordmark(ctx, t);

    // 5. S T U D I O subtitle + horizontal gradient divider beams
    this.drawSubtitle(ctx, t);

    // 6. Floating ASCII impact sparks
    this.updateAndDrawSparks(ctx, t);

    // 7. Initial center ignition flash line (0.00s -> 0.48s)
    if (t < 0.52) {
      const p = clamp(t / 0.48, 0, 1);
      const halfSpan = easeOutExpo(p) * 860;
      const alpha = (1 - p) * 0.92;
      ctx.save();
      const lg = ctx.createLinearGradient(VW * 0.5 - halfSpan, VH * 0.5, VW * 0.5 + halfSpan, VH * 0.5);
      lg.addColorStop(0, 'rgba(168, 85, 247, 0)');
      lg.addColorStop(0.5, `rgba(233, 213, 255, ${alpha})`);
      lg.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2.5 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.moveTo(VW * 0.5 - halfSpan, VH * 0.5);
      ctx.lineTo(VW * 0.5 + halfSpan, VH * 0.5);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBackgroundMatrix(ctx: CanvasRenderingContext2D, t: number): void {
    ctx.save();
    ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < this.matrixCells.length; i++) {
      const c = this.matrixCells[i];
      const reveal = easeOutCubic((t - c.delay) / 0.55);
      if (reveal <= 0.01) continue;

      const wave = 0.72 + 0.28 * Math.sin(t * 2.1 + c.x * 0.012 + c.y * 0.015 + c.seed * 6.28);
      const a = c.baseAlpha * reveal * wave;

      // Subtle living glyph flicker on ~12% of cells
      const tick = c.seed > 0.88 ? Math.floor(t * 4 + c.seed * 20) : 0;
      const idx = Math.floor((c.seed * 97 + tick) % MATRIX_CHARS.length);
      ctx.fillStyle = `rgba(147, 74, 232, ${a.toFixed(3)})`;
      ctx.fillText(MATRIX_CHARS[idx], c.x, c.y);
    }
    ctx.restore();
  }

  private drawHudFrame(ctx: CanvasRenderingContext2D, t: number): void {
    const bracketP = easeOutExpo((t - 0.14) / 0.85);
    const chevronP = easeOutCubic((t - 0.32) / 0.75);
    const starP = easeOutExpo((t - 0.22) / 0.65);

    ctx.save();
    ctx.strokeStyle = '#9b51e0';
    ctx.shadowColor = 'rgba(168, 85, 247, 0.75)';
    ctx.shadowBlur = 10;
    ctx.lineCap = 'square';

    // Top-left & Top-right corner brackets
    ctx.lineWidth = 2.2;
    strokePartialPolyline(ctx, [[0, 74], [90, 74], [134, 30], [454, 30]], bracketP);
    strokePartialPolyline(ctx, [[VW, 74], [VW - 90, 74], [VW - 134, 30], [VW - 454, 30]], bracketP);

    // Bottom-left & Bottom-right corner brackets
    strokePartialPolyline(ctx, [[0, 938], [88, 938], [132, 982], [548, 982]], bracketP);
    strokePartialPolyline(ctx, [[VW, 938], [VW - 88, 938], [VW - 132, 982], [VW - 548, 982]], bracketP);

    // Secondary lower edge trim lines
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(155, 81, 224, 0.68)';
    strokePartialPolyline(ctx, [[0, 998], [116, 998], [154, 1034], [430, 1034]], bracketP);
    strokePartialPolyline(ctx, [[VW, 998], [VW - 116, 998], [VW - 154, 1034], [VW - 430, 1034]], bracketP);

    // Inner thin purple horizontal accent line along very bottom
    strokePartialPolyline(ctx, [[586, 1052], [798, 1052]], chevronP);
    strokePartialPolyline(ctx, [[VW - 586, 1052], [VW - 798, 1052]], chevronP);

    // Solid corner notch accent bars
    if (bracketP > 0.25) {
      const barA = clamp((bracketP - 0.25) / 0.45, 0, 1);
      ctx.fillStyle = `rgba(147, 51, 234, ${0.86 * barA})`;
      const drawBar = (pts: [number, number][]) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
        ctx.fill();
      };
      // Top-left & top-right
      drawBar([[0, 96], [88, 96], [76, 112], [0, 112]]);
      drawBar([[VW, 96], [VW - 88, 96], [VW - 76, 112], [VW, 112]]);
      // Bottom-left & bottom-right
      drawBar([[0, 898], [76, 898], [88, 914], [0, 914]]);
      drawBar([[VW, 898], [VW - 76, 898], [VW - 88, 914], [VW, 914]]);
    }

    // Angled left & right cyber side chevrons (dashed + ASCII micro-ticks)
    ctx.setLineDash([10, 7]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
    strokePartialPolyline(ctx, [[0, 412], [130, 282], [224, 282]], chevronP);
    strokePartialPolyline(ctx, [[0, 608], [130, 738], [202, 738], [252, 788]], chevronP);
    strokePartialPolyline(ctx, [[VW, 412], [VW - 130, 282], [VW - 224, 282]], chevronP);
    strokePartialPolyline(ctx, [[VW, 608], [VW - 130, 738], [VW - 202, 738], [VW - 252, 788]], chevronP);
    ctx.setLineDash([]);

    // 4 Cardinal Star Beams & ✦ Stars
    const pulse = 1 + 0.08 * Math.sin(t * 2.8);
    if (starP > 0.02) {
      // Top beam + star
      const topY = lerp(VH * 0.5, 82, starP);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(VW * 0.5, 0);
      ctx.lineTo(VW * 0.5, 178 * starP);
      ctx.stroke();
      drawFourPointStar(ctx, VW * 0.5, topY, 24 * starP * pulse, 46 * starP * pulse, '#9333ea', 16);
      drawFourPointStar(ctx, VW * 0.5, topY, 10 * starP, 20 * starP, '#d8b4fe', 8);

      // Bottom beam + star
      const botY = lerp(VH * 0.5, 968, starP);
      ctx.beginPath();
      ctx.moveTo(VW * 0.5, VH);
      ctx.lineTo(VW * 0.5, VH - 200 * starP);
      ctx.stroke();
      drawFourPointStar(ctx, VW * 0.5, botY, 24 * starP * pulse, 46 * starP * pulse, '#9333ea', 16);
      drawFourPointStar(ctx, VW * 0.5, botY, 10 * starP, 20 * starP, '#d8b4fe', 8);

      // Left & Right dashed horizontal reticles + stars
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.70)';
      ctx.beginPath();
      ctx.moveTo(0, 510);
      ctx.lineTo(240 * starP, 510);
      ctx.moveTo(VW, 510);
      ctx.lineTo(VW - 240 * starP, 510);
      ctx.stroke();
      ctx.setLineDash([]);

      const leftX = lerp(VW * 0.5, 122, starP);
      const rightX = lerp(VW * 0.5, VW - 122, starP);
      drawFourPointStar(ctx, leftX, 510, 20 * starP * pulse, 20 * starP * pulse, '#9333ea', 14);
      drawFourPointStar(ctx, leftX, 510, 8 * starP, 8 * starP, '#e9d5ff', 6);
      drawFourPointStar(ctx, rightX, 510, 20 * starP * pulse, 20 * starP * pulse, '#9333ea', 14);
      drawFourPointStar(ctx, rightX, 510, 8 * starP, 8 * starP, '#e9d5ff', 6);
    }

    ctx.restore();
  }

  private drawWordmark(ctx: CanvasRenderingContext2D, t: number): void {
    // 1. Draw each of the 5 monolithic ASCII letters with staggered cyber-materialize
    for (let i = 0; i < this.letters.length; i++) {
      const L = this.letters[i];
      const dt = t - L.startTime;
      if (dt < 0) continue;

      const p = easeOutExpo(dt / 0.52);
      const settle = easeOutCubic(dt / 0.45);
      const yOffset = (1 - p) * 26;
      const scaleY = 0.88 + 0.12 * p;

      ctx.save();
      ctx.translate(L.cx, L.cy + yOffset);
      ctx.scale(1, scaleY);
      ctx.translate(-L.cx, -L.cy);

      // Subtle purple chromatic edge energy during & after lock-in
      const edgeGlow = dt < 0.55 ? 24 * (1 - dt / 0.55) + 8 : 8 + 4 * Math.sin(t * 2.2 + i);
      ctx.save();
      L.drawPath(ctx);
      ctx.shadowColor = 'rgba(139, 92, 246, 0.72)';
      ctx.shadowBlur = edgeGlow;
      ctx.fillStyle = `rgba(139, 92, 246, ${0.28 * settle})`;
      ctx.fill();
      ctx.restore();

      // Clip to exact letter silhouette & fill with the dense white+ASCII monolith texture
      ctx.save();
      L.drawPath(ctx);
      ctx.clip();

      ctx.globalAlpha *= clamp(settle * 1.15, 0, 1);
      ctx.drawImage(this.asciiFillCanvas, 370, 380);

      // Live ASCII decode scramble overlay during the first 0.35s of each letter's entry
      if (dt < 0.38) {
        const scrambleA = 1 - dt / 0.38;
        ctx.fillStyle = `rgba(139, 92, 246, ${0.35 * scrambleA})`;
        ctx.fillRect(L.cx - 160, L.cy - 110, 320, 220);
        ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * scrambleA})`;
        const tick = Math.floor(t * 28);
        for (let gy = L.cy - 92; gy <= L.cy + 92; gy += 16) {
          for (let gx = L.cx - 128; gx <= L.cx + 128; gx += 16) {
            const idx = Math.floor(hash2(gx + tick, gy) * DECODE_CHARS.length);
            ctx.fillText(DECODE_CHARS[idx], gx, gy);
          }
        }
      }

      // Diagonal specular metallic sheen sweeping across the entire wordmark (2.4s -> 3.6s, repeats subtly)
      const sheenCycle = (t - 2.35) % 4.8;
      if (t > 2.35 && sheenCycle >= 0 && sheenCycle < 1.15) {
        const sx = lerp(260, 1740, easeInOutQuad(sheenCycle / 1.15));
        const sheenGrad = ctx.createLinearGradient(sx - 120, 380, sx + 120, 580);
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.42)');
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(360, 380, 1240, 210);
      }

      ctx.restore();
      ctx.restore();
    }

    // 2. Signature Razor-Sharp Cyber Slash Cuts across M and S (matching 8304.png)
    if (t > 1.38) {
      const slashP = easeOutExpo((t - 1.38) / 0.22);
      if (!this.slashBurstFired) {
        this.slashBurstFired = true;
        this.spawnBurst(620, 434, 10, '#c084fc');
        this.spawnBurst(822, 412, 10, '#c084fc');
      }

      ctx.save();
      ctx.fillStyle = '#000000';
      const drawSlash = (x0: number, y0: number, x1: number, y1: number, w: number) => {
        const ex = lerp(x0, x1, slashP);
        const ey = lerp(y0, y1, slashP);
        const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI * 0.5;
        const nx = Math.cos(ang) * w;
        const ny = Math.sin(ang) * w;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo((x0 + ex) * 0.5 + nx, (y0 + ey) * 0.5 + ny);
        ctx.lineTo(ex, ey);
        ctx.lineTo((x0 + ex) * 0.5 - nx, (y0 + ey) * 0.5 - ny);
        ctx.closePath();
        ctx.fill();

        // Fleeting bright electric-violet cut flash
        if (t < 1.82) {
          const flash = clamp(1 - (t - 1.38) / 0.44, 0, 1);
          ctx.strokeStyle = `rgba(216, 180, 254, ${flash * 0.9})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      };

      // Upper-left slash on M
      drawSlash(574, 404, 658, 464, 5.5);
      // Upper-right slash on M
      drawSlash(850, 386, 782, 446, 5.5);
      // Subtle top-right slash on S
      drawSlash(1346, 404, 1298, 438, 3.6);
      ctx.restore();
    }

    // 3. Signature Electric-Violet Triangle nestled inside 'A'
    if (t > 1.30) {
      const tp = easeOutExpo((t - 1.30) / 0.42);
      if (!this.triangleBurstFired) {
        this.triangleBurstFired = true;
        this.spawnBurst(988, 542, 22, '#a855f7');
      }

      ctx.save();
      ctx.translate(988, 544);
      ctx.scale(tp, tp);
      ctx.translate(-988, -544);

      const pulse = 0.92 + 0.08 * Math.sin(t * 3.2);
      ctx.shadowColor = '#9333ea';
      ctx.shadowBlur = 18 * pulse;

      pathATriangle(ctx);
      const tGrad = ctx.createLinearGradient(988, 498, 988, 572);
      tGrad.addColorStop(0, '#9333ea');
      tGrad.addColorStop(1, '#6d28d9');
      ctx.fillStyle = tGrad;
      ctx.fill();

      // Subtle dark-violet ASCII texture inside the purple triangle
      ctx.clip();
      ctx.shadowBlur = 0;
      ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = 'rgba(20, 8, 42, 0.55)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let py = 504; py <= 570; py += 11) {
        for (let px = 934; px <= 1042; px += 11) {
          const h = hash2(px, py);
          ctx.fillText(ASCII_FILL_CHARS[Math.floor(h * ASCII_FILL_CHARS.length)], px, py);
        }
      }
      ctx.restore();

      // Crisp expanding violet shockwave ring when the triangle ignites
      if (t < 2.05) {
        const rp = clamp((t - 1.30) / 0.75, 0, 1);
        const rad = 18 + easeOutExpo(rp) * 190;
        ctx.save();
        ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - rp) * 0.55})`;
        ctx.lineWidth = 2.2 * (1 - rp * 0.6);
        ctx.beginPath();
        ctx.arc(988, 542, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private drawSubtitle(ctx: CanvasRenderingContext2D, t: number): void {
    const subStart = 1.65;
    if (t < subStart) return;

    const lineP = easeOutExpo((t - subStart) / 0.68);
    const y = 638;

    // Horizontal electric-violet gradient divider lines flanking STUDIO
    ctx.save();
    ctx.lineWidth = 2.0;

    // Left divider: expands outward from x=625 -> x=270
    const leftEnd = lerp(625, 270, lineP);
    const lGrad = ctx.createLinearGradient(leftEnd, y, 625, y);
    lGrad.addColorStop(0, 'rgba(139, 92, 246, 0)');
    lGrad.addColorStop(0.7, 'rgba(147, 51, 234, 0.72)');
    lGrad.addColorStop(1, 'rgba(192, 132, 252, 0.95)');
    ctx.strokeStyle = lGrad;
    ctx.beginPath();
    ctx.moveTo(leftEnd, y);
    ctx.lineTo(625, y);
    ctx.stroke();

    // Right divider: expands outward from x=1295 -> x=1650
    const rightEnd = lerp(1295, 1650, lineP);
    const rGrad = ctx.createLinearGradient(1295, y, rightEnd, y);
    rGrad.addColorStop(0, 'rgba(192, 132, 252, 0.95)');
    rGrad.addColorStop(0.3, 'rgba(147, 51, 234, 0.72)');
    rGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.strokeStyle = rGrad;
    ctx.beginPath();
    ctx.moveTo(1295, y);
    ctx.lineTo(rightEnd, y);
    ctx.stroke();
    ctx.restore();

    // Wide-tracked geometric "S  T  U  D  I  O"
    const word = 'STUDIO';
    const startX = 690;
    const stepX = 108;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5.2;

    for (let i = 0; i < word.length; i++) {
      const lt = t - (subStart + 0.14 + i * 0.085);
      if (lt < 0) continue;
      const lp = easeOutCubic(lt / 0.34);
      const gx = startX + i * stepX;

      if (lt < 0.20) {
        // Brief ASCII scramble decode before locking into the crisp geometric letter
        const idx = Math.floor(hash2(i * 19, Math.floor(t * 32)) * DECODE_CHARS.length);
        ctx.font = '700 32px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = `rgba(192, 132, 252, ${0.9 * lp})`;
        ctx.fillText(DECODE_CHARS[idx], gx, y);
      } else {
        ctx.strokeStyle = `rgba(248, 250, 252, ${lp})`;
        ctx.shadowColor = 'rgba(168, 85, 247, 0.45)';
        ctx.shadowBlur = 8;
        drawStudioGlyph(ctx, word[i], gx, y, 30, 34);
      }
    }
    ctx.restore();
  }

  private updateAndDrawSparks(ctx: CanvasRenderingContext2D, _t: number): void {
    if (this.sparks.length === 0) return;
    const dt = 1 / 60;

    ctx.save();
    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;

      const alpha = 1 - s.life / s.maxLife;
      ctx.fillStyle = s.color;
      ctx.globalAlpha *= alpha;
      ctx.fillText(s.glyph, s.x, s.y);
      ctx.globalAlpha /= Math.max(0.001, alpha);
    }
    ctx.restore();
  }
}
