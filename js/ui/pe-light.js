/** pe-light.js - white page for the Photoelectric 3D lab (Experiment 2), plus a Back button when opened on its own.
 *  Method: the page content is colour-inverted so dark panels become light and light text becomes dark.
 *  The 3D canvas (Three.js) and images are inverted back so the scene keeps its real colours. */
const css = `
html,body{background:#fff!important}
body{color:#0f1b3d}
body > *:not(.peb):not(.pel-backwrap):not(script):not(style):not(link):not(#site-header):not(#site-footer){filter:invert(1) hue-rotate(180deg)}
canvas[data-engine],img,video{filter:invert(1) hue-rotate(180deg)}
.pel-backwrap{padding:12px clamp(12px,3vw,32px) 0;background:#fff}
.pel-backbar,.pel-backbar:hover,.pel-backbar:visited{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:999px;border:1.5px solid #c9d8ef;background:#fff;color:#1d4ed8;font:700 .95rem/1.2 Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(30,64,175,.1);transition:background .18s,border-color .18s}
.pel-backbar:hover{background:#eff6ff;border-color:#2563eb}
`;
const st = document.createElement('style'); st.id = 'pel-light'; st.textContent = css; document.head.appendChild(st);

const alone = window.top === window.self;
const from = new URLSearchParams(location.search).get('from');
if (alone && !from && !document.querySelector('.pel-backwrap')) {
  const w = document.createElement('div'); w.className = 'pel-backwrap';
  w.innerHTML = '<a class="pel-backbar" href="experiments.html#pe-hub"><span aria-hidden="true">&larr;</span> Back to Experiments</a>';
  const h = document.getElementById('site-header');
  if (h) h.after(w); else document.body.prepend(w);
}