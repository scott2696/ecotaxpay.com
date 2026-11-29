import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import CopyText from "@/components/CopyText";
import Icon from "@/components/Icon";
import { CtaBand, TopCta, howHref, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { localizeRegion } from "@/i18n/places";
import { date, money } from "@/i18n/translate";
import { site } from "@/lib/config";
import { destinationPath, placeName } from "@/lib/destinations";
import { graph, pageMeta, pageSchema, pageUrl, siteSchema } from "@/lib/seo";
import { INDEX_EDITION, INDEX_STAY, INDEX_UPDATED, indexRows } from "@/lib/touristTaxIndex";

// Original data asset: one standard stay priced in every destination, 2026 vs 2027 (legislated changes).
// Citable (CC BY 4.0), with a CSV for journalists, Dataset schema for search and AI engines.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMeta("/tourist-tax-index", t("index.metaTitle", { year: INDEX_EDITION }), t("index.metaDescription", { count: indexRows().length }));
}

export default async function TouristTaxIndex() {
  const { t, locale } = await getI18n();
  const rows = indexRows();
  const fmt = (c: number, cur: string) => money(c, cur, locale);
  const name = (r: (typeof rows)[number]) => placeName(localizeRegion(r.dest.region, locale));
  const eur = rows.filter((r) => r.currency === "EUR");
  const top = eur[0];
  const low = eur[eur.length - 1];
  const changes = eur
    .filter((r) => r.cents2027 !== r.cents2026)
    .map((r) => ({ r, pct: Math.round(((r.cents2027 - r.cents2026) / r.cents2026) * 100) }))
    .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
  const updated = date(`${INDEX_UPDATED}T12:00:00Z`, locale, { day: "numeric", month: "long", year: "numeric" });
  const csvUrl = `${site.baseUrl}/tourist-tax-index.csv`;
  const citation = t("index.citeText", { year: INDEX_EDITION, url: `${site.baseUrl}/tourist-tax-index/` });

  const schema = graph(
    siteSchema(),
    pageSchema("WebPage", "/tourist-tax-index", t("index.h1", { year: INDEX_EDITION }), t("index.metaDescription", { count: rows.length }), locale),
    [{
      "@type": "Dataset",
      name: `Eco Tax Pay Tourist Tax Index ${INDEX_EDITION}`,
      description: t("index.metaDescription", { count: rows.length }),
      url: pageUrl("/tourist-tax-index"),
      license: "https://creativecommons.org/licenses/by/4.0/",
      isAccessibleForFree: true,
      dateModified: INDEX_UPDATED,
      creator: { "@id": `${site.baseUrl}/#organization` },
      keywords: ["tourist tax", "city tax", "eco tax", "Kurtaxe", "tassa di soggiorno", "taxe de séjour", "tasa turística"],
      spatialCoverage: rows.map((r) => r.dest.region.placeName ?? r.dest.region.name),
      variableMeasured: ["Tourist tax for a 7-night holiday-rental stay, 2 adults and a child aged 8", "Tourist tax per adult per night"],
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: csvUrl }],
    }],
  );

  return (
    <PageShell title={t("index.h1", { year: INDEX_EDITION })} lead={t("index.lead", { count: rows.length })} schema={schema}>
      <TopCta text={t("index.ctaTitle")} label={t("home.start")} href={registerHref("index-data-top")} />
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: t("index.k.top"), value: `${name(top)} · ${fmt(top.cents2026, "EUR")}` },
          { label: t("index.k.low"), value: `${name(low)} · ${fmt(low.cents2026, "EUR")}` },
          changes[0] && { label: t("index.k.change"), value: `${name(changes[0].r)} ${changes[0].pct > 0 ? "+" : ""}${changes[0].pct}%` },
        ].filter(Boolean).map((k) => (
          <div key={(k as { label: string }).label} className="lit rounded-[20px] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{(k as { label: string }).label}</p>
            <p className="mt-2 text-lg font-semibold">{(k as { value: string }).value}</p>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">{t("index.findingsH")}</h2>
        <ul className="mt-4 space-y-2 leading-relaxed text-[var(--muted)]">
          <li>{t("index.f.top", { place: name(top), amount: fmt(top.cents2026, "EUR"), low: name(low), lowAmount: fmt(low.cents2026, "EUR") })}</li>
          {changes.map(({ r, pct }) => (
            <li key={r.dest.slug}>{t(pct > 0 ? "index.f.up" : "index.f.down", { place: name(r), from: fmt(r.cents2026, "EUR"), to: fmt(r.cents2027, "EUR"), pct: Math.abs(pct) })}</li>
          ))}
          <li>{t("index.f.kids")}</li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">{t("index.tableH", { year: INDEX_EDITION })}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t("index.scenario", { nights: INDEX_STAY.nights, price: fmt(INDEX_STAY.nightlyPriceCents, "EUR") })}</p>
        <div className="panel mt-4 overflow-x-auto">
          <table className="table-pro min-w-[640px]">
            <thead>
              <tr>{["#", t("index.col.place"), t("index.col.stay2026"), t("index.col.stay2027"), t("index.col.perNight")].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.dest.slug}>
                  <td className="tabular-nums text-[var(--muted)]">{r.currency === "EUR" ? i + 1 : "–"}</td>
                  <td className="font-medium">
                    <Link href={destinationPath(r.dest)} className="hover:underline">{r.dest.country.flag} {name(r)}</Link>
                    <div className="text-xs font-normal text-[var(--muted)]">{localizeRegion(r.dest.region, locale).taxName}</div>
                  </td>
                  <td className="tabular-nums font-semibold">{fmt(r.cents2026, r.currency)}</td>
                  <td className={`tabular-nums ${r.cents2027 > r.cents2026 ? "text-amber-200" : r.cents2027 < r.cents2026 ? "text-emerald-300" : "text-[var(--muted)]"}`}>{fmt(r.cents2027, r.currency)}</td>
                  <td className="tabular-nums text-[var(--muted)]">{r.percent ? t("index.percentNote") : fmt(r.perAdultNight2026, r.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">{t("index.nonEur")}</p>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{t("index.methodH")}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{t("index.method", { updated })}</p>
          <p className="mt-3 text-sm">
            <Link href="/destinations/changes" className="link">{t("changes.link")}</Link> · <a href="/tourist-tax-index.csv" className="link">{t("index.csv")}</a>
          </p>
        </div>
        <div className="lit rounded-[20px] p-5">
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight"><Icon name="file" size={17} /> {t("index.citeH")}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t("index.citeBody")}</p>
          <CopyText value={citation} />
        </div>
      </section>

      <p className="text-center text-sm text-[var(--muted)]"><Link href={howHref()} className="link">{t("home.how")}</Link></p>
      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={t("index.ctaTitle")}
        body={t("cta.index.body")}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref("index-data") }}
        secondary={{ label: t("tool.calc.short"), href: "/tourist-tax-calculator" }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
