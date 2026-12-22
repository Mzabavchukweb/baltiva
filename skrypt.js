/* Baltiva: menu mobilne, pasek rezerwacji (daty, okno silnika GuestSage), wycena dla właścicieli, wybór apartamentów na głównej i filtr na podstronie apartamentów, dzień nad morzem i w górach, pojawianie sekcji, pasek na telefonie, galeria. */
document.documentElement.classList.add('js');
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* teksty skryptu w języku strony (lang w <html>: pl, de, en) */
  var JEZYK = ['pl', 'de', 'en'].indexOf(document.documentElement.lang) >= 0 ? document.documentElement.lang : 'pl';
  var T = {
    pl: { miesiace: ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'],
      miesiaceD: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
      dni: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'], dzien: function (d, m, r) { return d + ' ' + m + ' ' + r; },
      noce: function (n) { return n + (n === 1 ? ' noc' : (n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14)) ? ' noce' : ' nocy'); },
      zakres: ' do ', od: 'od ', wybierzWyjazd: 'Wybierz dzień wyjazdu.', wybierzPrzyjazd: 'Wybierz dzień przyjazdu.', wybierzDaty: 'Wybierz daty przyjazdu i wyjazdu.',
      rezerwacja: 'Rezerwacja', zamknij: 'Zamknij', ramka: 'Rezerwacja apartamentu Baltiva',
      telKrotki: 'Numer ma za mało cyfr. Wpisz cały numer telefonu.', telPusty: 'Wpisz numer telefonu, żebyśmy mogli oddzwonić.',
      wysylam: 'Wysyłam…', bladWysylki: 'Nie udało się wysłać. Spróbuj jeszcze raz albo zadzwoń do nas.',
      pogoda: function (a, b, z) { return 'Świnoujście <b>' + a + '</b> · Szklarska Poręba <b>' + b + '</b><span class="zachod"> · zachód słońca nad morzem <b>' + z + '</b></span>'; } },
    de: { miesiace: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      dni: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], dzien: function (d, m, r) { return d + '. ' + m + ' ' + r; },
      noce: function (n) { return n + (n === 1 ? ' Nacht' : ' Nächte'); },
      zakres: ' bis ', od: 'ab ', wybierzWyjazd: 'Wählen Sie den Abreisetag.', wybierzPrzyjazd: 'Wählen Sie den Anreisetag.', wybierzDaty: 'Wählen Sie An- und Abreisedatum.',
      rezerwacja: 'Buchung', zamknij: 'Schließen', ramka: 'Buchung eines Baltiva-Apartments',
      telKrotki: 'Die Nummer hat zu wenige Ziffern. Bitte geben Sie die vollständige Telefonnummer ein.', telPusty: 'Bitte geben Sie Ihre Telefonnummer ein, damit wir Sie zurückrufen können.',
      wysylam: 'Wird gesendet…', bladWysylki: 'Das Senden hat nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an.',
      pogoda: function (a, b, z) { return 'Świnoujście <b>' + a + '</b> · Szklarska Poręba <b>' + b + '</b><span class="zachod"> · Sonnenuntergang am Meer <b>' + z + '</b></span>'; } },
    en: { miesiace: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      dni: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], dzien: function (d, m, r) { return d + ' ' + m + ' ' + r; },
      noce: function (n) { return n + (n === 1 ? ' night' : ' nights'); },
      zakres: ' to ', od: 'from ', wybierzWyjazd: 'Choose your departure date.', wybierzPrzyjazd: 'Choose your arrival date.', wybierzDaty: 'Choose your arrival and departure dates.',
      rezerwacja: 'Booking', zamknij: 'Close', ramka: 'Book a Baltiva apartment',
      telKrotki: 'The number is too short. Please enter your full phone number.', telPusty: 'Please enter your phone number so we can call you back.',
      wysylam: 'Sending…', bladWysylki: 'Sending failed. Please try again or give us a call.',
      pogoda: function (a, b, z) { return 'Świnoujście <b>' + a + '</b> · Szklarska Poręba <b>' + b + '</b><span class="zachod"> · sunset over the sea <b>' + z + '</b></span>'; } }
  }[JEZYK];
  T.miesiaceD = T.miesiaceD || T.miesiace;

  /* przełącznik języka w nagłówku */
  var jezyk = $('.jezyk-przycisk'), jezykLista = $('#jezyk-lista');
  if (jezyk && jezykLista) {
    var ustawJezyk = function (otwarte) { jezykLista.hidden = !otwarte; jezyk.setAttribute('aria-expanded', String(otwarte)); };
    jezyk.addEventListener('click', function () { ustawJezyk(jezykLista.hidden); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.jezyk')) ustawJezyk(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !jezykLista.hidden) { ustawJezyk(false); jezyk.focus(); } });
  }

  /* menu mobilne */
  var menu = $('#menu'), menuBtn = $('#menu-otworz');
  if (menu && menuBtn) {
    var ustawMenu = function (otwarte) {
      menu.classList.toggle('otwarte', otwarte);
      menu.setAttribute('aria-hidden', String(!otwarte));
      menuBtn.setAttribute('aria-expanded', String(otwarte));
      document.body.style.overflow = otwarte ? 'hidden' : '';
      (otwarte ? $('#menu-zamknij') : menuBtn).focus();
    };
    menuBtn.addEventListener('click', function () { ustawMenu(true); });
    $('#menu-zamknij').addEventListener('click', function () { ustawMenu(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('nav a')) ustawMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('otwarte')) ustawMenu(false); });
  }

  /* daty: przyjazd od dziś, wyjazd co najmniej dzień po przyjeździe */
  var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  /* kalendarz pobytu: przyjazd i wyjazd w jednym polu, daty w języku strony */
  var MIESIACE = T.miesiace, MIESIACE_D = T.miesiaceD, DNI = T.dni;
  var dataPl = function (s) { var p = s.split('-'); return JEZYK === 'en' ? p[2] + '/' + p[1] + '/' + p[0] : p[2] + '.' + p[1] + '.' + p[0]; };
  var noce = T.noce;

  $$('form[data-rezerwacja]').forEach(function (form) {
    var pole = $('[data-termin]', form), od = $('[name=przyjazd]', form), doo = $('[name=wyjazd]', form);
    var okno = $('.kalendarz', form), stan = $('.kalendarz-stan', okno), blad = $('.blad-dat', form);
    var dzis = iso(new Date()), widok = new Date();
    widok.setDate(1);

    function opisz() {
      if (od.value && doo.value) pole.value = dataPl(od.value) + T.zakres + dataPl(doo.value) + ', ' + noce(Math.round((new Date(doo.value) - new Date(od.value)) / 864e5));
      else pole.value = od.value ? T.od + dataPl(od.value) : '';
      stan.textContent = od.value && !doo.value ? T.wybierzWyjazd : od.value ? '' : T.wybierzPrzyjazd;
    }

    function rysuj() {
      /* dwa miesiące tylko tam, gdzie mieszczą się obok siebie (ok. 700 px); na tablecie i telefonie jeden */
      var ile = document.documentElement.clientWidth >= 1024 ? 2 : 1, html = '';
      for (var m = 0; m < ile; m++) {
        var pierwszy = new Date(widok.getFullYear(), widok.getMonth() + m, 1), rok = pierwszy.getFullYear(), mies = pierwszy.getMonth();
        html += '<div class="miesiac"><p>' + MIESIACE[mies] + ' ' + rok + '</p><div class="dni">';
        DNI.forEach(function (d) { html += '<span class="dzien-tyg">' + d + '</span>'; });
        for (var i = (pierwszy.getDay() + 6) % 7; i > 0; i--) html += '<span></span>';
        for (var d = 1, ostatni = new Date(rok, mies + 1, 0).getDate(); d <= ostatni; d++) {
          var data = iso(new Date(rok, mies, d)), klasa = data === od.value ? 'start' : data === doo.value ? 'koniec' : (od.value && doo.value && data > od.value && data < doo.value) ? 'w-zakresie' : '';
          html += '<button type="button" data-dzien="' + data + '" class="' + klasa + '" aria-label="' + T.dzien(d, MIESIACE_D[mies], rok) + '" aria-pressed="' + (klasa !== '') + '"' + (data < dzis ? ' disabled' : '') + '>' + d + '</button>';
        }
        html += '</div></div>';
      }
      $('.kalendarz-miesiace', okno).innerHTML = html;
      $('.poprzedni', okno).disabled = iso(widok).slice(0, 7) <= dzis.slice(0, 7);
      dopasuj();
    }
    /* kalendarz nie wychodzi poza ekran: przesunięcie w poziomie o tyle, ile wystaje (8 px marginesu) */
    function dopasuj() {
      okno.style.translate = '';
      if (okno.hidden) return;
      var r = okno.getBoundingClientRect(), szer = document.documentElement.clientWidth, dx = 0;
      if (r.right > szer - 8) dx = szer - 8 - r.right;
      if (r.left + dx < 8) dx = 8 - r.left;
      if (dx) okno.style.translate = Math.round(dx) + 'px 0';
    }

    function otworz() {
      if (od.value) { widok = new Date(od.value); widok.setDate(1); }
      okno.hidden = false; opisz(); rysuj();
      /* na telefonie kalendarz pod polem wychodzi poza dół ekranu: strona przewija się tak, żeby był cały widoczny */
      var r = okno.getBoundingClientRect();
      if (r.bottom > window.innerHeight) window.scrollBy({ top: Math.min(r.bottom - window.innerHeight + 12, r.top - 12), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function zamknij() { okno.hidden = true; }

    /* daty i goście zapamiętane na czas wizyty: wybór z głównej czeka w formularzu apartamentu */
    var goscie = $('[name=goscie]', form), PAMIEC = 'baltiva-pobyt';
    var miejsce = $('select[name=miejsce]', form);
    function zapamietaj() { try { sessionStorage.setItem(PAMIEC, JSON.stringify({ od: od.value, doo: doo.value, goscie: goscie.value, miejsce: miejsce ? miejsce.value : (JSON.parse(sessionStorage.getItem(PAMIEC) || '{}') || {}).miejsce })); } catch (e) {} }
    try {
      var z = JSON.parse(sessionStorage.getItem(PAMIEC) || 'null');
      if (z && z.od >= dzis && z.doo > z.od) { od.value = z.od; doo.value = z.doo; opisz(); }
      if (z && [].some.call(goscie.options, function (o) { return o.value === z.goscie; })) goscie.value = z.goscie;
      if (z && miejsce && [].some.call(miejsce.options, function (o) { return o.value === z.miejsce; })) miejsce.value = z.miejsce;
    } catch (e) {}
    goscie.addEventListener('change', zapamietaj);
    if (miejsce) miejsce.addEventListener('change', zapamietaj);

    pole.addEventListener('click', function () { if (okno.hidden) otworz(); else zamknij(); });
    pole.addEventListener('keydown', function (e) { if (e.key === 'Escape') zamknij(); else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); otworz(); var b = $('.dni button:not([disabled])', okno); if (b) b.focus(); } });
    okno.addEventListener('click', function (e) {
      e.stopPropagation();
      var dzien = e.target.closest('[data-dzien]');
      if (e.target.closest('.poprzedni')) { widok.setMonth(widok.getMonth() - 1); rysuj(); return; }
      if (e.target.closest('.nastepny')) { widok.setMonth(widok.getMonth() + 1); rysuj(); return; }
      if (!dzien) return;
      var data = dzien.dataset.dzien;
      if (!od.value || doo.value || data <= od.value) { od.value = data; doo.value = ''; }
      else doo.value = data;
      blad.textContent = '';
      opisz(); rysuj();
      var wybrany = $('[data-dzien="' + data + '"]', okno);
      if (wybrany) wybrany.focus();
      if (doo.value) { zapamietaj(); setTimeout(function () { zamknij(); pole.focus(); }, 250); }
    });
    okno.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zamknij(); pole.focus(); } });
    document.addEventListener('click', function (e) { if (!okno.hidden && !e.target.closest('.termin')) zamknij(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!od.value || !doo.value) { blad.textContent = T.wybierzDaty; otworz(); return; }
      var miasto = $('[name=miejsce]', form);
      var opis = [form.dataset.nazwa || (miasto ? miasto.options[miasto.selectedIndex].text.split(/[,:]/)[0] : ''), pole.value, goscie.options[goscie.selectedIndex].text].filter(Boolean).join(' · ');
      pokazRezerwacje(adresRezerwacji(form, miasto ? miasto.value : form.dataset.miejsce, od.value, doo.value), opis);
    });
  });

  /* silnik rezerwacji GuestSage (KWHotel): kategoria = lokalizacja, data-pokoj = typ pokoju apartamentu, data-miejsce = lokalizacja na karcie bez wyboru miasta */
  var SILNIK = 'https://be.guestsage.com/', OBIEKT = '74937a21-12a9-460d-8c7d-3679c99b2313';
  var KATEGORIE = { swinoujscie: '441', szklarska: '439' };
  function adresRezerwacji(form, miasto, przyjazd, wyjazd) {
    var goscie = parseInt($('[name=goscie]', form).value, 10) || 2;
    var p = new URLSearchParams({ arrivalDate: przyjazd, departureDate: wyjazd, personsCount: String(goscie), view: 'offers', currency: 'PLN' });
    if (KATEGORIE[miasto]) p.set('filterCategoryId', KATEGORIE[miasto]);
    if (form.dataset.pokoj) p.set('featuredRoomTypeId', form.dataset.pokoj);
    return SILNIK + JEZYK + '/' + OBIEKT + '?' + p.toString();
  }

  /* rezerwacja w oknie na stronie: silnik GuestSage w ramce, gość nie wychodzi z Baltivy */
  var oknoRez = null;
  function pokazRezerwacje(adres, opis) {
    if (!oknoRez) {
      oknoRez = document.createElement('dialog');
      oknoRez.className = 'okno-rezerwacji';
      oknoRez.setAttribute('aria-labelledby', 'rez-tytul');
      var znak = $('.logo img') ? $('.logo img').getAttribute('src') : 'img/logo.webp';   /* ta sama ścieżka co logo strony (także w /de/ i /en/) */
      oknoRez.innerHTML = '<div class="rez-gora"><span class="logo"><img src="' + znak + '" width="600" height="284" alt="Baltiva Apartment Management"></span>' +
        '<div class="rez-opis"><p id="rez-tytul">' + T.rezerwacja + '</p><p class="rez-termin"></p></div>' +
        '<button type="button" class="rez-zamknij">' + T.zamknij + '</button></div>' +
        '<iframe title="' + T.ramka + '" allow="payment"></iframe>';
      document.body.appendChild(oknoRez);
      $('.rez-zamknij', oknoRez).addEventListener('click', function () { oknoRez.close(); });
      oknoRez.addEventListener('close', function () { document.body.style.overflow = ''; });
    }
    $('.rez-termin', oknoRez).textContent = opis;
    $('iframe', oknoRez).src = adres;
    document.body.style.overflow = 'hidden';
    oknoRez.showModal();
  }

  /* wycena dla właścicieli: wymagany tylko telefon; z atrybutem action wysyłka do formularz.php (odpowiedź JSON {ok}),
     podziękowanie dopiero po potwierdzeniu serwera; bez action podziękowanie tylko na podglądzie (noindex) */
  $$('form[data-wycena]').forEach(function (form) {
    var tel = $('[name=telefon]', form), blad = $('.blad-formularza', form), przycisk = $('[type=submit]', form), napis = przycisk.textContent;
    tel.addEventListener('input', function () { blad.textContent = ''; tel.removeAttribute('aria-invalid'); });
    var dziekuj = function () { var dzieki = form.nextElementSibling; form.hidden = true; dzieki.hidden = false; dzieki.focus(); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (tel.value.replace(/\D/g, '').length < 9) {
        blad.textContent = tel.value ? T.telKrotki : T.telPusty;
        tel.setAttribute('aria-invalid', 'true');
        tel.focus();
        return;
      }
      if (!form.getAttribute('action')) {
        /* bez adresu wysyłki zgłoszenie nigdzie nie trafia: podziękowanie tylko na podglądzie (noindex), na stronie publicznej komunikat błędu */
        if (document.querySelector('meta[name=robots][content*=noindex]')) dziekuj(); else blad.textContent = T.bladWysylki;
        return;
      }
      var dane = new FormData(form); dane.append('jezyk', JEZYK);
      przycisk.disabled = true; przycisk.textContent = T.wysylam; blad.textContent = '';
      fetch(form.getAttribute('action'), { method: 'POST', body: dane, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(); }); })
        .then(dziekuj)
        .catch(function () { blad.textContent = T.bladWysylki; przycisk.disabled = false; przycisk.textContent = napis; });
    });
  });

  /* katalog: zakładki miejscowości, karty wjeżdżają po kolei */
  function odslon(karty) {
    karty.forEach(function (el, i) {
      el.classList.remove('widoczne');
      el.style.transitionDelay = Math.min(i, 6) * 0.08 + 's';
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { karty.forEach(function (el) { el.classList.add('widoczne'); }); }); });
  }
  function wybierzMiasto(nazwa) {
    $$('#apartamenty .miasta [data-miasto]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.miasto === nazwa)); });
    $$('.miasto[data-miasto]').forEach(function (m) {
      var bylo = m.hidden;
      m.hidden = m.dataset.miasto !== nazwa;
      if (!m.hidden && bylo) odslon($$('.karta', m));
    });
  }
  var poleMiasta = $('form[data-rezerwacja] select[name=miejsce]');
  $$('#apartamenty .miasta [data-miasto]').forEach(function (b) {
    b.addEventListener('click', function () {
      wybierzMiasto(b.dataset.miasto);
      if (poleMiasta && poleMiasta.value !== b.dataset.miasto) { poleMiasta.value = b.dataset.miasto; poleMiasta.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });
  if (poleMiasta && $('.miasto[data-miasto]')) {
    poleMiasta.addEventListener('change', function () { wybierzMiasto(poleMiasta.value); });
    if ($('.miasto[data-miasto="' + poleMiasta.value + '"]')) wybierzMiasto(poleMiasta.value);
  }

  /* podstrona apartamentów: filtr miejscowości (z adresu ?miasto=szklarska), ta sama miejscowość w wyszukiwarce, adres bez przeładowania */
  var filtry = $$('[data-filtr]');
  if (filtry.length) {
    var filtruj = function (nazwa, zapisz) {
      if (!filtry.some(function (b) { return b.dataset.filtr === nazwa; })) nazwa = 'wszystkie';
      filtry.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtr === nazwa)); });
      $$('[data-grupa]').forEach(function (g) {
        var bylo = g.hidden;
        g.hidden = nazwa !== 'wszystkie' && g.dataset.grupa !== nazwa;
        if (!g.hidden && bylo) odslon($$('.karta', g));
      });
      var dokad = $('form[data-rezerwacja] [name=miejsce]');
      if (dokad && nazwa !== 'wszystkie') dokad.value = nazwa;
      if (zapisz) history.replaceState(null, '', nazwa === 'wszystkie' ? location.pathname : '?miasto=' + nazwa);
    };
    filtry.forEach(function (b) { b.addEventListener('click', function () { filtruj(b.dataset.filtr, true); }); });
    filtruj(new URLSearchParams(location.search).get('miasto') || 'wszystkie', false);
  }

  /* „Sprawdź dostępność” na karcie: apartament trafia do wyszukiwarki; z datami od razu okno rezerwacji, bez dat kalendarz.
     Na stronie apartamentu (formularz bez wyboru miasta) formularz na chwilę przejmuje kartę z „Inne apartamenty”, po wysłaniu wraca do swojego. */
  var szukaj = $('form[data-rezerwacja]');
  if (szukaj && $$('[data-rezerwuj]').length) {
    var wybor = $('[name=miejsce]', szukaj), podpis = $('[data-panel-nazwa]');
    var wlasny = { pokoj: szukaj.dataset.pokoj, nazwa: szukaj.dataset.nazwa, miejsce: szukaj.dataset.miejsce, podpis: podpis && podpis.textContent };
    var ustaw = function (pokoj, nazwa, miejsce) {
      if (pokoj) szukaj.dataset.pokoj = pokoj; else delete szukaj.dataset.pokoj;
      if (nazwa) szukaj.dataset.nazwa = nazwa; else delete szukaj.dataset.nazwa;
      if (wybor) wybor.value = miejsce; else szukaj.dataset.miejsce = miejsce;
    };
    if (wybor) wybor.addEventListener('change', function () { delete szukaj.dataset.pokoj; delete szukaj.dataset.nazwa; });
    else szukaj.addEventListener('submit', function () {
      ustaw(wlasny.pokoj, wlasny.nazwa, wlasny.miejsce);
      if (podpis) podpis.textContent = wlasny.podpis;
    });
    $$('[data-rezerwuj]').forEach(function (b) {
      b.addEventListener('click', function () {
        ustaw(b.dataset.pokoj, b.dataset.nazwa, b.dataset.rezerwuj);
        if (podpis) podpis.textContent = [b.dataset.nazwa].concat(wlasny.podpis.split(' · ').slice(1)).join(' · ');
        if ($('[name=wyjazd]', szukaj).value) { szukaj.requestSubmit(); return; }
        szukaj.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
        setTimeout(function () { $('[data-termin]', szukaj).click(); }, 450);
      });
    });
  }

  /* dzień nad morzem i w górach */
  $$('[data-dzien-miejsce]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.dataset.dzienMiejsce;
      $$('[data-dzien-miejsce]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-dzien-foto]').forEach(function (f) { f.hidden = f.dataset.dzienFoto !== m; });
      $$('[data-dzien-plan]').forEach(function (pl) {
        pl.hidden = pl.dataset.dzienPlan !== m;
        if (!pl.hidden) odslon($$('li', pl));
      });
    });
  });

  /* pojawianie przy przewijaniu */
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (wpisy) {
      var kolejny = 0;
      wpisy.forEach(function (w) {
        if (!w.isIntersecting) return;
        w.target.style.transitionDelay = (kolejny++ * 0.12) + 's';
        w.target.classList.add('widoczne');
        obs.unobserve(w.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.pokaz').forEach(function (el) { obs.observe(el); });
  } else {
    $$('.pokaz').forEach(function (el) { el.classList.add('widoczne'); });
  }

  /* przycisk telefonu na komputerze pojawia się po przewinięciu pierwszego ekranu */
  var tel = $('.tel-btn');
  if (tel) {
    var pokazTel = function () { tel.classList.toggle('widoczny', window.scrollY > window.innerHeight * 0.6); };
    window.addEventListener('scroll', pokazTel, { passive: true });
    pokazTel();
  }

  /* pasek rezerwacji na telefonie: widoczny, gdy formularz zniknie z ekranu */
  var pasek = $('.pasek-mobilny'), formularz = $('[data-rezerwacja]');
  if (pasek && formularz && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (w) {
      pasek.classList.toggle('widoczny', !w[0].isIntersecting && w[0].boundingClientRect.top < 0);
    }).observe(formularz);
  }

  /* galeria pełnoekranowa karty apartamentu: pas zdjęć przewijany palcem (scroll-snap), strzałki i klawiatura na komputerze,
     na telefonie zamykanie ruchem w dół */
  var lb = $('#lightbox');
  if (lb) {
    var zdjecia = JSON.parse(lb.dataset.zdjecia), nr = 0, tor = $('.lb-tor', lb), licznik = $('.licznik', lb), ostatni = null, slajdy = [];
    var ruch = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    var zbuduj = function () {
      if (slajdy.length) return;
      zdjecia.forEach(function (z, i) {
        var f = document.createElement('figure'), im = document.createElement('img');
        im.alt = z[1]; im.decoding = 'async'; im.dataset.src = z[0]; im.draggable = false;
        f.appendChild(im); tor.appendChild(f); slajdy.push(im);
      });
    };
    var laduj = function (n) { [n - 1, n, n + 1].forEach(function (k) { var im = slajdy[(k + zdjecia.length) % zdjecia.length]; if (im && !im.src) im.src = im.dataset.src; }); };
    var ustawLicznik = function () { licznik.textContent = (nr + 1) + ' / ' + zdjecia.length; };
    var idz = function (n, plynnie) {
      nr = Math.max(0, Math.min(zdjecia.length - 1, n)); laduj(nr); ustawLicznik();
      tor.scrollTo({ left: nr * tor.clientWidth, behavior: plynnie && ruch ? 'smooth' : 'auto' });
    };
    var czeka = false;
    tor.addEventListener('scroll', function () {
      if (czeka) return; czeka = true;
      requestAnimationFrame(function () {
        czeka = false;
        var n = Math.round(tor.scrollLeft / Math.max(1, tor.clientWidth));
        if (n !== nr && n >= 0 && n < zdjecia.length) { nr = n; ustawLicznik(); }
        laduj(nr);
      });
    }, { passive: true });
    var otworz = function (n) {
      ostatni = document.activeElement; zbuduj();
      lb.classList.add('otwarte'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
      idz(n, false); $('.zamknij', lb).focus({ preventScroll: true });
    };
    var zamknij = function () {
      lb.classList.remove('otwarte'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
      tor.style.transform = ''; lb.style.removeProperty('--tlo');
      if (ostatni) ostatni.focus({ preventScroll: true });
    };
    $$('[data-zdjecie]').forEach(function (b) { b.addEventListener('click', function () { otworz(+b.dataset.zdjecie); }); });
    $('.poprzednie', lb).addEventListener('click', function () { idz(nr === 0 ? zdjecia.length - 1 : nr - 1, nr !== 0); });
    $('.nastepne', lb).addEventListener('click', function () { idz(nr === zdjecia.length - 1 ? 0 : nr + 1, nr !== zdjecia.length - 1); });
    $('.zamknij', lb).addEventListener('click', zamknij);
    window.addEventListener('resize', function () { if (lb.classList.contains('otwarte')) idz(nr, false); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('otwarte')) return;
      if (e.key === 'Escape') zamknij();
      if (e.key === 'ArrowLeft') { e.preventDefault(); idz(nr - 1, true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); idz(nr + 1, true); }
    });
    /* ruch palcem w dół zamyka galerię (poziome przesuwanie zostaje przeglądarce) */
    var y0 = null, x0 = 0, dy = 0, pion = null;
    tor.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { y0 = null; return; } y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; pion = null; }, { passive: true });
    tor.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      var ddy = e.touches[0].clientY - y0, ddx = e.touches[0].clientX - x0;
      if (pion === null && (Math.abs(ddy) > 8 || Math.abs(ddx) > 8)) pion = Math.abs(ddy) > Math.abs(ddx);
      if (!pion) return;
      dy = Math.max(0, ddy);
      tor.style.transition = 'none';
      tor.style.transform = 'translate3d(0,' + dy + 'px,0)';
      lb.style.setProperty('--tlo', String(Math.max(0.35, 1 - dy / 500)));
    }, { passive: true });
    tor.addEventListener('touchend', function () {
      if (y0 === null) return;
      y0 = null; tor.style.transition = '';
      if (pion && dy > 110) { zamknij(); return; }
      tor.style.transform = ''; lb.style.removeProperty('--tlo');
    });
  }

  /* galeria na telefonie: pas zdjęć przewijany palcem, licznik w rogu */
  var galeria = $('.galeria:not(.jedno)');
  if (galeria) {
    var fotki = $$('button:not(.wszystkie)', galeria);
    var ramka = document.createElement('div'), gLicznik = document.createElement('span');
    ramka.className = 'galeria-ramka'; gLicznik.className = 'galeria-licznik'; gLicznik.setAttribute('aria-hidden', 'true');
    galeria.parentNode.insertBefore(ramka, galeria); ramka.appendChild(galeria); ramka.appendChild(gLicznik);
    var gUstaw = function () { var n = Math.round(galeria.scrollLeft / Math.max(1, galeria.clientWidth)); gLicznik.textContent = Math.min(n + 1, fotki.length) + ' / ' + fotki.length; };
    var gCzeka = false;
    galeria.addEventListener('scroll', function () { if (gCzeka) return; gCzeka = true; requestAnimationFrame(function () { gCzeka = false; gUstaw(); }); }, { passive: true });
    gUstaw();
  }

  /* nagłówek przyklejony na telefonie i tablecie: cień po zjechaniu z góry strony */
  var nag = $('.nav');
  if (nag) {
    var nCzeka = false, nUstaw = function () { nCzeka = false; nag.classList.toggle('przewiniete', window.scrollY > 8); };
    window.addEventListener('scroll', function () { if (!nCzeka) { nCzeka = true; requestAnimationFrame(nUstaw); } }, { passive: true });
    nUstaw();
  }

  /* film hero stoi, gdy system prosi o ograniczenie ruchu */
  var film = $('.kadr .film');
  if (film && matchMedia('(prefers-reduced-motion: reduce)').matches) { film.removeAttribute('autoplay'); film.pause(); }

  /* hero: przy przewijaniu krajobraz zostaje w tyle, ptaki odlatują w górę */
  var kadr = $('.kadr');
  if (kadr && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var czeka = false;
    window.addEventListener('scroll', function () {
      if (czeka) return;
      czeka = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, kadr.offsetHeight);
        kadr.style.setProperty('--s', y);
        czeka = false;
      });
    }, {passive: true});
  }

  /* pogoda na żywo: temperatura w obu miejscach i zachód słońca nad Bałtykiem (Open-Meteo, bez klucza) */
  var pogoda = $('[data-pogoda]');
  if (pogoda && window.fetch) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=53.92,50.83&longitude=14.27,15.52&current=temperature_2m&daily=sunset&timezone=Europe%2FWarsaw&forecast_days=1';
    fetch(url).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (d) {
      var t = function (i) { return Math.round(d[i].current.temperature_2m).toString().replace('-', '\u2212') + '\u00b0'; };
      pogoda.innerHTML = T.pogoda(t(0), t(1), d[0].daily.sunset[0].slice(11, 16));
      pogoda.hidden = false;
    }).catch(function () {});
  }
})();

