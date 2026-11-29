// Texte für das Anfrageformular (Kontaktbereich) und die Danke-Seite.
// Die Werte der Auswahlfelder (value) sind sprachunabhängig – so kommen Anfragen immer gleich beschriftet an.
import type { Locale } from "@/lib/i18n"

/** Link zum Anfrageformular mit vorausgefülltem Anliegen (und Werk), z. B. /de/?anliegen=original&werk=Taxi#kontakt */
export function inquiryHref(locale: Locale, anliegen: string, werk?: string) {
  return `/${locale}/?anliegen=${encodeURIComponent(anliegen)}${werk ? `&werk=${encodeURIComponent(werk)}` : ""}#kontakt`
}

export const topics = ["auftrag", "kunst-am-bau", "event", "atelier", "malen", "sneaker", "kauf", "presse", "sonstiges"] as const
export const budgets = ["bis-1000", "1000-5000", "5000-20000", "ueber-20000", "offen"] as const

type T = {
  title: string
  name: string
  email: string
  phone: string
  phoneHint: string
  topic: string
  topicPick: string
  topics: Record<(typeof topics)[number], string>
  date: string
  dateHint: string
  people: string
  peopleHint: string
  budget: string
  budgetPick: string
  budgets: Record<(typeof budgets)[number], string>
  message: string
  work: string
  consent: string
  privacy: string
  submit: string
  required: string
  error: string
  thanksKicker: string
  thanksTitle: string
  thanksText: string
  thanksBack: string
  thanksWhatsapp: string
}

export const inquiry: Record<Locale, T> = {
  de: {
    title: "Anfrage senden",
    name: "Name",
    email: "E-Mail",
    phone: "Telefon",
    phoneHint: "optional, für Rückfragen",
    topic: "Anliegen",
    topicPick: "Bitte wählen",
    topics: {
      auftrag: "Auftragsarbeit / Original",
      "kunst-am-bau": "Kunst am Bau / Fassade",
      event: "Event im Atelier",
      atelier: "Atelierrundgang",
      malen: "Malen mit Fischer-Art",
      sneaker: "Sneaker",
      kauf: "Kauf: Kalender, Werk, Druck",
      presse: "Presse / Kooperation",
      sonstiges: "Sonstiges",
    },
    date: "Wunschtermin",
    dateHint: "optional",
    people: "Personenzahl",
    peopleHint: "optional, z. B. bei Events",
    budget: "Budget",
    budgetPick: "optional",
    budgets: {
      "bis-1000": "bis 1.000 €",
      "1000-5000": "1.000 – 5.000 €",
      "5000-20000": "5.000 – 20.000 €",
      "ueber-20000": "über 20.000 €",
      offen: "noch offen",
    },
    message: "Ihre Nachricht",
    work: "Werk",
    consent: "Mit dem Absenden verwenden wir Ihre Angaben, um Ihre Anfrage zu beantworten. Mehr dazu in der",
    privacy: "Datenschutzerklärung",
    submit: "Anfrage senden",
    required: "Pflichtfeld",
    error: "Die Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben oder schreiben Sie uns direkt per E-Mail.",
    thanksKicker: "Anfrage gesendet",
    thanksTitle: "Vielen Dank!",
    thanksText: "Ihre Anfrage ist bei uns angekommen. Michael Fischer-Art und das Atelier-Team melden sich in der Regel innerhalb von zwei Werktagen bei Ihnen.",
    thanksBack: "Zurück zur Startseite",
    thanksWhatsapp: "Eilig? Per WhatsApp schreiben",
  },
  en: {
    title: "Send an enquiry",
    name: "Name",
    email: "Email",
    phone: "Phone",
    phoneHint: "optional, for questions",
    topic: "Topic",
    topicPick: "Please choose",
    topics: {
      auftrag: "Commission / original",
      "kunst-am-bau": "Façade / art in architecture",
      event: "Event at the studio",
      atelier: "Studio tour",
      malen: "Painting with Fischer-Art",
      sneaker: "Sneakers",
      kauf: "Purchase: calendar, artwork, print",
      presse: "Press / partnership",
      sonstiges: "Other",
    },
    date: "Preferred date",
    dateHint: "optional",
    people: "Number of people",
    peopleHint: "optional, e.g. for events",
    budget: "Budget",
    budgetPick: "optional",
    budgets: {
      "bis-1000": "up to €1,000",
      "1000-5000": "€1,000 – 5,000",
      "5000-20000": "€5,000 – 20,000",
      "ueber-20000": "over €20,000",
      offen: "not decided yet",
    },
    message: "Your message",
    work: "Artwork",
    consent: "When you send the form, we use your details to answer your enquiry. More in the",
    privacy: "privacy policy",
    submit: "Send enquiry",
    required: "required",
    error: "Your enquiry could not be sent. Please check your details or email us directly.",
    thanksKicker: "Enquiry sent",
    thanksTitle: "Thank you!",
    thanksText: "We have received your enquiry. Michael Fischer-Art and the studio team usually reply within two working days.",
    thanksBack: "Back to the home page",
    thanksWhatsapp: "In a hurry? Message us on WhatsApp",
  },
  zh: {
    title: "发送咨询",
    name: "姓名",
    email: "电子邮件",
    phone: "电话",
    phoneHint: "选填，便于联系",
    topic: "咨询事项",
    topicPick: "请选择",
    topics: {
      auftrag: "委托创作 / 原作",
      "kunst-am-bau": "建筑艺术 / 立面",
      event: "工作室活动",
      atelier: "参观工作室",
      malen: "与 Fischer-Art 一起绘画",
      sneaker: "球鞋",
      kauf: "购买：日历、作品、版画",
      presse: "媒体 / 合作",
      sonstiges: "其他",
    },
    date: "期望日期",
    dateHint: "选填",
    people: "人数",
    peopleHint: "选填，例如活动",
    budget: "预算",
    budgetPick: "选填",
    budgets: {
      "bis-1000": "1,000 欧元以下",
      "1000-5000": "1,000 – 5,000 欧元",
      "5000-20000": "5,000 – 20,000 欧元",
      "ueber-20000": "20,000 欧元以上",
      offen: "尚未确定",
    },
    message: "您的留言",
    work: "作品",
    consent: "提交表单后，我们将使用您的信息回复您的咨询。详见",
    privacy: "隐私政策",
    submit: "发送咨询",
    required: "必填",
    error: "咨询未能发送。请检查您的信息或直接给我们发送电子邮件。",
    thanksKicker: "咨询已发送",
    thanksTitle: "非常感谢！",
    thanksText: "我们已收到您的咨询。Michael Fischer-Art 及工作室团队通常会在两个工作日内回复您。",
    thanksBack: "返回首页",
    thanksWhatsapp: "着急？通过 WhatsApp 联系",
  },
}
