/** pe-white.js v2 - white, aligned theme for the Photoelectric lab, quiz card styling and working Back buttons. */
const css = `
html,body{background:#f5f8ff!important;color:#0f1b3d}
body>*,canvas,img,video,html[data-theme="dark"] .pe-shell{filter:none!important}
.pe{--cy:#2563eb;--tx:#0f1b3d;--mu:#5a6b8c;--ln:#dbe5f5;--gl:#fff;max-width:1240px;margin-inline:auto;padding-inline:clamp(12px,2.4vw,32px)!important;box-sizing:border-box}
.pe *,.pe *::before,.pe *::after{box-sizing:border-box}
.pe-shell{background:transparent!important;border:0!important;box-shadow:none!important;padding:clamp(8px,1.6vw,20px) 0!important;color:#0f1b3d}
.pe h1,.pe h2,.pe h3{color:#0b1b4d;letter-spacing:-.01em}
.pe h4{color:#2563eb}
.pe-lead,.pe-modetxt{color:#334e7a;line-height:1.6}
.pe-badge{background:#e0efff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:999px;padding:4px 12px}

/* buttons */
.pe-btn{background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border:0;border-radius:12px;padding:11px 20px;font-weight:600;cursor:pointer;transition:transform .15s,box-shadow .15s}
.pe-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 10px 24px rgba(37,99,235,.3)}
.pe-btn:disabled{opacity:.45;cursor:not-allowed}
.pe-btn--ghost{background:#fff;color:#1d4ed8;border:1.5px solid #c9d8ef}
.pe-btn--ghost:hover:not(:disabled){background:#eff6ff;border-color:#2563eb;box-shadow:none}
.pe-btn:focus-visible,.pe-opt:focus-visible,.pe-mtab:focus-visible,#peb-back:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}

/* layout */
.pe-grid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:22px;align-items:start}
.pe-grid>:first-child{position:sticky;top:12px}
.pe-panel{background:#fff;border:1px solid #dbe5f5;border-radius:18px;padding:18px;box-shadow:0 8px 26px rgba(30,64,175,.08)}
.pe-stage{--tx:#e6efff;--mu:#93a8cf;--cy:#22d3ee;--ln:rgba(120,170,255,.3);border:1px solid #c7d8f5;border-radius:18px;overflow:hidden;box-shadow:0 16px 40px rgba(30,64,175,.2)}
.pe-chipbtn{background:#f6f9ff;border:1.5px solid #dbe5f5;border-radius:10px;transition:.15s}
.pe-chipbtn:hover{border-color:#2563eb}
.pe-chipbtn.on{background:#e0efff;border-color:#2563eb;color:#1d4ed8;font-weight:600}
.pe-sw input,.pe-sl input{accent-color:#2563eb}
.pe-tile,.pe-gcard,.pe-mbody,.pe-qbox{background:#fff;border-radius:16px;box-shadow:0 6px 18px rgba(30,64,175,.08)}
.pe-tile{border-left:4px solid #38bdf8}
.pe-tile.hot{border-color:#2563eb;box-shadow:0 6px 18px rgba(37,99,235,.16)}
.pe-gcard canvas{background:#0b1736;border-radius:12px;max-width:100%}
.pe-bar{background:#e2e8f5;border-radius:99px;overflow:hidden}
.pe-bar i{background:linear-gradient(90deg,#2563eb,#10b981)}
.pe-explain div{background:#f6f9ff;border-radius:12px}
.pe-explain b{color:#1d4ed8}
.pe-wl i{border-color:#fff;box-shadow:0 0 0 1px #c9d8ef,0 0 12px currentColor}

/* mission tabs */
.pe-mtab{background:#fff;border:1.5px solid #dbe5f5;border-radius:12px;transition:.15s}
.pe-mtab:hover{border-color:#2563eb}
.pe-mtab.on{background:#e0efff;border-color:#2563eb;color:#1d4ed8;font-weight:600}
.pe-mtab.done{color:#047857}
.pe-bdg{background:#fff}
.pe-score{color:#2563eb;font-weight:700}

/* quiz card */
.pe-qbox{position:relative;border:1px solid #dbe5f5;padding:clamp(16px,2.4vw,28px);overflow:hidden}
.pe-qbox::before{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:linear-gradient(90deg,#2563eb,#4f46e5,#10b981)}
.pe-qq{display:block;margin:6px 0 18px;padding:16px 18px;font-size:clamp(17px,2.1vw,22px);font-weight:700;line-height:1.45;color:#0b1b4d;background:linear-gradient(180deg,#eff6ff,#fff);border:1px solid #cfe0fb;border-left:5px solid #2563eb;border-radius:14px}
.pe-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}
.pe-opt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px 16px;font-size:15px;line-height:1.4;color:#0f1b3d;background:#f9fbff;border:1.5px solid #c9d8ef;border-radius:12px;cursor:pointer;transition:.15s}
.pe-opt::before{content:attr(data-n);flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:13px;font-weight:700;color:#1d4ed8;background:#e0efff}
.pe-opt:hover:not(:disabled){border-color:#2563eb;background:#eef5ff;transform:translateY(-1px)}
.pe-opt.ok{background:#ecfdf5;border-color:#10b981;color:#065f46}
.pe-opt.ok::before{content:"\\2713";color:#fff;background:#10b981}
.pe-opt.bad{background:#fef2f2;border-color:#f87171;color:#991b1b}
.pe-opt.bad::before{content:"\\2715";color:#fff;background:#ef4444}
.pe-opt:disabled{cursor:default}

/* back button */
.peb{background:#fff!important}
.peb-title{color:#0b1b4d}
.pel-backbar{background:#fff;border-bottom:1px solid #e3ebf8}
#peb-back,.pel-backbar button,.pel-backbar a{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;font:600 14px/1 inherit;color:#1d4ed8;background:#fff;border:1.5px solid #c9d8ef;border-radius:999px;cursor:pointer;text-decoration:none;transition:.15s}
#peb-back:hover,.pel-backbar button:hover,.pel-backbar a:hover{background:#eff6ff;border-color:#2563eb;transform:translateX(-2px)}

@media(max-width:960px){.pe-grid{grid-template-columns:minmax(0,1fr)}.pe-grid>:first-child{position:static}}
@media(prefers-reduced-motion:reduce){.pe *{transition:none!important}}
`;
if (!document.getElementById('pe-white')) {
  const st = document.createElement('style'); st.id = 'pe-white'; st.textContent = css; document.head.appendChild(st);
}

