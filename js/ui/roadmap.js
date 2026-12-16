/** roadmap.js - collapsible roadmap, saved ticks, scroll-driven timeline and closing quote. */
import { mountLayout } from '../components/layout.js';
import { PHASES, PATHS, TOOLS, BOOKS } from '../data/roadmap.js';

mountLayout();
const $ = (id) => document.getElementById(id);
const KEY = 'quantumverse-roadmap-v2';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

const load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* private mode */ } };
const ticked = load();

const totalTopics = PHASES.reduce((n, p) => n + p.topics.length, 0);

/* ---------- render ---------- */
function stats() {
  $('rm-stats').innerHTML = [[PHASES.length, 'months'], [totalTopics, 'topics'], [PATHS.length, 'specialisations'], [TOOLS.length, 'tools']]
    .map(([n, l]) => `<div class="rm-stat"><b>${n}</b><span>${l}</span></div>`).join('');
}

const phaseHTML = (p, pi) => `
  <article class="rm-phase rm-rv" id="${p.id}" data-card style="--c:${p.color}">
    <div class="rm-node" aria-hidden="true"><span>${p.month}</span></div>
    <div class="rm-card">
      <header class="rm-head" data-head>
        <div class="rm-head__main">
          <div class="rm-meta"><span class="rm-month">Month ${p.month}</span><span class="rm-level">${esc(p.level)}</span><span class="rm-count" data-count="${pi}"></span></div>
          <h2>${esc(p.title)}</h2>
          <p class="rm-sub">${esc(p.sub)}</p>
          <div class="rm-chips">${p.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
        </div>
        <button type="button" class="rm-toggle" aria-expanded="false" aria-controls="${p.id}-body" aria-label="Show topics for ${esc(p.title)}">${PLAY}</button>
      </header>
      <div class="rm-body" id="${p.id}-body" inert><div class="rm-body__in">
        <p class="rm-obj"><b>Objective.</b> ${esc(p.objective)}</p>
        <h4>Topics to cover</h4>
        <ul class="rm-topics">${p.topics.map((t, ti) => `
          <li style="--i:${ti}"><label><input type="checkbox" data-t="${pi}-${ti}"${ticked.has(`${pi}-${ti}`) ? ' checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}</ul>
        <div class="rm-two">
          <div class="rm-box"><span>You will be able to</span><p>${esc(p.outcome)}</p></div>
          <div class="rm-box"><span>Target</span><p>${esc(p.target)}</p></div>
        </div>
        <div class="rm-links">${p.links.map(([l, h]) => `<a class="btn btn--outline btn--small" href="${h}">${esc(l)} →</a>`).join('')}</div>
      </div></div>
    </div>
  </article>`;

const pathHTML = (p, i) => `
  <article class="rm-path rm-rv" data-card style="--c:${p.color}">
    <header class="rm-head" data-head>
      <span class="rm-path__icon" aria-hidden="true">${p.icon}</span>
      <div class="rm-head__main"><h3>${esc(p.title)}</h3><p class="rm-sub">${esc(p.tag)}</p></div>
      <button type="button" class="rm-toggle" aria-expanded="false" aria-controls="path-${i}" aria-label="Show topics for ${esc(p.title)}">${PLAY}</button>
    </header>
    <div class="rm-body" id="path-${i}" inert><div class="rm-body__in">
      <h4>What to study</h4>
      <ul class="rm-tags">${p.topics.map((t, ti) => `<li style="--i:${ti}">${esc(t)}</li>`).join('')}</ul>
      <div class="rm-box"><span>Starter project</span><p>${esc(p.project)}</p></div>
      ${p.careers ? `<div class="rm-box"><span>Where it leads</span><p>${esc(p.careers)}</p></div>` : ''}
    </div></div>
  </article>`;

function render() {
  stats();
  $('flow').innerHTML = `<span class="rm-line" aria-hidden="true"></span>` + PHASES.map(phaseHTML).join('');
  $('paths').innerHTML = PATHS.map(pathHTML).join('');
  $('tools').innerHTML = TOOLS.map(([n, d]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(d)}</td></tr>`).join('');
  $('books').innerHTML = BOOKS.map(([t, a, w]) => `<li><b>${esc(t)}</b><span>${esc(a)}</span><em>${esc(w)}</em></li>`).join('');
}

