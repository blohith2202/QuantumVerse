/** pe-hub.js - one "Photoelectric Effect" entry at the end of the Experiments page.
 *  Choices: Concepts | Experiment 1 (the practical from pe-lab.js) | Experiment 2 (the 3D lab page).
 *  Loaded by pe-lab.js. Nothing in the existing experiments is rewritten. */
import '../../css/pe-hub.css';

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VIEWS = ['concepts', 'exp1', 'exp2'];
let hub = null, current = null, frame = null, themeObs = null;

const DIAGRAM = `
<svg viewBox="0 0 560 250" role="img" aria-label="Set-up: light hits a metal plate, electrons travel to a collector, and a circuit with a battery and an ammeter measures the current">
  <defs><marker id="peh-ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>
  <rect x="10" y="100" width="52" height="60" rx="10" fill="rgba(245,179,1,.25)" stroke="currentColor" stroke-width="1.5"/>
  <text x="36" y="138" text-anchor="middle" style="font-size:24px">&#128161;</text>
  <text x="36" y="182" text-anchor="middle">Light source</text>
  <line x1="68" y1="115" x2="246" y2="115" stroke="#f5b301" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" marker-end="url(#peh-ar)"/>
  <line x1="68" y1="130" x2="246" y2="130" stroke="#f5b301" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" marker-end="url(#peh-ar)"/>
  <line x1="68" y1="145" x2="246" y2="145" stroke="#f5b301" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" marker-end="url(#peh-ar)"/>
  <text x="157" y="100" text-anchor="middle">Photons (E = hf)</text>
  <rect x="252" y="62" width="16" height="148" rx="3" fill="#94a3b8" stroke="currentColor" stroke-width="1.2"/>
  <text x="260" y="230" text-anchor="middle">Metal plate</text>
  <circle cx="300" cy="115" r="4.5" fill="#3b82f6"/><line x1="312" y1="115" x2="466" y2="115" stroke="#3b82f6" stroke-width="1.6" marker-end="url(#peh-ar)"/>
  <circle cx="300" cy="130" r="4.5" fill="#3b82f6"/><line x1="312" y1="130" x2="466" y2="130" stroke="#3b82f6" stroke-width="1.6" marker-end="url(#peh-ar)"/>
  <circle cx="300" cy="145" r="4.5" fill="#3b82f6"/><line x1="312" y1="145" x2="466" y2="145" stroke="#3b82f6" stroke-width="1.6" marker-end="url(#peh-ar)"/>
  <text x="385" y="100" text-anchor="middle">Electrons (e&#8315;)</text>
  <rect x="472" y="62" width="16" height="148" rx="3" fill="#60a5fa" stroke="currentColor" stroke-width="1.2"/>
  <text x="480" y="230" text-anchor="middle">Collector</text>
  <path d="M260 62V30H320M332 30H404M436 30H480V62" fill="none" stroke="currentColor" stroke-width="1.5"/>
  <line x1="320" y1="19" x2="320" y2="41" stroke="currentColor" stroke-width="2"/>
  <line x1="332" y1="24" x2="332" y2="36" stroke="currentColor" stroke-width="4"/>
  <text x="326" y="12" text-anchor="middle">Battery</text>
  <circle cx="420" cy="30" r="16" fill="none" stroke="currentColor" stroke-width="1.5"/>
  <text x="420" y="35" text-anchor="middle" style="font-weight:700">A</text>
  <text x="420" y="12" text-anchor="middle">Ammeter</text>
</svg>`;

