<?php
/* Baltiva: formularz „Bezpłatna wycena przychodu” (strona główna i Dla właścicieli, PL/DE/EN).
   Przyjmuje tylko POST z skrypt.js, odpowiada JSON {ok: true} albo {ok: false, blad: "..."} z kodem HTTP.
   Adres odbiorcy i domena w konfiguracja.php (tworzy narzedzia/buduj.py z konfiguracja.json).
   Ochrona: pole-pułapka „strona”, limit 5 zgłoszeń na 15 min z jednego adresu IP, walidacja każdego pola.
   Dane osobowe nie trafiają do logów; w katalogu limitów zostaje tylko skrót adresu IP i czasy zgłoszeń. */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function odpowiedz(int $kod, array $dane): void {
    http_response_code($kod);
    echo json_encode($dane, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    odpowiedz(405, ['ok' => false, 'blad' => 'metoda']);
}

$konfiguracja = @include __DIR__ . '/konfiguracja.php';
if (!is_array($konfiguracja) || empty($konfiguracja['email']) || !filter_var($konfiguracja['email'], FILTER_VALIDATE_EMAIL)) {
    odpowiedz(503, ['ok' => false, 'blad' => 'konfiguracja']);
}

/* pułapka: człowiek nie widzi pola „strona”; wypełnione = bot. Udajemy sukces, nic nie wysyłamy. */
if (trim((string)($_POST['strona'] ?? '')) !== '') {
    odpowiedz(200, ['ok' => true]);
}

/* limit prób z jednego adresu */
$katalog = sys_get_temp_dir() . '/baltiva-limit';
if (!is_dir($katalog)) { @mkdir($katalog, 0700, true); }
$plik = $katalog . '/' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'baltiva');
$teraz = time();
$proby = array_filter(array_map('intval', @file($plik, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > $teraz - 900);
if (count($proby) >= 5) {
    odpowiedz(429, ['ok' => false, 'blad' => 'limit']);
}

$telefon = trim((string)($_POST['telefon'] ?? ''));
$cyfry = preg_replace('/\D/', '', $telefon);
if (strlen($cyfry) < 9 || strlen($cyfry) > 15 || !preg_match('/^[0-9 +()\-\/.]{9,25}$/', $telefon)) {
    odpowiedz(422, ['ok' => false, 'blad' => 'telefon']);
}
$imie = trim(preg_replace('/[\r\n\t]+/', ' ', (string)($_POST['imie'] ?? '')));
if (mb_strlen($imie) > 60) {
    odpowiedz(422, ['ok' => false, 'blad' => 'imie']);
}
$miejsca = ['Świnoujście', 'Uznam', 'Szklarska Poręba', 'Inne'];
$miejsce = (string)($_POST['miejsce'] ?? '');
if ($miejsce !== '' && !in_array($miejsce, $miejsca, true)) {
    odpowiedz(422, ['ok' => false, 'blad' => 'miejsce']);
}
$jezyk = in_array($_POST['jezyk'] ?? '', ['pl', 'de', 'en'], true) ? $_POST['jezyk'] : 'pl';

$tresc = "Nowa prośba o bezpłatną wycenę przychodu ze strony Baltiva.\n\n"
    . "Telefon: {$telefon}\n"
    . 'Imię: ' . ($imie !== '' ? $imie : '(nie podano)') . "\n"
    . 'Gdzie jest apartament: ' . ($miejsce !== '' ? $miejsce : '(nie wybrano)') . "\n"
    . 'Język strony: ' . strtoupper($jezyk) . "\n"
    . 'Wysłano: ' . date('d.m.Y H:i') . "\n";
$domena = preg_replace('/[^a-z0-9.\-]/', '', strtolower((string)($konfiguracja['domena'] ?? 'localhost')));
$naglowki = implode("\r\n", [
    'From: Strona Baltiva <formularz@' . $domena . '>',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);
$temat = '=?UTF-8?B?' . base64_encode('Wycena apartamentu: prośba o telefon ' . $telefon) . '?=';

if (!mail($konfiguracja['email'], $temat, $tresc, $naglowki)) {
    odpowiedz(502, ['ok' => false, 'blad' => 'wysylka']);
}
$proby[] = $teraz;
@file_put_contents($plik, implode("\n", $proby), LOCK_EX);
odpowiedz(200, ['ok' => true]);
