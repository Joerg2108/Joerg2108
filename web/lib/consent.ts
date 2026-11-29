"use client"

// Einwilligungen für externe Inhalte (YouTube, Google Maps).
// Gespeichert wird nur die Auswahl selbst, im localStorage des Browsers – das ist technisch notwendig
// (§ 25 Abs. 2 Nr. 2 TDDDG) und kein Tracking. Ohne Einwilligung bleibt alles bei der Zwei-Klick-Lösung.

import { useEffect, useState } from "react"

export type Consent = { v: 1; media: boolean; ts: string }

const KEY = "fa-consent"
/** Nach dieser Zeit wird erneut gefragt (siehe Datenschutzerklärung, Abschnitt 8). */
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000
const EVENT = "fa-consent-change"
export const OPEN_EVENT = "fa-consent-open"
/** Link-Ziel, das überall die Einstellungen öffnet (z. B. im Footer). */
export const SETTINGS_HASH = "#cookie-einstellungen"

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as Consent
    if (!c || c.v !== 1 || typeof c.media !== "boolean") return null
    const age = Date.now() - Date.parse(c.ts)
    if (!(age >= 0 && age < MAX_AGE_MS)) {
      localStorage.removeItem(KEY)
      return null
    }
    return c
  } catch {
    return null
  }
}

export function saveConsent(media: boolean) {
  const c: Consent = { v: 1, media, ts: new Date().toISOString() }
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* privater Modus o. Ä.: Auswahl gilt dann nur für diesen Seitenaufruf */
  }
  window.dispatchEvent(new CustomEvent<Consent>(EVENT, { detail: c }))
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

/** Aktuelle Einwilligung; `undefined` solange noch nicht gelesen (erster Render), `null` = noch keine Auswahl. */
export function useConsent() {
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined)
  useEffect(() => {
    setConsent(readConsent())
    const onChange = (e: Event) => setConsent((e as CustomEvent<Consent>).detail)
    window.addEventListener(EVENT, onChange)
    return () => window.removeEventListener(EVENT, onChange)
  }, [])
  return consent
}
