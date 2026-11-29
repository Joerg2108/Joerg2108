"use client"

// Anfrageformular. Funktioniert auch ohne JavaScript: normaler POST an /api/anfrage.php (PHP auf dem STRATO-Webspace),
// das Skript verschickt die Anfrage per E-Mail und leitet auf die Danke-Seite weiter.
// Spam-Schutz: unsichtbares Honeypot-Feld und Mindest-Ausfüllzeit (ohne Captcha, ohne Drittanbieter).

import Link from "next/link"
import { useEffect, useState } from "react"
import { lp, type Locale } from "@/lib/i18n"
import { budgets, inquiry, topics } from "@/lib/inquiry"

const field =
  "mt-2 w-full min-h-12 rounded-[var(--nc-radius-s,0.75rem)] border border-line bg-white/[0.03] px-4 py-3 text-base text-text outline-none transition-colors duration-300 placeholder:text-dim focus:border-primary"
const label = "kicker"
/** Kurzformen in Links → interne Schlüssel */
const topicAlias: Record<string, string> = { original: "kauf", werk: "kauf", fassade: "kunst-am-bau" }

export function InquiryForm({ locale }: { locale: Locale }) {
  const t = inquiry[locale]
  const [ts, setTs] = useState("")
  const [error, setError] = useState(false)
  const [topic, setTopic] = useState("")
  const [work, setWork] = useState("")

  useEffect(() => {
    setTs(String(Math.floor(Date.now() / 1000)))
    // Vorbelegung über Links wie /de/?anliegen=original&werk=Taxi#kontakt (z. B. von Werkseiten)
    const q = new URLSearchParams(location.search)
    setError(q.get("anfrage") === "fehler")
    const a = topicAlias[q.get("anliegen") ?? ""] ?? q.get("anliegen") ?? ""
    if ((topics as readonly string[]).includes(a)) setTopic(a)
    setWork((q.get("werk") ?? "").slice(0, 160))
  }, [])

  const today = new Date().toISOString().slice(0, 10)

  return (
    <form data-reveal="scale" action="/api/anfrage.php" method="post" acceptCharset="UTF-8" className="glass space-y-5 rounded-[var(--nc-radius-l)] p-6 sm:p-10">
      <h3 className="font-display text-3xl italic">{t.title}</h3>

      {error ? (
        <p role="alert" className="rounded-[var(--nc-radius-m)] border border-primary/50 bg-primary/10 px-4 py-3 text-text">
          {t.error}
        </p>
      ) : null}

      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="ts" value={ts} />
      {/* Honeypot: für Menschen unsichtbar, Bots füllen es aus */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>
            {t.name} <span aria-hidden="true">*</span>
          </span>
          <input name="name" required maxLength={120} autoComplete="name" className={field} />
        </label>
        <label className="block">
          <span className={label}>
            {t.email} <span aria-hidden="true">*</span>
          </span>
          <input name="email" type="email" required maxLength={160} autoComplete="email" inputMode="email" className={field} />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>
            {t.topic} <span aria-hidden="true">*</span>
          </span>
          <select name="anliegen" required value={topic} onChange={(e) => setTopic(e.target.value)} className={`${field} appearance-none`}>
            <option value="" disabled>
              {t.topicPick}
            </option>
            {topics.map((k) => (
              <option key={k} value={k}>
                {t.topics[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>{t.phone}</span>
          <input name="telefon" type="tel" maxLength={40} autoComplete="tel" inputMode="tel" placeholder={t.phoneHint} className={field} />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <label className="block">
          <span className={label}>{t.date}</span>
          <input name="termin" type="date" min={today} className={`${field} [color-scheme:dark]`} aria-describedby="hint-termin" />
          <span id="hint-termin" className="mt-1 block text-xs text-dim">
            {t.dateHint}
          </span>
        </label>
        <label className="block">
          <span className={label}>{t.people}</span>
          <input name="personen" type="number" min={1} max={5000} inputMode="numeric" className={field} aria-describedby="hint-personen" />
          <span id="hint-personen" className="mt-1 block text-xs text-dim">
            {t.peopleHint}
          </span>
        </label>
        <label className="block">
          <span className={label}>{t.budget}</span>
          <select name="budget" defaultValue="" className={`${field} appearance-none`}>
            <option value="">{t.budgetPick}</option>
            {budgets.map((k) => (
              <option key={k} value={k}>
                {t.budgets[k]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {work ? (
        <label className="block">
          <span className={label}>{t.work}</span>
          <input name="werk" value={work} onChange={(e) => setWork(e.target.value)} maxLength={160} className={field} />
        </label>
      ) : null}

      <label className="block">
        <span className={label}>
          {t.message} <span aria-hidden="true">*</span>
        </span>
        <textarea name="nachricht" required rows={5} maxLength={5000} className={`${field} resize-y`} />
      </label>

      <p className="text-sm leading-relaxed text-muted">
        {t.consent}{" "}
        <Link href={`${lp(locale, "/datenschutz")}#kontaktformular`} className="text-gold underline underline-offset-4 hover:text-text">
          {t.privacy}
        </Link>
        .
      </p>

      <button
        type="submit"
        className="group relative min-h-12 w-full overflow-hidden rounded-full bg-text px-7 py-4 text-base font-semibold text-bg transition-shadow duration-500 hover:shadow-[var(--nc-shadow-glow)]"
      >
        <span className="absolute inset-0 translate-y-full bg-[image:var(--nc-gradient-aurora)] transition-transform duration-500 ease-[var(--nc-ease-out)] group-hover:translate-y-0" />
        <span className="relative group-hover:text-white">{t.submit} →</span>
      </button>
      <p className="text-xs text-dim">* {t.required}</p>
    </form>
  )
}