/* Ilustracje sekcji ożywione filmem jak hero (Kling, pętla start = koniec). Obraz zostaje plakatem; film ładuje się dopiero przy sekcji,
   gra tylko na ekranie, przy „ogranicz ruch” zostaje obraz. Pliki: film/tlo-<nazwa>-1240.mp4 (telefon) i -1860.mp4. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var FILMY = ['pomost', 'stopka', 'wieczor', 'morze', 'gory'];
  var tel = matchMedia('(max-width:760px)').matches;
  var widok = new IntersectionObserver(function (w) { w.forEach(function (e) { if (e.isIntersecting) { var p = e.target.play(); if (p) p.catch(function () {}); } else e.target.pause(); }); });
  var blisko = new IntersectionObserver(function (wpisy) {
    wpisy.forEach(function (w) {
      if (!w.isIntersecting) return;
      blisko.unobserve(w.target);
      var img = w.target, n = (img.currentSrc || img.src).match(/tlo-([a-z]+)\.webp/);
      if (!n || FILMY.indexOf(n[1]) < 0) return;
      var v = document.createElement('video');
      v.className = img.className; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.hidden = img.hidden;
      v.setAttribute('aria-hidden', 'true'); v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.src = img.src.replace(/img\/tlo-[a-z]+\.webp.*$/, 'film/tlo-' + n[1] + (tel ? '-1240' : '-1860') + '.mp4');
      v.poster = img.currentSrc || img.src;
      v.addEventListener('playing', function () { img.style.visibility = 'hidden'; }, {once: true});
      new MutationObserver(function () { v.hidden = img.hidden; }).observe(img, {attributes: true, attributeFilter: ['hidden']});
      img.after(v); widok.observe(v);
    });
  }, {rootMargin: '600px'});
  [].slice.call(document.querySelectorAll('img.tlo-ilu')).forEach(function (i) { blisko.observe(i); });
})();
