/** exp-card.js - Double-Slit card on the Experiments page, between Photoelectric Effect and Quantum Teleportation.
 *  It copies the Teleportation card so the style matches exactly, then changes the text, icon and link. */
const OLD = 'Quantum Teleportation';
const HREF = 'doubleslit.html';

function leaf(root, test) {
  return [...root.querySelectorAll('*')].find((el) => !el.children.length && test(el.textContent.trim()));
}

function findTele() {
  for (const t of document.querySelectorAll('h1,h2,h3,h4,b,strong,div,span,p')) {
    if (t.children.length || t.textContent.trim() !== OLD) continue;
    let card = t;
    while (card.parentElement && card.parentElement !== document.body) {
      const par = card.parentElement;
      const sib = [...par.children].find((c) => c !== card && /Photoelectric Effect/.test(c.textContent) && c.textContent.length < 800);
      if (sib) return card;
      card = par;
    }
  }
  return null;
}

function patch() {
  if (document.querySelector('[data-dsx]')) return;
  const tele = findTele();
  if (!tele) return;
  const c = tele.cloneNode(true);
  [c, ...c.querySelectorAll('*')].forEach((el) => {
    el.removeAttribute('id');
    [...el.attributes].forEach((a) => { if (a.name.startsWith('data-')) el.removeAttribute(a.name); });
  });
  c.setAttribute('data-dsx', '1');

  const set = (test, text) => { const el = leaf(c, test); if (el) el.textContent = text; };
  set((s) => s === OLD, 'Double-Slit Experiment');
  set((s) => s.startsWith('Learn how'), 'See single particles build an interference pattern, then watch it vanish when the path is recorded.');
  set((s) => s === 'Intermediate', 'Beginner');
  set((s) => /^15.20 min$/.test(s), '5\u201310 min');
  set((s) => s.startsWith('Concept'), 'Concept + lab + 10-question quiz');

  const icon = leaf(c, (s) => s.length > 0 && s.length <= 4 && /[^\x00-\x7F]/.test(s));
  if (icon && !icon.closest('a,button')) icon.textContent = '\u{1F30A}';

  const old = [...c.querySelectorAll('a,button')].find((b) => /^Open experiment/.test(b.textContent.trim()));
  if (old) {
    const a = document.createElement('a');
    a.className = old.className;
    a.href = HREF;
    a.textContent = 'Open experiment \u2192';
    old.replaceWith(a);
  }
  tele.before(c);
}

let timer = 0;
const queue = () => { if (!timer) timer = setTimeout(() => { timer = 0; patch(); }, 80); };
new MutationObserver(queue).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
queue();