// Reine Rechenlogik (ohne Layout), damit sie sich testen lässt.
export const runde = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const nettoVon = (brutto, satz) => runde(brutto / (1 + satz / 100));

/**
 * Zeilen, Summen je Steuersatz und Zahlungsplan.
 * Summen werden – wie im ARCOS-Angebot – aus der Brutto-Summe je Satz zurückgerechnet
 * (45.000 € brutto @7 % → 42.056,07 netto), nicht aus gerundeten Einzelzeilen.
 */
export function berechne(projekt) {
  const zeilen = [
    ...projekt.figuren.map((f) => ({ name: f.name, beschreibung: f.preisBeschreibung || 'inkl. Anlieferung', menge: f.menge || 1, brutto: f.preisBrutto, mwst: f.mwst ?? 7, optional: false })),
    ...(projekt.zusatzleistungen || []).map((z) => ({ name: z.name, beschreibung: z.beschreibung || '', menge: 1, einheit: z.einheit, brutto: z.brutto, mwst: z.mwst ?? 19, optional: Boolean(z.optional) })),
  ].map((z) => ({ ...z, netto: nettoVon(z.brutto * z.menge, z.mwst), bruttoGesamt: runde(z.brutto * z.menge) }));

  const fest = zeilen.filter((z) => !z.optional);
  const saetze = [...new Set(fest.map((z) => z.mwst))].sort((a, b) => a - b);
  const proSatz = saetze.map((s) => {
    const brutto = runde(fest.filter((z) => z.mwst === s).reduce((a, z) => a + z.bruttoGesamt, 0));
    const netto = nettoVon(brutto, s);
    return { satz: s, netto, ust: runde(brutto - netto), brutto };
  });
  const summe = {
    netto: runde(proSatz.reduce((a, p) => a + p.netto, 0)),
    ust: runde(proSatz.reduce((a, p) => a + p.ust, 0)),
    brutto: runde(proSatz.reduce((a, p) => a + p.brutto, 0)),
  };

  const prozent = projekt.zahlung.reduce((a, z) => a + z.prozent, 0);
  if (prozent !== 100) throw new Error(`Zahlungsplan ergibt ${prozent} % statt 100 %`);
  let rest = summe.brutto;
  const zahlungen = projekt.zahlung.map((z, i, arr) => {
    const betrag = i === arr.length - 1 ? runde(rest) : runde((summe.brutto * z.prozent) / 100);
    rest -= betrag;
    return { ...z, betrag };
  });
  let kumuliert = 0;
  for (const z of zahlungen) { kumuliert += z.prozent; z.stand = kumuliert; }

  return { zeilen, proSatz, summe, zahlungen };
}
