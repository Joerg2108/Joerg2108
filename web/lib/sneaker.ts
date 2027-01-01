// Inhalte der Startseiten-Sektion „Kunst trifft Sneaker“ (Texte vom Flyer, DE/EN/ZH).
import type { Locale } from "@/lib/i18n"

export const sneakerPrice = { amount: 599, currency: "EUR" }

export const sneaker: Record<
  Locale,
  {
    kicker: string
    title: string
    lead: string
    features: [string, string][]
    price: string
    priceNote: string
    claim: string
    buy: string
    shipping: string
    sizes: string
    badges: string[]
    trust: string[]
    whatsapp: string
    whatsappText: string
    flyerAlt: string
    flyerOpen: string
    videos: string[]
  }
> = {
  de: {
    kicker: "Zeha Berlin × Michael Fischer-Art · Limitierte Edition",
    title: "Kunst trifft Sneaker.",
    lead: "Handgezeichnetes Design von Michael Fischer-Art: Jeder Sneaker erzählt eine Geschichte und ist ein Unikat. Für alle, die ihren eigenen Weg gehen.",
    features: [
      ["Premium Wildleder", "Weiches, strapazierfähiges Wildleder für einen hochwertigen Look und ein angenehmes Tragegefühl."],
      ["Gepolsterter Kragen", "Weiche Polsterung für optimalen Komfort und sicheren Halt – den ganzen Tag über."],
      ["Verstärkte Ferse", "Stabiler Fersenbereich für mehr Halt, Langlebigkeit und zuverlässige Unterstützung."],
      ["Einzigartiges Design", "Handgezeichnete Kunst von Michael Fischer-Art – jeder Sneaker ist ein Unikat."],
    ],
    price: "599 €",
    priceNote: "inkl. 19 % MwSt.",
    claim: "Ausdruck. Individualität. Original.",
    buy: "Jetzt im Shop kaufen",
    shipping: "zzgl. 6,99 € Versand",
    sizes: "Verfügbare Größen",
    badges: ["Limitierte Edition", "Handgezeichnet", "Jedes Paar ein Unikat"],
    trust: ["Direkt vom Künstler", "Sichere Zahlung über Shopify", "14 Tage Widerrufsrecht", "Versand 6,99 €"],
    whatsapp: "Fragen? Per WhatsApp",
    whatsappText: "Hallo, ich interessiere mich für die Michael Fischer-Art Sneaker (limitierte Edition).",
    flyerAlt:
      "Flyer „Michael Fischer-Art – Kunst trifft Sneaker“: weißer High-Top-Sneaker mit handgezeichneten bunten Figuren, limitierte Edition, 599 € inkl. 19 % MwSt.",
    flyerOpen: "Flyer groß ansehen",
    videos: ["Film: Die Sneaker im Detail", "Film: Die Sneaker getragen", "Rückblick: live bei Breuninger Leipzig, 25.–26.09.2026"],
  },
  en: {
    kicker: "Zeha Berlin × Michael Fischer-Art · Limited edition",
    title: "Art meets sneaker.",
    lead: "Hand-drawn design by Michael Fischer-Art: every sneaker tells a story and is one of a kind. For everyone who goes their own way.",
    features: [
      ["Premium suede", "Soft, hard-wearing suede for a premium look and a comfortable feel."],
      ["Padded collar", "Soft padding for comfort and a secure fit – all day long."],
      ["Reinforced heel", "A stable heel for more support, durability and reliable hold."],
      ["Unique design", "Hand-drawn art by Michael Fischer-Art – every sneaker is one of a kind."],
    ],
    price: "€599",
    priceNote: "incl. 19% VAT",
    claim: "Expression. Individuality. Original.",
    buy: "Buy now in the shop",
    shipping: "plus €6.99 shipping",
    sizes: "Available sizes",
    badges: ["Limited edition", "Hand-drawn", "Every pair one of a kind"],
    trust: ["Direct from the artist", "Secure checkout via Shopify", "14-day right of withdrawal", "Shipping €6.99"],
    whatsapp: "Questions? WhatsApp",
    whatsappText: "Hello, I am interested in the Michael Fischer-Art sneakers (limited edition).",
    flyerAlt:
      "Flyer “Michael Fischer-Art – art meets sneaker”: white high-top sneaker with hand-drawn colourful figures, limited edition, €599 incl. 19% VAT.",
    flyerOpen: "View flyer full size",
    videos: ["Film: the sneakers in detail", "Film: the sneakers worn", "Look back: live at Breuninger Leipzig, 25–26 Sept 2026"],
  },
  zh: {
    kicker: "Zeha Berlin × Michael Fischer-Art · 限量版",
    title: "艺术遇见球鞋。",
    lead: "Michael Fischer-Art 的手绘设计：每一双球鞋都讲述一个故事，独一无二。献给所有走自己路的人。",
    features: [
      ["优质麂皮", "柔软耐穿的麂皮，质感高级，穿着舒适。"],
      ["加厚鞋领", "柔软衬垫，全天舒适贴合。"],
      ["加固鞋跟", "稳固的后跟设计，支撑更好，更耐用。"],
      ["独特设计", "Michael Fischer-Art 的手绘艺术——每一双都是孤品。"],
    ],
    price: "599 欧元",
    priceNote: "含 19% 增值税",
    claim: "表达。个性。原创。",
    buy: "立即在商店购买",
    shipping: "另加 6.99 欧元运费",
    sizes: "可选尺码",
    badges: ["限量版", "手绘", "每双独一无二"],
    trust: ["艺术家直供", "通过 Shopify 安全支付", "14 天撤销权", "运费 6.99 欧元"],
    whatsapp: "有疑问？WhatsApp",
    whatsappText: "您好，我对 Michael Fischer-Art 限量版球鞋感兴趣。",
    flyerAlt: "传单“Michael Fischer-Art——艺术遇见球鞋”：白色高帮球鞋，手绘彩色图案，限量版，599 欧元（含 19% 增值税）。",
    flyerOpen: "查看大图",
    videos: ["影片：球鞋细节", "影片：上脚效果", "回顾：莱比锡 Breuninger 现场活动，2026 年 9 月 25–26 日"],
  },
}
