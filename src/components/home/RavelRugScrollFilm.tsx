"use client";

import { useEffect, useRef } from "react";

const RUG_W = 1200;
const RUG_H = 800;

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

// Normalized camera curves: baseScale = min(cssW / RUG_W, cssH / RUG_H)
const CAM_ZOOM_CURVE: [number, number][] = [
  [0, 2.75],
  [0.9, 2.65],
  [4.75, 2.15],
  [5.2, 2.15],
  [6.95, 2.15],
  [7.9, 2.15],
  [10.7, 0.88],
  [11.25, 0.85],
  [14.2, 0.6],
  [15, 0.59],
];

const CAM_X_CURVE: [number, number][] = [
  [0, -140],
  [0.9, -110],
  [4.75, 95],
  [5.2, 105],
  [6.95, -55],
  [7.9, -45],
  [10.7, 0],
  [11.25, 0],
  [14.2, 0],
  [15, 0],
];

const CAM_Y_CURVE: [number, number][] = [
  [0, -255],
  [0.9, -235],
  [4.75, -8],
  [5.2, 4],
  [6.95, 248],
  [7.9, 255],
  [10.7, 0],
  [11.25, 0],
  [14.2, -18],
  [15, -18],
];

const OVERLAY_TIMINGS = {
  s0: [-1, -0.5, 0.3, 0.55],
  s1: [1.4, 1.65, 2.05, 2.25],
  s2: [2.85, 3.1, 3.55, 3.75],
  s3: [4.2, 4.32, 4.55, 4.68],
  s4: [5.15, 5.5, 9, 10],
} as const;

const BALL_PATH_CTRL: [number, number][] = [
  [-520, -210],
  [-320, -295],
  [-120, -195],
  [75, -175],
  [-185, -85],
  [-245, 5],
  [-115, 38],
  [90, 95],
  [-110, 175],
  [45, 268],
  [215, 252],
  [335, 130],
  [165, 18],
  [-10, 20],
  [240, 125],
  [470, 290],
];

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const seg = (s: number, a: number, b: number) =>
  b === a ? (s >= b ? 1 : 0) : clamp((s - a) / (b - a), 0, 1);
const easeOutCubic = (k: number) => {
  const r = 1 - k;
  return 1 - r * r * r;
};

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const timeAt = makeMonotoneHermite(TIME_CURVE);
const camZoomAt = makeMonotoneHermite(CAM_ZOOM_CURVE);
const camXAt = makeMonotoneHermite(CAM_X_CURVE);
const camYAt = makeMonotoneHermite(CAM_Y_CURVE);

function buildYarnSamples(ctrl: [number, number][], steps = 220): [number, number][] {
  const out: [number, number][] = [];
  const n = ctrl.length;
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * (n - 1);
    const segIdx = Math.min(n - 2, Math.floor(u));
    const t = u - segIdx;
    const p0 = ctrl[Math.max(0, segIdx - 1)];
    const p1 = ctrl[segIdx];
    const p2 = ctrl[segIdx + 1];
    const p3 = ctrl[Math.min(n - 1, segIdx + 2)];
    const t2 = t * t;
    const t3 = t2 * t;
    // Catmull-Rom spline for lush organic yarn curves
    const x =
      0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
    const y =
      0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
    out.push([x, y]);
  }
  return out;
}

const YARN_SAMPLES = buildYarnSamples(BALL_PATH_CTRL, 240);

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function buildHerringboneFloorCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 2400;
  c.height = 1600;
  const g = c.getContext("2d");
  if (!g) return c;

  g.fillStyle = "#e8dcd2";
  g.fillRect(0, 0, c.width, c.height);

  const tones = ["#ece1d7", "#e4d5c8", "#dfcfbf", "#e9dcd0", "#d9c7b7", "#e6d8cb"];
  const plankL = 132;
  const plankW = 34;

  // Deterministic warm oak herringbone parquet
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  g.save();
  g.translate(c.width / 2, c.height / 2);
  g.rotate(Math.PI / 4);
  for (let row = -28; row < 28; row++) {
    for (let col = -28; col < 28; col++) {
      const horiz = (row + col) % 2 === 0;
      const x = col * plankW;
      const y = row * plankW;
      const w = horiz ? plankL : plankW;
      const h = horiz ? plankW : plankL;
      g.fillStyle = tones[Math.floor(rand() * tones.length)];
      g.fillRect(x, y, w, h);

      // Subtle wood grain lines
      g.strokeStyle = "rgba(130, 102, 80, 0.08)";
      g.lineWidth = 1;
      for (let k = 1; k <= 2; k++) {
        g.beginPath();
        if (horiz) {
          g.moveTo(x + 4, y + (h * k) / 3);
          g.lineTo(x + w - 4, y + (h * k) / 3 + (rand() - 0.5) * 3);
        } else {
          g.moveTo(x + (w * k) / 3, y + 4);
          g.lineTo(x + (w * k) / 3 + (rand() - 0.5) * 3, y + h - 4);
        }
        g.stroke();
      }

      // Fine bevel seam
      g.strokeStyle = "rgba(120, 95, 76, 0.16)";
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
  }
  g.restore();

  // Soft sunlit diagonal window glow across the floor
  const sun = g.createLinearGradient(0, 0, c.width, c.height);
  sun.addColorStop(0, "rgba(255, 250, 244, 0.28)");
  sun.addColorStop(0.5, "rgba(255, 248, 240, 0.04)");
  sun.addColorStop(1, "rgba(110, 86, 68, 0.12)");
  g.fillStyle = sun;
  g.fillRect(0, 0, c.width, c.height);

  return c;
}

function buildRugCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = RUG_W;
  c.height = RUG_H;
  const g = c.getContext("2d");
  if (!g) return c;

  const band1H = 266; // Cream Berber wool
  const band2H = 268; // Cobalt washable flatweave kilim
  const band3Y = band1H + band2H;
  const band3H = RUG_H - band3Y; // Arena braided jute & shaggy wool

  // ── BAND 1: Cream Berber Cable-Knit Wool ──
  const bg1 = g.createLinearGradient(0, 0, RUG_W, band1H);
  bg1.addColorStop(0, "#f5eee8");
  bg1.addColorStop(0.55, "#ede2d8");
  bg1.addColorStop(1, "#e5d7cb");
  g.fillStyle = bg1;
  g.fillRect(0, 0, RUG_W, band1H);

  // Raised cable-knit horizontal wool ridges
  for (let y = 10; y < band1H; y += 16) {
    g.strokeStyle = "rgba(176, 152, 132, 0.24)";
    g.lineWidth = 4;
    g.beginPath();
    for (let x = 0; x <= RUG_W; x += 18) {
      const wave = Math.sin(x * 0.08 + y * 0.25) * 2.2;
      if (x === 0) g.moveTo(x, y + wave);
      else g.lineTo(x, y + wave);
    }
    g.stroke();

    g.strokeStyle = "rgba(255, 252, 248, 0.65)";
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= RUG_W; x += 18) {
      const wave = Math.sin(x * 0.08 + y * 0.25) * 2.2 - 2;
      if (x === 0) g.moveTo(x, y + wave);
      else g.lineTo(x, y + wave);
    }
    g.stroke();
  }

  // Authentic Berber diamond criss-cross knots (kept subtle on top-left for H1 contrast)
  g.save();
  g.strokeStyle = "rgba(128, 102, 82, 0.24)";
  g.lineWidth = 3.5;
  g.setLineDash([7, 7]);
  const diaW = 92;
  const diaH = 74;
  for (let row = -1; row <= 4; row++) {
    for (let col = -1; col <= 14; col++) {
      const cx = col * diaW + (row % 2 === 0 ? 0 : diaW / 2);
      const cy = row * diaH + 22;
      if (cy > band1H - 8) continue;
      const alphaScale = cx < 540 && cy < 170 ? 0.35 : 1;
      g.globalAlpha = alphaScale;
      g.beginPath();
      g.moveTo(cx, cy - diaH / 2);
      g.lineTo(cx + diaW / 2, cy);
      g.lineTo(cx, cy + diaH / 2);
      g.lineTo(cx - diaW / 2, cy);
      g.closePath();
      g.stroke();
    }
  }
  g.restore();

  // Tactile wool pile loops
  let s = 101;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 600; i++) {
    const px = rand() * RUG_W;
    const py = rand() * band1H;
    g.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.45)" : "rgba(150,124,104,0.12)";
    g.beginPath();
    g.ellipse(px, py, 2 + rand() * 3, 1.2 + rand() * 2, rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  // Woven separator border (cream → cobalt)
  g.fillStyle = "#c8101a";
  g.fillRect(0, band1H - 5, RUG_W, 5);
  g.fillStyle = "#f2eae3";
  g.fillRect(0, band1H - 11, RUG_W, 6);

  // ── BAND 2: Cobalt Washable Flatweave Kilim ──
  const bg2 = g.createLinearGradient(0, band1H, RUG_W, band1H + band2H);
  bg2.addColorStop(0, "#0a2a9c");
  bg2.addColorStop(0.42, "#1236b8");
  bg2.addColorStop(0.54, "#e6dcd4");
  bg2.addColorStop(1, "#efe6de");
  g.fillStyle = bg2;
  g.fillRect(0, band1H, RUG_W, band2H);

  // Bold sculpted cobalt kilim wave silhouette on the left, clean pale cream-weave reserve on right for s1 ("Cobalto.")
  g.save();
  g.beginPath();
  g.rect(0, band1H, RUG_W, band2H);
  g.clip();
  g.fillStyle = "#082280";
  g.beginPath();
  g.moveTo(0, band1H);
  g.lineTo(610, band1H);
  g.bezierCurveTo(560, band1H + 90, 690, band1H + 175, 595, band1H + band2H);
  g.lineTo(0, band1H + band2H);
  g.closePath();
  g.fill();

  // Concentric woven cobalt waves on left half
  const waveColors = ["#153cc7", "#2c54dc", "#ece0d8", "#0a2a9c", "#1d46d0"];
  for (let w = 0; w < 5; w++) {
    g.strokeStyle = waveColors[w];
    g.lineWidth = w === 2 ? 7 : 12;
    g.beginPath();
    const baseX = 520 - w * 78;
    g.moveTo(baseX, band1H - 10);
    g.bezierCurveTo(
      baseX - 45,
      band1H + 75,
      baseX + 75,
      band1H + 190,
      baseX - 15,
      band1H + band2H + 10
    );
    g.stroke();
  }

  // Subtle geometric kilim diamonds on right reserve (low opacity so #0a2a9c headline reads razor-sharp)
  g.strokeStyle = "rgba(10, 42, 156, 0.14)";
  g.lineWidth = 2.5;
  for (let col = 7; col < 15; col++) {
    const cx = col * 86 + 15;
    const cy = band1H + 134;
    g.beginPath();
    g.moveTo(cx, cy - 88);
    g.lineTo(cx + 42, cy);
    g.lineTo(cx, cy + 88);
    g.lineTo(cx - 42, cy);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(cx, cy - 44);
    g.lineTo(cx + 21, cy);
    g.lineTo(cx, cy + 44);
    g.lineTo(cx - 21, cy);
    g.closePath();
    g.stroke();
  }

  // Crisp flatweave horizontal weft + vertical warp texture across entire band 2
  for (let y = band1H; y < band1H + band2H; y += 5) {
    g.fillStyle = y % 10 === 0 ? "rgba(255,255,255,0.06)" : "rgba(10,12,20,0.05)";
    g.fillRect(0, y, RUG_W, 2);
  }
  for (let x = 0; x < RUG_W; x += 6) {
    g.fillStyle = x % 12 === 0 ? "rgba(255,255,255,0.04)" : "rgba(10,12,20,0.04)";
    g.fillRect(x, band1H, 2, band2H);
  }

  // Deep indigo architectural corner band at lower-right for s3 ("Mira el suelo.") crisp white contrast
  const medallionGrad = g.createRadialGradient(845, 495, 20, 845, 495, 220);
  medallionGrad.addColorStop(0, "rgba(10, 42, 156, 0.25)");
  medallionGrad.addColorStop(1, "rgba(10, 42, 156, 0)");
  g.fillStyle = medallionGrad;
  g.fillRect(620, band1H, 580, band2H);
  g.restore();

  // Woven separator border (cobalt → arena jute)
  g.fillStyle = "#efe5dc";
  g.fillRect(0, band3Y - 6, RUG_W, 6);
  g.fillStyle = "#7a4a00";
  g.fillRect(0, band3Y, RUG_W, 4);

  // ── BAND 3: Arena Golden Braided Jute & Sandy Wool ──
  const bg3 = g.createLinearGradient(0, band3Y, 0, RUG_H);
  bg3.addColorStop(0, "#ebd9be");
  bg3.addColorStop(0.45, "#d8b16a");
  bg3.addColorStop(1, "#c49343");
  g.fillStyle = bg3;
  g.fillRect(0, band3Y, RUG_W, band3H);

  // Braided herringbone jute chevron rows
  const rowH = 18;
  for (let y = band3Y + 6; y < RUG_H - 6; y += rowH) {
    const isTopReserve = y < band3Y + 125;
    for (let x = 0; x < RUG_W; x += 26) {
      const alt = Math.floor(x / 26) % 2 === 0;
      g.strokeStyle = isTopReserve
        ? alt
          ? "rgba(148, 102, 34, 0.22)"
          : "rgba(255, 248, 232, 0.55)"
        : alt
          ? "rgba(122, 74, 0, 0.34)"
          : "rgba(248, 224, 176, 0.52)";
      g.lineWidth = 4.2;
      g.lineCap = "round";
      g.beginPath();
      if (alt) {
        g.moveTo(x, y);
        g.lineTo(x + 22, y + rowH * 0.68);
      } else {
        g.moveTo(x, y + rowH * 0.68);
        g.lineTo(x + 22, y);
      }
      g.stroke();
    }
  }

  // Soft pale-sand halo at left of Band 3 so ochre "Arena." reads effortlessly
  const sandHalo = g.createRadialGradient(260, band3Y + 80, 40, 260, band3Y + 80, 420);
  sandHalo.addColorStop(0, "rgba(246, 236, 220, 0.72)");
  sandHalo.addColorStop(1, "rgba(246, 236, 220, 0)");
  g.fillStyle = sandHalo;
  g.fillRect(0, band3Y, 760, band3H);

  // Subtle woven overlock binding border all around rug
  g.strokeStyle = "#d5c5b8";
  g.lineWidth = 22;
  g.strokeRect(11, 11, RUG_W - 22, RUG_H - 22);

  g.strokeStyle = "#100d0c";
  g.globalAlpha = 0.16;
  g.lineWidth = 2;
  g.strokeRect(23, 23, RUG_W - 46, RUG_H - 46);
  g.globalAlpha = 1;

  // Crimson corner artisan stitch bars
  g.strokeStyle = "#c8101a";
  g.lineWidth = 4;
  const cornerLen = 36;
  const corners: [number, number, number, number][] = [
    [11, 11, 1, 1],
    [RUG_W - 11, 11, -1, 1],
    [11, RUG_H - 11, 1, -1],
    [RUG_W - 11, RUG_H - 11, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    g.beginPath();
    g.moveTo(cx, cy + dy * cornerLen);
    g.lineTo(cx, cy);
    g.lineTo(cx + dx * cornerLen, cy);
    g.stroke();
  }

  return c;
}

function drawFringes(ctx: CanvasRenderingContext2D) {
  const fringeLen = 58;
  const step = 22;
  ctx.lineCap = "round";

  for (let y = -RUG_H / 2 + 24; y <= RUG_H / 2 - 24; y += step) {
    const sway = Math.sin(y * 0.09) * 4;
    // Left fringe
    ctx.strokeStyle = "#d5c5b7";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-RUG_W / 2 + 2, y);
    ctx.quadraticCurveTo(-RUG_W / 2 - fringeLen * 0.55, y + sway, -RUG_W / 2 - fringeLen, y + sway * 0.6);
    ctx.stroke();

    ctx.strokeStyle = "#f4ede6";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-RUG_W / 2 + 2, y - 0.8);
    ctx.quadraticCurveTo(-RUG_W / 2 - fringeLen * 0.55, y + sway - 0.8, -RUG_W / 2 - fringeLen, y + sway * 0.6);
    ctx.stroke();

    // Right fringe
    ctx.strokeStyle = "#d5c5b7";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(RUG_W / 2 - 2, y);
    ctx.quadraticCurveTo(RUG_W / 2 + fringeLen * 0.55, y - sway, RUG_W / 2 + fringeLen, y - sway * 0.5);
    ctx.stroke();

    ctx.strokeStyle = "#f4ede6";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(RUG_W / 2 - 2, y - 0.8);
    ctx.quadraticCurveTo(RUG_W / 2 + fringeLen * 0.55, y - sway - 0.8, RUG_W / 2 + fringeLen, y - sway * 0.5);
    ctx.stroke();

    // Tiny woven knot at base
    ctx.fillStyle = "#cfc0b2";
    ctx.beginPath();
    ctx.arc(-RUG_W / 2 - 3, y, 4.2, 0, Math.PI * 2);
    ctx.arc(RUG_W / 2 + 3, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawYarnBall(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);

  // Ground contact shadow
  ctx.fillStyle = "rgba(16, 13, 12, 0.24)";
  ctx.beginPath();
  ctx.ellipse(r * 0.16, r * 0.28, r * 1.05, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(rot);

  // Shaded crimson sphere
  const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.1, 0, 0, r);
  grad.addColorStop(0, "#e7363f");
  grad.addColorStop(0.58, "#c8101a");
  grad.addColorStop(1, "#7d070d");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Clip yarn strand strokes inside sphere
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = "#6a060b";
  ctx.lineWidth = Math.max(1.4, r * 0.08);
  const arcs: [number, number, number, number, number, number][] = [
    [-r, -r * 0.25, -r * 0.2, -r * 0.6, r, r * 0.05],
    [-r, r * 0.18, -r * 0.15, -r * 0.15, r, r * 0.45],
    [-r * 0.45, -r, 0, -r * 0.1, -r * 0.25, r],
    [r * 0.2, -r, r * 0.45, 0, -r * 0.05, r],
    [-r * 0.7, r * 0.55, 0, r * 0.72, r * 0.85, r * 0.22],
  ];
  for (const [x0, y0, cpx, cpy, x1, y1] of arcs) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpx, cpy, x1, y1);
    ctx.stroke();
  }

  // Subtle wool highlight strand
  ctx.strokeStyle = "rgba(255, 220, 222, 0.35)";
  ctx.lineWidth = Math.max(1.1, r * 0.055);
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, -r * 0.45);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.75, r * 0.45, -r * 0.32);
  ctx.stroke();

  ctx.restore();
}