/* Find the question text inside each quiz box and style it as a highlighted card. */
function tagQuiz() {
  document.querySelectorAll('.pe-qbox').forEach((box) => {
    const opts = [...box.querySelectorAll('.pe-opt')];
    if (!opts.length) return;
    opts.forEach((o, i) => { o.dataset.n = 'ABCDEFGH'[i] || ''; });
    const wrap = opts[0].parentElement;
    if (wrap !== box) wrap.classList.add('pe-opts');
    let n = opts[0];
    while (n.parentElement && n.parentElement !== box) n = n.parentElement;
    if (box.querySelector('.pe-qq')) return;
    for (let e = n.previousElementSibling; e; e = e.previousElementSibling) {
      if (e.textContent.trim().length > 8) { e.classList.add('pe-qq'); break; }
    }
  });
}
tagQuiz();
new MutationObserver(tagQuiz).observe(document.body, { childList: true, subtree: true });

/* Back button: Concepts tab inside Dive deeper, otherwise the previous page. */
document.addEventListener('click', (e) => {
  const b = e.target.closest('#peb-back, .pel-backbar'); if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (window.top !== window.self) {
    try { const t = window.parent.document.querySelector('#dv-panel .dv-t[data-v="concepts"]'); if (t) { t.click(); return; } } catch (x) { /* cross-origin */ }
    window.parent.postMessage('pe-back', '*'); return;
  }
  let same = false; try { same = new URL(document.referrer).origin === location.origin; } catch (x) { /* no referrer */ }
  if (same && history.length > 1) {
    history.back();
    setTimeout(() => { if (document.visibilityState === 'visible') location.href = 'experiments.html#pe-hub'; }, 600);
  } else location.href = 'experiments.html#pe-hub';
}, true);