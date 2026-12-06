// Werkliste für Titel, Technik, Jahr, Status und Preis der einzelnen Bilder.
//   npm run werkliste:export   → schreibt docs/werkliste.csv (Excel: Semikolon, UTF-8). Vorhandene Datei bleibt, außer mit --force.
//   npm run werkliste:import   → übernimmt die Angaben aus docs/werkliste.csv nach lib/works-images.json.
// Spalte status: "verfuegbar", "verkauft" oder leer. preis: z. B. "Preis auf Anfrage" oder "2.000 – 4.000 €".
import fs from "node:fs"

const JSON_FILE = "lib/works-images.json"
const CSV_FILE = "docs/werkliste.csv"
const COLS = ["kategorie", "datei", "titel", "motiv", "technik", "jahr", "breite_cm", "hoehe_cm", "status", "preis"]
const MAP = { titel: "title", motiv: "motif", technik: "technique", jahr: "year", breite_cm: "widthCm", hoehe_cm: "heightCm", status: "status", preis: "price" }

const data = JSON.parse(fs.readFileSync(JSON_FILE, "utf8"))
const esc = (v = "") => (/[;"\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v))

function parseCsv(text) {
  const rows = []
  let row = [], cell = "", q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') q = false
      else cell += c
    } else if (c === '"') q = true
    else if (c === ";") { row.push(cell); cell = "" }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell); rows.push(row); row = []; cell = ""
    } else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows.filter((r) => r.some((x) => x.trim()))
}

const mode = process.argv[2]
if (mode === "export") {
  if (fs.existsSync(CSV_FILE) && !process.argv.includes("--force")) {
    console.log(`${CSV_FILE} existiert schon – mit --force überschreiben.`)
    process.exit(0)
  }
  const lines = [COLS.join(";")]
  for (const [cat, imgs] of Object.entries(data))
    for (const img of imgs) {
      if (img.video) continue
      lines.push([cat, img.src.split("/").pop(), img.title, img.motif, img.technique, img.year, img.widthCm, img.heightCm, img.status, img.price].map(esc).join(";"))
    }
  fs.mkdirSync("docs", { recursive: true })
  fs.writeFileSync(CSV_FILE, "﻿" + lines.join("\n") + "\n")
  console.log(`${CSV_FILE} geschrieben (${lines.length - 1} Bilder).`)
} else if (mode === "import") {
  const [head, ...rows] = parseCsv(fs.readFileSync(CSV_FILE, "utf8").replace(/^﻿/, ""))
  const idx = Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase(), i]))
  let n = 0, warn = 0
  for (const r of rows) {
    const cat = r[idx.kategorie]?.trim(), file = r[idx.datei]?.trim()
    const img = data[cat]?.find((x) => x.src.endsWith("/" + file))
    if (!img) { console.warn(`Nicht gefunden: ${cat}/${file}`); warn++; continue }
    for (const [col, key] of Object.entries(MAP)) {
      let v = (r[idx[col]] ?? "").trim()
      if (key === "status" && v && !["verfuegbar", "verkauft"].includes(v)) { console.warn(`Status "${v}" bei ${file} ignoriert`); warn++; v = "" }
      if (v) img[key] = v
      else delete img[key]
    }
    n++
  }
  fs.writeFileSync(JSON_FILE, JSON.stringify(data, null, 2) + "\n")
  console.log(`${n} Bilder übernommen${warn ? `, ${warn} Hinweise` : ""}. Danach: npm run build && npm run package:apache`)
} else {
  console.log("Aufruf: node scripts/werkliste.mjs export|import [--force]")
}