const CONCEPTS = `
<div class="peh-concepts">
  <h3>The photoelectric effect: the basics</h3>
  <p class="peh-lead">When light of a <b>high enough frequency</b> shines on a metal, the metal gives off electrons. These electrons are called <b>photoelectrons</b>.</p>
  <figure class="peh-fig">${DIAGRAM}<figcaption>Light hits the metal plate. Electrons that escape travel to the collector, and the ammeter shows the current.</figcaption></figure>

  <h4>Key terms</h4>
  <div class="peh-terms">
    <div class="peh-term"><b>Photon</b><span>A packet of light energy. One photon has energy E = hf.</span></div>
    <div class="peh-term"><b>Work function (&phi;)</b><span>The minimum energy needed to pull one electron out of the metal. Each metal has its own value.</span></div>
    <div class="peh-term"><b>Threshold frequency (f<sub>0</sub>)</b><span>The lowest frequency that can free an electron. Below it, nothing is emitted.</span></div>
    <div class="peh-term"><b>Stopping potential (V<sub>s</sub>)</b><span>The reverse voltage that just stops the fastest electrons from reaching the collector.</span></div>
  </div>

  <h4>Einstein's explanation: four formulas</h4>
  <div class="peh-formulas">
    <div class="peh-formula"><span class="peh-eq">E = hf</span><span>Energy of one photon</span></div>
    <div class="peh-formula"><span class="peh-eq">f<sub>0</sub> = &phi; / h</span><span>Threshold frequency</span></div>
    <div class="peh-formula"><span class="peh-eq">K<sub>max</sub> = hf &minus; &phi;</span><span>Maximum energy of an electron</span></div>
    <div class="peh-formula"><span class="peh-eq">eV<sub>s</sub> = K<sub>max</sub></span><span>Stopping potential</span></div>
  </div>
  <p class="peh-consts">h = 6.626 &times; 10<sup>&minus;34</sup> J&middot;s &nbsp;&middot;&nbsp; 1 eV = 1.602 &times; 10<sup>&minus;19</sup> J</p>

  <h4>What changes what?</h4>
  <div class="peh-tablewrap"><table class="peh-table">
    <thead><tr><th>You change</th><th>Energy of each photon</th><th>Electrons per second</th><th>Max electron energy</th></tr></thead>
    <tbody>
      <tr><td>Brighter light (above f<sub>0</sub>)</td><td>Same</td><td>More</td><td>Same</td></tr>
      <tr><td>Higher frequency</td><td>Higher</td><td>Same</td><td>Higher</td></tr>
      <tr><td>Frequency below f<sub>0</sub></td><td>Too small</td><td>None</td><td>None</td></tr>
    </tbody>
  </table></div>

  <h4>Quick example</h4>
  <div class="peh-example">A photon has <b>3.0 eV</b> and the metal's work function is <b>2.0 eV</b>.<br>K<sub>max</sub> = 3.0 &minus; 2.0 = <b>1.0 eV</b>, so the stopping potential is <b>1.0 V</b>.</div>

  <h4>Why it matters</h4>
  <ul class="peh-why">
    <li>Wave theory said brighter light of any colour should eventually free electrons. Experiments showed it does not.</li>
    <li>Einstein (1905) explained this with photons, showing that light also behaves like particles. He won the 1921 Nobel Prize in Physics for this work.</li>
  </ul>

  <div class="peh-cta">
    <button type="button" class="btn btn--primary" data-peh="exp1">Try Experiment 1 &rarr;</button>
    <button type="button" class="btn btn--outline" data-peh="exp2">Try Experiment 2 &rarr;</button>
  </div>
</div>`;

const choice = (id, ico, title, sub) =>
  `<button type="button" class="peh-choice" data-peh="${id}" aria-pressed="false"><span class="peh-choice__ico" aria-hidden="true">${ico}</span><b>${title}</b><small>${sub}</small></button>`;

function build(main) {
  hub = document.createElement('section');
  hub.className = 'peh card';
  hub.id = 'pe-hub';
  hub.innerHTML = `
    <button type="button" class="peh-open" id="peh-toggle" data-peh="toggle" aria-expanded="false" aria-controls="peh-body">
      <span class="peh-open__icon" aria-hidden="true">&#9889;</span>
      <span class="peh-open__txt"><b>Photoelectric Effect</b><small>Learn the concepts and try two experiments. Tap to choose.</small></span>
      <span class="peh-open__chev" aria-hidden="true">&#9662;</span>
    </button>
    <div class="peh-body" id="peh-body" hidden>
      <div class="peh-choices">
        ${choice('concepts', '&#128214;', 'Concepts', 'Definitions, diagram and formulas in simple words')}
        ${choice('exp1', '&#128300;', 'Experiment 1', 'Quick practical: light, metal and current')}
        ${choice('exp2', '&#129514;', 'Experiment 2', '3D virtual lab with missions and a quiz')}
      </div>
      <div class="peh-views" id="peh-views">
        <div class="peh-view" id="peh-v-concepts" hidden>${CONCEPTS}</div>
        <div class="peh-view" id="peh-v-exp1" hidden><p class="peh-loading" id="peh-e1wait">Loading&hellip;</p></div>
        <div class="peh-view" id="peh-v-exp2" hidden>
          <div class="peh-vbar"><b>3D Virtual Laboratory</b><a class="peh-link" href="photoelectric.html" target="_blank" rel="noopener">Open full page &#8599;</a></div>
          <div id="peh-frame-box"></div>
        </div>
      </div>
    </div>`;
  main.appendChild(hub);
  hub.addEventListener('click', (e) => {
    const t = e.target.closest('[data-peh]');
    if (!t) return;
    const a = t.dataset.peh;
    if (a === 'toggle') ($('#peh-body').hidden ? openHub() : closeHub());
    else if (VIEWS.includes(a)) show(a);
  });
}

