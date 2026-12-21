/** pe-fix.js v2 - readable text, aligned grid layout and consistent cards for the Photoelectric lab. Loads last. */
const css = `
html{scroll-padding-top:96px;scroll-behavior:smooth}
body{background:#f4f7fd!important;color:#0f1b3d}
body *{--tx:#0f1b3d!important;--mu:#5a6b8c!important;--ln:#dbe5f5!important}
body .pe-stage,body .pe-stage *,body .peb,body .peb *,body .pel-backbar,body .pel-backbar *{--tx:#e6efff!important;--mu:#93a8cf!important;--ln:rgba(120,170,255,.3)!important}
body .peb,body .pel-backbar{background:#0b1736!important}
body .peb *,body .pel-backbar *{color:#fff}
body .peb button,body .pel-backbar button,body .peb a{background:transparent;border:1.5px solid rgba(147,197,253,.6);color:#fff;border-radius:12px;transition:background .15s}
body .peb button:hover,body .pel-backbar button:hover{background:rgba(147,197,253,.18)}

/* page column and section spacing */
.pe{max-width:1240px;margin-inline:auto;padding-inline:clamp(12px,2.4vw,32px)!important;box-sizing:border-box}
.pe *,.pe *::before,.pe *::after{box-sizing:border-box}
.pe-shell{background:transparent!important;border:0!important;box-shadow:none!important;padding:clamp(14px,2.4vw,30px) 0!important}
.pe-shell h2{margin:clamp(26px,4vw,44px) 0 14px!important;font-size:clamp(22px,2.6vw,28px);font-weight:800;letter-spacing:-.01em;color:#0b1b4d!important}
.pe-shell h2::before{content:"";display:inline-block;width:6px;height:1em;margin-right:10px;vertical-align:-.12em;border-radius:4px;background:linear-gradient(#2563eb,#4f46e5)}
.pe-shell h3{color:#0b1b4d!important}
.pe-shell h4{color:#2563eb!important;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase}
.pe-lead,.pe-modetxt{color:#334e7a!important;line-height:1.65}
.pe-mu{color:#5a6b8c!important}

/* one card style for every panel */
.pe-gcard,.pe-tile,.pe-mbody,.pe-panel,.pe-qbox{background:#fff!important;border:1px solid #dbe5f5;border-radius:18px;box-shadow:0 8px 26px rgba(30,64,175,.08)}
.pe-tile{border-left:4px solid #38bdf8}
.pe-tile.hot{border-left-color:#2563eb;box-shadow:0 8px 24px rgba(37,99,235,.18)}
.pe-gcard{padding:14px 14px 10px}
.pe-gcard canvas{display:block;width:100%;max-width:100%;height:auto;background:#0b1736;border-radius:12px}

/* main lab grid: sticky 3D scene, controls on the right */
.pe-grid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:22px;align-items:start}
.pe-grid>:first-child{position:sticky;top:96px}
.pe-stage{border:1px solid #c7d8f5;border-radius:18px;overflow:hidden;box-shadow:0 16px 40px rgba(30,64,175,.2)}

/* rows of cards */
:has(>.pe-gcard){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;align-items:stretch}
:has(>.pe-tile){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px}
:has(>.pe-mtab){display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}
:has(>.pe-chipbtn){display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}

/* missions */
.pe-bar{height:10px;background:#e2e8f5!important;border-radius:99px;overflow:hidden}
.pe-bar i{background:linear-gradient(90deg,#2563eb,#10b981)!important}
.pe-mtab{color:#1d4ed8!important;background:#fff!important;border:1.5px solid #c9d8ef!important;border-radius:12px;padding:10px 16px;font-weight:600;cursor:pointer;transition:.15s}
.pe-mtab:hover:not(:disabled){border-color:#2563eb!important;transform:translateY(-1px)}
.pe-mtab:disabled{opacity:.65!important;color:#5a6b8c!important;cursor:not-allowed}
.pe-mtab.on{background:#e0efff!important;border-color:#2563eb!important}
.pe-mtab.done{color:#047857!important;border-color:#10b981!important}
.pe-mbody{padding:clamp(16px,2.2vw,24px)!important;min-height:90px;font-size:16px;line-height:1.65}
.pe-mbody *{color:#0f1b3d!important;opacity:1!important}
.pe-mbody .pe-mu{color:#5a6b8c!important}
.pe-mbody .pe-btn{color:#fff!important}
.pe-mbody .pe-btn--ghost{color:#1d4ed8!important}
.pe-mbody .pe-opt.ok{color:#065f46!important}
.pe-mbody .pe-opt.bad{color:#991b1b!important}
.pe-chipbtn{color:#0f1b3d!important;background:#fff!important;border:1.5px solid #dbe5f5!important;border-radius:999px;padding:9px 16px;font-weight:600;cursor:pointer;transition:.15s;box-shadow:0 2px 8px rgba(30,64,175,.06)}
.pe-chipbtn:hover{border-color:#2563eb!important;color:#1d4ed8!important;transform:translateY(-1px)}
.pe-chipbtn.on{background:#e0efff!important;border-color:#2563eb!important;color:#1d4ed8!important}

/* buttons */
.pe-btn{background:linear-gradient(135deg,#2563eb,#4f46e5)!important;color:#fff!important;border:0;border-radius:12px;padding:11px 20px;font-weight:600;cursor:pointer;transition:transform .15s,box-shadow .15s}
.pe-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 10px 24px rgba(37,99,235,.3)}
.pe-btn:disabled{opacity:.45;cursor:not-allowed}
.pe-btn--ghost{background:#fff!important;color:#1d4ed8!important;border:1.5px solid #c9d8ef!important}
.pe-btn--ghost:hover:not(:disabled){background:#eff6ff!important;border-color:#2563eb!important;box-shadow:none}
.pe-btn:focus-visible,.pe-opt:focus-visible,.pe-mtab:focus-visible,.pe-chipbtn:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}

/* quiz */
.pe-qbox{position:relative;width:100%;max-width:none!important;margin:14px 0!important;padding:clamp(18px,3vw,32px)!important;overflow:hidden}
.pe-qbox::before{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:linear-gradient(90deg,#2563eb,#4f46e5,#10b981)}
.pe-qbox :where(p,li,label,b,strong,span:not([class])){color:#0f1b3d!important;opacity:1!important}
.pe-qbox>.pe-mu{color:#5a6b8c!important;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.pe-qbox .pe-q,.pe-qbox .pe-q b{color:#0b1b4d!important}
.pe-qbox .pe-opts{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px}
.pe-qbox .pe-opt{color:#0f1b3d!important;opacity:1!important}
.pe-qbox .pe-opt.ok{color:#065f46!important}
.pe-qbox .pe-opt.bad{color:#991b1b!important}
.pe-qbox #q-why{color:#14532d!important}
.pe-qbox .pe-score{color:#2563eb!important}
.pe-qbox .pe-btn{color:#fff!important}
.pe-qbox .pe-btn--ghost{color:#1d4ed8!important}

@media(max-width:960px){.pe-grid{grid-template-columns:minmax(0,1fr)}.pe-grid>:first-child{position:static}}
@media(max-width:640px){.pe-qbox .pe-opts{grid-template-columns:minmax(0,1fr)!important}.pe-qbox #q-next{width:100%}}
@media(prefers-reduced-motion:reduce){.pe *{transition:none!important;scroll-behavior:auto!important}}
`;
const old = document.getElementById('pe-fix'); if (old) old.remove();
const st = document.createElement('style'); st.id = 'pe-fix'; st.textContent = css; document.head.appendChild(st);