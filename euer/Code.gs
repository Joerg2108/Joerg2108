// EÜR 2025 für Kleinunternehmer (§ 19 UStG) als Google Tabelle. Anleitung: README.md
// shortcut: Zeilen und Kennzahlen gelten nur für den Vordruck 2025 (BMF 29.08.2025), für 2026 neu abgleichen.
const JAHR = 2025;
const KM_SATZ_CENT = 30;

// "Zeile Bezeichnung" steht im Dropdown, der Wert ist die Kennzahl im Vordruck.
const KATEGORIEN = {
  '27 Waren und Material': 100,
  '29 Fremdleistungen (Subunternehmer)': 110,
  '36 Geringwertige Wirtschaftsgüter (bis 800 € netto)': 132,
  '39 Miete für Geschäftsräume': 150,
  '43 Telefon und Internet': 280,
  '44 Übernachtung und Reisenebenkosten': 221,
  '45 Fortbildung': 281,
  '46 Steuerberatung, Recht, Buchführung': 194,
  '47 Miete und Leasing für Geräte': 222,
  '48 Reparatur und Wartung': 225,
  '49 Beiträge, Gebühren, Versicherungen': 223,
  '50 Laufende EDV-Kosten': 228,
  '51 Arbeitsmittel': 229,
  '52 Entsorgung': 226,
  '53 Verpackung und Transport': 227,
  '54 Werbung': 224,
  '60 Übrige Betriebsausgaben': 183,
  '63 Bewirtung von Geschäftspartnern (70 % zählen)': 175,
  '70 Bahn, Bus, Taxi, Flug (kein Tanken)': 146,
};
const WIEDERKEHREND = /^(39|43|47|49|50) /;

const SPALTEN = ['Geprüft', 'Fehlt noch', 'Art', 'Kategorie', 'Zahltag', 'Betrag brutto €', 'Betrieblich %',
  'Rechnungsnr.', 'Hinweis', 'Original', 'Textauszug', 'Datei-ID', 'Kopie-ID'];
const FAHRT_SPALTEN = ['Datum', 'Start und Ziel', 'Zweck / Kunde', 'Gefahrene km (hin und zurück)'];

// ---------- Reine Logik (getestet in test.js) ----------

const ZAHL = '(-?\\d{1,3}(?:\\.\\d{3})+,\\d{2}|-?\\d+[.,]\\d{2})(?!\\d)';
// Reihenfolge = Vorrang. Der erste Begriff mit genau einem Betrag gewinnt.
const BETRAG_WORTE = ['Rechnungsgesamtbetrag', 'Zahlbetrag', 'Rechnungsbetrag', 'Rechnungssumme', 'Gesamtsumme',
  'Endsumme', 'Gesamtbetrag', 'Ergebnis', 'Summe (?:EUR|€)'];

function liesText(text, eigeneIban) {
  const hinweise = [];
  const eigene = text.replace(/\s/g, '').toUpperCase().includes(eigeneIban);
  const art = eigene ? 'Einnahme' : /rechnung|invoice|receipt|beleg/i.test(text) ? 'Ausgabe' : '';

  let betrag = '';
  if (/(?:\$|USD)\s?\d/.test(text) && !/€|EUR/.test(text)) {
    hinweise.push('Fremdwährung: Eurobetrag vom Kontoauszug eintragen.');
  } else {
    for (const wort of BETRAG_WORTE) {
      const treffer = [...text.matchAll(new RegExp(wort + '[^\\d\\-]{0,25}' + ZAHL, 'gi'))].map((m) => zahl(m[1]));
      const werte = [...new Set(treffer)];
      if (werte.length > 1) hinweise.push('Mehrere Beträge gefunden: ' + werte.join(' / ') + '.');
      if (werte.length === 1) betrag = werte[0];
      if (werte.length) break;
    }
    if (betrag === '' && !hinweise.length) hinweise.push('Kein eindeutiger Betrag erkannt.');
  }

  const nr = text.match(/(?:Rechnungsnummer|Rechnungsnr\.?|Rechnungs-Nr\.?|Rechnung Nr\.?|Angebot Nr\.?|Invoice number)[\s:.]*(\d[\d ]{6,}\d|(?=[^\s]*\d)[A-Z0-9][^\s,]*)/i);
  const abbuchung = text.match(/(?:buchen wir am|Zahlungseingang:)\s*(\d{2}\.\d{2}\.\d{4})/);
  if (abbuchung) hinweise.push('Beleg nennt Zahlung am ' + abbuchung[1] + ', bitte mit dem Konto abgleichen.');
  return { art, betrag, nr: nr ? nr[1].replace(/ /g, '') : '', hinweis: hinweise.join(' ') };
}

function zahl(s) {
  return Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
}

function istZahl(x) { return typeof x === 'number' && Number.isFinite(x); }

// Zahltag kommt als 'JJJJ-MM-TT'
function fehlt(b) {
  if (b.art === 'Ignorieren') return '';
  const f = [];
  if (b.art !== 'Einnahme' && b.art !== 'Ausgabe') f.push('Art');
  if (b.art === 'Ausgabe' && !(b.kategorie in KATEGORIEN)) f.push('Kategorie');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.zahltag)) f.push('Zahltag');
  if (!istZahl(b.betrag) || b.betrag === 0) f.push('Betrag');
  if (b.art === 'Ausgabe' && !(istZahl(b.anteil) && b.anteil >= 0 && b.anteil <= 100)) f.push('Betrieblich %');
  if (b.geprueft !== 'ja') f.push('Geprüft');
  return f.join(', ');
}

function zaehlt(b) {
  return !fehlt(b) && b.art !== 'Ignorieren' && b.zahltag.startsWith(JAHR + '-');
}

function berechne(belege, fahrten) {
  const warnungen = [];
  const summen = {};
  let einnahmen = 0;
  let nichtAbziehbar = 0;
  const nummern = {};
  for (const b of belege) {
    if (b.art === 'Ignorieren' || fehlt(b)) continue;
    const wo = 'Belege Zeile ' + b.zeile + ': ';
    const tag = b.zahltag.slice(5);
    if (b.art === 'Ausgabe' && WIEDERKEHREND.test(b.kategorie) && (tag <= '01-10' || tag >= '12-22')) {
      warnungen.push(wo + 'Regelmäßige Zahlung rund um den Jahreswechsel. Bitte 10-Tage-Regel prüfen (§ 11 EStG).');
    }
    if (!zaehlt(b)) { warnungen.push(wo + 'Nicht gezählt, Zahltag liegt nicht in ' + JAHR + '.'); continue; }
    if (b.nr) {
      if (nummern[b.nr]) warnungen.push(wo + 'Rechnungsnummer ' + b.nr + ' zählt auch in Zeile ' + nummern[b.nr] + '. Doppelt?');
      else nummern[b.nr] = b.zeile;
    }
    const cent = Math.round(b.betrag * 100);
    if (b.art === 'Einnahme') { einnahmen += cent; continue; }
    if (/^(36|51) /.test(b.kategorie) && b.betrag > 800) {
      warnungen.push(wo + 'Über 800 €. Einzelne Geräte über 800 € netto musst du über mehrere Jahre abschreiben (Anlage AVEÜR).');
    }
    let abzug = Math.round(cent * b.anteil / 100);
    if (b.kategorie.startsWith('63 ')) {
      // § 4 Abs. 5 Nr. 2 EStG: 30 % sind nicht abziehbar und stehen im Vordruck in einem eigenen Feld.
      const voll = abzug;
      abzug = Math.round(voll * 0.7);
      nichtAbziehbar += voll - abzug;
      warnungen.push(wo + 'Bewirtung zählt nur mit Anlass, Teilnehmern, Ort, Datum und Unterschrift auf dem Beleg.');
    }
    summen[b.kategorie] = (summen[b.kategorie] || 0) + abzug;
  }

  let km = 0;
  let fahrtenOffen = 0;
  for (const f of fahrten) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.datum) || !f.ziel || !f.zweck || !istZahl(f.km) || f.km <= 0) {
      fahrtenOffen++;
      warnungen.push('Fahrten Zeile ' + f.zeile + ': Unvollständig, nicht gezählt.');
    } else if (!f.datum.startsWith(JAHR + '-')) {
      warnungen.push('Fahrten Zeile ' + f.zeile + ': Nicht gezählt, Datum liegt nicht in ' + JAHR + '.');
    } else km += Math.floor(f.km);
  }

  const zeilen = Object.keys(KATEGORIEN).filter((k) => summen[k])
    .map((k) => ({ zeile: Number(k.slice(0, 2)), kz: KATEGORIEN[k], name: k.slice(3), cent: summen[k] }));
  if (km) zeilen.push({ zeile: 71, kz: 147, name: 'Fahrten mit Privatauto, ' + km + ' km x 0,30 €', cent: km * KM_SATZ_CENT });
  if (nichtAbziehbar) warnungen.push('Zeile 63, nicht abziehbarer Teil der Bewirtung (Kennzahl 165): ' + (nichtAbziehbar / 100).toFixed(2).replace('.', ',') + ' €. Ist in der Summe nicht enthalten.');
  const ausgaben = zeilen.reduce((s, z) => s + z.cent, 0);
  return { einnahmen, zeilen, ausgaben, gewinn: einnahmen - ausgaben, warnungen,
    offen: belege.filter((b) => fehlt(b)).length + fahrtenOffen };
}

// ---------- Google Tabelle und Drive ----------

function onOpen() {
  SpreadsheetApp.getUi().createMenu('EÜR')
    .addItem('1. Einrichten', 'einrichten')
    .addItem('2. Belege einlesen', 'belegeEinlesen')
    .addItem('3. EÜR berechnen', 'euerBerechnen')
    .addItem('4. Kopien sortieren', 'kopienSortieren')
    .addToUi();
}

function einrichten() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetLocale('de_DE');
  ss.setSpreadsheetTimeZone('Europe/Berlin');
  const liste = (werte) => SpreadsheetApp.newDataValidation().requireValueInList(werte, true).setAllowInvalid(false).build();
  const datum = SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build();
  const neu = (name, kopf) => {
    if (ss.getSheetByName(name)) return null;
    const s = ss.insertSheet(name);
    s.getRange(1, 1, 1, kopf.length).setValues([kopf]).setFontWeight('bold').setWrap(true);
    s.setFrozenRows(1);
    return s;
  };

  const e = neu('Einstellungen', ['Einstellung', 'Wert']);
  if (e) {
    e.getRange('A2:A6').setValues([['Eigene IBAN (steht auf deinen Rechnungen)'], ['Link Belegordner 1'], ['Link Belegordner 2'],
      ['Link Belegordner 3'], ['Link Belegordner 4']]);
    e.setColumnWidths(1, 2, 380);
  }
  const b = neu('Belege', SPALTEN);
  if (b) {
    const n = b.getMaxRows() - 1;
    b.getRange(2, 1, n).setDataValidation(liste(['ja']));
    b.getRange(2, 3, n).setDataValidation(liste(['Einnahme', 'Ausgabe', 'Ignorieren']));
    b.getRange(2, 4, n).setDataValidation(liste(Object.keys(KATEGORIEN)));
    b.getRange(2, 5, n).setDataValidation(datum).setNumberFormat('dd.mm.yyyy');
    b.getRange(2, 6, n).setNumberFormat('#,##0.00');
    b.getRange(2, 7, n).setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(0, 100).setAllowInvalid(false).build());
    b.getRange(2, 11, n).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    b.setColumnWidth(4, 260).setColumnWidth(9, 300).setColumnWidth(10, 220).setColumnWidth(11, 500);
    b.hideColumns(12, 2);
  }
  const f = neu('Fahrten', FAHRT_SPALTEN);
  if (f) {
    f.getRange(2, 1, f.getMaxRows() - 1).setDataValidation(datum).setNumberFormat('dd.mm.yyyy');
    f.setColumnWidths(1, 4, 220);
  }
  ss.getSheetByName('Einstellungen').activate();
  ss.toast('Trag jetzt im Blatt "Einstellungen" deine IBAN und die Ordner-Links ein.', 'EÜR', 10);
}

function belegeEinlesen() {
  const start = Date.now();
  const ss = SpreadsheetApp.getActive();
  const [[iban], ...links] = ss.getSheetByName('Einstellungen').getRange('B2:B6').getDisplayValues();
  const eigeneIban = iban.replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(eigeneIban)) throw new Error('Bitte im Blatt "Einstellungen" deine IBAN eintragen.');
  const ordner = links.flat().filter(String).map((l) => {
    const id = l.match(/[-\w]{25,}/);
    if (!id) throw new Error('Das ist kein Ordner-Link: ' + l);
    return DriveApp.getFolderById(id[0]);
  });
  if (!ordner.length) throw new Error('Bitte im Blatt "Einstellungen" mindestens einen Ordner-Link eintragen.');

  const blatt = ss.getSheetByName('Belege');
  const alt = liesBelege(blatt);
  const bekannt = new Set(alt.map((b) => b.id));
  const nummern = {};
  alt.forEach((b) => { if (b.nr) nummern[b.nr] = b.zeile; });
  let neu = 0;
  // shortcut: Unterordner werden nicht durchsucht, bei Bedarf als eigenen Link eintragen.
  for (const o of ordner) {
    const dateien = o.getFiles();
    while (dateien.hasNext()) {
      const datei = dateien.next();
      if (bekannt.has(datei.getId()) || datei.getName().startsWith('~$')) continue;
      if (Date.now() - start > 270000) { // Google bricht Skripte nach 6 Minuten ab
        ss.toast(neu + ' Belege gelesen, es gibt noch mehr. Bitte "Belege einlesen" nochmal klicken.', 'EÜR', -1);
        return;
      }
      let r = { art: '', betrag: '', nr: '', hinweis: '' };
      let text = '';
      if (/^(application\/pdf|image\/)/.test(datei.getMimeType())) {
        try {
          text = texterkennung(datei);
          r = liesText(text, eigeneIban);
        } catch (err) {
          r.hinweis = 'Lesen fehlgeschlagen, bitte selbst eintragen: ' + err.message;
        }
      } else {
        r.hinweis = 'Dateityp wird nicht gelesen. Selbst eintragen oder "Ignorieren", wenn es dazu ein PDF gibt.';
      }
      const zeile = blatt.getLastRow() + 1;
      if (r.nr && nummern[r.nr]) r.hinweis = 'Gleiche Rechnungsnummer wie Zeile ' + nummern[r.nr] + '. ' + r.hinweis;
      else if (r.nr) nummern[r.nr] = zeile;
      // Das führende ' verhindert, dass Text aus fremden Belegen als Formel läuft.
      const auszug = text.replace(/https?:\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 500);
      blatt.getRange(zeile, 1, 1, SPALTEN.length).setValues([['', '', r.art, '', '', r.betrag, '',
        r.nr && "'" + r.nr, "'" + r.hinweis, '', "'" + auszug, datei.getId(), '']]);
      blatt.getRange(zeile, 10).setRichTextValue(
        SpreadsheetApp.newRichTextValue().setText(datei.getName()).setLinkUrl(datei.getUrl()).build());
      bekannt.add(datei.getId());
      neu++;
    }
  }
  ss.toast('Fertig, ' + neu + ' neue Belege. Bitte jede Zeile prüfen.', 'EÜR', 10);
}

// Drive wandelt PDF oder Bild in ein Google Dokument um und erkennt dabei den Text.
function texterkennung(datei) {
  const doc = Drive.Files.create({ name: 'EÜR Texterkennung (temporär)', mimeType: 'application/vnd.google-apps.document' },
    datei.getBlob(), { ocrLanguage: 'de', fields: 'id' });
  try {
    return DocumentApp.openById(doc.id).getBody().getText();
  } finally {
    Drive.Files.remove(doc.id);
  }
}

function tabelle(blatt, breite) {
  const n = blatt.getLastRow() - 1;
  const tz = blatt.getParent().getSpreadsheetTimeZone();
  return (n > 0 ? blatt.getRange(2, 1, n, breite).getValues() : [])
    .map((r) => r.map((x) => (x instanceof Date ? Utilities.formatDate(x, tz, 'yyyy-MM-dd') : x)));
}

