/**
 * histogram.js
 * IBM-style probability bars + simulated shots.
 * Also exports small helpers (pct, barsHTML, setBars) reused by the Learn page.
 */
import { sampleShots } from '../core/measure.js';

export const pct = (p) => `${(Math.round(p * 1000) / 10).toFixed(1)}%`;

export const barsHTML = () =>
  `<div class="bars">${[0, 1].map((k) =>
    `<div class="bar bar--${k}"><span>|${k}⟩</span><div class="bar__track"><div class="bar__fill"></div></div><span class="bar__val">0%</span></div>`
  ).join('')}</div>`;

/** Fill a barsHTML() block. counts (optional) shows "512 · 50.0%". */
export function setBars(root, p0, p1, counts = null) {
  const fills = root.querySelectorAll('.bar__fill');
  const vals = root.querySelectorAll('.bar__val');
  [p0, p1].forEach((p, i) => {
    fills[i].style.width = `${p * 100}%`;
    vals[i].textContent = counts ? `${counts[i]} · ${pct(p)}` : pct(p);
  });
}

const IDLE = 'Bars show the exact probabilities. Press Run to simulate real measurements.';

export function createHistogram(root) {
  root.innerHTML = `
    <div data-part="exact">${barsHTML()}</div>
    <div class="shots-row">
      <label>Shots
        <select aria-label="Number of shots">
          <option>128</option><option selected>1024</option><option>4096</option>
        </select>
      </label>
      <button type="button" class="btn btn--primary btn--small">Run shots</button>
    </div>
    <div class="shots" data-part="shots" hidden>${barsHTML()}</div>
    <p class="note" data-part="note">${IDLE}</p>`;
  const exact = root.querySelector('[data-part="exact"]');
  const shotsBox = root.querySelector('[data-part="shots"]');
  const note = root.querySelector('[data-part="note"]');
  const select = root.querySelector('select');
  let p = { p0: 1, p1: 0 };

  root.querySelector('button').addEventListener('click', () => {
    const n = Number(select.value);
    const { counts } = sampleShots(p.p0, n);
    shotsBox.hidden = false;
    setBars(shotsBox, counts[0] / n, counts[1] / n, [counts[0], counts[1]]);
    note.textContent = `${n} shots: measured |0⟩ ${pct(counts[0] / n)} vs exact ${pct(p.p0)}. Every run is random, so run it again and compare.`;
  });

  return {
    /** live update of the exact bars (does not erase shot results) */
    set(p0, p1) { p = { p0, p1 }; setBars(exact, p0, p1); },
    /** call when the state really changed: also hides old shot results */
    reset(p0, p1) { this.set(p0, p1); shotsBox.hidden = true; note.textContent = IDLE; },
  };
}