/**
 * statePanel.js
 * Shows the live numbers: θ, φ, Bloch coordinates, amplitudes and the ket.
 *   update(state, vector)  full update (after a gate)
 *   live(vector)           quick update while the animation runs
 */
import { anglesOf, formatKet, namedPoint } from '../core/qubit.js';
import { format, round } from '../core/complex.js';

const STATS = [['theta', 'θ  polar angle'], ['phi', 'φ  azimuth'], ['x', 'x'], ['y', 'y'], ['z', 'z'], ['point', 'Named point']];

export function createStatePanel(root) {
  root.innerHTML = `
    <div class="state-formula">|ψ⟩ = cos(θ/2)|0⟩ + e<sup>iφ</sup> sin(θ/2)|1⟩</div>
    <div class="state-ket" data-k="ket">1|0⟩</div>
    <div class="stats">${STATS.map(([k, l]) =>
      `<div class="stat"><span class="stat__label">${l}</span><span class="stat__value${k === 'point' ? ' stat__value--small' : ''}" data-k="${k}">–</span></div>`).join('')}
    </div>
    <p class="note">Amplitudes: α = <b data-k="alpha">1</b> &nbsp; β = <b data-k="beta">0</b></p>`;
  const q = (k) => root.querySelector(`[data-k="${k}"]`);

  function coords(v) {
    const { theta, phi } = anglesOf(v);
    q('theta').textContent = `${round(theta, 1)}°`;
    q('phi').textContent = Math.hypot(v[0], v[1]) < 1e-6 ? '—' : `${round(phi, 1)}°`;
    q('x').textContent = round(v[0], 3);
    q('y').textContent = round(v[1], 3);
    q('z').textContent = round(v[2], 3);
  }
  return {
    live: coords,
    update(state, v) {
      coords(v);
      q('ket').textContent = formatKet(state);
      q('alpha').textContent = format(state[0]);
      q('beta').textContent = format(state[1]);
      const np = namedPoint(v);
      q('point').textContent = np ? np.ket : 'general state';
    },
  };
}