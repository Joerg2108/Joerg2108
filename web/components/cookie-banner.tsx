"use client"

// Cookie-/Datenschutz-Banner. Gleichwertige Buttons (kein „Dark Pattern“), keine Vorauswahl,
// jederzeit über einen Link mit #cookie-einstellungen (Footer) wieder zu öffnen.

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { OPEN_EVENT, SETTINGS_HASH, readConsent, saveConsent } from "@/lib/consent"

export type CookieLabels = {
  title: string
  text: string
  acceptAll: string
  necessaryOnly: string
  settings: string
  save: string
  necessary: string
  necessaryText: string
  always: string
  media: string
  mediaText: string
  privacy: string
}

export function CookieBanner({ labels, privacyHref }: { labels: CookieLabels; privacyHref: string }) {
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(false)
  const [media, setMedia] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const c = readConsent()
    if (!c) setOpen(true)
    else setMedia(c.media)
    const show = () => {
      setMedia(readConsent()?.media ?? false)
      setDetails(true)
      setOpen(true)
    }
    // Links auf #cookie-einstellungen öffnen die Einstellungen (vor dem Smooth-Scroll-Handler abfangen)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a") as HTMLAnchorElement | null
      if (a && a.hash === SETTINGS_HASH) {
        e.preventDefault()
        e.stopPropagation()
        show()
      }
    }
    window.addEventListener(OPEN_EVENT, show)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener(OPEN_EVENT, show)
      document.removeEventListener("click", onClick, true)
    }
  }, [])

  useEffect(() => {
    if (open) box.current?.focus()
  }, [open, details])

  if (!open) return null
  const decide = (m: boolean) => {
    saveConsent(m)
    setMedia(m)
    setOpen(false)
    setDetails(false)
  }

  const btn = "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex justify-center p-3 sm:p-5">
      <div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-titel"
        aria-describedby="cookie-text"
        onKeyDown={(e) => e.key === "Escape" && readConsent() && setOpen(false)}
        className="pointer-events-auto w-full max-w-3xl rounded-[var(--nc-radius-l)] border border-line bg-[rgb(12_12_19/0.97)] p-5 text-sm shadow-[var(--nc-shadow-float)] outline-none backdrop-blur-2xl sm:p-7"
      >
        <h2 id="cookie-titel" className="font-display text-2xl italic text-text">
          {labels.title}
        </h2>
        <p id="cookie-text" className="mt-3 leading-relaxed text-muted">
          {labels.text}{" "}
          <Link href={privacyHref} className="text-gold underline underline-offset-4 hover:text-text">
            {labels.privacy}
          </Link>
        </p>

        {details ? (
          <fieldset className="mt-5 space-y-3">
            <legend className="sr-only">{labels.settings}</legend>
            <div className="flex items-start justify-between gap-4 rounded-[var(--nc-radius-m)] border border-line p-4">
              <div>
                <p className="font-semibold text-text">{labels.necessary}</p>
                <p className="mt-1 text-muted">{labels.necessaryText}</p>
              </div>
              <span className="kicker shrink-0 pt-1">{labels.always}</span>
            </div>
            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-[var(--nc-radius-m)] border border-line p-4">
              <span>
                <span className="block font-semibold text-text">{labels.media}</span>
                <span className="mt-1 block text-muted">{labels.mediaText}</span>
              </span>
              <input
                type="checkbox"
                checked={media}
                onChange={(e) => setMedia(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#ff5b3a]"
              />
            </label>
          </fieldset>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => decide(true)} className={`${btn} bg-text text-bg hover:bg-white`}>
            {labels.acceptAll}
          </button>
          <button type="button" onClick={() => decide(false)} className={`${btn} border border-white/25 bg-white/10 text-text hover:bg-white/20`}>
            {labels.necessaryOnly}
          </button>
          {details ? (
            <button type="button" onClick={() => decide(media)} className={`${btn} border border-white/25 bg-white/10 text-text hover:bg-white/20`}>
              {labels.save}
            </button>
          ) : (
            <button type="button" onClick={() => setDetails(true)} className={`${btn} text-muted underline underline-offset-4 hover:text-text`}>
              {labels.settings}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
