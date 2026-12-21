const TITLE = 'Quantum Key Distribution';
const HREF = '/entanglement.html';
const ICON = '\u269B\uFE0F';

function findCard() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (!n.nodeValue.includes(TITLE) || n.parentElement.closest('[data-ent-card]')) continue;
    let el = n.parentElement;
    while (el && el !== document.body) {
      const cs = getComputedStyle(el);
      const border = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none';
      const radius = parseFloat(cs.borderTopLeftRadius) >= 8;
      if (radius && (border || cs.boxShadow !== 'none') && el.textContent.includes('Open experiment')) {
        if (el.parentElement && el.parentElement.tagName === 'A' && el.parentElement.children.length === 1) return el.parentElement;
        return el;
      }
      el = el.parentElement;
    }
  }
  return null;
}

function build(card) {
  const c = card.cloneNode(true);
  c.setAttribute('data-ent-card', '1');
  [c, ...c.querySelectorAll('*')].forEach(e => {
    if (e.hasAttribute('id')) e.removeAttribute('id');
    [...e.attributes].forEach(at => {
      if (at.name === 'class' || at.name === 'style') return;
      if (/qkd/i.test(at.value)) e.setAttribute(at.name, at.value.replace(/qkd\.html/gi, 'entanglement.html').replace(/qkd/gi, 'entanglement'));
    });
  });
  const anchors = c.tagName === 'A' ? [c, ...c.querySelectorAll('a')] : [...c.querySelectorAll('a')];
  anchors.forEach(a => a.setAttribute('href', HREF));
  if (!anchors.length) {
    c.style.cursor = 'pointer'; c.setAttribute('tabindex', '0'); c.setAttribute('role', 'link');
    c.addEventListener('click', () => { location.href = HREF; });
    c.addEventListener('keydown', ev => { if (ev.key === 'Enter') location.href = HREF; });
  }
  const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
  let t;
  while ((t = w.nextNode())) {
    const v = t.nodeValue;
    if (v.includes(TITLE)) t.nodeValue = 'Quantum Entanglement';
    else if (v.includes('Share a secret key')) t.nodeValue = "Build Bell pairs, simulate two entangled qubits and test Bell's inequality with CHSH.";
    else {
      let nv = v.replace('Intermediate', 'All levels').replace('10 min', '45 min');
      const pt = t.parentElement.textContent.trim();
      if (pt.length <= 4 && !/[A-Za-z0-9\u00B7\u2192]/.test(pt)) nv = ICON;
      t.nodeValue = nv;
    }
  }
  c.setAttribute('aria-label', 'Quantum Entanglement experiment');
  return c;
}

function tryInsert() {
  if (document.querySelector('[data-ent-card]')) return true;
  const card = findCard();
  if (!card) return false;
  const nc = build(card);
  const w = card.getBoundingClientRect().width;
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:24px;align-items:stretch';
  card.parentElement.insertBefore(wrap, card);
  wrap.appendChild(card); wrap.appendChild(nc);
  [card, nc].forEach(c => { c.style.flex = '0 0 auto'; c.style.width = w + 'px'; c.style.maxWidth = '100%'; });
  return true;
}

if (!tryInsert()) {
  const mo = new MutationObserver(() => { if (tryInsert()) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 15000);
}
