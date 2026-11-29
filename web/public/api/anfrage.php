<?php
// Anfrageformular von www.fischer-art.de – verschickt die Anfrage per E-Mail und leitet auf die Danke-Seite weiter.
// Läuft auf dem STRATO-Webspace (PHP). Keine Datenbank, keine Speicherung der Anfrage auf dem Server
// (nur ein anonymer Zähler gegen Massen-Spam, siehe Rate-Limit unten).

declare(strict_types=1);

const RECIPIENT = 'atelier@fischer-art.de';
const SENDER    = 'atelier@fischer-art.de';   // muss eine Adresse der eigenen Domain sein
const MIN_SECONDS = 3;                         // schneller ausgefüllt = Bot
const MAX_PER_HOUR = 5;                        // Anfragen pro IP und Stunde

$langs = ['de', 'en', 'zh'];
$lang  = in_array($_POST['lang'] ?? '', $langs, true) ? $_POST['lang'] : 'de';

function back(string $lang, bool $ok): void {
    header('Cache-Control: no-store');
    header('Location: ' . ($ok ? "/$lang/danke/" : "/$lang/?anfrage=fehler#kontakt"), true, 303);
    exit;
}
function clean(string $key, int $max): string {
    $v = trim((string)($_POST[$key] ?? ''));
    $v = preg_replace('/[^\P{C}\n\t]/u', '', $v) ?? '';      // Steuerzeichen entfernen
    return mb_substr($v, 0, $max);
}
function oneLine(string $v): string {
    return trim(preg_replace('/[\r\n]+/', ' ', $v) ?? '');   // kein Header-Injection über Zeilenumbrüche
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /', true, 303);
    exit;
}

// Spam-Schutz
if (($_POST['website'] ?? '') !== '') back($lang, true);    // Honeypot: Bot bekommt „Danke“, es wird nichts gesendet
$ts = (int)($_POST['ts'] ?? 0);
if ($ts > 0 && time() - $ts < MIN_SECONDS) back($lang, true);

$ipKey = sys_get_temp_dir() . '/fa_anfrage_' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . date('YmdH'));
$count = is_file($ipKey) ? (int)file_get_contents($ipKey) : 0;
if ($count >= MAX_PER_HOUR) back($lang, false);

// Felder
$topics  = [
    'auftrag' => 'Auftragsarbeit / Original', 'kunst-am-bau' => 'Kunst am Bau / Fassade', 'event' => 'Event im Atelier',
    'atelier' => 'Atelierrundgang', 'malen' => 'Malen mit Fischer-Art', 'sneaker' => 'Sneaker',
    'kauf' => 'Kauf: Kalender, Werk, Druck', 'presse' => 'Presse / Kooperation', 'sonstiges' => 'Sonstiges',
];
$budgets = [
    'bis-1000' => 'bis 1.000 €', '1000-5000' => '1.000 – 5.000 €', '5000-20000' => '5.000 – 20.000 €',
    'ueber-20000' => 'über 20.000 €', 'offen' => 'noch offen',
];

$name     = oneLine(clean('name', 120));
$email    = oneLine(clean('email', 160));
$phone    = oneLine(clean('telefon', 40));
$topicKey = clean('anliegen', 40);
$date     = clean('termin', 10);
$people   = clean('personen', 6);
$budgetKey = clean('budget', 20);
$message  = clean('nachricht', 5000);
$work     = oneLine(clean('werk', 160));

if ($name === '' || $message === '' || !isset($topics[$topicKey])
    || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    back($lang, false);
}
if ($date !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) $date = '';
if ($people !== '' && !ctype_digit($people)) $people = '';
$budget = $budgets[$budgetKey] ?? '';

// E-Mail
$dateDe = $date !== '' ? date('d.m.Y', strtotime($date)) : '–';
$body = implode("\n", [
    'Neue Anfrage über www.fischer-art.de',
    str_repeat('-', 40),
    'Anliegen:     ' . $topics[$topicKey],
    'Werk:         ' . ($work !== '' ? $work : '–'),
    'Name:         ' . $name,
    'E-Mail:       ' . $email,
    'Telefon:      ' . ($phone !== '' ? $phone : '–'),
    'Wunschtermin: ' . $dateDe,
    'Personen:     ' . ($people !== '' ? $people : '–'),
    'Budget:       ' . ($budget !== '' ? $budget : '–'),
    'Sprache:      ' . strtoupper($lang),
    str_repeat('-', 40),
    '',
    $message,
    '',
    str_repeat('-', 40),
    'Gesendet am ' . date('d.m.Y H:i') . ' Uhr.',
    'Antworten Sie einfach auf diese E-Mail – die Antwort geht direkt an ' . $email . '.',
]);

$subject = '=?UTF-8?B?' . base64_encode('Anfrage: ' . $topics[$topicKey] . ($work !== '' ? ' – ' . $work : '') . ' – ' . $name) . '?=';
$fromName = '=?UTF-8?B?' . base64_encode('Website Fischer-Art') . '?=';
$headers = implode("\r\n", [
    'From: ' . $fromName . ' <' . SENDER . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: fischer-art.de',
]);

$sent = mail(RECIPIENT, $subject, $body, $headers, '-f' . SENDER);
if ($sent) @file_put_contents($ipKey, (string)($count + 1));
back($lang, $sent);
