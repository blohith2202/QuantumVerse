/** celebrate.js - toast, confetti and the completion popup. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

export function toast(msg, icon = '✓') {
  let box = document.querySelector('.qv-toasts');
  if (!box) { box = make('<div class="qv-toasts" aria-live="polite"></div>'); document.body.appendChild(box); }
  const t = make(`<div class="qv-toast"><span class="qv-toast__i">${icon}</span><span>${esc(msg)}</span></div>`);
  if ([...box.children].some((x) => x.dataset.msg === msg && !x.classList.contains('out'))) return;
  t.dataset.msg = msg;
  box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, 3800);
}

export function confetti() {
  if (reduce) return;
  const c = document.createElement('canvas');
  c.className = 'qv-confetti';
  document.body.appendChild(c);
  const ctx = c.getContext('2d'), dpr = devicePixelRatio || 1;
  const W = (c.width = innerWidth * dpr), H = (c.height = innerHeight * dpr);
  const colors = ['#2563eb', '#14b8a6', '#7c3aed', '#f59e0b', '#ec4899', '#ef4444'];
  const ps = Array.from({ length: 170 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.2, y: H * 0.38,
    vx: (Math.random() - 0.5) * 18 * dpr, vy: (-Math.random() * 16 - 5) * dpr,
    s: (5 + Math.random() * 6) * dpr, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  (function frame(t) {
    const age = t - t0;
    ctx.clearRect(0, 0, W, H);
    ps.forEach((p) => {
      p.vy += 0.45 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.max(0, 1 - age / 3400); ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore();
    });
    age < 3400 ? requestAnimationFrame(frame) : c.remove();
  })(t0);
}

/** tiles = [['Beginner', 4], ['Intermediate', 3], ...] */
export function openCelebration({ total, tiles = [], href = 'roadmap.html' }) {
  const prev = document.activeElement;
  const tileHtml = tiles.map(([n, c]) => `<div class="qv-tile"><b>${c}</b><span>${esc(n)}</span></div>`).join('');
  const m = make(`<div class="qv-modal" role="dialog" aria-modal="true" aria-labelledby="qv-m-title">
    <div class="qv-modal__card">
      <div class="qv-trophy" aria-hidden="true"><span>🏆</span></div>
      <h2 id="qv-m-title">You did it! All ${total} challenges complete</h2>
      <p>You steered a qubit around the Bloch sphere through every challenge using only the gates you were given. That is real quantum intuition.</p>
      ${tileHtml ? `<div class="qv-tiles">${tileHtml}</div>` : ''}
      <p class="qv-next">Your next step: the roadmap, from fundamentals to specialization.</p>
      <div class="qv-modal__btns">
        <a class="btn btn--primary" href="${href}">View your roadmap →</a>
        <button type="button" class="btn btn--outline" data-close>Review challenges</button>
      </div>
    </div></div>`);
  const onKey = (e) => {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const f = [...m.querySelectorAll('a, button')], a = document.activeElement;
    if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  };
  function close() {
    document.removeEventListener('keydown', onKey);
    m.classList.add('out');
    setTimeout(() => { m.remove(); prev && prev.focus && prev.focus(); }, 250);
  }
  m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(m);
  m.querySelector('a').focus();
  confetti();
}