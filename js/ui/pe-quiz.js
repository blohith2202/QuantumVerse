/** pe-quiz.js - polished quiz layout for the Photoelectric lab (matches photoelectric.js markup). */
const css = `
.pe-qbox{position:relative;max-width:820px;margin:18px auto;padding:clamp(18px,3vw,32px)!important;background:#fff;border:1px solid #dbe5f5;border-radius:20px;box-shadow:0 12px 34px rgba(30,64,175,.1);overflow:hidden}
.pe-qbox::before{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:linear-gradient(90deg,#2563eb,#4f46e5,#10b981)}
.pe-qbox>.pe-mu{margin:4px 0 8px;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#5a6b8c}
.pe-prog{height:8px;margin:0 0 20px;background:#e2e8f5;border-radius:99px;overflow:hidden}
.pe-prog i{display:block;height:100%;background:linear-gradient(90deg,#2563eb,#10b981);border-radius:99px;transition:width .4s ease}
.pe-qbox .pe-q{margin:0 0 20px;padding:18px 20px;font-size:clamp(17px,2.2vw,22px);line-height:1.5;color:#0b1b4d;background:linear-gradient(180deg,#eff6ff,#fff);border:1px solid #cfe0fb;border-left:5px solid #2563eb;border-radius:14px}
.pe-qbox .pe-q b{font-weight:700}
.pe-qbox .pe-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 16px}
.pe-qbox .pe-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:12px 16px;text-align:left;font:500 15px/1.4 inherit;color:#0f1b3d;background:#f9fbff;border:1.5px solid #c9d8ef;border-radius:14px;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
.pe-qbox .pe-opt::before{content:attr(data-n);flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font-size:13px;font-weight:700;color:#1d4ed8;background:#e0efff}
.pe-qbox .pe-opt:hover:not(:disabled){border-color:#2563eb;background:#eef5ff;transform:translateY(-1px)}
.pe-qbox .pe-opt:disabled{cursor:default}
.pe-qbox .pe-opt.ok{background:#ecfdf5;border-color:#10b981;color:#065f46}
.pe-qbox .pe-opt.ok::before{content:"\\2713";color:#fff;background:#10b981}
.pe-qbox .pe-opt.bad{background:#fef2f2;border-color:#f87171;color:#991b1b}
.pe-qbox .pe-opt.bad::before{content:"\\2715";color:#fff;background:#ef4444}
.pe-qbox #q-why{margin:0 0 16px;padding:14px 16px;font-size:15px;line-height:1.55;color:#14532d;background:#f0fdf4;border:1px solid #bbf7d0;border-left:5px solid #10b981;border-radius:12px}
.pe-qbox #q-why[hidden],.pe-qbox #q-next[hidden]{display:none}
.pe-qbox #q-next{display:block;margin-left:auto;min-width:170px}
.pe-qbox .pe-score{margin:10px 0;font-size:clamp(40px,8vw,64px);font-weight:800;line-height:1;color:#2563eb}
.pe-qbox[style*="center"] p{font-size:17px;color:#334e7a}
@media(max-width:640px){.pe-qbox .pe-opts{grid-template-columns:minmax(0,1fr)}.pe-qbox #q-next{width:100%}}
@media(prefers-reduced-motion:reduce){.pe-qbox *{transition:none!important}}
`;
if (!document.getElementById('pe-quiz')) {
  const st = document.createElement('style'); st.id = 'pe-quiz'; st.textContent = css; document.head.appendChild(st);
}

function decorate() {
  document.querySelectorAll('.pe-qbox').forEach((box) => {
    box.querySelectorAll('.pe-opt').forEach((o, i) => { if (!o.dataset.n) o.dataset.n = 'ABCDEFGH'[i] || ''; });
    const mu = box.querySelector(':scope > .pe-mu');
    const m = mu && /Question\s+(\d+)\s+of\s+(\d+)/i.exec(mu.textContent);
    if (!m) return;
    const pct = Math.round(((+m[1] - 1) / +m[2]) * 100);
    let bar = box.querySelector('.pe-prog');
    if (!bar) { bar = document.createElement('div'); bar.className = 'pe-prog'; bar.innerHTML = '<i></i>'; mu.after(bar); }
    bar.firstChild.style.width = pct + '%';
  });
}
decorate();
new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });