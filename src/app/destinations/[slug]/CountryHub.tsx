import Link from "next/link";
import PageShell from "@/components/PageShell";
import Icon from "@/components/Icon";
import StickyCta from "@/components/home/StickyCta";
import { CtaBand, howHref, registerHref } from "@/components/cta/Cta";
import MultiCalculator from "@/components/tools/MultiCalculator";
import { getI18n } from "@/i18n/server";
import { localCountryName, localizeRegion } from "@/i18n/places";
import { calcDests } from "@/lib/calcDests";
import { destSeo } from "@/lib/destinationSeo";
import { destinationPath, placeName } from "@/lib/destinations";
import { capSummary, rateSummary } from "@/lib/explain";
import { hubDestinations, type Hub } from "@/lib/hubs";
import { graph, pageSchema, pageUrl, siteSchema } from "@/lib/seo";

/** "<Country> tourist tax": every city we cover, compared, each linking to its full page. */
export default async function CountryHub({ hub }: { hub: Hub }) {
  const { t, locale } = await getI18n();
  const year = new Date().getFullYear();
  const today = new Date().toISOString().slice(0, 10);
  const country = localCountryName(hub.country.code, hub.country.name, locale);
  const dests = hubDestinations(hub);
  const path = `/destinations/${hub.slug}`;
  const h1 = t("hub.h1", { country, year });
  const schema = graph(
    siteSchema(),
    pageSchema("WebPage", path, h1, t("hub.metaDescription", { country, count: dests.length, year }), locale),
    [{
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Eco Tax Pay", item: pageUrl("/") },
        { "@type": "ListItem", position: 2, name: t("dest.index.title"), item: pageUrl("/destinations") },
        { "@type": "ListItem", position: 3, name: country, item: pageUrl(path) },
      ],
    }, {
      "@type": "ItemList",
      itemListElement: dests.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: pageUrl(destinationPath(d)), name: placeName(localizeRegion(d.region, locale)) })),
    }],
  );
  const calc = calcDests(t, locale).filter((c) => dests.some((d) => d.slug === c.slug));
  return (
    <PageShell title={h1} lead={t("hub.lead", { country, count: dests.length })} schema={schema}>
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1.5 text-sm text-[var(--muted)]">
        <Link href="/destinations" className="hover:text-[var(--ink)]">{t("dest.index.title")}</Link>
        <Icon name="chevronRight" size={13} />
        <span>{hub.country.flag} {country}</span>
      </nav>
      <section>
        <h2 className="text-2xl font-semibold tracking-tight">{t("hub.ratesH", { country, year })}</h2>
        <div className="panel mt-4 overflow-x-auto">
          <table className="table-pro min-w-[600px]">
            <thead><tr>{[t("index.col.place"), t("rates.col.rate"), t("rates.col.capped")].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {dests.map((d) => {
                const r = localizeRegion(d.region, locale);
                const acc = r.accommodationTypes[0];
                return (
                  <tr key={d.slug}>
                    <td className="font-medium">
                      <Link href={destinationPath(d)} className="hover:underline">{destSeo(d.slug, locale, year)?.kwIn ?? placeName(r)}</Link>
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
        <p className="mt-3 text-sm text-[var(--muted)]">{t("hub.note", { country })}</p>
      </section>
      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">{t("hub.calcH", { country })}</h2>
        <div className="panel panel-pad mt-4">
          <MultiCalculator dests={calc} ctaHref={registerHref(`hub-${hub.slug}-calc`)} initial={calc[0]?.slug} />
        </div>
      </section>
      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={t("hub.ctaTitle", { country })}
        body={t("cta.index.body")}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref(`hub-${hub.slug}`) }}
        secondary={{ label: t("home.how"), href: howHref() }}
        note={t("gate.trialNote")}
      />
      <p className="text-sm text-[var(--muted)]">
        <Link href="/tourist-tax-calculator" className="link">{t("tool.calc.short")}</Link> · <Link href="/tourist-tax-index" className="link">{t("index.link")}</Link> · <Link href="/destinations" className="link">{t("tool.calc.allRates")}</Link>
      </p>
      <StickyCta href={registerHref(`hub-${hub.slug}-sticky`)} label={t("home.start")} note={t("gate.trialNote")} />
    </PageShell>
  );
}
