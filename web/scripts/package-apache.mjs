// Erzeugt ein Upload-Paket für klassisches Webhosting (Apache, z. B. IONOS, Strato, All-Inkl):
//   upload/paket/fischer-art-website/   – Inhalt 1:1 per SFTP in das Web-Verzeichnis der Domain kopieren
//   upload/paket/hochladen-windows.bat, hochladen-mac.command, ANLEITUNG.txt – Hochladen per Doppelklick
//   upload/fischer-art-website.zip       – alles zusammen
// Server und Benutzer für die Hochlade-Skripte stehen in upload.config.json (nicht im Git, enthält kein Passwort):
//   { "host": "…", "user": "…", "dir": "fischer-art-2026" }
// Die Netlify-Regeln (public/_redirects, netlify.toml) werden dabei in eine .htaccess übersetzt:
// Sprachweiterleitung, 301 für alte WordPress-Adressen, 404-Seiten, HTTPS, Caching, Sicherheits-Header.
// Aufruf: npm run build && npm run package:apache
import fs from "node:fs/promises"
import path from "node:path"
import { execFileSync } from "node:child_process"
// Schalter: --csp-enforce (CSP blockiert statt nur zu melden), --hsts-subdomains (HSTS auch für alle Subdomains –
// erst setzen, wenn wirklich jede Subdomain von fischer-art.de per HTTPS erreichbar ist, z. B. auch webmail.)
const CSP_ENFORCE = process.argv.includes("--csp-enforce")
const HSTS_SUB = process.argv.includes("--hsts-subdomains")

const OUT = path.resolve("out")
const DEST_ROOT = path.resolve("upload")
const PAKET = path.join(DEST_ROOT, "paket")
const DEST = path.join(PAKET, "fischer-art-website")
const cfg = JSON.parse(await fs.readFile(path.resolve("upload.config.json"), "utf8").catch(() => "{}"))

await fs.access(path.join(OUT, "de", "index.html")).catch(() => {
  throw new Error("out/ fehlt – zuerst `npm run build` ausführen.")
})

// --- alte WordPress-Adressen aus public/_redirects übernehmen (nur feste 301-Regeln) ---
const redirects = await fs.readFile(path.resolve("public/_redirects"), "utf8")
const legacy = []
for (const line of redirects.split("\n")) {
  const m = line.match(/^\/([a-z0-9-]+(?:\/[a-z0-9-]+)*)\/\*\s+(\/\S+)\s+301\s*$/i)
  if (m && !m[1].startsWith(":")) legacy.push([m[1], m[2]])
}

