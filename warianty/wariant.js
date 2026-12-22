/* Wersje wyglądu strony głównej: dodatki, których nie ma we wspólnym skrypt.js. */
(function () {
  var spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* filmy nie ruszają się, gdy gość ograniczył ruch w ustawieniach systemu; zostaje pierwsza klatka */
  if (spokojnie) {
    [].forEach.call(document.querySelectorAll('.hero-film'), function (f) { f.removeAttribute('autoplay'); f.pause(); });
  }

  /* hero wersji A: „Nad morzem / W górach” ustawia miejscowość w wyszukiwarce (a przez nią apartamenty niżej) i zmienia zdjęcie */
  var wybory = [].slice.call(document.querySelectorAll('[data-hero-miejsce]'));
  var poleMiejsce = document.querySelector('form[data-rezerwacja] [name=miejsce]');
  if (wybory.length && poleMiejsce) {
    var ustaw = function (miejsce) {
      wybory.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.heroMiejsce === miejsce)); });
      [].forEach.call(document.querySelectorAll('[data-hero-foto]'), function (f) { f.hidden = f.dataset.heroFoto !== miejsce; });
    };
    wybory.forEach(function (b) {
      b.addEventListener('click', function () {
        poleMiejsce.value = b.dataset.heroMiejsce;
        poleMiejsce.dispatchEvent(new Event('change', { bubbles: true }));
        ustaw(b.dataset.heroMiejsce);
      });
    });
    poleMiejsce.addEventListener('change', function () { ustaw(poleMiejsce.value); });
    ustaw(poleMiejsce.value);   /* miejscowość zapamiętana z poprzedniej strony */
  }

  /* przesuwany rząd (karty apartamentów albo zdjęcia): strzałki przewijają o jeden element i gasną na końcu rzędu */
  [].forEach.call(document.querySelectorAll('[data-tor]'), function (tor) {
    var pas = tor.querySelector('[data-tor-pas]'), wstecz = tor.querySelector('[data-tor-wstecz]'), dalej = tor.querySelector('[data-tor-dalej]');
    if (!pas || !wstecz || !dalej) return;
    var krok = function () {
      var pierwszy = pas.firstElementChild;
      return pierwszy ? pierwszy.getBoundingClientRect().width + (parseFloat(getComputedStyle(pas).columnGap) || 0) : pas.clientWidth;
    };
    var postep = tor.querySelector('[data-tor-postep] span'), licznik = tor.querySelector('[data-tor-licznik]');
    var stan = function () {
      wstecz.disabled = pas.scrollLeft < 8;
      dalej.disabled = pas.scrollLeft + pas.clientWidth > pas.scrollWidth - 8;
      /* wskaźnik położenia: pasek pokazuje widoczny fragment rzędu, licznik numer pierwszej widocznej karty */
      if (postep) { postep.style.width = (pas.clientWidth / pas.scrollWidth * 100) + '%'; postep.style.left = (pas.scrollLeft / pas.scrollWidth * 100) + '%'; }
      if (licznik) {
        var ile = pas.children.length, pierwsza = Math.min(ile, Math.round(pas.scrollLeft / krok()) + 1);
        licznik.textContent = pierwsza + ' / ' + ile;
      }
    };
    var przesun = function (kierunek) { pas.scrollBy({ left: kierunek * krok(), behavior: spokojnie ? 'auto' : 'smooth' }); };
    wstecz.addEventListener('click', function () { przesun(-1); });
    dalej.addEventListener('click', function () { przesun(1); });
    pas.addEventListener('scroll', stan, { passive: true });
    window.addEventListener('resize', stan);
    stan();
  });
})();
