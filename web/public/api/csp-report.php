<?php
// Nimmt CSP-Verstoßmeldungen der Browser entgegen (report-uri und report-to) und schreibt sie
// ohne IP-Adresse in api/csp-log/reports.log (per SFTP abrufbar, im Web gesperrt). Max. 512 KB, danach wird nichts mehr angehängt.
declare(strict_types=1);

const LOG_DIR  = __DIR__ . '/csp-log';
const LOG_FILE = LOG_DIR . '/reports.log';
const MAX_SIZE = 512 * 1024;

http_response_code(204);
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') exit;

$raw = file_get_contents('php://input', false, null, 0, 16 * 1024);
$data = json_decode((string)$raw, true);
if (!is_array($data)) exit;

// report-uri: {"csp-report": {...}}; report-to: [{"type":"csp-violation","body":{...}}, ...]
$items = isset($data['csp-report']) ? [$data['csp-report']] : array_map(fn($r) => $r['body'] ?? [], array_filter($data, 'is_array'));

$pick = function (array $r, string ...$keys): string {
    foreach ($keys as $k) if (isset($r[$k]) && is_scalar($r[$k])) return mb_substr(preg_replace('/[\r\n\t]+/', ' ', (string)$r[$k]) ?? '', 0, 300);
    return '';
};

if (!is_dir(LOG_DIR)) @mkdir(LOG_DIR, 0750, true);
if (is_file(LOG_FILE) && filesize(LOG_FILE) > MAX_SIZE) exit;

$lines = '';
foreach (array_slice($items, 0, 20) as $r) {
    if (!is_array($r)) continue;
    $lines .= implode("\t", [
        date('c'),
        $pick($r, 'effective-directive', 'effectiveDirective', 'violated-directive'),
        $pick($r, 'blocked-uri', 'blockedURL'),
        $pick($r, 'document-uri', 'documentURL'),
        $pick($r, 'source-file', 'sourceFile') . ':' . $pick($r, 'line-number', 'lineNumber'),
        $pick($r, 'disposition'),
    ]) . "\n";
}
if ($lines !== '') @file_put_contents(LOG_FILE, $lines, FILE_APPEND | LOCK_EX);
