// Erzeugt ein Upload-Paket für klassisches Webhosting (Apache, z. B. IONOS, Strato, All-Inkl):
//   upload/fischer-art-website/   – Inhalt 1:1 per FTP in das Web-Verzeichnis der Domain kopieren
//   upload/fischer-art-website.zip
// Die Netlify-Regeln (public/_redirects, netlify.toml) werden dabei in eine .htaccess übersetzt:
// Sprachweiterleitung, 301 für alte WordPress-Adressen, 404-Seiten, HTTPS, Caching, Sicherheits-Header.
// Aufruf: npm run build && npm run package:apache
import fs from "node:fs/promises"
import path from "node:path"
import { execFileSync } from "node:child_process"

const OUT = path.resolve("out")
const DEST_ROOT = path.resolve("upload")
const DEST = path.join(DEST_ROOT, "fischer-art-website")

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
  Header always set Strict-Transport-Security "max-age=31536000"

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

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/plain application/xml
</IfModule>
`

await fs.rm(DEST_ROOT, { recursive: true, force: true })
await fs.mkdir(DEST_ROOT, { recursive: true })
await fs.cp(OUT, DEST, { recursive: true })
// Netlify-eigene Dateien werden auf Apache nicht gebraucht
await fs.rm(path.join(DEST, "_redirects"), { force: true })
await fs.writeFile(path.join(DEST, ".htaccess"), htaccess)

execFileSync("zip", ["-qr", "../fischer-art-website.zip", "."], { cwd: DEST })
const { size } = await fs.stat(path.join(DEST_ROOT, "fischer-art-website.zip"))
console.log(`Upload-Paket fertig: upload/fischer-art-website.zip (${(size / 1048576).toFixed(1)} MB), ${legacy.length} alte Adressen weitergeleitet`)
