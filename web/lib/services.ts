// Leistungsseiten (/[locale]/auftragsarbeiten, /events, /malkurs, /atelierrundgang).
// Texte stammen aus den Leistungskarten und dem FAQ der Startseite (lib/content). Fehlende Inhalte sind als
// TODO(Atelier) markiert; solche Abschnitte werden auf der Seite nicht angezeigt, bis sie gefüllt sind.
import type { Locale } from "@/lib/i18n"

export const serviceSlugs = ["auftragsarbeiten", "events", "malkurs", "atelierrundgang"] as const
export type ServiceSlug = (typeof serviceSlugs)[number]

type Text = Record<Locale, string>

export type Service = {
  /** Index der Leistungskarte in content.services.items (Einleitungstext) */
  card: number
  /** Indizes der passenden Fragen in content.faq */
  faq: number[]
  /** Anliegen im Anfrageformular (lib/inquiry topics) */
  topic: string
  og: string
  serviceType: string
  h1: Text
  title: Text
  description: Text
  /** Ablauf in Schritten – TODO(Atelier) */
  steps: Record<Locale, string[]>
  /** Preisrahmen, z. B. „ab 450 € pro Person“ – TODO(Atelier) */
  price: Text
  /** Interne Seiten mit Beispielen (nur vorhandene Seiten) */
  references: { href: string; label: Text }[]
}

const TODO = (what: string): Text => ({ de: `TODO(Atelier): ${what}`, en: `TODO(Atelier): ${what}`, zh: `TODO(Atelier): ${what}` })
const noSteps = { de: ["TODO(Atelier): Ablauf in 3–5 Schritten"], en: ["TODO(Atelier): Ablauf in 3–5 Schritten"], zh: ["TODO(Atelier): Ablauf in 3–5 Schritten"] }