/* Experiment 1 is created by pe-lab.js; move it into the hub as soon as it exists. */
function adopt() {
  const sec = document.getElementById('photoelectric');
  if (!sec) return false;
  const box = $('#peh-v-exp1');
  if (!box.contains(sec)) box.appendChild(sec);
  const wait = $('#peh-e1wait');
  if (wait) wait.remove();
  return true;
}
function adoptWhenReady() {
  if (adopt()) return;
  const mo = new MutationObserver(() => { if (adopt()) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => {
    mo.disconnect();
    const wait = $('#peh-e1wait');
    if (wait) wait.textContent = 'Experiment 1 is not available right now.';
  }, 10000);
}

/* Experiment 2 runs in a frame that exists only while it is open (frees the 3D scene when you leave). */
function mountFrame() {
  const box = $('#peh-frame-box');
  box.innerHTML = '<p class="peh-loading">Loading the 3D laboratory&hellip;</p>';
  frame = document.createElement('iframe');
  frame.className = 'peh-frame';
  frame.title = 'Photoelectric Effect 3D virtual laboratory';
  frame.addEventListener('load', (e) => prepFrame(e.target));
  frame.src = 'photoelectric.html';
  box.appendChild(frame);
  themeObs = new MutationObserver(() => syncTheme(frame));
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
}
function prepFrame(fr) {
  if (!fr || fr !== frame) return;
  try {
    const d = fr.contentDocument;
    if (!d || !/photoelectric/.test(d.location.pathname)) return;
    const st = d.createElement('style');
    st.textContent = '#site-header,#site-footer,.page-head{display:none!important}body{padding-top:0!important}';
    d.head.appendChild(st);
    syncTheme(fr);
  } catch (err) { /* not same-origin: show the page as it is */ }
  fr.classList.add('is-ready');
  const wait = $('#peh-frame-box .peh-loading');
  if (wait) wait.remove();
}
function syncTheme(fr) {
  try {
    const d = fr && fr.contentDocument;
    if (!d) return;
    const t = document.documentElement.dataset.theme;
    if (t) d.documentElement.dataset.theme = t; else delete d.documentElement.dataset.theme;
  } catch (err) { /* ignore */ }
}
function destroyFrame() {
  if (themeObs) themeObs.disconnect();
  themeObs = null;
  if (frame) { const f = frame; frame = null; f.src = 'about:blank'; f.remove(); }
  const box = $('#peh-frame-box');
  if (box) box.innerHTML = '';
}

/* open / close / choose */
function go(el, instant) {
  const run = () => el.scrollIntoView({ behavior: reduce || instant ? 'auto' : 'smooth', block: 'start' });
  instant ? setTimeout(run, 350) : run();
}
function openHub(view, instant) {
  $('#peh-body').hidden = false;
  $('#peh-toggle').setAttribute('aria-expanded', 'true');
  hub.classList.add('is-open');
  if (view) show(view, instant); else go(hub, instant);
}
function closeHub() {
  destroyFrame();
  current = null;
  $('#peh-body').hidden = true;
  $('#peh-toggle').setAttribute('aria-expanded', 'false');
  hub.classList.remove('is-open');
  VIEWS.forEach((v) => { $(`#peh-v-${v}`).hidden = true; });
  hub.querySelectorAll('.peh-choice').forEach((b) => { b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false'); });
}
function show(view, instant) {
  if (current === 'exp2' && view !== 'exp2') destroyFrame();
  VIEWS.forEach((v) => { $(`#peh-v-${v}`).hidden = v !== view; });
  hub.querySelectorAll('.peh-choice').forEach((b) => {
    const on = b.dataset.peh === view;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (view === 'exp2' && current !== 'exp2') mountFrame();
  current = view;
  if (view === 'exp1') window.dispatchEvent(new Event('resize'));
  go($('#peh-views'), instant);
}

/* the "Photoelectric Effect practical" shortcut near the top of the page now opens Experiment 1 here */
function onJump(e) {
  const a = e.target.closest('a[href="#photoelectric"], .pel-jump');
  if (!a) return;
  e.preventDefault();
  e.stopPropagation();
  openHub('exp1');
}

function init() {
  const main = $('main');
  if (!main || $('#pe-hub')) return;
  build(main);
  adoptWhenReady();
  document.addEventListener('click', onJump, true);
  if (location.hash === '#photoelectric') openHub('exp1', true);
  else if (location.hash === '#pe-hub') openHub(null, true);
}
init();