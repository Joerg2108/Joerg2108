---
version: "1.0"
name: Back Office
description: "Design-System des selbst gehosteten Back Office (Express + EJS, ohne Frontend-Framework und ohne externe CSS-Abhängigkeiten). Sachlich, datendicht, hell und dunkel. Ein einziger Markenakzent (White-Label, Standard #1d4ed8), Farbe sonst nur mit Bedeutung (Status). Abgeleitet aus public/css/app.css und public/css/waechter.css."
source: "public/css/app.css, public/css/waechter.css, views/layout*.ejs"

colors:
  brand: "#1d4ed8"          # White-Label: in den Einstellungen änderbar, überall als var(--brand)
  on-brand: "#ffffff"
  light:
    bg: "#f4f6fb"
    surface: "#ffffff"
    surface-2: "#f8fafc"
    border: "#e3e8f0"
    text: "#0f172a"
    muted: "#566173"
    sidebar: "#0f172a"
    sidebar-text: "#cbd5e1"
  dark:
    bg: "#0b1120"
    surface: "#111827"
    surface-2: "#0f172a"
    border: "#1f2a3d"
    text: "#e5e7eb"
    muted: "#94a3b8"
    sidebar: "#060b16"
  status:            # je Farbe ein Paar: Text + Hintergrund, im Dunkelmodus eigene Werte
    green:  { fg: "#15803d", bg: "#dcfce7", dark-fg: "#4ade80", dark-bg: "#052e16" }
    red:    { fg: "#b91c1c", bg: "#fee2e2", dark-fg: "#f87171", dark-bg: "#450a0a" }
    amber:  { fg: "#b45309", bg: "#fef3c7", dark-fg: "#fbbf24", dark-bg: "#451a03" }
    blue:   { fg: "#1d4ed8", bg: "#dbeafe", dark-fg: "#93c5fd", dark-bg: "#172554" }
    violet: { fg: "#6d28d9", bg: "#ede9fe", dark-fg: "#c4b5fd", dark-bg: "#2e1065" }
    grey:   { fg: "#475569", bg: "#e2e8f0", dark-fg: "#cbd5e1", dark-bg: "#1e293b" }

typography:
  font-family: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
  base: { size: 14px, lineHeight: 1.5 }
  h1: { size: 1.5rem, lineHeight: 1.25 }
  h2: { size: 1.15rem, lineHeight: 1.25 }
  h3: { size: 1rem, lineHeight: 1.25 }
  small: 0.85em
  numerals: "tabular-nums für alle Beträge, Mengen, KPIs"

spacing: { unit: 4px, scale: [4, 6, 8, 10, 12, 14, 16, 18, 24] }
radius: { control: 8px, card: 10px, auth-card: 16px, pill: 99px }
shadow: "0 1px 2px rgba(15,23,42,.06), 0 4px 16px rgba(15,23,42,.05)"
breakpoints: [520, 640, 860, 900, 1000, 1100]
---

# Back Office – DESIGN.md

Diese Datei beschreibt das **bestehende** Design des Projekts, damit Coding-Agenten neue Seiten im gleichen Stil bauen. Sie ist aus dem Code abgeleitet, nicht aus einer fremden Marke. **Quelle der Wahrheit ist `public/css/app.css`** (Tokens als CSS-Variablen). Bei Widerspruch gewinnt der Code.

## Overview

Ein Verwaltungswerkzeug für Dienstleister: CRM, Rechnungen, Projekte, Kalender, Berichte. Der Charakter ist **ruhig, sachlich, tabellenlastig**. Wer täglich acht Stunden damit arbeitet, braucht Orientierung und Dichte, keine Show.

- Hell und dunkel, automatisch per `prefers-color-scheme`, überschreibbar mit `data-theme="light|dark"` am `<html>`.
- Eine Markenfarbe (`--brand`), vom Betreiber einstellbar. Daneben nur Statusfarben.
- Komplett deutsch, Datum `TT.MM.JJJJ`, Beträge `1.234,56 €`.
- Keine Webfonts, keine CDN-Abhängigkeiten, Icons als Inline-SVG (`.icon`, 18 px, Strich 2 px, runde Enden).
- Zwei Oberflächen: die **Desktop-Verwaltung** (`layout.ejs`) und die **mobile Wächter-App** (`layout-waechter.ejs`, `waechter.css`).

## Colors

**Immer Variablen benutzen, nie Hex-Werte in Views oder neuem CSS.** Damit funktionieren Dunkelmodus und White-Label automatisch.

