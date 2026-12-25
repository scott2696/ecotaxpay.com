// Malta-first homepage sections (English and Maltese homepages). Copy lives in src/lib/maltaHome.ts.
import Link from "next/link";
import type { T } from "@/i18n/translate";
import { date, money } from "@/i18n/translate";
import DestinationCalculator from "@/app/destinations/DestinationCalculator";
import { registerHref } from "@/components/cta/Cta";
import { DESTINATIONS, destinationPath } from "@/lib/destinations";
import { seasonsInForce } from "@/lib/explain";
import { maltaCopy, type MaltaCopy, type MaltaVars } from "@/lib/maltaHome";
import { GUIDE_LINKS, GUIDE_SLUGS, guidePath } from "@/lib/maltaGuides";
import { findRegion, MALTA_NEW_RATES_FROM } from "@/lib/taxRules";
import { publicHref } from "@/lib/urls";
import { Arrow } from "./Hero";

export const MALTA_REGION_ID = "mt-all";
const MTA_SOURCE = "https://mta.com.mt/services/environmental-contribution/";

/** Rates, dates and price for the copy, read from the rate data so the page never drifts from what we charge. */
export function maltaCopyFor(t: T, price: string): MaltaCopy {
  const found = findRegion(MALTA_REGION_ID)!;
  const r = found.region;
  const acc = r.accommodationTypes.find((a) => a.id === "apartment") ?? r.accommodationTypes[0];
  const today = new Date().toISOString().slice(0, 10);
  const s = seasonsInForce(acc.seasons ?? [], today)[0];
  const rate = s?.rateCents ?? 0;
  const cap = s?.capPerPersonCents ?? 0;
  const eur = (c: number) => money(c, "EUR", t.locale);
  const long = (iso: string) => date(`${iso}T12:00:00Z`, t.locale, { day: "numeric", month: "long", year: "numeric" });
  const v: MaltaVars = {
    rate: eur(rate),
    cap: eur(cap),
    capNights: rate ? Math.round(cap / rate) : 0,
    since: long("2026-07-01"),
    checked: long(r.verifiedOn ?? today),
    price,
    law2027: MALTA_NEW_RATES_FROM ? long(MALTA_NEW_RATES_FROM) : null,
    example: eur(rate * 2 * 4),
    count: DESTINATIONS.length,
  };
  return maltaCopy(t.locale, v);
}

const maltaPath = () => {
  const d = DESTINATIONS.find((x) => x.region.id === MALTA_REGION_ID);
  return publicHref(d ? destinationPath(d) : "/destinations");
};

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p data-reveal className="text-[12px] font-medium uppercase tracking-[0.28em] text-[var(--muted)]">{children}</p>
);
const Title = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} data-reveal className="mt-6 max-w-4xl text-[clamp(2.1rem,4.4vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-silver">{children}</h2>
);
const wrap = "mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32";

