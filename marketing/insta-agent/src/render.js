// Rendert die Folien als 1080×1350-PNG (Instagram-Hochformat 4:5) und Stories als 1080×1920 mit Playwright.
// Design wie joerg-noack.com: fast schwarz, Gold, Überschriften in Playfair Display, Text in Manrope.
import { chromium } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const B = 1080;
const H = 1350;
const STORY_H = 1920;

// Story-Frame → gleiche Bausteine wie eine Feed-Folie
const STORY_TYP = { teaser: "titel", tipp: "inhalt", fakt: "zahl", frage: "inhalt", projekt: "projekt" };

// Screenshots der Kundenprojekte (erzeugt mit: node screenshots.js) als data-URL einbetten
const PROJEKTE = new URL("../projekte/", import.meta.url);
const bildCache = new Map();
function projektBild(kuerzel, art) {
  const url = new URL(`${kuerzel}/${art}.jpg`, PROJEKTE);
  const schluessel = url.href;
  if (!bildCache.has(schluessel)) {
    bildCache.set(schluessel, existsSync(url) ? `data:image/jpeg;base64,${readFileSync(url).toString("base64")}` : "");
  }
  return bildCache.get(schluessel);
}

function domainVon(marke, kuerzel) {
  const ansicht = (marke.backoffice_ansichten ?? []).find((x) => x.kuerzel === kuerzel);
  if (ansicht) return ansicht.label;
  const p = [...(marke.referenzen ?? []), ...(marke.projekte_in_arbeit?.liste ?? [])].find((x) => x.kuerzel === kuerzel);
  try {
    return p?.url ? new URL(p.url).hostname.replace(/^www\./, "") : kuerzel;
  } catch {
    return kuerzel;
  }
}

function mockupHtml(f, marke, story) {
  if (f.typ !== "projekt" || !f.projekt) return "";
  const desktop = projektBild(f.projekt, "desktop");
  const mobil = projektBild(f.projekt, "mobil");
  return `<div class="mockup">
    ${story ? "" : `<div class="browser"><div class="browserleiste"><i></i><i></i><i></i><span>${esc(domainVon(marke, f.projekt))}</span></div>
      <img src="${desktop}" alt=""></div>`}
    <div class="handy"><img src="${mobil}" alt=""></div>
  </div>`;
}
const alsFolie = (s) => ({ ...s, typ: STORY_TYP[s.typ] ?? "inhalt", punkte: [] });

// Startfarbe je Beitrag aus der ID ableiten, damit das Raster im Profil abwechslungsreich wird.
const versatz = (id = "") => [...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0);
const feedHtml = (post, marke) =>
  post.folien.map((f, i) => folieHtml(f, i, post.folien.length, marke, false, versatz(post.id))).join("\n");
const storyHtml = (stories, marke) =>
  stories.frames.map((s, i) => folieHtml(alsFolie(s), i, stories.frames.length, marke, true, versatz(stories.id) + 1)).join("\n");

// Schriften lokal einbetten → identisches Ergebnis ohne Internet und ohne Google-Fonts-Abruf.
const SCHRIFTEN = [
  ["Playfair Display", "playfair-display", [[500, "normal"], [600, "normal"], [700, "normal"], [500, "italic"], [600, "italic"]]],
  ["Manrope", "manrope", [[300, "normal"], [400, "normal"], [500, "normal"], [600, "normal"], [700, "normal"]]],
  ["Archivo Black", "archivo-black", [[400, "normal"]]],
  ["Archivo", "archivo", [[400, "normal"], [500, "normal"], [600, "normal"], [700, "normal"], [800, "normal"], [700, "italic"], [800, "italic"]]],
];
let schriftCss;
async function schriften() {
  if (schriftCss) return schriftCss;
  const css = [];
  for (const [familie, paket, schnitte] of SCHRIFTEN) {
    for (const [w, stil] of schnitte) {
      const datei = require.resolve(`@fontsource/${paket}/files/${paket}-latin-${w}-${stil}.woff2`);
      const b64 = (await readFile(datei)).toString("base64");
      css.push(`@font-face{font-family:"${familie}";font-weight:${w};font-style:${stil};src:url(data:font/woff2;base64,${b64}) format("woff2");}`);
    }
  }
  return (schriftCss = css.join("\n"));
}

