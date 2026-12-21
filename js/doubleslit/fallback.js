/**
 * fallback.js - simple 2D top view used when WebGL is not available.
 * Same interface as LabView, so the rest of the page does not care which one is running.
 */
import { GEOM } from './sim.js';

export class FallbackView {
  constructor({ container, sim }) {
    this.sim = sim; this.container = container;
    this.ready = false; this.disposed = false; this.lost = false; this.isFallback = true;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'ds-canvas';
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', 'Top view of the double-slit experiment: source, barrier with two slits and detection screen.');
    container.prepend(this.canvas);
    this.g = this.canvas.getContext('2d');
    this.flash = [];
    this.tmp = { x: 0, y: 0, z: 0, size: 1, alpha: 1 };
    this.det = { A: 0, B: 0 };
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(200, this.container.clientWidth);
    this.h = Math.max(200, this.container.clientHeight);
    this.canvas.width = this.w * dpr; this.canvas.height = this.h * dpr;
    this.dpr = dpr;
  }

  // methods that only make sense in 3D are harmless here
  setView() {} setLabels() {} setTrails() {} clearTransient() { this.flash.length = 0; } setColor() {} syncStatic() {}
  pulse(side) { this.det[side < 0 ? 'A' : 'B'] = 1; }
  addHit(h) { this.flash.push({ x: h.x, life: 1 }); if (this.flash.length > 80) this.flash.shift(); }

  update(dt) {
    if (this.disposed) return;
    const g = this.g, sim = this.sim, p = sim.p, W = this.w, H = this.h;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = '#060e22'; g.fillRect(0, 0, W, H);
    // top view: horizontal axis = screen x (-6..6), vertical axis = z (source at the bottom, screen at the top)
    const pad = 36;
    const sx = (x) => W / 2 + (x * (W - 2 * pad)) / 12;
    const sy = (z) => H - pad - ((GEOM.zSrc - z) / (GEOM.zSrc - GEOM.zScr)) * (H - 2 * pad);
    const yTop = sy(GEOM.zScr), yBar = sy(0), ySrc = sy(GEOM.zSrc);
    g.strokeStyle = 'rgba(120,190,255,.25)'; g.fillStyle = '#9fd3ff'; g.font = '12px system-ui, sans-serif'; g.textAlign = 'center';
    // screen
    g.lineWidth = 6; g.strokeStyle = '#1d3b6e'; g.beginPath(); g.moveTo(sx(-6), yTop); g.lineTo(sx(6), yTop); g.stroke();
    g.fillText('Detection screen', W / 2, yTop - 10);
    // barrier with slits
    const half = (p.d * GEOM.dScale) / 2, sw = GEOM.slitW / 2;
    g.strokeStyle = '#2b4a85'; g.lineWidth = 8;
    const segs = [[-6, -half - sw], [-half + sw, half - sw], [half + sw, 6]];
    for (const [a, b] of segs) { g.beginPath(); g.moveTo(sx(a), yBar); g.lineTo(sx(b), yBar); g.stroke(); }
    g.strokeStyle = '#c2410c'; g.lineWidth = 8;
    if (!p.slitA) { g.beginPath(); g.moveTo(sx(-half - sw), yBar); g.lineTo(sx(-half + sw), yBar); g.stroke(); }
    if (!p.slitB) { g.beginPath(); g.moveTo(sx(half - sw), yBar); g.lineTo(sx(half + sw), yBar); g.stroke(); }
    g.fillStyle = '#9fd3ff'; g.fillText('Double-slit barrier', W / 2, yBar - 12);
    // detectors
    for (const k of ['A', 'B']) {
      this.det[k] = Math.max(0, this.det[k] - dt * 3);
      if (p.which) { g.strokeStyle = `rgba(255,169,77,${0.55 + 0.45 * this.det[k]})`; g.lineWidth = 3; const x = sx(k === 'A' ? -half : half); g.strokeRect(x - 12, yBar + 4, 24, 14); }
    }
    // source
    g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(sx(0), ySrc, 9, 0, 6.2832); g.fill();
    g.fillStyle = '#9fd3ff'; g.fillText('Particle source', W / 2, ySrc + 26);
    // particles
    const o = this.tmp;
    for (let i = 0; i < sim.pool; i++) {
      if (!sim.act[i]) continue;
      sim.state(i, o);
      g.globalAlpha = Math.min(1, o.alpha);
      g.fillStyle = '#e8f6ff'; g.beginPath(); g.arc(sx(o.x), sy(o.z), 2 + o.size * 1.6, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;
    for (let i = this.flash.length - 1; i >= 0; i--) {
      const f = this.flash[i]; f.life -= dt * 2.4;
      if (f.life <= 0) { this.flash.splice(i, 1); continue; }
      g.fillStyle = `rgba(255,255,255,${f.life})`; g.beginPath(); g.arc(sx(f.x), yTop, 3 + 8 * (1 - f.life), 0, 6.2832); g.fill();
    }
    this.ready = true;
  }

  dispose() { if (this.disposed) return; this.disposed = true; this.ro.disconnect(); this.canvas.remove(); }
}