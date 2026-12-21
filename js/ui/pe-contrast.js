/** pe-contrast.js - keeps quiz text readable.
 *  For every text element inside a quiz area it measures the contrast against the real background behind it
 *  and, only when the contrast is too low, switches that text to a light or dark colour.
 *  Text that is already readable is never touched. */
const AREA = '[class*="quiz" i],[id*="quiz" i],[class*="qbox" i],[class*="pe-q" i],[class*="pel-q" i],[class*="predict" i]';
const LIGHT = { r: 244, g: 247, b: 255, a: 1 };
const DARK = { r: 11, g: 21, b: 48, a: 1 };
const MIN = 4.5;

const tok = (t) => (t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t));
function parseColor(str) {
  const m = /rgba?\(([^)]+)\)/.exec(str || '');
  if (!m) return null;
  const p = m[1].trim().split(/[\s,\/]+/).filter(Boolean);
  if (p.length < 3) return null;
  const c = { r: parseFloat(p[0]), g: parseFloat(p[1]), b: parseFloat(p[2]), a: p.length > 3 ? tok(p[3]) : 1 };
  return [c.r, c.g, c.b, c.a].some(Number.isNaN) ? null : c;
}
const mix = (top, under) => ({
  r: top.r * top.a + under.r * (1 - top.a),
  g: top.g * top.a + under.g * (1 - top.a),
  b: top.b * top.a + under.b * (1 - top.a),
  a: 1,
});
const avg = (list) => ({
  r: list.reduce((s, c) => s + c.r, 0) / list.length,
  g: list.reduce((s, c) => s + c.g, 0) / list.length,
  b: list.reduce((s, c) => s + c.b, 0) / list.length,
  a: 1,
});
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const minRatio = (text, cands) => Math.min(...cands.map((b) => ratio(mix(text, b), b)));

function stopsOf(image) {
  const out = [];
  for (const m of image.matchAll(/rgba?\([^)]*\)/g)) { const c = parseColor(m[0]); if (c) out.push(c); }
  return out;
}

/** Possible background colours behind an element (one for a flat colour, several for a gradient). */
function backdrop(el, win) {
  const layers = [];
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const cs = win.getComputedStyle(n);
    const c = parseColor(cs.backgroundColor);
    if (!c) return null;
    let opaque = false;
    const img = cs.backgroundImage;
    if (img && img !== 'none') {
      const stops = stopsOf(img);
      if (!stops.length) return null;
      layers.push({ stops });
      opaque = stops.every((s) => s.a >= 0.99);
    }
    if (c.a > 0) { layers.push({ solid: c }); if (c.a >= 0.99) opaque = true; }
    if (opaque) break;
  }
  let cand = [{ r: 255, g: 255, b: 255, a: 1 }];
  for (let i = layers.length - 1; i >= 0; i--) {
    const L = layers[i];
    if (L.solid) cand = cand.map((b) => mix(L.solid, b));
    else { const under = avg(cand); cand = L.stops.map((s) => mix(s, under)); }
  }
  return cand;
}

const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());

function fix(el, win) {
  if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !hasOwnText(el)) return;
  const cs = win.getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return;
  const fill = cs.webkitTextFillColor;
  if (fill === 'rgba(0, 0, 0, 0)' || fill === 'transparent') return;     // gradient text: leave alone
  const text = parseColor(cs.color);
  if (!text) return;
  const cand = backdrop(el, win);
  if (!cand) return;
  const now = minRatio(text, cand);
  if (now >= MIN) return;
  const l = minRatio(LIGHT, cand), d = minRatio(DARK, cand);
  const best = l >= d ? LIGHT : DARK;
  if (Math.max(l, d) < now + 0.5) return;
  el.style.setProperty('color', `rgb(${best.r}, ${best.g}, ${best.b})`, 'important');
}

export function watchContrast(root = document.body) {
  const win = root.ownerDocument.defaultView;
  let timer = 0;
  const run = () => {
    timer = 0;
    const seen = new Set();
    const areas = [...root.querySelectorAll(AREA)];
    if (root.matches && root.matches(AREA)) areas.unshift(root);
    areas.forEach((a) => [a, ...a.querySelectorAll('*')].forEach((el) => {
      if (!seen.has(el)) { seen.add(el); fix(el, win); }
    }));
  };
  const queue = () => { if (!timer) timer = setTimeout(run, 150); };
  const mo = new MutationObserver(queue);
  mo.observe(root, { childList: true, subtree: true });
  queue();
  return () => { mo.disconnect(); clearTimeout(timer); };
}