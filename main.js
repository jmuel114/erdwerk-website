/* Erdwerk – ruhige, edle Bewegung. Ohne externe Bibliotheken. */
(function () {
  var doc = document.documentElement;
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Intro-Vorhang nur beim ersten Besuch pro Sitzung */
  var schonGesehen = false;
  try { schonGesehen = sessionStorage.getItem('erdwerk-intro') === '1'; sessionStorage.setItem('erdwerk-intro', '1'); } catch (e) {}
  if (schonGesehen || ruhig) doc.classList.add('ohne-intro');
  function fertig() { doc.classList.add('geladen'); starteReveals(); }
  if (schonGesehen || ruhig) { fertig(); }
  else { window.addEventListener('load', function () { setTimeout(fertig, 900); }); setTimeout(fertig, 2600); }

  /* Überschriften in Zeilen zerlegen (Zeilen sind per <br> getrennt) */
  document.querySelectorAll('.zeilen').forEach(function (el) {
    var teile = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = teile.map(function (t) { return '<span class="z"><span>' + t.trim() + '</span></span>'; }).join('');
  });

  /* Reveals beim Scrollen */
  var gestartet = false;
  function starteReveals() {
    if (gestartet) return; gestartet = true;
    var ziele = document.querySelectorAll('.rein, .zeilen, .enthuellen, .linie-gold');
    if (!('IntersectionObserver' in window) || ruhig) { ziele.forEach(function (e) { e.classList.add('da'); }); return; }
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    ziele.forEach(function (e) { io.observe(e); });
  }

  /* Kopfzeile: über dunklem Hero transparent, danach hell; beim Runterscrollen ausblenden */
  var kopf = document.querySelector('header.top');
  var letzte = 0;
  function kopfZustand() {
    var y = window.scrollY;
    if (!kopf) return;
    kopf.classList.toggle('fest', y > 60 || doc.classList.contains('immer-fest'));
    kopf.classList.toggle('weg', y > 400 && y > letzte + 4);
    if (y < letzte - 4) kopf.classList.remove('weg');
    letzte = y;
  }

  /* Sanfte Parallax-Bewegung für Bilder mit data-parallax */
  var parallax = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function bewegen() {
    var h = window.innerHeight;
    parallax.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      var staerke = parseFloat(el.getAttribute('data-parallax')) || 0.08;
      var mitte = (r.top + r.height / 2 - h / 2);
      var img = el.querySelector('img');
      if (img) img.style.transform = 'translate3d(0,' + (mitte * -staerke).toFixed(1) + 'px,0) scale(1.08)';
    });
  }

  var tick = false;
  function beimScrollen() {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { kopfZustand(); if (!ruhig) bewegen(); tick = false; });
  }
  window.addEventListener('scroll', beimScrollen, { passive: true });
  window.addEventListener('resize', beimScrollen);
  kopfZustand(); if (!ruhig) bewegen();

  /* Zahlen sanft hochzählen */
  if ('IntersectionObserver' in window && !ruhig) {
    var zio = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, ziel = parseFloat(el.getAttribute('data-zahl')), start = null, dauer = 1800;
        function schritt(t) {
          if (!start) start = t;
          var p = Math.min((t - start) / dauer, 1), eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(ziel * eased) + (el.getAttribute('data-suffix') || '');
          if (p < 1) requestAnimationFrame(schritt);
        }
        requestAnimationFrame(schritt);
        zio.unobserve(el);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-zahl]').forEach(function (el) { zio.observe(el); });
  }
})();
