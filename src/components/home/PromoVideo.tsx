"use client";

import { useRef, useState } from "react";
import { useT } from "@/i18n/client";

// The end card, where the video itself draws a "Start free today" button.
const CTA_FROM = 26.7;

/** The 30-second film. It plays only when asked, and the button drawn on its end card is a real link. */
export default function PromoVideo({ href }: { href: string }) {
  const t = useT();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [ending, setEnding] = useState(false);
  const sync = () => setEnding((video.current?.currentTime ?? 0) >= CTA_FROM);

  return (
    <section id="film" className="scroll-mt-16 border-t border-[var(--line)]" aria-labelledby="film-title">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 id="film-title" className="text-silver text-center text-[clamp(2rem,4.4vw,3.6rem)] font-semibold leading-[1] tracking-[-0.04em]">{t("film.title")}</h2>
        <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[#020a26] sm:rounded-[28px]">
          <video
            ref={video}
            src="/media/promo.mp4"
            poster="/media/promo-poster.jpg"
            preload="none"
            playsInline
            controls={started}
            onPlay={() => setStarted(true)}
            onTimeUpdate={sync}
            onSeeked={sync}
            onEnded={sync}
            aria-label={t("film.title")}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {!started && (
            <button type="button" onClick={() => video.current?.play().catch(() => {})} aria-label={t("film.play")} className="group absolute inset-0 grid cursor-pointer place-items-center bg-[#04154a]/25">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-[#FFB020] text-[#04154a] shadow-2xl transition-transform group-hover:scale-105 sm:h-24 sm:w-24">
                <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor" aria-hidden><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11.2-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z" /></svg>
              </span>
            </button>
          )}
          {/* Sits exactly over the drawn button; larger on phones so it is easy to tap */}
          {ending && <a href={href} aria-label={t("home.start")} className="absolute left-[20%] top-[48%] h-[26%] w-[60%] rounded-full sm:left-[30.2%] sm:top-[54.6%] sm:h-[13.1%] sm:w-[39.6%]" />}
        </div>
      </div>
    </section>
  );
}
