/**
 * layout.js
 * Builds the same header and footer on every page, so you edit them in ONE place.
 * Each page needs:  <div id="site-header"></div> ... <div id="site-footer"></div>
 * and:  <script type="module">import { mountLayout } from './js/components/layout.js'; mountLayout();</script>
 */
import { SITE, PAGES } from '../data/nav.js';

const LOGO = `
<svg class="brand__logo" viewBox="0 0 40 40" aria-hidden="true">
  <ellipse cx="20" cy="20" rx="17" ry="6.5" fill="none" stroke="#2563eb" stroke-width="2"/>
  <ellipse cx="20" cy="20" rx="17" ry="6.5" fill="none" stroke="#7c3aed" stroke-width="2" transform="rotate(60 20 20)"/>
  <ellipse cx="20" cy="20" rx="17" ry="6.5" fill="none" stroke="#0d9488" stroke-width="2" transform="rotate(120 20 20)"/>
  <circle cx="20" cy="20" r="3.4" fill="#0f1f4d"/>
</svg>`;

/** Which page are we on? "/learn.html" -> "learn.html", "/" -> "index.html" */
function currentPage() {
  const last = location.pathname.split('/').pop();
  return last === '' ? 'index.html' : last;
}

export function mountLayout() {
  const here = currentPage();
  const links = PAGES.map(
    (p) => `<a href="${p.href}"${p.href === here ? ' class="active" aria-current="page"' : ''}>${p.label}</a>`
  ).join('');

  const header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.innerHTML = `
      <div class="container site-header__inner">
        <a class="brand" href="index.html">${LOGO}
          <span class="brand__text"><span class="brand__name">QUANTUM<b>VERSE</b></span>
          <span class="brand__tag">${SITE.tagline}</span></span></a>
        <button class="menu-btn" aria-label="Menu" aria-expanded="false">☰</button>
        <nav class="nav" aria-label="Main">${links}</nav>
      </div>`;
    const btn = header.querySelector('.menu-btn');
    btn.addEventListener('click', () => {
      const open = header.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="container site-footer__inner">
        <span><b>${SITE.name}</b> · ${SITE.tagline}</span>
        <span>A single-qubit learning lab · © ${new Date().getFullYear()}</span>
      </div>`;
  }
}