const esc = (s = "") =>
  String(s).replace(/ (€|%)/g, "\u00a0$1").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Je länger die Zeile, desto kleiner die Schrift – verhindert Überlauf schon im Ansatz.
function groesse(text, typ) {
  const n = (text ?? "").length;
  if (typ === "zahl") return n <= 6 ? 250 : n <= 12 ? 165 : 115;
  if (n <= 18) return 108;
  if (n <= 30) return 92;
  if (n <= 45) return 78;
  return 66;
}

// Größte Schrift, bei der das längste Wort noch in eine Zeile passt (Archivo Black ist breit).
function maxWort(text = "", breite = 0.74) {
  const l = Math.max(1, ...String(text).replace(/ (€|%)/g, "\u00a0$1").split(/ +/).map((w) => w.length));
  return Math.floor(880 / (l * breite));
}

function folieHtml(f, i, anzahl, marke, story = false, start = 0) {
  const d = marke.design;
  const istErste = i === 0 && anzahl > 1 && !story;
  const hGr = Math.round(groesse(f.headline, f.typ) * (f.typ === "projekt" ? 0.8 : 1));
  const aGr = f.typ === "zahl" ? 62 : Math.round(Math.min(hGr, groesse(f.akzent, "titel")) * 0.82);

  const punkte = f.typ === "liste" && f.punkte.length
    ? `<ul class="punkte">${f.punkte.map((p, j) => `<li><span class="nr">${String(j + 1).padStart(2, "0")}</span><span>${esc(p)}</span></li>`).join("")}</ul>`
    : "";

  const unten = story
    ? `<div class="cta-knopf">${esc(f.hinweis)}</div>`
    : istErste
    ? `<div class="wischen">Wischen <span class="pfeil">→</span></div>`
    : f.typ === "cta"
      ? `<div class="cta-knopf">${esc(f.hinweis || marke.website)}</div>`
      : "";

  return `
  <section class="folie typ-${f.typ}${story ? " story" : ""} farbe-${(start + i) % (marke.design.paletten?.length || 1)}" style="--h:${hGr}px;--a:${aGr}px;--hmax:${maxWort(f.headline)}px;--amax:${maxWort(f.akzent, 0.62)}px">
    <div class="linie"></div>
    <div class="korn"></div>
    <div class="deko">${story || f.typ === "titel" || f.typ === "cta" ? "" : String(i + 1).padStart(2, "0")}</div>
    <div class="kopf"><span class="marke-klein">${esc(marke.website ?? "")}</span>${anzahl > 1 && !story ? `<span class="fortschritt">${Array.from({ length: anzahl }, (_, k) => `<i class="${k <= i ? "an" : ""}"></i>`).join("")}</span><span class="zaehler">${String(i + 1).padStart(2, "0")}<small> / ${String(anzahl).padStart(2, "0")}</small></span>` : ""}</div>
    <div class="inhalt">
      ${f.eyebrow ? `<div class="eyebrow">${esc(f.eyebrow)}</div>` : ""}
      <h1 class="headline">${esc(f.headline)}</h1>
      ${f.akzent ? `<h2 class="akzent">${esc(f.akzent)}</h2>` : ""}
      ${f.text ? `<p class="text">${esc(f.text)}</p>` : ""}
      ${punkte}
      ${mockupHtml(f, marke, story)}
    </div>
    <div class="fuss">
      ${unten}
      <div class="leiste">
        <div class="autor"><span class="badge">${esc(d.kuerzel)}</span>
          <span class="logo"><b>${esc(marke.name)}</b><small>${esc((marke.marke ?? "").split("·")[1]?.trim() ?? "")}</small></span></div>
        ${anzahl > 1 && !story ? `<div class="seite">${String(i + 1).padStart(2, "0")} / ${String(anzahl).padStart(2, "0")}</div>` : ""}
      </div>
    </div>
  </section>`;
}

