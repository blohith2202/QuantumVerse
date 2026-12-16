/** gate.js - the Roadmap opens only after all challenges are complete. */
import { EXPERIMENTS } from '../data/experiments.js';
import { toast } from './celebrate.js';

const KEY = 'quantumverse-experiments-done';
const RESET_ON_REFRESH = true;
const navType = performance.getEntriesByType('navigation')[0];
if (RESET_ON_REFRESH && navType && navType.type === 'reload') { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } }
try { localStorage.removeItem(KEY); } catch { /* ignore */ }
const count = () => {
  try {
    const ids = new Set(JSON.parse(sessionStorage.getItem(KEY) || '[]'));
    return EXPERIMENTS.filter((e) => ids.has(e.id)).length;
  } catch { return 0; }
};
const total = EXPERIMENTS.length;
const unlocked = () => count() >= total;
const page = (location.pathname.split('/').pop() || 'index.html');
const msg = () => `Finish all ${total} challenges to unlock the roadmap (${count()}/${total} done) \u{1F512}`;

/* 1. Direct visit to roadmap.html while locked: send the person to Experiments */
if (page === 'roadmap.html' && !unlocked()) {
  location.replace('experiments.html?locked=1');
}

/* 2. Landing on Experiments after being redirected: explain politely, once */
if (page === 'experiments.html' && new URLSearchParams(location.search).has('locked')) {
  history.replaceState(null, '', 'experiments.html');
  setTimeout(() => toast(msg(), '\u{1F3AF}'), 400);
}

/* 3. Any Roadmap link (top menu or elsewhere) is blocked while locked */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href$="roadmap.html"]');
  if (!a || unlocked()) return;
  e.preventDefault();
  e.stopPropagation();
  toast(msg(), '\u{1F3AF}');
}, true);

/* 4. Small lock icon on the menu link until unlocked */
function mark() {
  const lock = !unlocked();
  document.querySelectorAll('#site-header a[href$="roadmap.html"]').forEach((a) => {
    if (lock) { a.setAttribute('data-qv-locked', ''); a.title = `Complete all ${total} challenges to unlock`; }
    else { a.removeAttribute('data-qv-locked'); a.removeAttribute('title'); }
  });
}
mark();
const head = document.getElementById('site-header');
if (head) new MutationObserver(mark).observe(head, { childList: true, subtree: true });
setInterval(mark, 1000);