| Rolle | Variable | Verwendung |
|---|---|---|
| Marke | `--brand` | Primärbutton, aktiver Menüpunkt, Links, Fokusring, Balken im Diagramm |
| Seitenhintergrund | `--bg` | Fläche hinter den Karten |
| Fläche | `--surface` | Karten, Eingabefelder, Menüs |
| Fläche, abgesetzt | `--surface-2` | Tabellenkopf, Hover-Zeile, Kanban-Spalte, Code-Box |
| Linie | `--border` | alle Rahmen und Trenner, 1 px |
| Text | `--text` / `--muted` | Fließtext / Labels, Hilfetexte, Meta |
| Seitenleiste | `--sidebar`, `--sidebar-text` | immer dunkel, auch im Hellmodus |

### Status

Bedeutung kommt aus der Farbe, deshalb sparsam und immer als Paar aus Text- und Hintergrundton (`--green` + `--green-bg` usw.):

- **green**: bezahlt, erledigt, positiver Wert (`.pos`)
- **red**: überfällig, Fehler, löschen, negativer Wert (`.neg`)
- **amber**: Warnung, fällig bald, in Prüfung
- **blue**: Information, neu, in Arbeit
- **violet**: Sonderstatus (zum Beispiel Abo, Entwurf)
- **grey**: neutral, archiviert, inaktiv

Kalenderereignisse haben zusätzlich feste Vollfarben (`.ev.blau` bis `.ev.grau`) mit weißer Schrift.

## Typography

Systemschrift, eine Familie, keine Zierschrift. Hierarchie entsteht über Größe und Gewicht, nicht über Schriftarten.

- Fließtext 14 px / 1,5. Überschriften nur drei Stufen (1,5 / 1,15 / 1 rem).
- Labels über Feldern: 0,8 rem, Gewicht 600, `--muted`.
- Tabellenköpfe und KPI-Beschriftungen: 0,75–0,8 rem, **Großbuchstaben** mit leichter Sperrung (0,04 em). Das ist hier funktional (Spaltenköpfe), nicht Dekoration. Nicht auf Fließtext oder Überschriften ausdehnen.
- Zahlen immer `font-variant-numeric: tabular-nums`, in Tabellen rechtsbündig (`.num`).
- IDs, Belegnummern, technische Werte in `.mono`.

## Layout

- **Grundgerüst:** `.app` mit Seitenleiste 250 px links (sticky, volle Höhe) und `.main` rechts. Darin sticky `.topbar` (Suche, Timer, Benachrichtigungen, Benutzermenü) und `.content` (Padding 24 px, max. 1500 px).
- **Seitenkopf:** `.page-head` mit `h1`, optionaler Zeile `.sub` und Aktionen rechts (`.actions`).
- **Raster:** `.grid.c2/.c3/.c4` und `.grid.side` (2fr/1fr), Abstand 18 px. KPI-Zeile: `.kpis` mit `auto-fit, minmax(190px, 1fr)`.
- **Formulare:** `.form-grid` mit 12 Spalten, Standard `span 6`, Varianten `.span-1` bis `.span-12`.
- **Abstand:** Karten 18 px Innenabstand, 18 px Abstand untereinander. Dichte vor Luft, aber nie ohne Trennlinie.

### Responsive

Der Desktop-Aufbau bricht bei 860/900 px um. Die Seitenleiste wird zum ausklappbaren Menü (`.mobile-only` wird sichtbar). Tabellen scrollen horizontal in `.table-wrap`, Raster werden einspaltig, Filterleisten umbrechen. Die Wächter-App ist **mobile-first**: eine Spalte, max. 560 px, feste Navigation unten.

## Elevation & Depth

Flach. Tiefe entsteht über **Rand + feiner Schatten** (`--shadow`), nicht über Verläufe.

- Karten, KPI-Kacheln, Menüs: 1 px `--border` plus `--shadow`.
- Topbar und Sticky-Aktionsleiste: halbtransparente Fläche mit leichtem Weichzeichner (`blur(6–8px)`), Rand nur auf der Kante zum Inhalt.
- Einzige Ausnahme mit Hintergrundverlauf: die Login-Seite (weicher Radialverlauf der Markenfarbe).
- Die Wächter-App nutzt zusätzlich Glas-Karten (`--glass`, Blur 16 px) für Karten und untere Navigation. Das gilt **nur dort**, nicht in der Desktop-Verwaltung.

## Shapes

Radien: Eingabe/Button 8 px, Karte 10 px, Login-Karte 16 px, Badge/Zähler/Fortschritt voll rund (99 px). In der Wächter-App größer (Karten 18 px, Kacheln 16 px, große Buttons 13 px), damit alles mit dem Daumen trifft.

## Components

### Buttons

