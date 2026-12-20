// Lädt die Unsplash-Fotos einmalig herunter, damit die Seite sie selbst ausliefert
// (keine Verbindung von Besuchern zu Unsplash, DSGVO). Läuft im Build-Schritt.
// Lizenz: Unsplash License, kommerziell frei nutzbar, Namensnennung nicht nötig.
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(__dirname, '..', 'public', 'img', 'photos');
const PHOTOS = [
  // name, Unsplash-Bild-ID, Seitenverhältnis, Breiten (Fotograf)
  ['hero', 'photo-1728042107033-76b13feac547', '3:4', [700, 1100, 1600]], // Evan Jones
  ['about', 'photo-1557178985-891ca9b9b01c', '4:5', [600, 1000]], // Eric Heininger
  ['migration', 'photo-1564101160531-4838e8a5f4e7', '3:2', [600, 1000]], // Jorge Tung
  ['okavango', 'photo-1531208853003-c1ec1b8a81d7', '3:2', [600, 1000]], // Wynand Uys
  ['beach', 'photo-1575999502951-4ab25b5ca889', '3:2', [600, 1000]], // Mulberry Digital
];

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  let failed = 0;
  for (const [name, id, ar, widths] of PHOTOS) {
    for (const w of widths) {
      const file = path.join(OUT, `${name}-${w}.webp`);
      if (fs.existsSync(file)) continue;
      const url = `https://images.unsplash.com/${id}?w=${w}&ar=${ar}&fit=crop&crop=${name === 'about' ? 'center' : 'entropy'}&fm=webp&q=72`;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        console.log('ok', path.basename(file));
      } catch (err) {
        failed++;
        console.warn('fehlgeschlagen', path.basename(file), err.message);
      }
    }
  }
  // Fehlende Fotos brechen den Build nicht ab: die Seite zeigt dann die SVG-Illustrationen
  if (failed) console.warn(`${failed} Foto(s) fehlen, Fallback-Illustrationen aktiv.`);
}
main();
