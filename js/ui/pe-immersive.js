/** pe-immersive.js - Photoelectric lab page.
 *  1. Opened from the Experiments page (?from=experiments): full-window mode with a "Back to Experiments" bar.
 *  2. Always: keeps quiz text readable. */
import '../../css/pe-immersive.css';
import { watchContrast } from './pe-contrast.js';

function immersive() {
  document.documentElement.classList.add('pe-immersive');
  const bar = document.createElement('div');
  bar.className = 'peb';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Laboratory toolbar');
  bar.innerHTML = `
    <a class="peb-back" id="peb-back" href="experiments.html#pe-hub"><span aria-hidden="true">&larr;</span><span>Back<span class="peb-long"> to Experiments</span></span></a>
    <div class="peb-title"><b>Photoelectric Effect</b><small>3D Virtual Laboratory</small></div>
    <button type="button" class="peb-fs" id="peb-fs" hidden aria-label="Toggle full screen">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg>
      <span id="peb-fs-label">Full screen</span>
    </button>`;
  document.body.prepend(bar);

  document.getElementById('peb-back').addEventListener('click', (e) => {
    e.preventDefault();
    let fromExperiments = false;
    try { fromExperiments = /experiments\.html$/.test(new URL(document.referrer).pathname); } catch { /* no referrer */ }
    if (fromExperiments && history.length > 1) history.back();
    else location.href = 'experiments.html#pe-hub';
  });

  const fs = document.getElementById('peb-fs');
  if (document.fullscreenEnabled) {
    const label = document.getElementById('peb-fs-label');
    const sync = () => { label.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; };
    fs.hidden = false;
    fs.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => { /* blocked by the browser */ });
    });
    document.addEventListener('fullscreenchange', sync);
    sync();
  }

  // let the 3D scene re-measure itself after the layout change
  [60, 400].forEach((ms) => setTimeout(() => window.dispatchEvent(new Event('resize')), ms));
}

if (new URLSearchParams(location.search).get('from') === 'experiments') immersive();
watchContrast(document.body);