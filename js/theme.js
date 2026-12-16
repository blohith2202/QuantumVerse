/** theme.js - light/dark toggle, Copy buttons on gate cards, and a sticky Bloch sphere. */
const KEY = 'qv-theme';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
const root = document.documentElement;
const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const put = (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };

/* ---------------- theme ---------------- */
const SUN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

function paint() {
  const dark = root.dataset.theme === 'dark', b = $('.qv-theme');
  if (!b) return;
  b.innerHTML = dark ? SUN : MOON;
  b.setAttribute('aria-pressed', String(dark));
  b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  b.title = dark ? 'Light theme' : 'Dark theme';
}
function setTheme(t) { root.dataset.theme = t; put(t); paint(); }

function mountToggle(float = false) {
  if ($('.qv-theme')) return true;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'qv-theme';
  b.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  if (float) { b.classList.add('qv-theme--float'); document.body.appendChild(b); paint(); return true; }
  const nav = $('#site-header nav');
  if (!nav) return false;
  const list = $('ul', nav);
  if (list) { const li = document.createElement('li'); li.appendChild(b); list.appendChild(li); } else nav.appendChild(b);
  paint();
  return true;
}

root.dataset.theme = get() === 'dark' ? 'dark' : 'light';
if (!mountToggle()) {
  const head = $('#site-header');
  if (head) new MutationObserver(() => { if (!$('.qv-theme')) mountToggle(); }).observe(head, { childList: true, subtree: true });
  setTimeout(() => { if (!$('.qv-theme')) mountToggle(true); }, 2500);   // fallback: floating button
}

/* ---------------- copy buttons (Gate Library) ---------------- */
const COPY_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove(); return ok;
  }
}
function cardText(card, btn) {
  btn.hidden = true;
  const t = card.innerText.trim().replace(/\n{3,}/g, '\n\n');
  btn.hidden = false;
  return `${t}\n\n- QuantumVerse, ${location.href}`;
}
function copyInit() {
  const main = $('main');
  if (!main) return;
  const run = () => $$('.card', main).filter((c) => c.querySelector('h2') && !c.querySelector('canvas')).forEach((c) => {
    if (c.querySelector(':scope > .qv-copy')) return;
    c.classList.add('qv-copy-host');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'qv-copy'; b.setAttribute('aria-label', 'Copy this gate to the clipboard');
    b.innerHTML = `${COPY_ICON}<span>Copy</span>`;
    c.appendChild(b);
  });
  run();
  new MutationObserver(run).observe(main, { childList: true, subtree: true });

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('.qv-copy'); if (!b) return;
    const ok = await copyText(cardText(b.closest('.qv-copy-host'), b));
    const label = $('span', b);
    b.classList.toggle('is-ok', ok); b.classList.toggle('is-fail', !ok);
    label.textContent = ok ? 'Copied âœ“' : 'Copy failed';
    clearTimeout(b._t);
    b._t = setTimeout(() => { b.classList.remove('is-ok', 'is-fail'); label.textContent = 'Copy'; }, 1800);
  });
}

/* ---------------- sticky sphere ---------------- */
function stickyInit() {
  const main = $('main');
  if (!main) return;
  let raf = 0;
  const topOffset = () => {
    const h = $('#site-header');
    const c = [h, h && h.firstElementChild].filter(Boolean).find((el) => ['sticky', 'fixed'].includes(getComputedStyle(el).position));
    return c ? Math.round(c.getBoundingClientRect().height) + 12 : 12;
  };
  const apply = () => {
    raf = 0;
    const cv = $('canvas', main), card = cv && cv.closest('.card'), row = card && card.parentElement;
    if (!card || !row || row === main || row.children.length < 2) return;
    if (card.offsetWidth > row.offsetWidth * 0.8) return;            // stacked layout: nothing to pin
    row.classList.add('qv-stickyrow'); card.classList.add('qv-sticky');
    card.style.setProperty('--qv-top', `${topOffset()}px`);
    if (page === 'lab') {                                            // gates left, sphere right
      row.classList.remove('qv-flip');
      const other = [...row.children].find((c) => c !== card);
      const a = card.getBoundingClientRect(), b = other.getBoundingClientRect();
      if (a.left < b.left - 20 && Math.abs(a.top - b.top) < 80) row.classList.add('qv-flip');
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
  queue();
  new MutationObserver(queue).observe(main, { childList: true, subtree: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
}

if (page === 'gates') copyInit();
if (page === 'gates' || page === 'lab') stickyInit();