async function seitenHtml(abschnitte, marke) {
  const d = marke.design;
  const titel = `"${d.schrift_titel ?? "Playfair Display"}", Georgia, serif`;
  const text = `"${d.schrift_text ?? "Manrope"}", system-ui, sans-serif`;
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${await schriften()}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:${text};background:#000}
.folie{width:${B}px;height:${H}px;position:relative;overflow:hidden;padding:104px 96px 76px 120px;display:flex;flex-direction:column;
  color:${d.text};background:radial-gradient(1000px 760px at 100% 0%, ${d.verlauf} 0%, ${d.hintergrund} 62%), ${d.hintergrund}}
.folie::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(700px 600px at 0% 100%, ${d.akzent}12 0%, transparent 70%)}
/* feine Goldlinie links wie auf der Website */
.linie{position:absolute;left:56px;top:0;bottom:0;width:2px;background:linear-gradient(${d.akzent}00, ${d.akzent}aa 30%, ${d.akzent}55 80%, ${d.akzent}00)}
.linie::after{content:"";position:absolute;left:-5px;top:30%;width:12px;height:12px;border-radius:50%;background:${d.akzent};box-shadow:0 0 18px ${d.akzent}}
.inhalt{flex:1;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;min-height:0}
.eyebrow{display:flex;align-items:center;gap:22px;color:${d.akzent};font-weight:500;font-size:24px;letter-spacing:.32em;text-transform:uppercase;margin-bottom:54px}
.eyebrow::before{content:"";width:64px;height:2px;background:${d.akzent};flex:none}
.typ-titel .eyebrow{position:absolute;top:0;left:0}
.headline{font-family:${titel};font-weight:600;font-size:var(--h);line-height:1.04;letter-spacing:-.012em}
.akzent{font-family:${titel};font-style:italic;font-weight:500;font-size:var(--a);line-height:1.12;color:${d.akzent};margin-top:26px}
.text{color:${d.text_gedimmt};font-size:35px;line-height:1.5;font-weight:300;margin-top:50px;max-width:840px}
.punkte{list-style:none;margin-top:56px;display:flex;flex-direction:column;gap:30px}
.punkte li{display:flex;gap:30px;align-items:baseline;font-size:37px;line-height:1.35;font-weight:400;padding-bottom:26px;border-bottom:1px solid ${d.akzent}33}
.nr{flex:none;font-family:${titel};font-style:italic;color:${d.akzent};font-size:40px;min-width:56px}
.typ-zahl .headline{color:${d.akzent};letter-spacing:-.02em;line-height:1}
.typ-zahl .akzent{color:${d.text};font-style:normal;font-weight:600}
.typ-cta .headline{font-size:calc(var(--h)*.95)}
.fuss{position:relative;z-index:1;display:flex;flex-direction:column;gap:46px}
.wischen{display:flex;align-items:center;gap:20px;color:${d.akzent};font-weight:500;font-size:26px;letter-spacing:.3em;text-transform:uppercase}
.pfeil{width:64px;height:64px;border:2px solid ${d.akzent};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;letter-spacing:0}
.cta-knopf{align-self:flex-start;background:${d.akzent};color:${d.hintergrund};font-weight:600;font-size:30px;letter-spacing:.14em;text-transform:uppercase;padding:28px 46px}
.leiste{display:flex;justify-content:space-between;align-items:center;color:${d.text_gedimmt};font-size:24px;font-weight:500;letter-spacing:.12em}
.autor{display:flex;align-items:center;gap:20px}
.badge{width:62px;height:62px;border-radius:50%;border:2px solid ${d.akzent};color:${d.akzent};font-family:${titel};font-weight:600;
  display:flex;align-items:center;justify-content:center;font-size:24px;letter-spacing:0;box-shadow:0 0 22px ${d.akzent}40}
