/**
 * sim.js - the experiment itself, independent of any drawing code.
 *
 * Every particle is released at the source, flies to the barrier and then to the screen.
 * Its landing position is drawn ONCE from the physical probability distribution (physics.js),
 * so detections are localized events and the pattern only emerges statistically.
 *
 *   kind 0 "crisp"  one definite slit (single slit open, or which-path information recorded)
 *   kind 1 "cloud"  both paths open and indistinguishable: drawn as a spreading probability cloud
 *   kind 2 "blocked" both slits closed: stopped by the barrier
 *
 * Scene units: beam runs along -z. Source z=7, barrier z=0, screen z=-8. Screen x maps 1 mm -> 0.4 units.
 */
import { DEFAULTS, PHYS, buildCdf, sampleY, binOf } from './physics.js';

export const GEOM = Object.freeze({
  zSrc: 7, zBar: 0, zScr: -8,
  xPerMm: 0.4,       // screen: 15 mm -> 6 scene units
  dScale: 6,         // slit separation: 1 mm -> 6 scene units (drawn larger than real, not to scale)
  slitW: 0.3, slitH: 3.2, vMax: 1.45,
});
export const POOL = 900;
const F1 = GEOM.zSrc / (GEOM.zSrc - GEOM.zScr);          // fraction of the flight before the barrier
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Sim {
  constructor(rand = Math.random) {
    this.rand = rand;
    this.p = { slitA: true, slitB: true, which: false, d: DEFAULTS.d, lambda: DEFAULTS.lambda };
    this.speed = DEFAULTS.speed;
    this.oneAtATime = false;
    this.paused = false;
    this.continuous = false;
    this.queue = 0; this.acc = 0; this.gap = 0;
    this.pool = POOL;
    this.act = new Uint8Array(POOL);
    this.u = new Float32Array(POOL);
    this.T = new Float32Array(POOL);
    this.kind = new Uint8Array(POOL);
    this.side = new Int8Array(POOL);
    this.crossed = new Uint8Array(POOL);
    this.aimX = new Float32Array(POOL);
    this.yv = new Float32Array(POOL);
    this.hitX = new Float32Array(POOL);
    this.activeCount = 0;
    this.bins = new Uint32Array(PHYS.NB);
    this.hits = 0; this.blocked = 0;
    this.cb = { hit: null, slit: null, block: null, reset: null };
    this._table = null; this._cur = 0;
  }

  get m() { return 0.4 + 0.3 * this.speed; }                 // speed multiplier
  get flightTime() { return 1.8 / this.m; }                  // seconds from source to screen
  get coherent() { return this.p.slitA && this.p.slitB && !this.p.which; }
  get anyOpen() { return this.p.slitA || this.p.slitB; }
  slitX(side) { return (side * this.p.d * GEOM.dScale) / 2; }   // side -1 = slit A, +1 = slit B

  /** Change settings. Anything that changes the physics clears the screen. Returns true if it did. */
  setParams(patch) {
    let changed = false;
    for (const key of ['slitA', 'slitB', 'which', 'd', 'lambda']) {
      if (key in patch && patch[key] !== this.p[key]) { this.p[key] = patch[key]; changed = true; }
    }
    if ('speed' in patch) this.speed = patch.speed;
    if ('oneAtATime' in patch) this.oneAtATime = !!patch.oneAtATime;
    if (changed) { this._table = null; this.reset(); }
    return changed;
  }

  fire(n) { this.queue = Math.min(this.queue + n, 5000); this.acc = Math.max(this.acc, 1); }

  reset() {
    this.act.fill(0); this.activeCount = 0;
    this.queue = 0; this.acc = 0; this.gap = 0;
    this.bins.fill(0); this.hits = 0; this.blocked = 0;
    if (this.cb.reset) this.cb.reset();
  }

  _alloc() {
    for (let n = 0; n < POOL; n++) {
      const i = (this._cur + n) % POOL;
      if (!this.act[i]) { this._cur = (i + 1) % POOL; return i; }
    }
    return -1;
  }

  _spawn() {
    const i = this._alloc();
    if (i < 0) return false;
    const r = this.rand;
    const p = this.p;
    this.act[i] = 1; this.u[i] = 0; this.crossed[i] = 0; this.side[i] = 0;
    this.T[i] = this.flightTime;
    this.yv[i] = (r() * 2 - 1) * GEOM.vMax;
    if (!this.anyOpen) {
      this.kind[i] = 2;
      this.aimX[i] = this.slitX(r() < 0.5 ? -1 : 1) + (r() - 0.5) * 0.18;
      this.hitX[i] = this.aimX[i];
    } else {
      if (!this._table) this._table = buildCdf(p);
      this.hitX[i] = sampleY(this._table, r()) * GEOM.xPerMm;
      if (this.coherent) {
        this.kind[i] = 1; this.aimX[i] = 0;
      } else {
        this.kind[i] = 0;
        this.side[i] = p.slitA && p.slitB ? (r() < 0.5 ? -1 : 1) : (p.slitA ? -1 : 1);
        this.aimX[i] = this.slitX(this.side[i]);
      }
    }
    this.activeCount++;
    return true;
  }

  _kill(i) { this.act[i] = 0; this.activeCount--; }

  update(dt) {
    if (this.paused) return;
    dt = Math.min(dt, 0.05);
    if (this.queue > 0 || this.continuous) {
      if (this.oneAtATime) {
        if (this.activeCount === 0) {
          this.gap -= dt;
          if (this.gap <= 0 && this._spawn()) { if (this.queue > 0) this.queue--; this.gap = 0.12; }
        }
      } else {
        const base = 3 * this.m * this.m;
        const rate = this.queue > 0 ? Math.max(base, this.queue / 2) : base;
        this.acc = Math.min(this.acc + rate * dt, 4);
        while (this.acc >= 1 && (this.queue > 0 || this.continuous)) {
          if (!this._spawn()) break;
          this.acc -= 1;
          if (this.queue > 0) this.queue--;
        }
      }
    }
    for (let i = 0; i < POOL; i++) {
      if (!this.act[i]) continue;
      const u = this.u[i] + dt / this.T[i];
      if (!this.crossed[i] && u >= F1) {
        this.crossed[i] = 1;
        if (this.kind[i] === 2) {
          this.blocked++;
          if (this.cb.block) this.cb.block(this.aimX[i], this.yv[i], GEOM.zBar);
          this._kill(i);
          continue;
        }
        if (this.p.which && this.kind[i] === 0 && this.cb.slit) this.cb.slit(this.side[i]);
      }
      if (u >= 1) { this._land(i); continue; }
      this.u[i] = u;
    }
  }

  _land(i) {
    const xMm = this.hitX[i] / GEOM.xPerMm;
    this.bins[binOf(xMm)]++;
    this.hits++;
    if (this.cb.hit) {
      this.cb.hit({ xMm, x: this.hitX[i], y: this.yv[i], z: GEOM.zScr, kind: this.kind[i], side: this.side[i], aimX: this.aimX[i] });
    }
    this._kill(i);
  }

  /** Position, glow size multiplier and opacity of particle i (for any renderer). */
  state(i, o) {
    const u = this.u[i], yv = this.yv[i], aim = this.aimX[i], k = this.kind[i];
    if (u < F1) {
      const s = u / F1;
      o.x = aim * s; o.y = yv * s; o.z = GEOM.zSrc * (1 - s); o.size = 1; o.alpha = 1;
      return o;
    }
    const s = (u - F1) / (1 - F1);
    o.x = aim + (this.hitX[i] - aim) * s; o.y = yv; o.z = GEOM.zScr * s;
    if (k === 1) {                                   // spreading probability cloud, then collapse to a point
      const g = smooth(0, 0.75, s) * (1 - smooth(0.86, 1, s));
      o.size = 0.9 + 3.2 * g;
      o.alpha = 0.3 + 0.7 * smooth(0.86, 1, s);
    } else { o.size = 1; o.alpha = 1; }
    return o;
  }
}