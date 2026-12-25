import Link from "next/link";
import type { MessageKey } from "@/i18n/messages/en";
import type { T } from "@/i18n/translate";
import { localizeRegion } from "@/i18n/places";
import { DESTINATIONS, destinationPath, placeName } from "@/lib/destinations";
import { rateSummary } from "@/lib/explain";
import { appHref, publicHref } from "@/lib/urls";
import { Arrow } from "./Hero";

const k = (t: T, key: string, vars?: Record<string, string | number>) => t(key as MessageKey, vars);

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p data-reveal className="text-[12px] font-medium uppercase tracking-[0.28em] text-[var(--muted)]">{children}</p>
);
const Title = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} data-reveal className="mt-6 max-w-4xl text-[clamp(2.1rem,4.4vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-silver">{children}</h2>
);

/** The problem: platforms don't collect every tourist tax, so the host has to. */
export function Problem({ t }: { t: T }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-36" aria-labelledby="problem-title">
      <Eyebrow>{t("problem.eyebrow")}</Eyebrow>
      <Title id="problem-title">{t("problem.title")}</Title>
      <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{t("problem.body")}</p>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <li key={n} data-reveal className="lit rounded-[24px] p-6">
            <span className="text-silver text-3xl font-semibold tracking-tight">0{n}</span>
            <p className="mt-3 leading-relaxed">{k(t, `problem.p${n}`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Accuracy: verified rates, exemptions built in, a public changelog. */
export function Accuracy({ t }: { t: T }) {
  return (
    <section className="border-y border-[var(--line)] bg-white/[0.015]" aria-labelledby="accuracy-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-28 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-32">
        <div>
          <Eyebrow>{t("accuracy.eyebrow")}</Eyebrow>
          <Title id="accuracy-title">{t("accuracy.title")}</Title>
          <p data-reveal className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{t("accuracy.body")}</p>
          <Link data-reveal href={publicHref("/destinations/changes")} className="btn-ghost mt-8 inline-flex h-12 px-6 text-[15px]">{t("accuracy.cta")} <Arrow /></Link>
        </div>
        <ul className="grid content-center gap-3">
          {[1, 2, 3].map((n) => (
            <li key={n} data-reveal className="lit flex items-center gap-4 rounded-[20px] px-5 py-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[image:var(--silver)] text-sm font-bold text-[#0a0a0b]" aria-hidden>✓</span>
              <span className="font-medium">{k(t, `accuracy.p${n}`)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Destination cards linking to the rate pages. */
export function DestinationCards({ t, title, body }: { t: T; title?: string; body?: string }) {
  const today = new Date().toISOString().slice(0, 10);
  const list = DESTINATIONS.slice(0, 9).map((d) => ({ ...d, region: localizeRegion(d.region, t.locale) }));
  return (
    <section className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-32" aria-labelledby="dest-home-title">
      <Eyebrow>{t("destHome.eyebrow")}</Eyebrow>
      <Title id="dest-home-title">{title ?? t("destHome.title", { count: DESTINATIONS.length })}</Title>
      {body && <p data-reveal className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">{body}</p>}
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <li key={d.slug} data-reveal>
            <Link href={publicHref(destinationPath(d))} className="lit group flex h-full items-start gap-4 rounded-[20px] p-5 transition-colors hover:border-[var(--line-strong)]">
              <span className="text-2xl leading-none" aria-hidden>{d.country.flag}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{placeName(d.region)}</span>
                <span className="block text-sm text-[var(--muted)]">{d.region.taxName}</span>
                <span className="mt-2 block text-sm">{rateSummary(d.region, d.region.accommodationTypes[0], today, t)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link data-reveal href={publicHref("/destinations")} className="btn-ghost mt-8 inline-flex h-12 px-6 text-[15px]">{t("destHome.all", { count: DESTINATIONS.length })} <Arrow /></Link>
    </section>
  );
}

/** Who it's for: separate paths for individual hosts, B&Bs and property managers. */
export function Audience({ t }: { t: T }) {
  const items = [
    { id: "host", href: appHref("/register"), cta: t("home.start") },
    { id: "bnb", href: appHref("/register"), cta: t("home.start") },
    { id: "pm", href: publicHref("/property-managers"), cta: t("audience.pm.cta") },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-32" aria-labelledby="audience-title">
      <Eyebrow>{t("audience.eyebrow")}</Eyebrow>
      <Title id="audience-title">{t("audience.title")}</Title>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {items.map((i) => (
          <li key={i.id} data-reveal className="lit flex flex-col rounded-[24px] p-7">
            <h3 className="text-xl font-semibold tracking-tight">{k(t, `audience.${i.id}.title`)}</h3>
            <p className="mt-3 flex-1 leading-relaxed text-[var(--muted)]">{k(t, `audience.${i.id}.body`)}</p>
            <Link href={i.href} className={`${i.id === "pm" ? "btn-ghost" : "btn-silver"} mt-6 h-12 justify-center px-6 text-[15px]`}>{i.cta} <Arrow /></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const COMPARE_ROWS = ["price", "fees", "setup", "rates", "receipts", "direct"] as const;
const COMPARE_COLS = ["us", "manual", "pms", "spec"] as const;

/** Comparison: Eco Tax Pay vs doing it by hand vs full property software vs tax specialists. */
export function Comparison({ t, price }: { t: T; price: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-28 sm:px-8 lg:py-32" aria-labelledby="compare-title">
      <Eyebrow>{t("compare.eyebrow")}</Eyebrow>
      <Title id="compare-title">{t("compare.title")}</Title>
      <div data-reveal className="lit mt-12 overflow-x-auto rounded-[24px]">
        <table className="w-full min-w-[44rem] text-left text-[15px]">
          <thead>
            <tr className="border-b border-[var(--line)]">
              <th scope="col" className="p-5" />
              {COMPARE_COLS.map((c) => (
                <th key={c} scope="col" className={`p-5 font-semibold ${c === "us" ? "text-silver" : "text-[var(--muted)]"}`}>{k(t, `compare.col.${c}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((r) => (
              <tr key={r} className="border-b border-[var(--line)] last:border-0">
                <th scope="row" className="p-5 font-medium">{k(t, `compare.row.${r}`)}</th>
                {COMPARE_COLS.map((c) => (
                  <td key={c} className={`p-5 ${c === "us" ? "font-semibold" : "text-[var(--muted)]"}`}>{k(t, `compare.${r}.${c}`, { price })}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-[var(--muted)]">{t("compare.note")}</p>
    </section>
  );
}