/** Answer-first fact box: the block AI answers and featured snippets quote. */
export function MaltaFacts({ c }: { c: MaltaCopy }) {
  return (
    <section className="border-y border-[var(--line)] bg-white/[0.015]" aria-labelledby="mt-facts-title">
      <div className={`${wrap} grid gap-10 lg:grid-cols-[0.8fr_1.2fr]`}>
        <div>
          <Eyebrow>{c.facts.eyebrow}</Eyebrow>
          <Title id="mt-facts-title">{c.facts.title}</Title>
          <Link data-reveal href={maltaPath()} className="btn-ghost mt-8 inline-flex h-12 px-6 text-[15px]">{c.facts.cta} <Arrow /></Link>
        </div>
        <div data-reveal className="lit rounded-[24px] p-2 sm:p-4">
          <dl className="divide-y divide-[var(--line)]">
            {c.facts.rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 px-4 py-4 sm:grid-cols-[10.5rem_1fr] sm:gap-6">
                <dt className="text-sm font-medium uppercase tracking-[0.14em] text-[var(--muted)]">{label}</dt>
                <dd className="leading-relaxed">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="px-4 pb-3 pt-4 text-xs text-[var(--muted)]">
            {c.facts.checked} · <a href={MTA_SOURCE} className="link" rel="noopener">{c.facts.source}</a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function MaltaProblem({ c }: { c: MaltaCopy }) {
  return (
    <section className={wrap} aria-labelledby="mt-problem-title">
      <Eyebrow>{c.problem.eyebrow}</Eyebrow>
      <Title id="mt-problem-title">{c.problem.title}</Title>
      <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{c.problem.body}</p>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {c.problem.items.map((i, n) => (
          <li key={i.title} data-reveal className="lit rounded-[24px] p-6">
            <span className="text-silver text-3xl font-semibold tracking-tight">0{n + 1}</span>
            <h3 className="mt-3 text-lg font-semibold tracking-tight">{i.title}</h3>
            <p className="mt-2 leading-relaxed text-[var(--muted)]">{i.body}</p>
          </li>
        ))}
      </ul>
      <p data-reveal className="mt-10 text-lg font-medium">{c.problem.close}</p>
    </section>
  );
}

export function MaltaCalculator({ c, t }: { c: MaltaCopy; t: T }) {
  const r = findRegion(MALTA_REGION_ID)!.region;
  return (
    <section id="calculator" className={`${wrap} scroll-mt-20`} aria-labelledby="mt-calc-title">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <Eyebrow>{c.calc.eyebrow}</Eyebrow>
          <Title id="mt-calc-title">{c.calc.title}</Title>
          <p data-reveal className="mt-6 max-w-md text-lg leading-relaxed text-[var(--muted)]">{c.calc.body}</p>
          <p data-reveal className="mt-4 max-w-md leading-relaxed">{c.calc.example}</p>
        </div>
        <div data-reveal>
          <DestinationCalculator
            ctaHref={registerHref("home-mt-calc")}
            regionId={r.id}
            currency={r.currency}
            types={r.accommodationTypes.map((a) => ({ id: a.id, label: t.raw(`a:${a.label}`), percent: a.basis === "percent" }))}
          />
        </div>
      </div>
    </section>
  );
}

export function Malta2027({ c }: { c: MaltaCopy }) {
  return (
    <section className={wrap} aria-labelledby="mt-2027-title">
      <Eyebrow>{c.y2027.eyebrow}</Eyebrow>
      <Title id="mt-2027-title">{c.y2027.title}</Title>
      <div data-reveal className="mt-8 max-w-3xl space-y-4 text-lg leading-relaxed text-[var(--muted)]">
        {c.y2027.body.map((p) => <p key={p}>{p}</p>)}
      </div>
      <Link data-reveal href={publicHref("/destinations/changes")} className="btn-ghost mt-8 inline-flex h-12 px-6 text-[15px]">{c.y2027.cta} <Arrow /></Link>
    </section>
  );
}

export function MaltaAudience({ c, t }: { c: MaltaCopy; t: T }) {
  return (
    <section className={wrap} aria-labelledby="mt-audience-title">
      <Eyebrow>{c.audience.eyebrow}</Eyebrow>
      <Title id="mt-audience-title">{c.audience.title}</Title>
      <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {c.audience.items.map((i) => (
          <li key={i.title} data-reveal className="lit flex flex-col rounded-[24px] p-7">
            <h3 className="text-xl font-semibold tracking-tight">{i.title}</h3>
            <p className="mt-3 flex-1 leading-relaxed text-[var(--muted)]">{i.body}</p>
            {i.cta === "start" ? (
              <Link href={registerHref("home-mt-audience")} className="btn-silver mt-6 h-12 justify-center px-6 text-[15px]">{t("home.start")} <Arrow /></Link>
            ) : i.cta === "manager" ? (
              <Link href={publicHref("/property-managers")} className="btn-ghost mt-6 h-12 justify-center px-6 text-[15px]">{t("audience.pm.cta")} <Arrow /></Link>
            ) : (
              <Link href={publicHref("/contact")} className="btn-ghost mt-6 h-12 justify-center px-6 text-[15px]">{t("nav.contact")} <Arrow /></Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MaltaComparison({ c }: { c: MaltaCopy }) {
  return (
    <section className={wrap} aria-labelledby="mt-compare-title">
      <Eyebrow>{c.compare.eyebrow}</Eyebrow>
      <Title id="mt-compare-title">{c.compare.title}</Title>
      <div data-reveal className="lit mt-12 overflow-x-auto rounded-[24px]">
        <table className="w-full min-w-[44rem] text-left text-[15px]">
          <thead>
            <tr className="border-b border-[var(--line)]">
              <th scope="col" className="p-5" />
              {c.compare.cols.map((col, i) => (
                <th key={col} scope="col" className={`p-5 font-semibold ${i === 2 ? "text-silver" : "text-[var(--muted)]"}`}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.compare.rows.map(([label, ...cells]) => (
              <tr key={label} className="border-b border-[var(--line)] last:border-0">
                <th scope="row" className="p-5 font-medium">{label}</th>
                {cells.map((cell, i) => (
                  <td key={i} className={`p-5 ${i === 2 ? "font-semibold" : "text-[var(--muted)]"}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-3xl text-sm text-[var(--muted)]">{c.compare.note}</p>
    </section>
  );
}

export function MaltaCompliance({ c, lang }: { c: MaltaCopy; lang: "en" | "mt" }) {
  return (
    <section className="border-y border-[var(--line)] bg-white/[0.015]" aria-labelledby="mt-comply-title">
      <div className={wrap}>
        <Eyebrow>{c.compliance.eyebrow}</Eyebrow>
        <Title id="mt-comply-title">{c.compliance.title}</Title>
        <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{c.compliance.body}</p>
        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {c.compliance.items.map((i) => (
            <li key={i.title} data-reveal className="lit rounded-[24px] p-6">
              <h3 className="text-lg font-semibold tracking-tight">{i.title}</h3>
              <p className="mt-2 leading-relaxed text-[var(--muted)]">{i.body}</p>
            </li>
          ))}
        </ul>
        <div data-reveal className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={publicHref(guidePath("eco-contribution-return"))} className="btn-ghost inline-flex h-12 px-6 text-[15px]">{c.compliance.cta} <Arrow /></Link>
          {GUIDE_SLUGS.filter((g) => g !== "eco-contribution-return").map((g) => (
            <Link key={g} href={publicHref(guidePath(g))} className="link text-[15px]">{GUIDE_LINKS[lang][g]}</Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MaltaTrust({ c }: { c: MaltaCopy }) {
  return (
    <section className={`${wrap} grid gap-10 lg:grid-cols-[1.1fr_0.9fr]`} aria-labelledby="mt-trust-title">
      <div>
        <Eyebrow>{c.trust.eyebrow}</Eyebrow>
        <Title id="mt-trust-title">{c.trust.title}</Title>
        <p data-reveal className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{c.trust.body}</p>
        <Link data-reveal href={publicHref("/about")} className="btn-ghost mt-8 inline-flex h-12 px-6 text-[15px]">{c.trust.cta} <Arrow /></Link>
      </div>
      <ul className="grid content-center gap-3">
        {c.trust.points.map((p) => (
          <li key={p} data-reveal className="lit flex items-center gap-4 rounded-[20px] px-5 py-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[image:var(--silver)] text-sm font-bold text-[#0a0a0b]" aria-hidden>✓</span>
            <span className="font-medium">{p}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MaltaGuests({ c }: { c: MaltaCopy }) {
  return (
    <section className={wrap} aria-labelledby="mt-guests-title">
      <div data-reveal className="lit rounded-[28px] p-8 sm:p-10">
        <Eyebrow>{c.guests.eyebrow}</Eyebrow>
        <h2 id="mt-guests-title" className="mt-4 text-[clamp(1.7rem,3vw,2.4rem)] font-semibold tracking-[-0.035em] text-silver">{c.guests.title}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{c.guests.body}</p>
        <Link href={maltaPath()} className="btn-ghost mt-6 inline-flex h-11 px-5 text-sm">{c.guests.cta} <Arrow /></Link>
      </div>
    </section>
  );
}

export function MaltaFaq({ c, t, cta }: { c: MaltaCopy; t: T; cta: React.ReactNode }) {
  return (
    <section id="faq" className={`${wrap} scroll-mt-20`} aria-labelledby="faq-title">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Eyebrow>{c.faq.eyebrow}</Eyebrow>
          <h2 id="faq-title" data-reveal className="mt-6 text-[clamp(2.2rem,4.2vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-silver">{c.faq.title}</h2>
          <p data-reveal className="mt-5 max-w-md leading-relaxed text-[var(--muted)]">{c.faq.intro}</p>
          <Link data-reveal href={publicHref("/contact")} className="btn-ghost mt-7 inline-flex h-11 px-5 text-sm">{t("faq.more")} {t("nav.contact")} <Arrow /></Link>
        </div>
        <div className="space-y-1">
          {c.faq.items.map((f) => (
            <details key={f.q} className="faq-item group rounded-[20px] border border-transparent transition-colors open:border-[var(--line)] open:bg-white/[0.025]">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-5 px-4 py-5 text-[17px] font-medium leading-snug tracking-tight sm:px-5 sm:text-lg [&::-webkit-details-marker]:hidden">
                <h3 className="font-medium">{f.q}</h3>
                <span className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] transition-transform duration-500 group-open:rotate-45 group-open:bg-[image:var(--silver)] group-open:text-[#0a0a0b]" aria-hidden>
                  <span className="absolute h-px w-3 bg-current" />
                  <span className="absolute h-3 w-px bg-current" />
                </span>
              </summary>
              <p className="max-w-2xl px-4 pb-6 leading-relaxed text-[var(--muted)] sm:px-5">{f.a}</p>
            </details>
          ))}
          <p className="mt-8 px-4 text-xs leading-relaxed text-[var(--muted)] sm:px-5">{t("faq.disclaimer")}</p>
        </div>
      </div>
      {cta}
    </section>
  );
}
