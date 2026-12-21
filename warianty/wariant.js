/* Wersje wyglądu strony głównej: dodatki, których nie ma we wspólnym skrypt.js. */
(function () {
  var spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* filmy nie ruszają się, gdy gość ograniczył ruch w ustawieniach systemu; zostaje pierwsza klatka */
  var filmy = [].slice.call(document.querySelectorAll('.hero-film, .okno-film, [data-film-w-widoku]'));
  if (spokojnie) {
    filmy.forEach(function (f) { f.removeAttribute('autoplay'); f.pause(); });
  } else if ('IntersectionObserver' in window) {
    /* film niżej na stronie ładuje się i gra dopiero, gdy jest na ekranie */
    var widok = new IntersectionObserver(function (wpisy) {
      wpisy.forEach(function (w) {
        if (w.isIntersecting) { var p = w.target.play(); if (p) p.catch(function () {}); } else w.target.pause();
      });
    }, { rootMargin: '200px 0px' });
    filmy.filter(function (f) { return f.hasAttribute('data-film-w-widoku'); }).forEach(function (f) { widok.observe(f); });
  }

  /* przesuwany rząd apartamentów: strzałki przewijają o jedną kartę i gasną na końcu rzędu */
  [].forEach.call(document.querySelectorAll('[data-tor]'), function (tor) {
    var pas = tor.querySelector('[data-tor-pas]'), wstecz = tor.querySelector('[data-tor-wstecz]'), dalej = tor.querySelector('[data-tor-dalej]');
    if (!pas || !wstecz || !dalej) return;
    var krok = function () {
      var karta = pas.querySelector('.karta');
      return karta ? karta.getBoundingClientRect().width + (parseFloat(getComputedStyle(pas).columnGap) || 0) : pas.clientWidth;
    };
    var stan = function () {
      wstecz.disabled = pas.scrollLeft < 8;
      dalej.disabled = pas.scrollLeft + pas.clientWidth > pas.scrollWidth - 8;
    };
    var przesun = function (kierunek) { pas.scrollBy({ left: kierunek * krok(), behavior: spokojnie ? 'auto' : 'smooth' }); };
    wstecz.addEventListener('click', function () { przesun(-1); });
    dalej.addEventListener('click', function () { przesun(1); });
    pas.addEventListener('scroll', stan, { passive: true });
    window.addEventListener('resize', stan);
    stan();
  });

  /* pytania: lista po lewej, po prawej odpowiedź na wybrane pytanie (na telefonie wszystkie odpowiedzi zostają widoczne) */
  [].forEach.call(document.querySelectorAll('[data-pytania]'), function (uklad) {
    var przyciski = [].slice.call(uklad.querySelectorAll('.pytania-lista button'));
    var pokaz = function (wybrany) {
      przyciski.forEach(function (b) {
        b.setAttribute('aria-expanded', String(b === wybrany));
        document.getElementById(b.getAttribute('aria-controls')).classList.toggle('schowana', b !== wybrany);
      });
    };
    przyciski.forEach(function (b) { b.addEventListener('click', function () { pokaz(b); }); });
    uklad.classList.add('aktywne');
    pokaz(przyciski[0]);
  });
})();
