"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useT } from "@/i18n/client";
import type { DemoCard } from "@/lib/demoQuote";
import { appHref } from "@/lib/urls";

/**
 * Hero: bold cobalt-and-white photo of Mediterranean holiday homes with one warm amber door,
 * plain headline, one-line promise, three proof points, the two calls to action and the guest payment card.
 * Amber is the hero's accent (eyebrow, "before", primary button).
 */
export type HeroCopy = { eyebrow: string; line1: string; line2: string; line3: string; sub: string; points: string[]; secondary?: { label: string; href: string } };

const AMBER = "#FFB020";

export default function Hero({ card: demo, copy }: { card: DemoCard; copy?: HeroCopy }) {
  const t = useT();
  const card = useRef<HTMLDivElement>(null);

  // Gentle 3D tilt of the payment card toward the pointer (desktop only).
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (!card.current) return;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      card.current.style.transform = `perspective(1200px) rotateY(${x * -5}deg) rotateX(${y * 4}deg)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  const points = copy?.points ?? [t("hero.b1"), t("hero.b2"), t("hero.b3")];

  return (
    <section className="relative isolate overflow-hidden bg-[#03123a]" aria-labelledby="hero-title">
      {/* Photo */}
      <div className="absolute inset-0 -z-10">
        <picture>
          <source srcSet="/media/hero-cobalt.avif" type="image/avif" />
          <img
            src="/media/hero-cobalt.jpg"
            alt=""
            aria-hidden
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[78%_50%]"
          />
        </picture>
        {/* Desktop: deepen the blue behind the words, keep the houses bright. Phone: the words sit over the photo, so darken more. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(2,12,48,0.82)] via-[rgba(2,12,48,0.72)] to-[rgba(2,12,48,0.55)] lg:bg-gradient-to-r lg:from-[rgba(0,10,42,0.88)] lg:via-[rgba(0,10,42,0.6)] lg:to-transparent lg:via-40% lg:to-68% rtl:lg:bg-gradient-to-l" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--bg)] to-transparent" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-[84px] sm:px-8 lg:min-h-[min(88vh,860px)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:pb-24 lg:pt-[88px]">
        <div className="max-w-[600px]">
          <p
            className="hero-fade inline-flex items-center rounded-full border px-3.5 py-1.5 text-[12px] font-medium uppercase tracking-[0.08em]"
            style={{ animationDelay: "0.05s", borderColor: AMBER, color: AMBER }}
          >
            {copy?.eyebrow ?? t("hero.eyebrow")}
          </p>
          <h1 id="hero-title" className="mt-5 text-[clamp(2.5rem,5vw,4.25rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-white">
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="hero-rise block" style={{ animationDelay: "0.1s" }}>{copy?.line1 ?? t("hero.line1")}</span>
            </span>
            <span className="block overflow-hidden pb-[0.1em]">
              <span className="hero-rise block" style={{ animationDelay: "0.2s" }}>
                <span className="font-serif-italic font-normal" style={{ color: AMBER }}>{copy?.line2 ?? t("hero.line2")}</span> {copy?.line3 ?? t("hero.line3")}
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-5 max-w-xl text-base leading-relaxed sm:text-lg text-white/90" style={{ animationDelay: "0.35s" }}>
            {copy?.sub ?? t("hero.sub")}
          </p>
          <ul className="hero-fade mt-5 grid gap-2.5 text-[15px] text-white" style={{ animationDelay: "0.45s" }}>
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] text-[#1a1200]" style={{ background: AMBER }} aria-hidden>✓</span>
                {p}
              </li>
            ))}
          </ul>
          <div className="hero-fade mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.55s" }}>
            <Link
              href={appHref("/register")}
              className="btn-silver h-14 px-8 text-[15px]"
            >
              {t("home.start")} <Arrow />
            </Link>
            <Link
              href={copy?.secondary?.href ?? "#how"}
              className="btn-ghost h-14 border-white/35 px-7 text-[15px] text-white"
            >
              {copy?.secondary?.label ?? t("home.how")}
            </Link>
          </div>
          <p className="hero-fade mt-4 text-sm text-white/75" style={{ animationDelay: "0.6s" }}>{t("home.noContract")}</p>
        </div>

        {/* What the guest receives, floating over the houses */}
        <div className="hero-fade relative mx-auto w-full max-w-[400px]" style={{ animationDelay: "0.3s" }}>
          <p className="mx-auto mb-4 w-fit rounded-full bg-[rgba(3,14,50,0.75)] px-4 py-1.5 text-center text-[12px] font-medium uppercase tracking-[0.24em] text-white backdrop-blur">{t("hero.cardLabel")}</p>
          <div ref={card} className="transition-transform duration-700 [transition-timing-function:var(--ease-out)] will-change-transform">
            <PayCard c={demo} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PayCard({ c }: { c: DemoCard }) {
  const t = useT();
  return (
    <div className="relative rounded-[28px] border border-white/[0.12] bg-[rgba(10,12,18,0.93)] p-6 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:p-7">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="truncate font-medium">{c.property}</span>
        <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-[var(--muted)]">{c.flag} {c.place}</span>
      </div>
      <p className="mt-1 text-[12px] text-[var(--muted)]">{c.stay}</p>
      <div className="mt-6 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">{c.taxName}</p>
        <p className="mt-2 text-6xl font-semibold tabular-nums tracking-[-0.04em] text-silver">{c.amount}</p>
        <p className="mt-2 text-[12px] text-[var(--muted)]">
          {c.formula}
          {c.cap && ` · ${c.cap}`}
        </p>
      </div>
      <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
        <p className="text-[12px] font-medium">{t("guest.why")}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">{c.explanation}</p>
      </div>
      <div className="btn-silver mt-5 h-12 w-full text-[14px]" aria-hidden>{c.pay}</div>
      <p className="mt-3 text-center text-[11px] text-[var(--muted)]">{t("home.preview.methods")}</p>
      {/* Result chip */}
      <div className="absolute -bottom-5 -end-3 flex items-center gap-2 rounded-full border border-emerald-400/25 bg-[rgba(10,22,17,0.92)] px-4 py-2 text-[12px] text-emerald-200 shadow-xl backdrop-blur sm:-end-6">
        <span aria-hidden>✓</span> {t("hero.paidChip")}
      </div>
    </div>
  );
}

export function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="rtl:-scale-x-100">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
