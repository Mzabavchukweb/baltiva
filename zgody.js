/* Baltiva: zgody na statystyki (GA4) i reklamy (piksel Meta). Ładowane tylko, gdy narzedzia/buduj.py ma identyfikatory w konfiguracja.json
   (window.BALTIVA_ANALITYKA = {ga4, pixel}). Do zgody nic się nie ładuje: Google Consent Mode v2 domyślnie „denied”, piksel Meta wcale.
   Wybór w localStorage „baltiva-zgody” (zgoda|odmowa); przycisk [data-zgody-ustawienia] w stopce otwiera okienko ponownie. */
(function () {
  var A = window.BALTIVA_ANALITYKA || {}, KLUCZ = 'baltiva-zgody';
  if (!A.ga4 && !A.pixel) return;
  var jezyk = ['pl', 'de', 'en'].indexOf(document.documentElement.lang) >= 0 ? document.documentElement.lang : 'pl';
  var T = {
    pl: { tekst: 'Za Twoją zgodą użyjemy plików cookies do statystyk odwiedzin i mierzenia reklam. Bez zgody strona działa tak samo.', tak: 'Zgadzam się', nie: 'Tylko niezbędne', wiecej: 'Polityka prywatności', ustawienia: 'Ustawienia cookies', polityka: 'polityka-prywatnosci.html' },
    de: { tekst: 'Mit Ihrer Einwilligung verwenden wir Cookies für Besuchsstatistiken und zur Messung von Werbung. Ohne Einwilligung funktioniert die Seite genauso.', tak: 'Einverstanden', nie: 'Nur notwendige', wiecej: 'Datenschutzerklärung', ustawienia: 'Cookie-Einstellungen', polityka: 'polityka-prywatnosci.html' },
    en: { tekst: 'With your consent we use cookies for visit statistics and to measure our ads. Without consent the site works just the same.', tak: 'I agree', nie: 'Essential only', wiecej: 'Privacy policy', ustawienia: 'Cookie settings', polityka: 'polityka-prywatnosci.html' }
  }[jezyk];

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });

  var zaladowane = false;
  function wlacz() {
    if (zaladowane) return;
    zaladowane = true;
    if (A.ga4) {
      gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(A.ga4);
      document.head.appendChild(s); gtag('js', new Date()); gtag('config', A.ga4);
    }
    if (A.pixel) {
      /* oficjalny fragment piksela Meta */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', A.pixel); window.fbq('track', 'PageView');
    }
  }

  var baner = null;
  function zapisz(wybor) {
    try { localStorage.setItem(KLUCZ, wybor); } catch (e) {}
    if (baner) baner.hidden = true;
    if (wybor === 'zgoda') wlacz();
    else if (zaladowane) location.reload();   /* wycofanie zgody: przeładowanie zatrzymuje już wczytane skrypty */
  }
  function pokaz() {
    if (!baner) {
      baner = document.createElement('div');
      baner.className = 'zgody';
      baner.setAttribute('role', 'region');
      baner.setAttribute('aria-label', T.ustawienia);
      var polityka = (document.querySelector('a[href$="polityka-prywatnosci.html"]') || {}).getAttribute ? document.querySelector('a[href$="polityka-prywatnosci.html"]').getAttribute('href') : T.polityka;
      baner.innerHTML = '<p>' + T.tekst + ' <a href="' + polityka + '">' + T.wiecej + '</a></p>' +
        '<div class="zgody-przyciski"><button type="button" class="btn" data-zgoda="odmowa">' + T.nie + '</button><button type="button" class="btn" data-zgoda="zgoda">' + T.tak + '</button></div>';
      baner.addEventListener('click', function (e) { var b = e.target.closest('[data-zgoda]'); if (b) zapisz(b.dataset.zgoda); });
      document.body.appendChild(baner);
    }
    baner.hidden = false;
  }

  var wybor = null;
  try { wybor = localStorage.getItem(KLUCZ); } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () {
    var stopka = document.querySelector('.stopka-dol nav');
    if (stopka) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'zgody-link'; b.setAttribute('data-zgody-ustawienia', ''); b.textContent = T.ustawienia;
      b.addEventListener('click', pokaz);
      stopka.appendChild(b);
    }
    if (wybor === 'zgoda') wlacz();
    else if (wybor !== 'odmowa') pokaz();
  });
})();
