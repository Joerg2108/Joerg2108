import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';

export const idVon = (item) =>
  createHash('sha1').update(`${item.quelle}|${item.url || item.titel}`).digest('hex').slice(0, 16);

export class Store {
  constructor(pfad) {
    this.pfad = pfad;
    this.daten = existsSync(pfad) ? JSON.parse(readFileSync(pfad, 'utf8')) : { gesehen: {} };
  }
  istNeu(item) { return !this.daten.gesehen[idVon(item)]; }
  merke(item) {
    this.daten.gesehen[idVon(item)] = {
      titel: item.titel, url: item.url, quelle: item.quelle, score: item.score,
      erstmals: new Date().toISOString().slice(0, 10),
    };
  }
  speichern() {
    mkdirSync(dirname(this.pfad), { recursive: true });
    writeFileSync(this.pfad, JSON.stringify(this.daten, null, 1));
  }
}
