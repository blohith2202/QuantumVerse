const css = `
[class*="peh"], [class*="peh"] *, .qx-open, .qx-open * { text-decoration: none !important; }
.qx-open { display: flex !important; align-items: center !important; justify-content: flex-start; gap: 16px; width: 100%; min-height: 76px; padding: 16px 22px !important; text-align: left !important; line-height: 1.35; cursor: pointer; }
.qx-open > :last-child:not(:first-child) { margin-left: auto; }

/* 3D lab quiz and missions: always readable */
.pe-shell .pe-q, .pe-shell .pe-q b, .pe-shell .pe-opt, .pe-shell .pe-qbox p, .pe-shell .pe-mbody p, .pe-shell .pe-mtab { color: #f5f8ff !important; opacity: 1 !important; }
.pe-shell .pe-q { font-size: 1.1rem; }
/* Experiment 1 quiz */
#photoelectric [class*="quiz"] *, #photoelectric [class*="pel-q"] { color: inherit !important; opacity: 1 !important; }

.qx-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 9000; display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 18px; background: #0b1736; box-shadow: 0 6px 20px rgba(0,0,0,.25); }
.qx-bar b { color: #fff; }
.qx-bar button { font: inherit; font-weight: 700; padding: 9px 15px; border-radius: 10px; border: 1px solid #38bdf8; background: #132553; color: #fff; cursor: pointer; }
html.qx-full #site-header, html.qx-full #site-footer, html.qx-full .page-head { display: none !important; }
html.qx-full body { padding-top: 66px !important; }
html.qx-full main { max-width: 1600px !important; }
`;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();

if (location.pathname.endsWith('photoelectric.html')) {
  if (new URLSearchParams(location.search).has('from')) {
    document.documentElement.classList.add('qx-full');
    const bar = document.createElement('div');
    bar.className = 'qx-bar';
    bar.innerHTML = '<button type="button" id="qx-back">\u2190 Back</button><b>Photoelectric Effect</b><button type="button" id="qx-fs">Full screen</button>';
    document.body.prepend(bar);
    bar.querySelector('#qx-back').onclick = () => { location.href = 'experiments.html'; };
    bar.querySelector('#qx-fs').onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    };
  }
} else {
  // style the main Photoelectric button, even if it is added late
  const mark = () => document.querySelectorAll('main button, main a').forEach((b) => {
    const t = text(b);
    if (/photoelectric effect/i.test(t) && !/practical|experiment [12]/i.test(t)) b.classList.add('qx-open');
  });
  mark();
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
  // Experiment 2 opens the lab as a full page
  window.addEventListener('click', (e) => {
    const b = e.target.closest('button, a');
    if (!b || !/^\W*experiment 2/i.test(text(b))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.href = 'photoelectric.html?from=experiments';
  }, true);
}