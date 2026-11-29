// Termine für strukturierte Daten (schema.org/Event). Neue Termine hier eintragen –
// sie erscheinen dann automatisch im JSON-LD der Startseite. Vergangene Termine dürfen bleiben,
// Google zeigt ohnehin nur kommende an.
import type { Locale } from "@/lib/i18n"

export type SiteEvent = {
  name: Record<Locale, string>
  description: Record<Locale, string>
  /** ISO 8601, mit Uhrzeit und Zeitzone, wenn bekannt (z. B. 2026-04-18T10:00:00+02:00) */
  startDate: string
  endDate?: string
  place: { name: string; street?: string; postalCode?: string; locality: string }
  image: string
  url?: string
}

const kranz = {
  name: {
    de: "Kranzzauber – Workshop mit Michael Fischer-Art",
    en: "Kranzzauber – workshop with Michael Fischer-Art",
    zh: "Kranzzauber——与 Michael Fischer-Art 一起的工作坊",
  },
  description: {
    de: "Gestalte mit Unterstützung von Michael Fischer-Art dein eigenes Bild – im Pop-up Store in der Leipziger Innenstadt.",
    en: "Create your own picture with the help of Michael Fischer-Art – at the pop-up store in Leipzig city centre.",
    zh: "在 Michael Fischer-Art 的指导下创作属于你的画作——莱比锡市中心快闪店。",
  },
  place: { name: "Pop-up Store Leipzig Innenstadt", locality: "Leipzig" },
  image: "/images/aktuelles/kranzzauber-2026.webp",
  url: "https://kranzzauber.de",
}

export const events: SiteEvent[] = [
  { ...kranz, startDate: "2026-11-11" },
  { ...kranz, startDate: "2026-11-18" },
  {
    name: { de: "Frühlingssalon im Atelier Borna", en: "Spring salon at the Borna studio", zh: "博尔纳工作室春季沙龙" },
    description: {
      de: "Frühlingssalon im Atelier von Michael Fischer-Art in der Kunstfabrik Borna.",
      en: "Spring salon at Michael Fischer-Art's studio in the Kunstfabrik Borna.",
      zh: "在博尔纳艺术工厂 Michael Fischer-Art 工作室举办的春季沙龙。",
    },
    startDate: "2026-04-18T10:00:00+02:00",
    endDate: "2026-04-18T20:00:00+02:00",
    place: { name: "Atelier Fischer-Art, Kunstfabrik", street: "Am Steigerhain 13", postalCode: "04552", locality: "Borna" },
    image: "/images/home/hero.webp",
  },
]

/** true, wenn der Termin eines Aktuelles-Beitrags vorbei ist (Stand: Build-Zeitpunkt). */
export const isPast = (n: { until?: string }) => !!n.until && Date.parse(`${n.until}T23:59:59+01:00`) < Date.now()
