/** pe-deeper-fix.js - makes the experiments inside "Dive deeper" show correctly.
 *  It only watches #dv-panel. Nothing in pe-deeper.js is rewritten.
 *  1. Experiment 2 frame always fills the panel and hides the lab page's own header and footer.
 *  2. Re-measures the experiment whenever a tab is opened (fixes blank 3D scenes and graphs).
 *  3. If the lab has not loaded after 10 seconds, shows an "Open in a new tab" link. */
const style = document.createElement('style');
style.textContent = `
#dv-panel .dv-frame{display:block!important;width:100%!important;height:calc(100vh - 190px)!important;min-height:520px;border:1.5px solid rgba(100,116,139,.35);border-radius:14px;visibility:visible!important}
.pedf-note{margin:10px 0 0;padding:12px 14px;border-radius:12px;border:1.5px solid rgba(245,158,11,.5);background:rgba(245,158,11,.1);font-size:.92rem}
.pedf-note a{font-weight:700;color:#2563eb;text-decoration:none}
@media (max-width:700px){#dv-panel .dv-frame{height:calc(100vh - 150px)!important;min-height:480px}}
`;
document.head.appendChild(style);

const panel = () => document.getElementById('dv-panel');

function syncTheme(d) {
  const t = document.documentElement.dataset.theme;
  if (t) d.documentElement.dataset.theme = t; else delete d.documentElement.dataset.theme;
}
function inject(fr) {
  try {
    const d = fr.contentDocument;
    if (!d || !d.head || !/photoelectric/.test(d.location.pathname)) return;
    if (!d.getElementById('pedf-st')) {
      const st = d.createElement('style');
      st.id = 'pedf-st';
      st.textContent = '#site-header,#site-footer,.page-head{display:none!important}body{padding-top:0!important}';
      d.head.appendChild(st);
    }
    syncTheme(d);
  } catch (err) { /* different origin: leave the page as it is */ }
  if (fr._pedfNote) { fr._pedfNote.remove(); fr._pedfNote = null; }
  kick();
}
function addNote(fr) {
  if (fr._pedfNote || !fr.parentNode) return;
  const n = document.createElement('p');
  n.className = 'pedf-note';
  n.innerHTML = 'The 3D lab is taking a long time to load. <a href="photoelectric.html" target="_blank" rel="noopener">Open Experiment 2 in a new tab &#8599;</a>';
  fr.after(n);
  fr._pedfNote = n;
}
function prep(fr) {
  if (fr.dataset.pedf) return;
  fr.dataset.pedf = '1';
  const timer = setTimeout(() => addNote(fr), 10000);
  fr.addEventListener('load', () => { clearTimeout(timer); inject(fr); });
  try { if (fr.contentDocument && fr.contentDocument.readyState === 'complete' && fr.contentDocument.body && fr.contentDocument.body.children.length) { clearTimeout(timer); inject(fr); } } catch (err) { /* ignore */ }
}

/** ask everything inside the panel to measure itself again */
function kick() {
  window.dispatchEvent(new Event('resize'));
  const p = panel();
  if (!p) return;
  p.querySelectorAll('iframe').forEach((f) => { try { f.contentWindow.dispatchEvent(new Event('resize')); } catch (err) { /* ignore */ } });
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#dv-panel [data-v], #dv-panel [data-go]')) [60, 350, 900].forEach((ms) => setTimeout(kick, ms));
});
function scan() { const p = panel(); if (p) p.querySelectorAll('iframe').forEach(prep); }
new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
document.addEventListener('fullscreenchange', () => setTimeout(kick, 200));
scan();