/* ---------- progress ---------- */
function progress() {
  $('progress-text').textContent = `${ticked.size} of ${totalTopics} topics completed`;
  $('progress-fill').style.width = `${(ticked.size / totalTopics) * 100}%`;
  PHASES.forEach((p, pi) => {
    const n = p.topics.filter((_, ti) => ticked.has(`${pi}-${ti}`)).length;
    const c = document.querySelector(`[data-count="${pi}"]`);
    c.textContent = `${n}/${p.topics.length} done`;
    const card = $(p.id);
    card.classList.toggle('is-done', n === p.topics.length);
    card.querySelector('.rm-node span').textContent = n === p.topics.length ? '✓' : p.month;
  });
}

/* ---------- expand / collapse ---------- */
function setOpen(card, open) {
  card.classList.toggle('is-open', open);
  card.querySelector('.rm-toggle').setAttribute('aria-expanded', String(open));
  card.querySelector('.rm-body').inert = !open;
}
const cards = () => [...document.querySelectorAll('[data-card]')];

document.addEventListener('click', (e) => {
  const head = e.target.closest('[data-head]');
  if (head && !e.target.closest('a')) {
    const card = head.closest('[data-card]');
    setOpen(card, !card.classList.contains('is-open'));
    setTimeout(scrolled, 500);
  }
});
$('rm-expand').addEventListener('click', () => { cards().forEach((c) => setOpen(c, true)); setTimeout(scrolled, 500); });
$('rm-collapse').addEventListener('click', () => { cards().forEach((c) => setOpen(c, false)); setTimeout(scrolled, 500); });

document.addEventListener('change', (e) => {
  const cb = e.target.closest('input[data-t]'); if (!cb) return;
  cb.checked ? ticked.add(cb.dataset.t) : ticked.delete(cb.dataset.t);
  save(ticked); progress();
});

/* ---------- timeline line fills as you scroll ---------- */
const tl = $('flow');
let ticking = false;
function scrolled() {
  ticking = false;
  const r = tl.getBoundingClientRect(), mark = innerHeight * 0.55;
  tl.style.setProperty('--fill', String(Math.min(1, Math.max(0, (mark - r.top) / r.height))));
  tl.querySelectorAll('.rm-phase').forEach((ph) => ph.classList.toggle('is-reached', ph.getBoundingClientRect().top < mark));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(scrolled); } }, { passive: true });
addEventListener('resize', scrolled);

/* ---------- reveal on scroll ---------- */
function reveals() {
  const els = [...document.querySelectorAll('.rm-rv')];
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('rm-in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('rm-in'); io.unobserve(e.target); } }), { threshold: 0.08 });
  els.forEach((el) => io.observe(el));
  setTimeout(() => els.forEach((el) => el.classList.add('rm-in')), 3000);   // safety net
}

/* ---------- quotes ---------- */
const QUOTES = [
  ['Anyone who is not shocked by quantum theory has not understood it.', 'Niels Bohr'],
  ['I think I can safely say that nobody understands quantum mechanics.', 'Richard Feynman, 1965'],
  ['What I cannot create, I do not understand.', 'Richard Feynman'],
];
let qi = 0;
$('rm-q-next').addEventListener('click', () => {
  qi = (qi + 1) % QUOTES.length;
  const fig = $('rm-quote');
  fig.classList.remove('swap'); void fig.offsetWidth;
  $('rm-q-text').textContent = QUOTES[qi][0];
  $('rm-q-by').textContent = QUOTES[qi][1];
  fig.classList.add('swap');
});

/* ---------- start ---------- */
render(); progress(); reveals(); scrolled();
const hashCard = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
if (hashCard && hashCard.matches('[data-card]')) { setOpen(hashCard, true); setTimeout(() => hashCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }
/** roadmap.js - content of the 6-month QuantumVerse roadmap. */
