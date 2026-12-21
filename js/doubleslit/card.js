/**
 * card.js - puts a "Double-Slit Experiment" card on the Experiments page without touching that page's own code.
 * It is loaded by ONE line in experiments.html:   <script type="module" src="js/doubleslit/card.js"></script>
 * The card works with any page layout: it is placed under the page heading, and put back if the page redraws itself.
 */
import '../../css/doubleslit-card.css';

const ID = 'ds-feature';
const HREF = 'doubleslit.html';

function fringes() {
  let rects = '';
  for (let i = 0; i < 33; i++) {
    const t = (i - 16) / 2.6;
    const o = (0.07 + 0.93 * Math.cos(t * 2.1) ** 2 * Math.exp(-(t * t) / 9)).toFixed(2);
    rects += `<rect x="${i * 5}" y="0" width="4" height="90" rx="1.5" fill="#38bdf8" opacity="${o}"/>`;
  }
  return `<svg viewBox="0 0 165 90" preserveAspectRatio="none" aria-hidden="true">${rects}</svg>`;
}

function build() {
  const a = document.createElement('a');
  a.id = ID;
  a.className = 'ds-feature';
  a.href = HREF;
  a.setAttribute('aria-label', 'Open the Double-Slit Experiment, an interactive 3D quantum physics laboratory');
  a.innerHTML =
    `<span class="ds-feature-art">${fringes()}</span>` +
    '<span class="ds-feature-body">' +
      '<span class="ds-feature-tag">Quantum Physics</span>' +
      '<strong>Double-Slit Experiment</strong>' +
      '<span class="ds-feature-text">Fire particles one at a time, watch an interference pattern appear, then see what which-path detection does.</span>' +
      '<span class="ds-feature-meta"><i>Beginner</i><i>5\u201310 minutes</i><i>Interactive 3D lab</i></span>' +
    '</span>' +
    '<span class="ds-feature-go">Open experiment</span>';
  return a;
}

function place() {
  if (document.getElementById(ID)) return;
  const host = document.querySelector('main') || document.body;
  const card = build();
  let anchor = host.querySelector('h1');
  while (anchor && anchor.parentElement && anchor.parentElement !== host) anchor = anchor.parentElement;
  if (anchor && anchor.parentElement === host) anchor.after(card); else host.prepend(card);
}

function start() {
  place();
  const host = document.querySelector('main') || document.body;
  new MutationObserver(() => { if (!document.getElementById(ID)) place(); }).observe(host, { childList: true, subtree: true });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();