function liesBelege(blatt) {
  return tabelle(blatt, SPALTEN.length).map((r, i) => ({ zeile: i + 2, geprueft: r[0], art: r[2], kategorie: r[3],
    zahltag: String(r[4]), betrag: r[5], anteil: r[6], nr: String(r[7]), name: String(r[9]), id: r[11], kopie: r[12],
    leer: r.every((x) => x === '') })).filter((b) => !b.leer);
}

function euerBerechnen() {
  const ss = SpreadsheetApp.getActive();
  const blatt = ss.getSheetByName('Belege');
  const belege = liesBelege(blatt);
  belege.forEach((b) => blatt.getRange(b.zeile, 2).setValue(fehlt(b)));
  const fahrten = tabelle(ss.getSheetByName('Fahrten'), 4)
    .map((r, i) => ({ zeile: i + 2, datum: String(r[0]), ziel: r[1], zweck: r[2], km: r[3], leer: r.every((x) => x === '') }))
    .filter((f) => !f.leer);
  const e = berechne(belege, fahrten);

  const z = [
    ['Anlage EÜR ' + JAHR, '', '', ''],
    [e.offen ? 'VORLÄUFIG: ' + e.offen + ' Einträge sind noch offen und nicht gezählt.' : 'Alle Einträge sind geprüft.', '', '', ''],
    ['', '', '', ''],
    ['Zeile', 'Kennzahl', 'Bezeichnung', 'Betrag €'],
    [12, '', 'Betriebseinnahmen als Kleinunternehmer', e.einnahmen / 100],
    [23, 159, 'Summe Betriebseinnahmen', e.einnahmen / 100],
    ...e.zeilen.map((x) => [x.zeile, x.kz, x.name, x.cent / 100]),
    [75, 199, 'Summe Betriebsausgaben', e.ausgaben / 100],
    [97, 219, e.gewinn < 0 ? 'Verlust' : 'Gewinn', e.gewinn / 100],
    ['', '', '', ''],
    ['Bitte prüfen', '', '', ''],
    ...e.warnungen.map((w) => [w, '', '', '']),
    ['Zeilen 106 und 107 (Entnahmen und Einlagen) ermittelt diese Tabelle nicht.', '', '', ''],
  ];
  const aus = ss.getSheetByName('EÜR') || ss.insertSheet('EÜR');
  aus.clear();
  aus.getRange(1, 1, z.length, 4).setValues(z);
  aus.getRange('D5:D').setNumberFormat('#,##0.00');
  aus.getRange('A1:D2').setFontWeight('bold');
  aus.getRange('A4:D4').setFontWeight('bold');
  aus.setColumnWidth(3, 380);
  aus.activate();
}

function kopienSortieren() {
  const ss = SpreadsheetApp.getActive();
  const blatt = ss.getSheetByName('Belege');
  const props = PropertiesService.getDocumentProperties();
  const id = props.getProperty('ziel');
  const ziel = id ? DriveApp.getFolderById(id) : DriveApp.createFolder('EÜR ' + JAHR);
  props.setProperty('ziel', ziel.getId());
  const unter = (o, name) => { const t = o.getFoldersByName(name); return t.hasNext() ? t.next() : o.createFolder(name); };

  let n = 0;
  for (const b of liesBelege(blatt)) {
    if (!b.id || (!zaehlt(b) && !b.kopie)) continue;
    const ordner = !zaehlt(b) ? unter(ziel, 'Aussortiert')
      : b.art === 'Einnahme' ? unter(ziel, 'Einnahmen') : unter(unter(ziel, 'Ausgaben'), b.kategorie);
    let kopie;
    if (b.kopie) kopie = DriveApp.getFileById(b.kopie).moveTo(ordner);
    else {
      kopie = DriveApp.getFileById(b.id).makeCopy(ordner);
      blatt.getRange(b.zeile, 13).setValue(kopie.getId());
    }
    if (zaehlt(b)) kopie.setName(b.zahltag + ' ' + b.betrag.toFixed(2).replace('.', ',') + ' EUR ' + b.name);
    n++;
  }
  ss.toast(n + ' Kopien liegen im Ordner "' + ziel.getName() + '". Die Originale sind unverändert.', 'EÜR', 10);
}
