/** pe-fullscreen.js - "Dive deeper" (Photoelectric Effect) opens full screen with a Back button.
 *  It only watches the existing #dv-panel from pe-deeper.js; nothing in that file is rewritten. */
const CSS = `
.pefs-lock{overflow:hidden!important}
#dv-panel.pefs{position:fixed!important;top:0;right:0;bottom:0;left:0;z-index:9000;margin:0!important;padding:78px clamp(12px,3vw,40px) 40px;overflow:auto;box-sizing:border-box;background:#fff;animation:pefs-in .3s ease both}
@keyframes pefs-in{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:none}}
.pefs-bar{position:fixed;top:0;left:0;right:0;z-index:9001;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 9px) clamp(10px,2vw,24px) 9px;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid #dbe3f3;box-shadow:0 6px 24px rgba(15,23,42,.08);animation:pefs-in .3s ease both}
.pefs-bar[hidden]{display:none}
.pefs-bar button{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:12px;border:1.5px solid rgba(37,99,235,.35);background:rgba(37,99,235,.08);color:#1d4ed8;font:inherit;font-weight:700;font-size:.95rem;line-height:1.2;cursor:pointer;text-decoration:none;transition:background .18s,color .18s,transform .18s}
.pefs-bar button:hover{background:#2563eb;border-color:#2563eb;color:#fff;transform:translateY(-1px)}
.pefs-bar button:focus-visible{outline:3px solid rgba(37,99,235,.55);outline-offset:2px}
.pefs-bar .pefs-fs{justify-self:end}
.pefs-title{display:flex;align-items:baseline;gap:10px;color:#0b1b4d;white-space:nowrap}
.pefs-title b{font-size:1.05rem}
.pefs-title small{font-size:.85rem;opacity:.65}
@media (max-width:700px){
  .pefs-bar{grid-template-columns:auto 1fr auto;gap:8px}
  .pefs-title{justify-content:center;min-width:0;overflow:hidden}
  .pefs-title small,.pefs-fs span{display:none}
  .pefs-bar button{padding:9px 12px}
}
@media (prefers-reduced-motion:reduce){#dv-panel.pefs,.pefs-bar{animation:none!important}}
`;
const style = document.createElement('style');
style.textContent = CSS;
document.head.appendChild(style);

const attached = new WeakSet();
let bar = null, current = null, home = null, pushed = false;

function syncFs() {
  if (!bar) return;
  const b = bar.querySelector('.pefs-fs');
  b.hidden = !document.fullscreenEnabled;
  b.querySelector('span').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
}
function toggleFs() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(() => {});
}
function showBar() {
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'pefs-bar';
    bar.innerHTML = `
      <button type="button" class="pefs-back" data-a="back"><span aria-hidden="true">&larr;</span> Back</button>
      <div class="pefs-title"><b>Photoelectric Effect</b><small>Dive deeper</small></div>
      <button type="button" class="pefs-fs" data-a="fs" hidden>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg>
        <span>Full screen</span>
      </button>`;
    bar.addEventListener('click', (e) => {
      const t = e.target.closest('[data-a]');
      if (!t) return;
      if (t.dataset.a === 'back') back(); else toggleFs();
    });
    document.body.appendChild(bar);
  }
  bar.hidden = false;
  syncFs();
}

/** Back = press the original toggle button, so pe-deeper.js keeps its own state and label. */
function back() {
  if (!current) return;
  const btn = document.getElementById('dv-open');
  if (btn && !current.hidden) btn.click(); else current.hidden = true;
}

function enter(panel) {
  if (current === panel) return;
  current = panel;
  home = { parent: panel.parentNode, next: panel.nextSibling };
  panel.classList.add('pefs');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Photoelectric Effect, dive deeper');
  document.documentElement.classList.add('pefs-lock');
  showBar();
  panel.scrollTop = 0;
  // if a parent (transform / filter) stops it filling the screen, move it to <body>
  requestAnimationFrame(() => {
    if (current !== panel) return;
    const r = panel.getBoundingClientRect();
    if (Math.abs(r.width - window.innerWidth) > 20 || Math.abs(r.top) > 2) document.body.appendChild(panel);
  });
  /* browser full screen only when the user presses the Full screen button */
  try { history.pushState({ pefs: 1 }, ''); pushed = true; } catch (err) { pushed = false; }
  const bb = bar.querySelector('.pefs-back');
  if (bb) bb.focus({ preventScroll: true });
  [60, 400].forEach((ms) => setTimeout(() => window.dispatchEvent(new Event('resize')), ms));
}

function leave(panel) {
  if (current !== panel) return;
  current = null;
  panel.classList.remove('pefs');
  panel.removeAttribute('role');
  panel.removeAttribute('aria-modal');
  panel.removeAttribute('aria-label');
  if (home && home.parent && panel.parentNode !== home.parent) {
    home.parent.insertBefore(panel, home.next && home.next.parentNode === home.parent ? home.next : null);
  }
  home = null;
  document.documentElement.classList.remove('pefs-lock');
  if (bar) bar.hidden = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (pushed) { pushed = false; if (history.state && history.state.pefs) history.back(); }
  [60, 400].forEach((ms) => setTimeout(() => window.dispatchEvent(new Event('resize')), ms));
}

function attach(panel) {
  if (attached.has(panel)) return;
  attached.add(panel);
  const sync = () => (panel.hidden ? leave(panel) : enter(panel));
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  if (!panel.hidden) enter(panel);
}
function scan() { const p = document.getElementById('dv-panel'); if (p) attach(p); }

new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
scan();
document.addEventListener('fullscreenchange', syncFs);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current && !document.fullscreenElement) back(); });
window.addEventListener('popstate', () => { if (current) back(); });