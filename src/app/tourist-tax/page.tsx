import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, howHref, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { localizeRegion } from "@/i18n/places";
import { site } from "@/lib/config";
import { destSeo } from "@/lib/destinationSeo";
import { DESTINATIONS, destinationPath, placeName } from "@/lib/destinations";
import { capSummary, rateSummary } from "@/lib/explain";
import { OG_IMAGE, graph, pageMeta, pageSchema, pageUrl, siteSchema } from "@/lib/seo";
import { EXPLAINER_CHECKED, EXPLAINER_SOURCES, getExplainer } from "@/lib/touristTaxExplainer";

// "What is tourist tax?" in each language (DE Kurtaxe, IT tassa di soggiorno, EN tourist tax, FR taxe de séjour …).
// Answers Google's "People also ask" questions for those searches; /destinations covers "rates by destination".
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const e = getExplainer(locale);
  return pageMeta("/tourist-tax", e.title, e.desc);
}

export default async function TouristTaxExplainer() {
  const { t, locale } = await getI18n();
  const e = getExplainer(locale);
  const today = new Date().toISOString().slice(0, 10);
  const year = +today.slice(0, 4);
  const checked = date(`${EXPLAINER_CHECKED}T12:00:00Z`, locale, { day: "numeric", month: "long", year: "numeric" });
  const sources = EXPLAINER_SOURCES[locale] ?? EXPLAINER_SOURCES.en;

  const schema = graph(siteSchema(), pageSchema("WebPage", "/tourist-tax", e.h1, e.desc, locale), [
    {
      "@type": "Article",
      "@id": `${pageUrl("/tourist-tax")}#article`,
      headline: e.h1,
      description: e.desc,
      inLanguage: locale,
      dateModified: EXPLAINER_CHECKED,
      image: OG_IMAGE,
      mainEntityOfPage: { "@id": `${pageUrl("/tourist-tax")}#webpage` },
      author: { "@id": `${site.baseUrl}/#organization` },
      publisher: { "@id": `${site.baseUrl}/#organization` },
      citation: sources.map((s) => s.url),
    },
    { "@type": "FAQPage", mainEntity: e.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]);

  return (
    <PageShell title={e.h1} lead={e.lead} schema={schema}>
      <TopCta text={t("cta.index.title")} label={t("home.start")} href={registerHref("explainer-top")} />
      <p className="-mt-6 mb-10 text-sm text-[var(--muted)]">
        {locale === "mt" ? "Iċċekkjat" : locale === "it" ? "Verificato il" : locale === "de" ? "Geprüft am" : locale === "fr" ? "Vérifié le" : locale === "es" ? "Comprobado el" : "Checked"} {checked}
      </p>

      <article className="space-y-12">
        {e.sections.map((s) => (
          <section key={s.h2}>
            <h2 className="text-2xl font-semibold tracking-tight">{s.h2}</h2>
            {s.paras.map((p) => <p key={p} className="mt-4 leading-relaxed text-[var(--muted)]">{p}</p>)}
            {s.list && (
              <ul className="mt-4 list-disc space-y-2 ps-5 leading-relaxed text-[var(--muted)]">
                {s.list.map((li) => <li key={li}>{li}</li>)}
              </ul>
            )}
          </section>
        ))}

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{e.tableH}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{e.tableNote}</p>
          <div className="panel mt-4 overflow-x-auto">
            <table className="table-pro min-w-[600px]">
              <thead><tr>{[t("index.col.place"), t("rates.col.rate"), t("rates.col.capped")].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {DESTINATIONS.map((d) => {
                  const r = localizeRegion(d.region, locale);
                  const acc = r.accommodationTypes[0];
                  return (
                    <tr key={d.slug}>
                      <td className="font-medium">
                        <Link href={destinationPath(d)} className="hover:underline">{d.country.flag} {destSeo(d.slug, locale, year)?.kwIn ?? placeName(r)}</Link>
                        <div className="text-xs font-normal text-[var(--muted)]">{r.taxName}</div>
                      </td>
                      <td>{rateSummary(r, acc, today, t)}</td>
                      <td className="text-[var(--muted)]">{capSummary(r, acc, today, t) ?? t("props.noCap")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm">
            <Link href="/destinations" className="link">{e.links.dest}</Link> · <Link href="/tourist-tax-calculator" className="link">{e.links.calc}</Link> · <Link href="/tourist-tax-index" className="link">{e.links.index}</Link>
            {e.links.guide && <> · <Link href={e.links.guide.href} className="link">{e.links.guide.label}</Link></>}
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{t("faq.eyebrow")}</h2>
          <div className="mt-4 space-y-3">
            {e.faq.map((f) => (
              <details key={f.q} className="panel group px-5 py-4">
                <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden"><h3 className="inline font-medium">{f.q}</h3></summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="text-sm text-[var(--muted)]">
          <h2 className="text-base font-semibold text-[var(--ink)]">{t("dest.sourcesHeading")}</h2>
          <ul className="mt-2 space-y-1">
            {sources.map((s) => <li key={s.url}><a href={s.url} className="link" rel="noopener">{s.label}</a></li>)}
          </ul>
          <p className="mt-3 text-xs">{t("dest.disclaimer")}</p>
        </section>
      </article>

      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={t("cta.index.title")}
        body={t("cta.index.body")}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref("explainer-band") }}
        secondary={{ label: t("home.how"), href: howHref() }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