export const services: Record<ServiceSlug, Service> = {
  auftragsarbeiten: {
    card: 0,
    faq: [0, 5],
    topic: "auftrag",
    og: "/og/portraets.jpg",
    serviceType: "Auftragsmalerei",
    h1: {
      de: "Auftragsmalerei in Leipzig – Michael Fischer-Art",
      en: "Commissioned Art in Leipzig – Michael Fischer-Art",
      zh: "莱比锡委托创作——Michael Fischer-Art",
    },
    title: {
      de: "Auftragsmalerei in Leipzig – Michael Fischer-Art",
      en: "Commissioned Paintings in Leipzig – Michael Fischer-Art",
      zh: "莱比锡委托创作——Michael Fischer-Art",
    },
    description: {
      de: "Auftragsarbeiten von Michael Fischer-Art aus Leipzig: persönliches Porträt, Bild auf Leinwand, Wandbemalung oder ganze Fassade. Jetzt Ihre Idee anfragen.",
      en: "Commissions by Leipzig artist Michael Fischer-Art: a personal portrait, a painting on canvas, a mural in your entrance or a façade. Send us your idea.",
      zh: "莱比锡艺术家 Michael Fischer-Art 承接委托创作：个人肖像、布面油画、入口壁画乃至整面建筑立面。欢迎发送您的想法，免费咨询。",
    },
    steps: noSteps,
    price: TODO("Preisrahmen, z. B. „Porträts ab … €“"),
    references: [
      { href: "/werk/portraets", label: { de: "Porträts", en: "Portraits", zh: "肖像" } },
      { href: "/kunst-am-bau", label: { de: "Kunst am Bau – Referenzliste", en: "Art in architecture – references", zh: "建筑艺术——参考项目" } },
    ],
  },
  events: {
    card: 1,
    faq: [2, 5],
    topic: "event",
    og: "/og/events.jpg",
    serviceType: "Eventlocation",
    h1: {
      de: "Events in der Kunstfabrik Borna bei Leipzig",
      en: "Events at the Kunstfabrik Borna near Leipzig",
      zh: "莱比锡附近博尔纳艺术工厂活动",
    },
    title: {
      de: "Event-Location Kunstfabrik Borna bei Leipzig – Fischer-Art",
      en: "Event Venue Kunstfabrik Borna near Leipzig – Fischer-Art",
      zh: "博尔纳艺术工厂活动场地——Fischer-Art",
    },
    description: {
      de: "Events im Atelier von Michael Fischer-Art: Abende mit Kunden und Geschäftspartnern in der Kunstfabrik Borna, einer Kulisse im Industriestil. Jetzt anfragen.",
      en: "Events in Michael Fischer-Art's studio: evenings with clients and partners at the Kunstfabrik Borna, an industrial-style setting near Leipzig. Ask for a date.",
      zh: "在 Michael Fischer-Art 的工作室举办活动：在工业风格的博尔纳艺术工厂与客户和合作伙伴共度夜晚。欢迎咨询日期。",
    },
    steps: noSteps,
    price: TODO("Preisrahmen und Gruppengröße, z. B. „ab … € für bis zu … Personen“"),
    references: [{ href: "/werk/events", label: { de: "Bilder vergangener Events", en: "Photos of past events", zh: "往期活动照片" } }],
  },
  malkurs: {
    card: 3,
    faq: [3],
    topic: "malen",
    og: "/og/default.jpg",
    serviceType: "Malkurs",
    // TODO(Atelier): Ort des Malkurses bestätigen (Atelier Borna?) – bisher nur „Region Leipzig“
    h1: {
      de: "Malen mit Fischer-Art – Malkurs in der Region Leipzig",
      en: "Painting with Fischer-Art – Art Class near Leipzig",
      zh: "与 Fischer-Art 一起绘画——莱比锡绘画课",
    },
    title: {
      de: "Malkurs mit Michael Fischer-Art – Region Leipzig",
      en: "Painting Class with Michael Fischer-Art – Leipzig Area",
      zh: "与 Michael Fischer-Art 一起绘画——莱比锡",
    },
    description: {
      de: "Malen mit Fischer-Art: eigene Kreativität entdecken und auf Leinwand mit Acryl malen, angeleitet vom Künstler. Material inklusive, keine Vorkenntnisse nötig.",
      en: "Painting with Fischer-Art: discover your creativity and paint on canvas with acrylics, guided by the artist. All materials included, no experience needed.",
      zh: "与 Fischer-Art 一起绘画：在艺术家指导下用丙烯颜料在画布上创作，重新发现您的创造力。提供全部材料，无需任何基础。",
    },
    steps: noSteps,
    price: TODO("Preis pro Person, Dauer und Gruppengröße"),
    references: [],
  },
  atelierrundgang: {
    card: 2,
    faq: [1, 5],
    topic: "atelier",
    og: "/og/person.jpg",
    serviceType: "Atelierführung",
    h1: {
      de: "Atelierrundgang in Borna bei Leipzig – Michael Fischer-Art",
      en: "Studio Tour in Borna near Leipzig – Michael Fischer-Art",
      zh: "莱比锡附近博尔纳工作室参观——Michael Fischer-Art",
    },
    title: {
      de: "Atelierrundgang bei Michael Fischer-Art in Borna",
      en: "Studio Tour with Michael Fischer-Art in Borna",
      zh: "参观 Michael Fischer-Art 博尔纳工作室",
    },
    description: {
      de: "Atelierrundgang in der Kunstfabrik Borna: persönliche Führung durch das Atelier von Michael Fischer-Art mit Geschichten aus Vergangenheit und Gegenwart.",
      en: "Studio tour at the Kunstfabrik Borna: a personal guided tour of Michael Fischer-Art's studio, full of stories from past, present and future. Send a request.",
      zh: "博尔纳艺术工厂工作室参观：由专人带领参观 Michael Fischer-Art 的工作室，聆听关于过去、现在与未来的故事。欢迎发送参观申请。",
    },
    steps: noSteps,
    price: TODO("Preis bzw. „kostenlos nach Vereinbarung“, Dauer"),
    references: [],
  },
}

export const isTodo = (s: string) => s.startsWith("TODO(")

/** Überschriften der Abschnitte */
export const serviceLabels: Record<Locale, { kicker: string; steps: string; price: string; references: string; faq: string; cta: string; ctaText: string }> = {
  de: {
    kicker: "Leistung",
    steps: "Ablauf",
    price: "Preisrahmen",
    references: "Referenzen",
    faq: "Häufige Fragen",
    cta: "Jetzt anfragen",
    ctaText: "Schreiben Sie uns Ihre Idee – wir melden uns in der Regel innerhalb von zwei Werktagen.",
  },
  en: {
    kicker: "Service",
    steps: "How it works",
    price: "Price range",
    references: "References",
    faq: "Frequently asked questions",
    cta: "Send an enquiry",
    ctaText: "Tell us your idea – we usually reply within two working days.",
  },
  zh: {
    kicker: "服务",
    steps: "流程",
    price: "价格范围",
    references: "参考项目",
    faq: "常见问题",
    cta: "立即咨询",
    ctaText: "告诉我们您的想法——我们通常会在两个工作日内回复。",
  },
}
