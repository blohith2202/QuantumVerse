(function () {
  var ID = 'qkd-card';
  function build() {
    var a = document.createElement('a');
    a.id = ID; a.href = 'qkd.html'; a.className = 'card card--link';
    a.style.maxWidth = '420px';
    a.innerHTML = '<div class="card__num" style="background:linear-gradient(135deg,#2563eb,#8b5cf6)">\uD83D\uDD10</div>' +
      '<h3>Quantum Key Distribution (BB84)</h3>' +
      '<p>Share a secret key using photons, then catch an eavesdropper with the QBER.</p>' +
      '<p style="margin-top:10px"><small><b>Intermediate</b> \u00b7 10 min \u00b7 Open experiment \u2192</small></p>';
    return a;
  }
  function place() {
    if (document.getElementById(ID)) return;
    var a = build();
    var h = Array.prototype.slice.call(document.querySelectorAll('h1,h2,h3,h4'))
      .filter(function (e) { return /double-slit experiment/i.test(e.textContent); })[0];
    var host = h && h.closest('.card,article,li');
    if (host && host.parentElement) { host.insertAdjacentElement('afterend', a); return; }
    var m = document.querySelector('main') || document.body;
    var w = document.createElement('div');
    w.className = 'container'; w.style.cssText = 'padding-top:24px;padding-bottom:40px';
    w.appendChild(a); m.appendChild(w);
  }
  var pending = false;
  function check() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; place(); }); }
  place();
  new MutationObserver(function () { if (!document.getElementById(ID)) check(); })
    .observe(document.body, { childList: true, subtree: true });
})();