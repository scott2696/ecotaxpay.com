import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, howHref, registerHref } from "@/components/cta/Cta";
import Icon from "@/components/Icon";
import { getI18n } from "@/i18n/server";
import { DESTINATIONS, destinationPath, placeName } from "@/lib/destinations";
import { rateSummary } from "@/lib/explain";
import { localizeRegion } from "@/i18n/places";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const year = new Date().getFullYear();
  return pageMeta("/destinations", t("dest.index.metaTitle", { year, count: DESTINATIONS.length }), t("dest.index.metaDescription", { count: DESTINATIONS.length, year }));
}

export default async function Destinations() {
  const { t, locale } = await getI18n();
  const today = new Date().toISOString().slice(0, 10);
  const year = new Date().getFullYear();
  return (
    <PageShell
      title={t("dest.index.h1", { year, count: DESTINATIONS.length })}
      lead={t("dest.index.lead", { count: DESTINATIONS.length, year })}
      schema={graph(siteSchema(), pageSchema("WebPage", "/destinations", t("dest.index.h1", { year, count: DESTINATIONS.length }), t("dest.index.metaDescription", { count: DESTINATIONS.length, year }), locale))}
    >
      <TopCta text={t("cta.index.title")} label={t("home.start")} href={registerHref("index-top")} />
      <h2 className="mb-4 text-2xl font-semibold tracking-tight">{t("dest.index.listHeading", { year })}</h2>
      <ul className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2">
        {DESTINATIONS.map((d0) => ({ ...d0, region: localizeRegion(d0.region, locale) })).map((d) => (
          <li key={d.slug}>
            <Link href={destinationPath(d)} className="panel group flex h-full items-start gap-4 p-5 transition-colors hover:border-[var(--line-strong)]">
              <span className="text-2xl leading-none" aria-hidden>{d.country.flag}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{placeName(d.region)}</span>
                <span className="block text-sm text-[var(--muted)]">{d.region.taxName}</span>
                <span className="mt-2 block text-sm">{rateSummary(d.region, d.region.accommodationTypes[0], today, t)}</span>
              </span>
              <Icon name="arrowRight" size={16} className="mt-1 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-center text-sm text-[var(--muted)]">{t("dest.index.other")}</p>
      {/* What the tax is, who pays and who collects it: answers the "what is…" searches in each language. */}
      <section className="mt-14 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{t("dest.index.what.h")}</h2>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">{t("dest.index.what.p1")}</p>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">{t("dest.index.what.p2")}</p>
          <p className="mt-3"><Link href="/tourist-tax" className="link">{t("explainer.more")}</Link></p>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{t("dest.index.who.h")}</h2>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">{t("dest.index.who.p1")}</p>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">
            {t("dest.index.who.p2")} <Link href="/" className="link">{t("dest.index.who.link")}</Link>
          </p>
        </div>
      </section>
      <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-center text-sm text-[var(--muted)]"><Icon name="shield" size={14} /> {t("changes.promiseShort")} <Link href="/destinations/changes" className="link">{t("changes.link")}</Link></p>
      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={t("cta.index.title")}
        body={t("cta.index.body")}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref("index-band") }}
        secondary={{ label: t("home.how"), href: howHref() }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
