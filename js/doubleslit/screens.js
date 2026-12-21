/**
 * screens.js - the detection screen (shared by the 3D scene and the 2D panel) and the probability graph.
 */
import { PHYS, intensity, theoryBins } from './physics.js';

export const SCREEN_W = 1200;
export const SCREEN_H = 460;           // 100 px per scene unit: plane is 12 x 4.6 units
const PX_PER_UNIT = SCREEN_H / 4.6;

/** Persistent canvas on which every detection is painted as a small glowing dot. */
export class DetectionScreen {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = SCREEN_W;
    this.canvas.height = SCREEN_H;
    this.ctx = this.canvas.getContext('2d');
    this.ver = 0;
    this.rgb = [90, 200, 255];
    this.clear();
  }

  setColor(rgb01) {
    const m = Math.max(rgb01[0], rgb01[1], rgb01[2], 0.001);
    this.rgb = rgb01.map((c) => Math.round(80 + 175 * (c / m)));      // keep dots bright and readable
  }

  clear() {
    const g = this.ctx;
    g.globalCompositeOperation = 'source-over';
    const bg = g.createLinearGradient(0, 0, 0, SCREEN_H);
    bg.addColorStop(0, '#071330');
    bg.addColorStop(1, '#0b1f44');
    g.fillStyle = bg;
    g.fillRect(0, 0, SCREEN_W, SCREEN_H);
    g.lineWidth = 1;
    for (let mm = -15; mm <= 15; mm += 5) {
      const x = Math.round(((mm + PHYS.YMAX) / (2 * PHYS.YMAX)) * SCREEN_W) + 0.5;
      g.strokeStyle = mm === 0 ? 'rgba(120,190,255,.30)' : 'rgba(120,190,255,.11)';
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, SCREEN_H - 34); g.stroke();
    }
    g.fillStyle = 'rgba(160,200,255,.55)';
    g.font = '600 22px system-ui, sans-serif';
    g.textBaseline = 'alphabetic';
    for (const mm of [-15, -10, -5, 0, 5, 10, 15]) {
      const x = ((mm + PHYS.YMAX) / (2 * PHYS.YMAX)) * SCREEN_W;
      g.textAlign = mm === -15 ? 'left' : mm === 15 ? 'right' : 'center';
      g.fillText(mm === 0 ? '0 mm' : `${mm > 0 ? '+' : '\u2212'}${Math.abs(mm)}`, x, SCREEN_H - 10);
    }
    this.ver++;
  }

  /** Paint one detection. xMm = position on the screen, y = height in scene units. */
  hit(xMm, y) {
    const g = this.ctx;
    const px = ((xMm + PHYS.YMAX) / (2 * PHYS.YMAX)) * SCREEN_W;
    const py = (2.3 - y) * PX_PER_UNIT;
    const [r, gr, b] = this.rgb;
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = `rgba(${r},${gr},${b},0.10)`;
    g.beginPath(); g.arc(px, py, 7, 0, 6.2832); g.fill();
    g.fillStyle = `rgba(${r},${gr},${b},0.85)`;
    g.beginPath(); g.arc(px, py, 2.4, 0, 6.2832); g.fill();
    g.globalCompositeOperation = 'source-over';
    this.ver++;
  }
}

/** Histogram of detections + theory curve + strip of predicted bright and dark fringes. */
export class Graph {
  constructor(canvas) {
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.key = '';
    this.theory = null;
    this.w = 0; this.h = 0; this.dpr = 1;
    this.resize();
  }

  resize() {
    const r = this.c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(200, Math.round(r.width));
    this.h = Math.max(120, Math.round(r.height));
    this.dpr = dpr;
    this.c.width = Math.round(this.w * dpr);
    this.c.height = Math.round(this.h * dpr);
  }

  draw({ bins, hits, p, rgb, showTheory }) {
    const g = this.g, W = this.w, H = this.h;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const key = `${p.slitA}${p.slitB}${p.which}${p.d}${p.lambda}`;
    if (key !== this.key) { this.key = key; this.theory = theoryBins(p); }
    const th = this.theory;
    const L = 36, R = 10, T = 10, strip = 14, B = 30 + strip;
    const pw = W - L - R, ph = H - T - B, nb = bins.length, bw = pw / nb;
    let maxC = 0, maxT = 0;
    for (let i = 0; i < nb; i++) { if (bins[i] > maxC) maxC = bins[i]; if (th[i] > maxT) maxT = th[i]; }
    const top = Math.max(maxC, maxT * hits, 4) * 1.12;
    const col = `${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])}`;

    g.strokeStyle = 'rgba(140,180,240,.18)'; g.fillStyle = 'rgba(160,190,240,.65)';
    g.font = '11px system-ui, sans-serif'; g.lineWidth = 1;
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let k = 0; k <= 2; k++) {
      const y = T + ph - (ph * k) / 2;
      g.beginPath(); g.moveTo(L, y + 0.5); g.lineTo(W - R, y + 0.5); g.stroke();
      g.fillText(String(Math.round((top * k) / 2)), L - 5, y);
    }
    g.save(); g.translate(11, T + ph / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText('detections', 0, 0); g.restore();

    g.fillStyle = `rgba(${col},.78)`;
    for (let i = 0; i < nb; i++) {
      if (!bins[i]) continue;
      const bh = (bins[i] / top) * ph;
      g.fillRect(L + i * bw, T + ph - bh, Math.max(1, bw - 0.6), bh);
    }
    if (showTheory && maxT > 0) {
      g.beginPath();
      for (let i = 0; i < nb; i++) {
        const x = L + (i + 0.5) * bw, y = T + ph - ((th[i] * Math.max(hits, 0.0001)) / top) * ph;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = 1.6; g.stroke();
    }
    if (!hits) {
      g.fillStyle = 'rgba(200,220,255,.55)'; g.font = '13px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText('Fire particles to build the pattern', L + pw / 2, T + ph / 2);
    }

    // strip of predicted bright and dark fringes
    const sy = T + ph + 8;
    let peak = 0;
    const samples = Math.max(60, Math.floor(pw / 2));
    const vals = new Float64Array(samples);
    for (let i = 0; i < samples; i++) { vals[i] = intensity(-PHYS.YMAX + ((i + 0.5) / samples) * 2 * PHYS.YMAX, p); if (vals[i] > peak) peak = vals[i]; }
    for (let i = 0; i < samples; i++) {
      const v = peak > 0 ? Math.pow(vals[i] / peak, 0.7) : 0;
      g.fillStyle = `rgba(${col},${(0.05 + 0.95 * v).toFixed(3)})`;
      g.fillRect(L + (i * pw) / samples, sy, pw / samples + 0.6, strip);
    }
    g.strokeStyle = 'rgba(140,180,240,.3)'; g.strokeRect(L + 0.5, sy + 0.5, pw - 1, strip - 1);

    g.fillStyle = 'rgba(160,190,240,.7)'; g.font = '11px system-ui, sans-serif'; g.textBaseline = 'alphabetic';
    for (const mm of [-15, -10, -5, 0, 5, 10, 15]) {
      const x = L + ((mm + PHYS.YMAX) / (2 * PHYS.YMAX)) * pw;
      g.textAlign = mm === -15 ? 'left' : mm === 15 ? 'right' : 'center';
      g.fillText(mm === 0 ? '0 mm' : `${mm > 0 ? '+' : '\u2212'}${Math.abs(mm)}`, x, H - 4);
    }
  }
}