.logo{display:flex;flex-direction:column;gap:4px;line-height:1}
.logo b{font-family:${titel};font-weight:600;color:${d.text};font-size:26px;letter-spacing:.16em;text-transform:uppercase}
.logo small{color:${d.akzent};font-size:15px;letter-spacing:.34em;text-transform:uppercase}
/* Projekt-Folie: Text oben, Browser + Handy darunter */
.typ-projekt .inhalt{justify-content:flex-start}
.typ-projekt .eyebrow{margin-bottom:40px}
.typ-projekt .akzent{margin-top:16px}
.typ-projekt .text{margin-top:26px;font-size:30px}
.mockup{position:relative;margin-top:auto;height:600px;flex:none}
.browser{position:absolute;left:0;top:0;width:740px;border-radius:14px;overflow:hidden;background:#15110b;
  border:1px solid ${d.akzent}55;box-shadow:0 30px 70px #000c, 0 0 40px ${d.akzent}22}
.browserleiste{height:42px;display:flex;align-items:center;gap:9px;padding:0 18px;background:#1c170f;border-bottom:1px solid ${d.akzent}33}
.browserleiste i{width:12px;height:12px;border-radius:50%;background:${d.akzent}66}
.browserleiste span{margin-left:18px;font-size:18px;color:${d.text_gedimmt};letter-spacing:.04em}
.browser img{display:block;width:100%;height:462px;object-fit:cover;object-position:top}
.handy{position:absolute;right:0;bottom:0;width:250px;height:520px;border-radius:42px;overflow:hidden;background:#000;
  border:10px solid #1c170f;box-shadow:0 0 0 2px ${d.akzent}88, 0 30px 70px #000d}
.handy img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
.story.typ-projekt .mockup{height:780px;margin-top:40px}
.story .handy{left:50%;right:auto;transform:translateX(-50%);width:380px;height:770px;border-radius:54px;border-width:12px}
.story{height:${STORY_H}px;padding:250px 96px 400px 120px}
.story .text{font-size:42px}
.story .eyebrow{position:static}
.korn,.deko,.kopf{display:none}
${d.stil === "kraeftig" || d.stil === "edition" ? kraeftigCss(d) : ""}
${d.stil === "edition" ? editionCss(d) : ""}
</style></head><body>
${abschnitte}
</body></html>`;
}

// Design „kräftig“: volle Farbflächen, die je Folie wechseln, fette Groteskschrift, hoher Kontrast.
function kraeftigCss(d) {
  const titel = `"${d.schrift_titel}", "Archivo", system-ui, sans-serif`;
  const text = `"${d.schrift_text}", system-ui, sans-serif`;
  const farben = (d.paletten ?? []).map((p, n) => `
.farbe-${n}{--bg:${p.bg};--fg:${p.text};--ak:${p.akzent};--gd:${p.gedimmt};--fl:${p.flaeche}}`).join("");
  return `${farben}
body{font-family:${text}}
.folie{background:var(--bg);color:var(--fg);padding:96px 92px 72px 92px}
.folie::after{background:radial-gradient(520px 520px at 108% -6%, var(--fl) 0 58%, transparent 59%),
  radial-gradient(300px 300px at -8% 104%, var(--fl) 0 56%, transparent 57%);opacity:1}
.linie{display:none}
.eyebrow{color:var(--fg);font-family:${text};font-weight:800;font-size:24px;letter-spacing:.2em;margin-bottom:44px;
  align-self:flex-start;background:var(--ak);color:var(--bg);padding:12px 22px}
.eyebrow::before{display:none}
.headline{font-family:${titel};font-weight:400;font-size:calc(var(--h)*1.04);line-height:.98;letter-spacing:-.02em;text-transform:none}
.akzent{font-family:${text};font-style:italic;font-weight:800;color:var(--ak);margin-top:24px;line-height:1.08}
.text{color:var(--gd);font-weight:500;font-size:36px;line-height:1.45}
.punkte li{border-bottom:3px solid var(--fg);font-weight:600}
.nr{font-family:${titel};font-style:normal;color:var(--ak);font-size:42px}
.typ-zahl .headline{color:var(--ak)}
.typ-zahl .akzent{color:var(--fg);font-style:normal}
.wischen{color:var(--fg);font-weight:800;letter-spacing:.22em}
.pfeil{border:none;background:var(--ak);color:var(--bg);font-weight:800}
.cta-knopf{background:var(--fg);color:var(--bg);font-weight:800;letter-spacing:.1em;border-radius:999px;padding:28px 52px}
.leiste{color:var(--fg);font-weight:700}
.badge{border:none;background:var(--fg);color:var(--bg);font-family:${titel};font-weight:400;box-shadow:none}
.logo b{font-family:${titel};font-weight:400;color:var(--fg);letter-spacing:.08em}
.logo small{color:var(--fg);opacity:.8;font-weight:700}
.browser{background:#fff;border:4px solid var(--fg);border-radius:18px;box-shadow:16px 16px 0 var(--fg)}
.browserleiste{background:var(--fg);border-bottom:none}
.browserleiste i{background:var(--bg)}
.browserleiste span{color:var(--bg);font-weight:600}
.handy{border:10px solid var(--fg);box-shadow:12px 12px 0 var(--ak)}
`;
}

// Design „edition“: baut auf „kräftig“ auf – Editorial-Raster, Papierkörnung, Haarlinien,
// Fortschrittsbalken, große Hintergrundziffern und realistische Geräte-Mockups.
const KORN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
)}")`;
function editionCss(d) {
  const titel = `"${d.schrift_titel}", "Archivo", system-ui, sans-serif`;
  const text = `"${d.schrift_text}", system-ui, sans-serif`;
  const mix = (farbe, pct) => `color-mix(in srgb, ${farbe} ${pct}%, transparent)`;
  return `
.folie{padding:176px 88px 60px 88px;
  background:radial-gradient(900px 700px at 100% 0%, var(--fl) 0%, transparent 70%),
    linear-gradient(180deg, transparent 55%, rgba(0,0,0,.10) 100%), var(--bg)}
.folie::after{display:none}
.korn{display:block;position:absolute;inset:0;background-image:${KORN};background-size:300px;opacity:.22;mix-blend-mode:multiply;pointer-events:none;z-index:3}
/* große Ziffer im Hintergrund */
.deko{display:block;position:absolute;right:-30px;bottom:40px;font-family:${titel};font-size:560px;line-height:.8;letter-spacing:-.06em;
  color:transparent;-webkit-text-stroke:3px ${mix("var(--fg)", 14)};pointer-events:none;z-index:0}
.typ-titel .deko,.typ-cta .deko{right:-250px;bottom:-250px;width:620px;height:620px;border-radius:50%;
  border:34px solid var(--ak);-webkit-text-stroke:0}
.typ-projekt .deko{display:none}
.story .deko{right:-300px;bottom:150px;width:620px;height:620px;border-radius:50%;border:34px solid var(--ak);-webkit-text-stroke:0}
.story.typ-projekt .deko{display:none}
.story.typ-projekt.folie{padding-top:260px}
/* Kopfzeile: Website links, Fortschritt rechts, Haarlinie darunter */
.kopf{display:flex;position:absolute;left:88px;right:88px;top:64px;height:56px;align-items:center;gap:28px;z-index:2;
  border-bottom:2px solid ${mix("var(--fg)", 22)};padding-bottom:22px;box-sizing:content-box}
.marke-klein{font-family:${text};font-weight:700;font-size:21px;letter-spacing:.22em;text-transform:uppercase;color:var(--fg);opacity:.85;margin-right:auto}
.fortschritt{display:flex;gap:8px}
.fortschritt i{width:46px;height:6px;border-radius:3px;background:${mix("var(--fg)", 22)}}
.fortschritt i.an{background:var(--fg)}
.zaehler{font-family:${titel};font-size:26px;color:var(--fg);letter-spacing:.02em;min-width:96px;text-align:right}
.zaehler small{font-size:20px;opacity:.6}
.seite{display:none}
/* Eyebrow: Punkt + Text + Haarlinie statt Farbblock */
.eyebrow{background:none;color:var(--fg);padding:0;gap:18px;font-size:23px;letter-spacing:.26em;font-weight:800;margin-bottom:40px;align-self:stretch;display:flex;align-items:center}
.eyebrow::before{display:block;content:"";width:16px;height:16px;border-radius:50%;background:var(--ak);flex:none}
.eyebrow::after{content:"";flex:1;height:2px;background:${mix("var(--fg)", 22)}}
.typ-titel .eyebrow{position:static}
.typ-titel .inhalt{justify-content:center}
.headline{font-size:min(calc(var(--h)*1.1), var(--hmax));line-height:.96;letter-spacing:-.03em}
.typ-titel .headline{font-size:min(calc(var(--h)*1.2), var(--hmax))}
.akzent{font-size:min(calc(var(--a)*1.04), var(--amax));margin-top:22px;letter-spacing:-.01em}
.text{font-size:38px;line-height:1.42;font-weight:500;margin-top:40px;max-width:860px;color:var(--gd)}
.typ-titel .text{border-left:6px solid var(--ak);padding-left:28px;margin-top:48px}
/* Liste: große Ziffern, Haarlinien */
.punkte{gap:0;margin-top:44px}
.punkte li{gap:34px;align-items:center;padding:26px 0;border-bottom:2px solid ${mix("var(--fg)", 25)};font-size:38px;font-weight:600;line-height:1.28}
.punkte li:first-child{border-top:2px solid ${mix("var(--fg)", 25)}}
.nr{font-size:54px;min-width:84px;color:var(--ak);letter-spacing:-.03em}
/* Zahl */
.typ-zahl .headline{font-size:min(calc(var(--h)*1.18), var(--hmax));letter-spacing:-.05em}
.typ-zahl .akzent{border-top:2px solid ${mix("var(--fg)", 25)};padding-top:26px;margin-top:30px}
/* Fuß */
.fuss{gap:38px}
.leiste{border-top:2px solid ${mix("var(--fg)", 22)};padding-top:28px}
.badge{width:58px;height:58px;font-size:22px}
.wischen{font-size:24px;gap:22px}
.pfeil{width:72px;height:72px;font-size:32px}
.cta-knopf{font-size:30px;padding:30px 58px;box-shadow:0 18px 40px -14px rgba(0,0,0,.45)}
.cta-knopf::after{content:"  →"}
/* Mockups: Bühne + weiche, mehrlagige Schatten */
.typ-projekt.folie{padding-top:160px}
.mockup{flex:1 1 0;height:auto;min-height:330px;margin-top:40px}
.browser{bottom:9%;display:flex;flex-direction:column;width:76%}
.browser img{flex:1;height:auto;min-height:0}
.handy{height:92%;width:auto;aspect-ratio:9/19}
.mockup::before{content:"";position:absolute;left:-24px;right:-24px;top:48px;bottom:0;border-radius:28px;background:${mix("var(--fg)", 10)}}
.browser{border:none;border-radius:16px;background:#fff;top:0;
  box-shadow:0 2px 0 rgba(255,255,255,.4) inset,0 50px 90px -30px rgba(0,0,0,.55),0 18px 36px -18px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.10)}
.browserleiste{background:#ECEDEF;height:44px;border-bottom:1px solid #d9dadd}
.browserleiste i{width:13px;height:13px;background:#ff5f57}
.browserleiste i:nth-child(2){background:#febc2e}.browserleiste i:nth-child(3){background:#28c840}
.browserleiste span{color:#555;background:#fff;border-radius:8px;padding:5px 18px;font-weight:500;font-size:17px}
.handy{border:12px solid #0e0e10;border-radius:48px;box-shadow:0 0 0 2px #2b2b2f,0 50px 90px -26px rgba(0,0,0,.6),0 18px 36px -16px rgba(0,0,0,.4)}
.handy::before{content:"";position:absolute;top:10px;left:50%;transform:translateX(-50%);width:84px;height:22px;border-radius:12px;background:#0e0e10;z-index:2}
/* Story */
.story{padding:260px 88px 420px 88px}
.story .kopf{top:150px}
.story .headline{font-size:min(calc(var(--h)*1.3), var(--hmax))}
.story .akzent{font-size:min(calc(var(--a)*1.2), var(--amax))}
.story .text{font-size:46px}
.story .deko{bottom:330px}
.story.typ-titel .deko{bottom:260px}
.story .mockup::before{display:none}
.story.typ-projekt .mockup{flex:1 1 0;height:auto;margin-top:40px;margin-bottom:28px}
.story .handy{width:auto;height:100%}
.story .cta-knopf::after{content:none}
.story .cta-knopf{font-size:34px}
`;
}

// Prüft, ob Text über den Folienrand hinausläuft. Liefert eine Mängelliste.
async function ueberlauf(page) {
  return page.$$eval(".folie", (folien) =>
    folien.flatMap((f, i) => {
      const inhalt = f.querySelector(".inhalt");
      const zuHoch = inhalt.scrollHeight > inhalt.clientHeight + 2;
      const zuBreit = [...f.querySelectorAll("h1,h2")].some((h) => h.scrollWidth > h.clientWidth + 2);
      return zuHoch || zuBreit
        ? [`Folie ${i + 1}: Text passt nicht auf die Folie (${zuHoch ? "zu viel Text" : "Wort zu lang für eine Zeile"}) – kürzen.`]
        : [];
    })
  );
}

let browser;
async function seite(abschnitte, marke) {
  browser ??= await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: B, height: STORY_H }, deviceScaleFactor: 1 });
  await page.setContent(await seitenHtml(abschnitte, marke), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function pruefe(abschnitte, marke, name) {
  const page = await seite(abschnitte, marke);
  try {
    return (await ueberlauf(page)).map((m) => m.replace(/^Folie/, name));
  } finally {
    await page.close();
  }
}

export const pruefeLayout = (post, marke) => pruefe(feedHtml(post, marke), marke, "Folie");
export const pruefeStoryLayout = (stories, marke) => pruefe(storyHtml(stories, marke), marke, "Story");

// Schreibt PNG (zum Ansehen/manuellen Posten) und JPEG (die Instagram-API akzeptiert nur JPEG).
async function fotografiere(abschnitte, marke, ordner, praefix) {
  await mkdir(ordner, { recursive: true });
  const page = await seite(abschnitte, marke);
  const png = [];
  const jpg = [];
  try {
    const els = await page.$$(".folie");
    for (let i = 0; i < els.length; i++) {
      const basis = path.join(ordner, `${praefix}-${i + 1}`);
      await els[i].screenshot({ path: `${basis}.png` });
      await els[i].screenshot({ path: `${basis}.jpg`, type: "jpeg", quality: 92 });
      png.push(`${basis}.png`);
      jpg.push(`${basis}.jpg`);
    }
    await writeFile(path.join(ordner, `${praefix}-vorschau.html`), await page.content());
  } finally {
    await page.close();
  }
  return { png, jpg };
}

// Rückgabe: PNG-Pfade als Array, die JPEG-Pfade hängen als .jpg daran
export async function rendere(post, marke, ordner) {
  const { png, jpg } = await fotografiere(feedHtml(post, marke), marke, ordner, "folie");
  return Object.assign(png, { jpg });
}

export async function rendereStories(stories, marke, ordner) {
  const { png, jpg } = await fotografiere(storyHtml(stories, marke), marke, ordner, "story");
  return Object.assign(png, { jpg });
}

export async function schliessen() {
  await browser?.close();
  browser = undefined;
}
