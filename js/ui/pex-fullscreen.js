/* pex-fullscreen.js - full-screen "Dive deeper" with a Back button, in-page 3D lab, and text-visibility fixes. */
const $ = (s, r = document) => r.querySelector(s);
const onPhoto = /photoelectric\.html/i.test(location.pathname);
const embedded = window.self !== window.top || /embed=1/.test(location.search);

const css = document.createElement('style');
css.textContent = [
  '.pxf{position:fixed;inset:0;z-index:3000;background:#fff;overflow:auto;display:flex;flex-direction:column;animation:pxf-in .3s ease both}',
  '.pxf-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:14px;padding:12px clamp(12px,3vw,28px);background:#0b1b4a;color:#fff;box-shadow:0 6px 20px rgba(11,27,74,.25)}',
  '.pxf-back{cursor:pointer;font:inherit;font-weight:800;padding:10px 18px;border-radius:12px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.4)}',
  '.pxf-back:hover{background:rgba(255,255,255,.24)}',
  '.pxf-title{flex:1;text-align:center;font-weight:800;font-size:1.05rem}',
  '.pxf-hint{font-size:.8rem;color:#bcd0ff}',
  '.pxf-body{flex:1;width:100%;max-width:1240px;margin:0 auto;padding:clamp(14px,3vw,28px)}',
  '.pxf-body.frame{max-width:none;padding:0;display:flex}',
  '.pxf-frame{flex:1;width:100%;border:0;min-height:calc(100vh - 68px)}',
  '@keyframes pxf-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
  'body.pxf-lock{overflow:hidden}',
  /* make the two status pills and the tooltip readable on the dark 3D stage */
  '.pe-hud span,.pe-hud span *{color:#e6efff!important}',
  '.pe-hud span{background:rgba(8,20,50,.9)!important;border:1px solid rgba(120,170,255,.5)!important}',
  '.pe-tip{color:#e6efff!important;background:rgba(8,20,50,.96)!important}',
].join('\n');
if (onPhoto && embedded) css.textContent += '\n#site-header,#site-footer,.page-head{display:none!important}\nmain{padding-top:0!important;padding-bottom:0!important}\nbody{background:transparent!important}';
document.head.appendChild(css);

/* ---------- inside the lab page: hide its own Back / Full screen bar when it is shown in a frame ---------- */
function hideBar() {
  const els = [...document.querySelectorAll('button,a')];
  const back = els.find((e) => /^\W*back\W*$/i.test(e.textContent.trim()));
  const full = els.find((e) => /full\s*screen/i.test(e.textContent));
  if (!back || !full) return;
  let n = back;
  while (n.parentElement && !n.parentElement.contains(full)) n = n.parentElement;
  const bar = n.parentElement;
  if (bar && bar !== document.body && bar !== document.documentElement) bar.style.setProperty('display', 'none', 'important');
}
if (onPhoto && embedded) {
  let t = 0;
  new MutationObserver(() => { if (!t) t = requestAnimationFrame(() => { t = 0; hideBar(); }); }).observe(document.body, { childList: true, subtree: true });
  hideBar();
}

/* ---------- full-screen overlay with a Back button ---------- */
let ov = null, onClose = null, pushed = false;
function openOverlay(title, fill, closing) {
  if (ov) return;
  ov = document.createElement('div');
  ov.className = 'pxf'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = '<div class="pxf-bar"><button type="button" class="pxf-back">&larr; Back</button><div class="pxf-title"></div><span class="pxf-hint">Esc to go back</span></div><div class="pxf-body"></div>';
  $('.pxf-title', ov).textContent = title;
  fill($('.pxf-body', ov));
  document.body.appendChild(ov);
  document.body.classList.add('pxf-lock');
  onClose = closing;
  try { history.pushState({ pxf: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
  $('.pxf-back', ov).addEventListener('click', goBack);
  setTimeout(() => window.dispatchEvent(new Event('resize')), 80);
}
function closeOverlay() {
  if (!ov) return;
  const fn = onClose;
  ov.remove(); ov = null; onClose = null;
  document.body.classList.remove('pxf-lock');
  if (fn) fn();
  window.dispatchEvent(new Event('resize'));
}
function goBack() { if (pushed) { pushed = false; history.back(); } else closeOverlay(); }
window.addEventListener('popstate', () => { pushed = false; closeOverlay(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov) goBack(); });

/* ---------- "Dive deeper" opens full screen ---------- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('#dv-open');
  if (!btn || ov) return;
  const panel = $('#dv-panel');
  if (!panel || panel.hidden) return;
  const home = panel.parentElement, next = panel.nextSibling;
  openOverlay('Photoelectric Effect: Dive deeper', (body) => { body.appendChild(panel); }, () => {
    panel.hidden = true;
    if (home) home.insertBefore(panel, next && next.parentNode === home ? next : null);
    btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = 'Dive deeper &rarr;';
    const sec = $('#pex-deeper'); if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'center' });
  });
});

/* ---------- any link to the lab page opens inside this page instead of a new page ---------- */
if (!onPhoto) {
  document.addEventListener('click', (e) => {
    if (ov) return;
    const a = e.target.closest('a[href*="photoelectric.html"]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    openOverlay('Photoelectric Effect: 3D virtual lab', (body) => {
      body.classList.add('frame');
      const fr = document.createElement('iframe');
      fr.className = 'pxf-frame'; fr.title = 'Photoelectric Effect 3D lab'; fr.src = 'photoelectric.html?embed=1';
      body.appendChild(fr);
    }, null);
  }, true);
  setTimeout(() => { if ($('#pex-cards') && !$('#tp-open')) console.warn('Teleportation card missing: check that js/ui/pex-teleport.js is saved and loaded by experiments.html'); }, 3000);
}