function drawFurnitureScene(ctx: CanvasRenderingContext2D, alpha: number) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const lift = (1 - alpha) * 48;

  // ── 1. 3-Seater Linen Sofa (top edge, front legs resting +20cm ON rug) ──
  ctx.save();
  ctx.translate(0, -lift);
  const sw = 880;
  const sh = 290;
  const sx = -sw / 2;
  const sy = -RUG_H / 2 - 195;

  // Soft shadow
  ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
  roundRectPath(ctx, sx + 14, sy + 20, sw, sh, 28);
  ctx.fill();

  // Outer linen upholstery frame
  ctx.fillStyle = "#f4ede6";
  ctx.strokeStyle = "#b8a696";
  ctx.lineWidth = 3;
  roundRectPath(ctx, sx, sy, sw, sh, 26);
  ctx.fill();
  ctx.stroke();

  // Backrest bolster
  ctx.fillStyle = "#e6dad0";
  roundRectPath(ctx, sx + 48, sy + 14, sw - 96, 72, 18);
  ctx.fill();
  ctx.stroke();

  // Armrests (left & right)
  ctx.fillStyle = "#e9ddd3";
  roundRectPath(ctx, sx + 8, sy + 20, 62, sh - 34, 18);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, sx + sw - 70, sy + 20, 62, sh - 34, 18);
  ctx.fill();
  ctx.stroke();

  // 3 Seat cushions extending over the cream rug band
  const cGap = 8;
  const cW = (sw - 140 - cGap * 2) / 3;
  for (let i = 0; i < 3; i++) {
    const cx = sx + 70 + i * (cW + cGap);
    ctx.fillStyle = i === 1 ? "#f7f1ec" : "#f2e9e1";
    roundRectPath(ctx, cx, sy + 92, cW, sh - 104, 16);
    ctx.fill();
    ctx.stroke();
  }

  // Throw pillows (cobalt & terracotta/red accent)
  const drawPillow = (px: number, py: number, ang: number, fill: string, stroke: string) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = "rgba(16,13,12,0.12)";
    roundRectPath(ctx, -40, -34, 88, 76, 14);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, -44, -38, 88, 76, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawPillow(sx + 135, sy + 112, -0.22, "#0a2a9c", "#071d6b");
  drawPillow(sx + 205, sy + 104, 0.14, "#d8c7b8", "#a89280");
  drawPillow(sx + sw - 145, sy + 112, 0.25, "#c8101a", "#7d070d");
  ctx.restore();

  // ── 2. Solid Walnut Coffee Table (centered on rug) ──
  ctx.save();
  ctx.translate(0, lift * 0.6);
  const tw = 440;
  const th = 210;
  const tx = -tw / 2;
  const ty = -42;

  ctx.fillStyle = "rgba(16, 13, 12, 0.22)";
  roundRectPath(ctx, tx + 14, ty + 18, tw, th, 20);
  ctx.fill();

  const wGrad = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
  wGrad.addColorStop(0, "#755036");
  wGrad.addColorStop(0.5, "#63412b");
  wGrad.addColorStop(1, "#523522");
  ctx.fillStyle = wGrad;
  ctx.strokeStyle = "#3c2617";
  ctx.lineWidth = 3;
  roundRectPath(ctx, tx, ty, tw, th, 18);
  ctx.fill();
  ctx.stroke();

  // Wood plank grain lines
  ctx.strokeStyle = "rgba(255, 224, 192, 0.12)";
  ctx.lineWidth = 1.6;
  for (let gy = ty + 32; gy < ty + th - 16; gy += 36) {
    ctx.beginPath();
    ctx.moveTo(tx + 16, gy);
    ctx.lineTo(tx + tw - 16, gy);
    ctx.stroke();
  }

  // Open interior-design magazine
  ctx.save();
  ctx.translate(tx + 118, ty + 104);
  ctx.rotate(-0.08);
  ctx.fillStyle = "rgba(16,13,12,0.18)";
  ctx.fillRect(-56, -38, 118, 84);
  ctx.fillStyle = "#f4ede6";
  ctx.fillRect(-60, -42, 120, 84);
  ctx.strokeStyle = "#b8a89a";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-60, -42, 120, 84);
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(0, 42);
  ctx.stroke();
  ctx.fillStyle = "#0a2a9c";
  ctx.fillRect(-48, -28, 36, 44);
  ctx.fillStyle = "#d5b16a";
  ctx.fillRect(10, -28, 38, 22);
  ctx.fillStyle = "#c9b9aa";
  ctx.fillRect(10, 4, 38, 5);
  ctx.fillRect(10, 15, 28, 5);
  ctx.restore();

  // Matte cream ceramic bowl
  ctx.fillStyle = "rgba(16,13,12,0.22)";
  ctx.beginPath();
  ctx.arc(tx + 320, ty + 112, 46, 0, Math.PI * 2);
  ctx.fill();
  const bowlG = ctx.createRadialGradient(tx + 306, ty + 94, 8, tx + 314, ty + 104, 48);
  bowlG.addColorStop(0, "#fffdf9");
  bowlG.addColorStop(0.7, "#e5d8cc");
  bowlG.addColorStop(1, "#baa99a");
  ctx.fillStyle = bowlG;
  ctx.beginPath();
  ctx.arc(tx + 314, ty + 104, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b4a292";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // ── 3. Accent Bouclé Armchair (lower-left corner, front legs on rug) ──
  ctx.save();
  ctx.translate(-RUG_W / 2 - 42, RUG_H / 2 - 48 + lift * 0.4);
  ctx.rotate(0.58);
  ctx.fillStyle = "rgba(16,13,12,0.16)";
  roundRectPath(ctx, -96, -86, 206, 186, 40);
  ctx.fill();
  ctx.fillStyle = "#efe6dd";
  ctx.strokeStyle = "#b09e8e";
  ctx.lineWidth = 3;
  roundRectPath(ctx, -104, -92, 208, 184, 38);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#e0d2c5";
  roundRectPath(ctx, -78, -72, 156, 56, 22);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ── 4. Potted Olive Plant in Terracotta Planter (upper-right) ──
  ctx.save();
  ctx.translate(RUG_W / 2 + 128, -RUG_H / 2 + 18 - lift * 0.3);
  ctx.fillStyle = "rgba(16,13,12,0.16)";
  ctx.beginPath();
  ctx.arc(12, 16, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c06e48";
  ctx.strokeStyle = "#8a482b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#4d392a";
  ctx.beginPath();
  ctx.arc(0, 0, 50, 0, Math.PI * 2);
  ctx.fill();
  const leafTones = ["#526b47", "#647f56", "#455c3b", "#718c62"];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dist = 36 + (i % 3) * 14;
    ctx.save();
    ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist);
    ctx.rotate(a + 0.35);
    ctx.fillStyle = leafTones[i % leafTones.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // ── 5. Architectural Proportion Dimension Lines (300 × 200 cm) ──
  const dimAlpha = clamp((alpha - 0.35) / 0.65, 0, 1);
  if (dimAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = dimAlpha * 0.9;
    ctx.strokeStyle = "#100d0c";
    ctx.fillStyle = "#100d0c";
    ctx.lineWidth = 2.5;

    // Width callout below rug
    const dy = RUG_H / 2 + 58;
    ctx.beginPath();
    ctx.moveTo(-RUG_W / 2, dy);
    ctx.lineTo(RUG_W / 2, dy);
    ctx.moveTo(-RUG_W / 2, dy - 16);
    ctx.lineTo(-RUG_W / 2, dy + 16);
    ctx.moveTo(RUG_W / 2, dy - 16);
    ctx.lineTo(RUG_W / 2, dy + 16);
    ctx.stroke();

    // Label pill
    ctx.fillStyle = "#ece0d8";
    roundRectPath(ctx, -124, dy - 22, 248, 44, 22);
    ctx.fill();
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#100d0c";
    ctx.font = "900 24px 'Hanken Grotesk', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("300 × 200 cm", 0, dy + 1);

    // Height callout right of rug
    const dx = RUG_W / 2 + 104;
    ctx.beginPath();
    ctx.moveTo(dx, -RUG_H / 2);
    ctx.lineTo(dx, RUG_H / 2);
    ctx.moveTo(dx - 16, -RUG_H / 2);
    ctx.lineTo(dx + 16, -RUG_H / 2);
    ctx.moveTo(dx - 16, RUG_H / 2);
    ctx.lineTo(dx + 16, RUG_H / 2);
    ctx.stroke();

    // Red +20 cm sofa leg rule badge
    ctx.fillStyle = "#c8101a";
    roundRectPath(ctx, -RUG_W / 2 + 26, -RUG_H / 2 + 34, 276, 44, 22);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 20px 'Hanken Grotesk', Arial, sans-serif";
    ctx.fillText("+20 cm bajo patas delanteras", -RUG_W / 2 + 164, -RUG_H / 2 + 57);
    ctx.restore();
  }

  ctx.restore();
}

export default function RavelRugScrollFilm() {
  const topRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const railBallRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offFloor = buildHerringboneFloorCanvas();
    const offRug = buildRugCanvas();

    let cssW = 0;
    let cssH = 0;
    let stageHeight = window.innerHeight || 800;
    let railHeight = window.innerHeight * 0.34;
    let isMobile = false;
    let needsDraw = true;
    let disposed = false;

    const layout = () => {
      const rect = stage.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      stageHeight = cssH;
      isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const dprCap = isMobile ? 2 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (railRef.current) {
        railHeight = railRef.current.getBoundingClientRect().height || cssH * 0.34;
      }
      needsDraw = true;
    };

    const drawScene = (filmSec: number) => {
      ctx.fillStyle = "#ece0d8";
      ctx.fillRect(0, 0, cssW, cssH);

      const baseScale = Math.min(cssW / RUG_W, cssH / RUG_H);
      let zoom = camZoomAt(filmSec);
      const camX = camXAt(filmSec);
      let camY = camYAt(filmSec);

      if (isMobile) {
        const roomFactor = seg(filmSec, 11.2, 14.5);
        zoom = zoom * (1 - 0.14 * roomFactor) * (roomFactor > 0 ? 1.18 : 1.0);
        // Push the revealed living room comfortably below the stacked headline & CTA on phones
        camY = camY - roomFactor * 390;
      }

      const scale = baseScale * zoom;
      const furnitureAlpha = easeOutCubic(seg(filmSec, 10.6, 13.4));
      const ballP = clamp(filmSec / 13.8, 0, 1);

      ctx.save();
      ctx.translate(cssW / 2, cssH / 2);
      ctx.scale(scale, scale);
      ctx.translate(-camX, -camY);

      // 1. Warm oak herringbone parquet floor
      ctx.drawImage(offFloor, -offFloor.width / 2, -offFloor.height / 2);

      // 2. Soft drop shadow beneath the rug
      ctx.fillStyle = "rgba(16, 13, 12, 0.22)";
      ctx.fillRect(-RUG_W / 2 + 12, -RUG_H / 2 + 16, RUG_W, RUG_H);

      // 3. Artisanal cotton fringes
      drawFringes(ctx);

      // 4. Unified three-band textile rug
      ctx.drawImage(offRug, -RUG_W / 2, -RUG_H / 2);

      // 5. Continuous red yarn thread drawn behind the rolling yarn ball
      const maxIdx = Math.max(1, Math.floor(ballP * (YARN_SAMPLES.length - 1)));
      const threadW = Math.max(5.5, 9 / Math.max(0.7, Math.sqrt(zoom)));

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Drop shadow for physical thread depth
      ctx.strokeStyle = "rgba(16, 13, 12, 0.2)";
      ctx.lineWidth = threadW + 2;
      ctx.beginPath();
      for (let i = 0; i <= maxIdx; i++) {
        const [px, py] = YARN_SAMPLES[i];
        if (i === 0) ctx.moveTo(px + 2, py + 4);
        else ctx.lineTo(px + 2, py + 4);
      }
      ctx.stroke();

      // Primary crimson thread
      ctx.strokeStyle = "#c8101a";
      ctx.lineWidth = threadW;
      ctx.beginPath();
      for (let i = 0; i <= maxIdx; i++) {
        const [px, py] = YARN_SAMPLES[i];
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // 6. Architectural furniture layer fading in during the pull-back reveal
      drawFurnitureScene(ctx, furnitureAlpha);

      // 7. Rolling 3D red yarn ball leading the thread
      const [bx, by] = YARN_SAMPLES[maxIdx];
      const ballRadius = 46 - 18 * seg(filmSec, 11.2, 14.5);
      drawYarnBall(ctx, bx, by, ballRadius, filmSec * 2.2);

      ctx.restore();

      // Soft top/bottom warm paper vignette on s4 so black headlines & CTA always feel framed cleanly
      const endFade = seg(filmSec, 11.8, 14.2);
      if (endFade > 0) {
        const topV = ctx.createLinearGradient(0, 0, 0, cssH * 0.26);
        topV.addColorStop(0, `rgba(236, 224, 216, ${(0.88 * endFade).toFixed(3)})`);
        topV.addColorStop(1, "rgba(236, 224, 216, 0)");
        ctx.fillStyle = topV;
        ctx.fillRect(0, 0, cssW, cssH * 0.26);

        const botV = ctx.createLinearGradient(0, cssH * 0.78, 0, cssH);
        botV.addColorStop(0, "rgba(236, 224, 216, 0)");
        botV.addColorStop(1, `rgba(236, 224, 216, ${(0.84 * endFade).toFixed(3)})`);
        ctx.fillStyle = botV;
        ctx.fillRect(0, cssH * 0.78, cssW, cssH * 0.22);
      }
    };

    const updateOverlay = (
      el: HTMLDivElement | null,
      s: number,
      timings: readonly [number, number, number, number]
    ) => {
      if (!el) return;
      const [inFrom, inTo, outFrom, outTo] = timings;
      const visible = s >= inFrom && s <= outTo;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const lines = el.querySelectorAll<HTMLElement>(".ln > span");
      lines.forEach((span, n) => {
        const gap = (inTo - inFrom) * 0.18 * n;
        const a = easeOutCubic(seg(s, inFrom + gap, inTo + gap));
        const b = seg(s, outFrom, outTo);
        const yPct = (1 - a - b * b) * 112;
        span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
      });
      const fadeBtns = el.querySelectorAll<HTMLElement>("[data-fade-btn]");
      fadeBtns.forEach((btn) => {
        const a = easeOutCubic(seg(s, inFrom, inTo));
        const b = seg(s, outFrom, outTo);
        btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
      });
    };

    layout();
    window.addEventListener("resize", layout);
    window.addEventListener("load", layout);
    if (document.fonts?.ready) {
      document.fonts.ready.then(layout).catch(() => {});
    }

    let s = Math.max(0, window.scrollY / Math.max(1, stageHeight));
    let lastDrawnS = -1;
    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      const goal = Math.max(0, window.scrollY / Math.max(1, stageHeight));
      if (reducedMotion) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      const changed = Math.abs(s - lastDrawnS) > 0.0002;
      if ((changed || needsDraw) && s <= 7.1) {
        lastDrawnS = s;
        needsDraw = false;

        let filmSec = timeAt(clamp(s, 0, 6));
        if (reducedMotion) {
          if (s < 0.9) filmSec = 0.2;
          else if (s < 2.5) filmSec = 4.95;
          else if (s < 4) filmSec = 7.4;
          else if (s < 5) filmSec = 11.0;
          else filmSec = 14.8;
        }

        drawScene(filmSec);
        updateOverlay(s0Ref.current, s, OVERLAY_TIMINGS.s0);
        updateOverlay(s1Ref.current, s, OVERLAY_TIMINGS.s1);
        updateOverlay(s2Ref.current, s, OVERLAY_TIMINGS.s2);
        updateOverlay(s3Ref.current, s, OVERLAY_TIMINGS.s3);
        updateOverlay(s4Ref.current, s, OVERLAY_TIMINGS.s4);
      }

      if (railRef.current && railBallRef.current && railFillRef.current) {
        const p = clamp(s / 6, 0, 1);
        railBallRef.current.style.transform = `translateY(${(p * railHeight).toFixed(2)}px) rotate(${(p * 900).toFixed(1)}deg)`;
        railFillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
        railRef.current.style.opacity = s > 6.3 ? "0" : "1";
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    const dist = Math.abs(el.getBoundingClientRect().top);
    const instant = dist > window.innerHeight * 3;
    const block = targetId === "cobalt" || targetId === "world" ? "center" : "start";
    el.scrollIntoView({ behavior: instant ? "auto" : "smooth", block });
    window.history.replaceState(null, "", `#${targetId}`);
  };

  return (
    <>
      {/* Fixed right progress rail with rolling SVG yarn ball */}
      <div ref={railRef} className="rail" aria-hidden="true">
        <div className="rail-line">
          <div ref={railFillRef} className="rail-fill" />
          <div ref={railBallRef} className="rail-ball">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
              <path d="M4.5 9.5C9.5 6.5 16 7.5 20.5 11.5" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M3 14C8.5 11 15 12 21 15.5" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M8 3.5C11.5 9 11 15 7.5 20.5" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M14.5 3.5C16.5 9 16 15.5 12.5 21" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M5.5 17.5C10.5 18.5 15.5 17.5 19.5 14" stroke="#7d070d" strokeWidth="1.3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Pinned 700svh scroll-scrubbed rug & living-room textile film */}
      <div id="top" ref={topRef} className="film-section">
        <div ref={stageRef} className="stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Un ovillo de hilo rojo recorre fibras de lana crema, tejido lavable azul cobalto y yute trenzado arena hasta revelar una alfombra de salón de 200 por 300 centímetros bajo un sofá y mesa de centro"
          />

          {/* s0: Opening headline already visible at top */}
          <div id="s0" ref={s0Ref} className="say">
            <div className="say-inner">
              <h1>
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>con una hebra.</span>
                </span>
              </h1>
              <p className="sub">
                <span className="ln">
                  <span>Alfombras, medidas exactas y fibras reales para vestir cada suelo.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt washable flatweave beat */}
          <div id="s1" ref={s1Ref} className="say">
            <div className="say-inner">
              <h2 className="big">
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Tejido plano lavable en lavadora: a prueba de niños, café y mascotas.</span>
                </span>
              </p>
              <a
                href="#cobalt"
                className="more"
                data-fade-btn=""
                onClick={(e) => handleAnchor(e, "cobalt")}
              >
                Ver alfombras lavables
              </a>
            </div>
          </div>

          {/* s2: Arena golden jute & wool beat */}
          <div id="s2" ref={s2Ref} className="say">
            <div className="say-inner">
              <h2 className="big">
                <span className="ln">
                  <span>Arena.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Yute trenzado, lana natural y pelo largo para pisar descalzo.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Pull-back reveal beat */}
          <div id="s3" ref={s3Ref} className="say">
            <div className="say-inner">
              <p className="wait-word">
                <span className="ln">
                  <span>Mira el suelo.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s4: Full living-room reveal */}
          <div id="s4" ref={s4Ref} className="say">
            <h2 className="s4-head">
              <span className="ln">
                <span>Tu</span>
              </span>
              <span className="ln">
                <span>alfombra.</span>
              </span>
            </h2>
            <p className="sub s4-sub">
              <span className="ln">
                <span>Todo un salón unido por la medida y el tejido exactos.</span>
              </span>
            </p>
            <a
              href="#simulador"
              className="btn s4-cta"
              data-fade-btn=""
              onClick={(e) => handleAnchor(e, "simulador")}
            >
              Calcular mi medida
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
