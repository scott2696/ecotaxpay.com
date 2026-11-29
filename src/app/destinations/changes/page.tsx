import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, howHref, registerHref } from "@/components/cta/Cta";
import Icon from "@/components/Icon";
import { getI18n } from "@/i18n/server";
import { localPlaceName } from "@/i18n/places";
import { date } from "@/i18n/translate";
import { site } from "@/lib/config";
import { DESTINATIONS, destinationPath } from "@/lib/destinations";
import { LAST_FULL_CHECK, RATE_CHANGES, type Lang } from "@/lib/rateChanges";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";
import { findRegion } from "@/lib/taxRules";
import { isOfficialSource } from "@/lib/touristTaxIndex";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMeta("/destinations/changes", t("changes.metaTitle"), t("changes.metaDescription"));
}

const LANGS = new Set(["en", "es", "it", "fr", "de", "mt"]);
const KIND_CLASS = { check: "pill-neutral", change: "pill-info", correction: "pill-warning" } as const;
const KIND_KEY = { check: "changes.kind.check", change: "changes.kind.change", correction: "changes.kind.correction" } as const;

/** The public rate changelog and our rate-accuracy promise. */
export default async function RateChanges() {
  const { t, locale } = await getI18n();
  const lang = (LANGS.has(locale.slice(0, 2)) ? locale.slice(0, 2) : "en") as Lang;
  const fmt = (d: string) => date(`${d}T12:00:00Z`, locale, { day: "numeric", month: "long", year: "numeric" });
  return (
    <PageShell
      title={t("changes.title")}
      lead={t("changes.lead")}
      schema={graph(siteSchema(), pageSchema("WebPage", "/destinations/changes", t("changes.title"), t("changes.metaDescription"), locale))}
    >
      <TopCta text={t("cta.changes.title")} label={t("home.start")} href={registerHref("changes-top")} />
      <section className="panel panel-pad mb-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Icon name="shield" size={18} /> {t("changes.promiseTitle")}</h2>
        <p className="mt-2 text-[var(--muted)]">{t("changes.promise", { email: site.supportEmail })}</p>
        <p className="mt-3 text-sm">{t("changes.lastCheck", { count: String(DESTINATIONS.length), date: fmt(LAST_FULL_CHECK) })}</p>
      </section>
      <ol className="space-y-3">
        {RATE_CHANGES.map((c, i) => {
          const found = c.regionId ? findRegion(c.regionId) : null;
          const dest = c.regionId ? DESTINATIONS.find((d) => d.region.id === c.regionId) : null;
          const place = found ? localPlaceName(found.region.id, found.region.name, locale) : t("changes.all");
          return (
            <li key={i} className="panel p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <time dateTime={c.date} className="font-medium">{fmt(c.date)}</time>
                <span className={`pill ${KIND_CLASS[c.kind]}`}>{t(KIND_KEY[c.kind])}</span>
                {dest ? (
                  <Link href={destinationPath(dest)} className="link">{found?.country.flag} {place}</Link>
                ) : (
                  <span className="text-[var(--muted)]">{place}</span>
                )}
              </div>
              <p className="mt-2">{c.text[lang]}</p>
              {c.source && (
                <a href={c.source} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">
                  {isOfficialSource(c.source) ? t("changes.source") : t("dest.sourcesHeading")} <Icon name="external" size={11} />
                </a>
              )}
            </li>
          );
        })}
      </ol>
      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={t("cta.changes.title")}
        body={t("cta.changes.body")}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref("changes-band") }}
        secondary={{ label: t("home.how"), href: howHref() }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
