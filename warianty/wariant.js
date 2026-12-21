/* Wersje wyglądu strony głównej: dodatki, których nie ma we wspólnym skrypt.js. */
(function () {
  var spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* film w hero nie rusza się, gdy gość ograniczył ruch w ustawieniach systemu */
  var film = document.querySelector('.hero-film');
  if (film && spokojnie) {
    film.removeAttribute('autoplay');
    film.pause();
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
