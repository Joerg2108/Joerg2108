"use client"

// Two-click YouTube embed: nothing is loaded from Google until the visitor clicks.
// The poster is a local image, the player comes from youtube-nocookie.com.

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { useConsent } from "@/lib/consent"

export type YouTubeFilm = { id: string; title: string; poster: string; channel?: string }

export function YouTubeConsent({
  film,
  labels,
  privacyHref,
  tall = false,
}: {
  film: YouTubeFilm
  /** Hochformat (YouTube Shorts, 9:16) */
  tall?: boolean
  labels: { play: string; consent: string; privacy: string; onYoutube: string }
  privacyHref: string
}) {
  const [clicked, setClicked] = useState(false)
  const consent = useConsent()
  const on = clicked || consent?.media === true
  const watch = tall ? `https://www.youtube.com/shorts/${film.id}` : `https://www.youtube.com/watch?v=${film.id}`
  return (
    <figure className="group">
      <div className={`relative ${tall ? "aspect-[9/16]" : "aspect-video"} overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-[var(--nc-shadow-float)]`}>
        {on ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${film.id}?autoplay=${clicked ? 1 : 0}&rel=0&modestbranding=1&playsinline=1`}
            title={film.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setClicked(true)}
            className="absolute inset-0 flex h-full w-full items-center justify-center text-left focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-gold"
          >
            <Image
              src={film.poster}
              alt={film.title}
              fill
              sizes={tall ? "(min-width: 1280px) 16vw, (min-width: 768px) 30vw, 72vw" : "(min-width: 1024px) 30vw, 92vw"}
              className="object-cover opacity-70 transition duration-700 ease-[var(--nc-ease-out)] group-hover:scale-105 group-hover:opacity-90"
            />
            <span className="sr-only">{`${labels.play}: ${film.title}. `}</span>
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
            <span
              aria-hidden="true"
              className="relative grid h-16 w-16 place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition duration-500 ease-[var(--nc-ease-spring)] group-hover:scale-110 group-hover:bg-[rgb(255_91_58/0.85)]"
            >
              <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-white">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            <span className={`absolute inset-x-0 bottom-0 leading-snug text-text ${tall ? "p-3 text-[0.7rem]" : "p-5 text-xs"}`}>{labels.consent}</span>
          </button>
        )}
      </div>
      <figcaption className={`mt-4 flex gap-x-4 gap-y-1 ${tall ? "flex-col" : "flex-wrap items-baseline justify-between"}`}>
        <span className="min-w-0">
          <span className={`block font-display italic leading-tight text-text ${tall ? "text-lg" : "text-xl"}`}>{film.title}</span>
          {film.channel && <span className="mt-1 block font-mono text-xs uppercase tracking-widest text-muted">YouTube · {film.channel}</span>}
        </span>
        <span className={`flex shrink-0 ${tall ? "gap-3 text-xs" : "gap-4 text-sm"}`}>
          <Link href={privacyHref} className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-text">
            {labels.privacy}
          </Link>
          <a href={watch} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-gold underline underline-offset-4 hover:text-text">
            {labels.onYoutube}
          </a>
        </span>
      </figcaption>
    </figure>
  )
}