const esc = (s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")

const htaccess = `# Fischer-Art – Konfiguration für Apache-Webhosting (automatisch erzeugt, nicht von Hand ändern)
# Quelle: web/scripts/package-apache.mjs

Options -Indexes
DirectoryIndex index.html
AddDefaultCharset utf-8

<IfModule mod_mime.c>
  AddType image/webp .webp
  AddType video/mp4 .mp4
  AddType video/webm .webm
  AddType font/woff2 .woff2
  AddType application/manifest+json .webmanifest
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On

  # Immer mit www (eine Adresse für Google)
  RewriteCond %{HTTP_HOST} !^www\\. [NC]
  RewriteCond %{HTTP_HOST} ^(.+)$
  RewriteRule ^ https://www.%1%{REQUEST_URI} [R=301,L]

  # Immer HTTPS. Auch hinter einem Proxy des Hosters (X-Forwarded-Proto), damit keine Endlosschleife entsteht.
  # Falls der Hoster HTTPS schon selbst erzwingt und die Seite trotzdem nicht lädt: diese drei Zeilen mit # auskommentieren.
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !=https
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]

  # Startseite: Sprache nach Browsereinstellung, sonst Deutsch
  RewriteCond %{HTTP:Accept-Language} ^zh [NC]
  RewriteRule ^$ /zh/ [R=302,L]
  RewriteCond %{HTTP:Accept-Language} ^en [NC]
  RewriteRule ^$ /en/ [R=302,L]
  RewriteRule ^$ /de/ [R=302,L]

  # Adressen der alten WordPress-Seite (dauerhaft weiterleiten, Google-Platzierungen bleiben erhalten)
${legacy.map(([from, to]) => `  RewriteRule ^${esc(from)}(?:/.*)?$ ${to} [R=301,L]`).join("\n")}

  # Kunst am Bau hat eine eigene Seite
  RewriteRule ^(de|en|zh)/werk/kunst-am-bau(?:/.*)?$ /$1/kunst-am-bau/ [R=301,L]
  # /de/index.html usw. direkt aufgerufen → Ordner-URL (THE_REQUEST verhindert eine Schleife mit DirectoryIndex)
  RewriteCond %{THE_REQUEST} \\s/+(\\S*/)?index\\.html[\\s?] [NC]
  RewriteRule ^(.*/)?index\\.html$ https://%{HTTP_HOST}/$1 [R=301,L]

</IfModule>

# Unbekannte Adressen: Fehlerseite in der passenden Sprache (Status 404)
ErrorDocument 404 /de/nicht-gefunden/index.html
<If "%{REQUEST_URI} =~ m#^/en/#">
  ErrorDocument 404 /en/nicht-gefunden/index.html
</If>
<If "%{REQUEST_URI} =~ m#^/zh/#">
  ErrorDocument 404 /zh/nicht-gefunden/index.html
</If>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Strict-Transport-Security "max-age=31536000${HSTS_SUB ? "; includeSubDomains" : ""}"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()"
  Header always set Cross-Origin-Opener-Policy "same-origin"
  Header always set X-Permitted-Cross-Domain-Policies "none"
  Header always unset X-Powered-By
  # Nutzungsvorbehalt für Text und Data Mining / KI-Training (W3C TDMRep, § 44b Abs. 3 UrhG)
  Header always set tdm-reservation "1"
  # "ServerTokens Prod" lässt sich nur in der Server-Konfiguration setzen, nicht per .htaccess – das regelt STRATO.

  # Content-Security-Policy: Standard ist Report-Only (Verstöße nur in der Browser-Konsole, nichts wird blockiert).
  # Scharf schalten: npm run package:apache -- --csp-enforce
  Header always set ${CSP_ENFORCE ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only"} "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.google.com https://maps.google.com; worker-src 'self' blob:; form-action 'self'; base-uri 'self'; frame-ancestors 'self'; object-src 'none'; report-uri /api/csp-report.php; report-to csp"
  Header always set Reporting-Endpoints 'csp="https://www.fischer-art.de/api/csp-report.php"'

  # Dateien mit Versions-Kennung im Namen bzw. ?v= dürfen ein Jahr im Browser bleiben
  <If "%{REQUEST_URI} =~ m#^/(_next/static|_img|images|og)/#">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </If>
  <If "%{REQUEST_URI} =~ m#^/media/#">
    Header set Cache-Control "public, max-age=2592000"
  </If>
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

# Brotli, falls der Server es anbietet (sonst greift gzip/Deflate unten)
<IfModule mod_brotli.c>
  AddOutputFilterByType BROTLI_COMPRESS text/html text/css application/javascript application/json image/svg+xml text/plain application/xml
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/plain application/xml
</IfModule>
`

await fs.rm(DEST_ROOT, { recursive: true, force: true })
await fs.mkdir(PAKET, { recursive: true })
await fs.cp(OUT, DEST, { recursive: true })
// Netlify-eigene Dateien werden auf Apache nicht gebraucht
await fs.rm(path.join(DEST, "_redirects"), { force: true })
await fs.writeFile(path.join(DEST, ".htaccess"), htaccess)

// --- Hochlade-Skripte (nutzen das in Windows 10/11 und macOS eingebaute sftp; Passwort wird nur im Fenster abgefragt) ---
if (cfg.host && cfg.user) {
  const target = `${cfg.user}@${cfg.host}`
  // "-cd": Ist der SFTP-Zugang schon auf den Ordner beschränkt, schlägt der Wechsel harmlos fehl und es bleibt beim Startordner.
  const batch = [cfg.dir ? `-cd ${cfg.dir}` : "", "put -r fischer-art-website/. .", "bye"].filter(Boolean)
  const win = [
    "@echo off",
    "chcp 65001 >nul",
    'cd /d "%~dp0"',
    "echo.",
    "echo  Fischer-Art: neue Website wird zu STRATO hochgeladen",
    `echo  Ziel: ${cfg.host}${cfg.dir ? " / " + cfg.dir : ""}`,
    "echo.",
    "echo  Gleich wird nach dem SFTP-Passwort gefragt.",
    "echo  Beim Tippen erscheinen keine Zeichen - das ist normal. Danach Enter druecken.",
    "echo  Das Hochladen dauert je nach Leitung 5 bis 20 Minuten.",
    "echo.",
    `> "%TEMP%\\fa-upload.txt" (${batch.map((b) => `echo ${b}`).join("& ")})`,
    `sftp -o StrictHostKeyChecking=accept-new ${target} < "%TEMP%\\fa-upload.txt"`,
    "if errorlevel 1 (",
    "  echo.",
    "  echo  FEHLER beim Hochladen. Bitte ein Foto von diesem Fenster schicken.",
    ") else (",
    "  echo.",
    "  echo  FERTIG. Die neue Website liegt jetzt auf dem Server.",
    ")",
    'del "%TEMP%\\fa-upload.txt" 2>nul',
    "echo.",
    "pause",
  ].join("\r\n")
  const mac = [
    "#!/bin/bash",
    'cd "$(dirname "$0")" || exit 1',
    "echo",
    'echo "  Fischer-Art: neue Website wird zu STRATO hochgeladen"',
    `echo "  Ziel: ${cfg.host}${cfg.dir ? " / " + cfg.dir : ""}"`,
    "echo",
    'echo "  Gleich wird nach dem SFTP-Passwort gefragt. Beim Tippen erscheinen keine Zeichen - das ist normal."',
    "echo",
    `if printf '%s\\n' ${batch.map((b) => `'${b}'`).join(" ")} | sftp -o StrictHostKeyChecking=accept-new ${target}; then`,
    '  echo; echo "  FERTIG. Die neue Website liegt jetzt auf dem Server."',
    "else",
    '  echo; echo "  FEHLER beim Hochladen. Bitte ein Foto von diesem Fenster schicken."',
    "fi",
    'read -r -p "  Enter zum Schliessen ..."',
  ].join("\n")
  const howto = [
    "FISCHER-ART – NEUE WEBSITE HOCHLADEN",
    "",
    "1. Diese ZIP-Datei entpacken (Rechtsklick > Alle extrahieren).",
    "2. Im entpackten Ordner doppelklicken:",
    "     Windows:  hochladen-windows.bat",
    "     Mac:      hochladen-mac.command  (beim ersten Mal: Rechtsklick > Oeffnen)",
    "3. SFTP-Passwort von STRATO eintippen (es erscheinen keine Zeichen) und Enter druecken.",
    "4. Warten, bis FERTIG erscheint.",
    "",
    `Ziel: ${cfg.host}${cfg.dir ? "  Ordner: " + cfg.dir : ""}  Benutzer: ${cfg.user}`,
    "",
    "Danach im STRATO-Kundenlogin unter Domains das Ziel von fischer-art.de und www.fischer-art.de",
    `auf den Ordner /${cfg.dir || "…"} stellen. Zurueck zur alten Seite: Ziel wieder auf den alten Ordner stellen.`,
    "",
    "Ohne die Skripte geht es auch mit FileZilla: Protokoll SFTP, Server/Benutzer wie oben,",
    "den INHALT des Ordners fischer-art-website (inkl. der versteckten Datei .htaccess) hochladen.",
  ].join("\r\n")
  await fs.writeFile(path.join(PAKET, "hochladen-windows.bat"), win + "\r\n")
  await fs.writeFile(path.join(PAKET, "hochladen-mac.command"), mac + "\n", { mode: 0o755 })
  await fs.writeFile(path.join(PAKET, "ANLEITUNG.txt"), howto + "\r\n")
}

execFileSync("zip", ["-qr", "../fischer-art-website.zip", "."], { cwd: PAKET })
const { size } = await fs.stat(path.join(DEST_ROOT, "fischer-art-website.zip"))
console.log(`Upload-Paket fertig: upload/fischer-art-website.zip (${(size / 1048576).toFixed(1)} MB), ${legacy.length} alte Adressen weitergeleitet${cfg.host ? ", Hochlade-Skripte für " + cfg.host : ", OHNE Hochlade-Skripte (upload.config.json fehlt)"}`)