`.btn` ist der neutrale Standard (Fläche + Rand). Varianten: `.primary` (Marke, **nur eine pro Ansicht**), `.danger` (roter Text) und `.danger.solid` (nur für bestätigtes Löschen), `.ghost` (ohne Rahmen), `.sm`. Gruppen: `.btn-group`, aktives Segment in Markenfarbe. Icons 16 px links im Button.

### Karten & Container

`.card` (Padding 18 px) mit optionalem `.card-head` (Titel links, Aktion rechts). `.card.flush` ohne Innenabstand für Tabellen. KPI-Kachel `.kpi`: kleine Großbuchstaben-Beschriftung, große Zahl (1,45 rem), Meta darunter. Warnzustand `.kpi.warn` färbt nur die Zahl rot.

### Tabellen

Das Kernelement. `th` in `--surface-2`, Zeilen mit 1 px Trennlinie und Hover-Hintergrund, Zahlen `.num` rechts, Summenzeile in `tfoot` fett. Klickbare Zeilen: `tr.row-link`. Leerzustand: `.empty` (zentriert, `--muted`, mit kurzem Hinweis, was man tun kann).

### Eingaben & Formulare

Label **über** dem Feld (`.field > span`). Pflichtfelder mit rotem `.req`-Stern, Hilfetext als `small` darunter. Fokus: 2 px Ring in 40 % Markenfarbe plus Markenrand. Filterleisten: `.filters` über der Tabelle, Felder automatisch breit. Gruppen mit `fieldset` und `legend`.

### Navigation

Seitenleiste dunkel, Abschnittsüberschriften `.nav-section` (kleine Großbuchstaben), aktiver Eintrag `a.active` mit Markenhintergrund, Zähler `.count` (roter Punkt mit Zahl) für Offenes. Innerhalb einer Seite: `.tabs` mit Unterstrich in Markenfarbe am aktiven Tab.

### Badges, Hinweise, Fortschritt

- `.badge.<farbe>`: Status in Tabellen und Köpfen, immer kurz (1–2 Wörter).
- `.alert.success|error|warning|info`: Rückmeldung nach Aktionen, oben im Inhalt.
- `.progress` mit `.over` (rot) bei Überschreitung. `.timeline` für Verläufe (Punkt + Linie links).

### Spezialbausteine

Belegeditor (`.items-table`, `.totals`, `.sticky-actions`), Kanban (`.board`, `.column`, `.kcard`), Kalender (`.cal`), einfache SVG-Diagramme (`.chart`, Balken in `--brand`, Vergleich in Bernstein), Login (`body.auth`, `.auth-card`).

## Do's and Don'ts

### Do

- Immer CSS-Variablen, nie feste Farben. Hell und dunkel beim Bauen **beide** prüfen.
- Bestehende Klassen aus `app.css` wiederverwenden, bevor neue entstehen.
- Genau **eine** primäre Aktion pro Ansicht, rechts im `.page-head` oder in `.sticky-actions`.
- Statusfarben nur für Bedeutung nutzen, immer als Text-/Hintergrund-Paar.
- Beträge und Mengen mit `tabular-nums` rechtsbündig. Deutsche Formate verwenden.
- Leerzustände, Fehler und Ladezustände mitdenken, in verständlichem Deutsch.
- Tastatur und Fokus erhalten (sichtbarer Fokusring), Kontrast mindestens AA, `prefers-reduced-motion` respektieren.
- Druckansichten für Belege nicht zerstören (`@media print`).

### Don't

- Keine externen Schriften, Icon-Bibliotheken oder CSS-Frameworks einbinden. Das Projekt ist bewusst abhängigkeitsfrei.
- Keine Verläufe, Leuchteffekte, Verlaufstexte oder Emojis als Icons oder Labels.
- Keine zweite Akzentfarbe neben `--brand`. Violett und Co. sind Status, keine Deko.
- Keine pulsierenden oder dauerhaft animierten Elemente. Ausnahme: der laufende Zeiterfassungs-Timer (`.timer .dot`).
- Keine Glas-Effekte in der Desktop-Verwaltung (nur Wächter-App).
- Keine Großbuchstaben-Labels außerhalb von Tabellenköpfen, KPI-Beschriftungen und Menüabschnitten.
- Keine Inline-Styles und kein Hex im EJS-Template. Neues CSS gehört nach `public/css/app.css`.

## Hinweise für Agenten

- Neue Seite: Aufbau wie vorhandene Views (`views/customers/`, `views/sales/`), Layout über `layout.ejs`, Seitenkopf mit `.page-head`, Inhalt in `.card`.
- Neue Komponente: erst prüfen, ob Karte, Tabelle, Badge oder Formular-Grid reicht.
- Nach Änderungen: Seite in Hell- und Dunkelmodus und bei 390 px Breite ansehen.
