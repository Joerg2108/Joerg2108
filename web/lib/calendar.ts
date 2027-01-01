// Texte für den Kalender 2027 „Frieden – Mitgefühl“ (Angaben aus der Shop-Beschreibung, DE/EN/ZH).
import type { Locale } from "@/lib/i18n"

export const peaceHandle = "kalender-2027-frieden-mitgefuhl-michael-fischer-art-limitierte-auflage-200-stuck"
export const originalsCollection = "originalzeichnung-kalender-2027"

const months = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  zh: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
}
const motifs = ["ELEMENT", "FREIHEIT", "SCHULE", "PROPELLER", "LIEBE", "BEGEGNUNG", "BOOT", "LEIPZIG", "ADDIS ABEBA", "GODZILLA", "SYSTEM", "WEIHNACHTEN"]

export const peaceCalendar: Record<
  Locale,
  {
    kicker: string
    title: string
    lead: string
    badge: string
    limited: string
    motifsTitle: string
    motifs: [string, string][]
    features: string[]
    price: string
    priceNote: string
    alt: string
    moreTitle: string
    egypt: string
    originals: string
    originalsText: string
    each: string
  }
> = {
  de: {
    kicker: "Neu · Kalender 2027",
    title: "„Frieden – Mitgefühl“",
    lead: "Frieden und Mitgefühl für jeden Monat: der Wandkalender 2027 mit zwölf farbenfrohen Originalmotiven – jedes ein eigenes kleines Kunstwerk mit den berühmten einäugigen Figuren.",
    badge: "Nur 200 Stück",
    limited: "Limitierte Auflage: 200 Stück",
    motifsTitle: "Die 12 Motive",
    motifs: months.de.map((m, i) => [m, motifs[i]]),
    features: ["12 Monatsbilder mit Kalendarium", "Sonn- und Feiertage in Sachsen rot markiert", "Direkt vom Künstler aus Leipzig"],
    price: "20,00 €",
    priceNote: "inkl. MwSt., zzgl. 9,99 € Versand",
    alt: "Wandkalender 2027 „Frieden – Mitgefühl“ von Michael Fischer-Art: zwölf bunte Monatsbilder von Element bis Weihnachten, jeweils mit Kalendarium.",
    moreTitle: "Mehr aus dem Kalenderjahr 2027",
    egypt: "Kalender 2027 „Ägypten“",
    originals: "Die Originalzeichnungen",
    originalsText: "Die Monatsbilder gibt es auch als handgezeichnete Unikate.",
    each: "je",
  },
  en: {
    kicker: "New · Calendar 2027",
    title: "“Peace – Compassion”",
    lead: "Peace and compassion for every month: the 2027 wall calendar with twelve colourful original motifs – each a small work of art with the famous one-eyed figures.",
    badge: "Only 200 copies",
    limited: "Limited edition: 200 copies",
    motifsTitle: "The 12 motifs",
    motifs: months.en.map((m, i) => [m, motifs[i]]),
    features: ["12 monthly pictures with calendar grid", "Sundays and Saxon public holidays marked in red", "Direct from the artist in Leipzig"],
    price: "€20.00",
    priceNote: "incl. VAT, plus €9.99 shipping",
    alt: "Wall calendar 2027 “Frieden – Mitgefühl” by Michael Fischer-Art: twelve colourful monthly pictures, each with a calendar grid.",
    moreTitle: "More from the 2027 calendar year",
    egypt: "Calendar 2027 “Egypt”",
    originals: "The original drawings",
    originalsText: "The monthly pictures are also available as hand-drawn one-offs.",
    each: "each",
  },
  zh: {
    kicker: "新品 · 2027 年历",
    title: "《和平 – 同情》",
    lead: "每个月都有和平与同情：2027 年挂历收录十二幅色彩缤纷的原创画作，每一幅都是带有标志性独眼人物的小型艺术品。",
    badge: "仅 200 份",
    limited: "限量版：200 份",
    motifsTitle: "12 幅画作",
    motifs: months.zh.map((m, i) => [m, motifs[i]]),
    features: ["12 幅月历画，附日历", "周日及萨克森州法定假日以红色标注", "莱比锡艺术家直供"],
    price: "20.00 欧元",
    priceNote: "含增值税，另加 9.99 欧元运费",
    alt: "Michael Fischer-Art 2027 年挂历《Frieden – Mitgefühl》：十二幅彩色月历画，每幅附日历。",
    moreTitle: "更多 2027 年历作品",
    egypt: "2027 年历《埃及》",
    originals: "原稿手绘",
    originalsText: "月历画亦有手绘孤品出售。",
    each: "每幅",
  },
}
