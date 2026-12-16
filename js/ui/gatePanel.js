/**
 * gatePanel.js
 * The nine gate buttons + the angle slider for RX / RY / RZ.
 * Used by the Lab and the Experiments page.
 */
import { GATE_NAMES, isParametric } from '../core/gates.js';
import { GATES } from '../data/gateInfo.js';

export function createGatePanel(root, { onApply, allowed = null, angle = 90 } = {}) {
  let deg = angle, busy = false, allow = allowed ? new Set(allowed) : null;
  root.innerHTML = `
    <div class="gate-grid">${GATE_NAMES.map((n) =>
      `<button type="button" class="gate gate--${GATES[n].cls}" data-gate="${n}" title="${GATES[n].title}">${n}<small>${GATES[n].short}</small></button>`).join('')}
    </div>
    <div class="slider angle-row"><span>Angle for RX · RY · RZ</span>
      <input type="range" min="-360" max="360" step="5" value="${deg}" aria-label="Rotation angle in degrees"><output>${deg}°</output></div>`;
  const buttons = [...root.querySelectorAll('.gate')];
  const input = root.querySelector('input');
  const out = root.querySelector('output');

  const refresh = () => {
    buttons.forEach((b) => {
      const n = b.dataset.gate;
      b.disabled = busy || (allow !== null && !allow.has(n));
      if (isParametric(n)) b.querySelector('small').textContent = `${deg}°`;
    });
  };
  input.addEventListener('input', () => { deg = Number(input.value); out.textContent = `${deg}°`; refresh(); });
  buttons.forEach((b) => b.addEventListener('click', () => onApply(b.dataset.gate)));
  refresh();

  return {
    get angle() { return deg; },
    setBusy(v) { busy = v; refresh(); },
    setAllowed(list) { allow = list ? new Set(list) : null; refresh(); },
    select(name) { buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.gate === name)); },
  };
}