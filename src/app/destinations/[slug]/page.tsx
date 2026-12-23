import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import Icon from "@/components/Icon";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { DESTINATIONS, destinationBySlug, destinationPath, placeName } from "@/lib/destinations";
import { capSummary, explainRules, rateSummary } from "@/lib/explain";
import { regionNote } from "@/lib/format";
import { localCountryName, localizeRegion } from "@/i18n/places";
import { destSeo } from "@/lib/destinationSeo";
import { bestSource, isOfficialSource } from "@/lib/touristTaxIndex";
import { graph, pageMeta, pageSchema, pageUrl, siteSchema } from "@/lib/seo";
import type { AccommodationType } from "@/lib/taxRules";
import DestinationCalculator from "../DestinationCalculator";
import CountryHub from "./CountryHub";
import { HUBS, hubBySlug, hubDestinations, hubForCountry } from "@/lib/hubs";
import { CtaBand, FeatureCards, TopCta, destinationsHref, howHref, registerHref } from "@/components/cta/Cta";
import { GUIDE_LINKS, GUIDE_SLUGS, guidePath } from "@/lib/maltaGuides";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...DESTINATIONS.map((d) => ({ slug: d.slug })), ...HUBS.map((h) => ({ slug: h.slug }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const hub = hubBySlug(slug);
  if (hub) {
    const { t, locale } = await getI18n();
    const country = localCountryName(hub.country.code, hub.country.name, locale);
    return pageMeta(`/destinations/${hub.slug}`, t("hub.metaTitle", { country, year: new Date().getFullYear() }), t("hub.metaDescription", { country, count: hubDestinations(hub).length, year: new Date().getFullYear() }));
  }
  const d = destinationBySlug(slug);
  if (!d) return {};
  const { t, locale } = await getI18n();
  const year = new Date().getFullYear();
  const region = localizeRegion(d.region, locale);
  const vars = { place: placeName(region), tax: region.taxName, year };
  // Search-led wording per language (Ahrefs research): strategy notes in src/lib/destinationSeo.ts.
  const seo = destSeo(d.slug, locale, year);
  return pageMeta(destinationPath(d), seo?.title ?? t("dest.metaTitle", vars), seo?.desc ?? t("dest.metaDescription", vars));
}

export default async function Destination({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const hub = hubBySlug(slug);
  if (hub) return <CountryHub hub={hub} />;
  const d = destinationBySlug(slug);
  if (!d) notFound();
  const { t, locale } = await getI18n();
  const { country: c } = d;
  const r = localizeRegion(d.region, locale);
  const today = new Date().toISOString().slice(0, 10);
  const year = new Date().getFullYear();
  const place = placeName(r);
  const path = destinationPath(d);
  const seo = destSeo(d.slug, locale, year);
  const h1 = seo?.h1 ?? t("dest.title", { place, year });

  // One row per tax category (types that pay the same are grouped), as on the in-app rates page.
  const groups = new Map<string, AccommodationType>();
  for (const a of r.accommodationTypes) if (!groups.has(a.guestLabel ?? a.label)) groups.set(a.guestLabel ?? a.label, a);
  const rows = [...groups].map(([label, acc]) => ({
    label: t.raw(`g:${label}`),
    rate: rateSummary(r, acc, today, t),
    who: acc.basis === "person_night"
      ? [r.minTaxableAge ? t("dest.ageAndOver", { age: r.minTaxableAge }) : t("rates.everyone"), r.childReduction ? `(${r.childReduction.fromAge}–${r.childReduction.toAge}: ${Math.round(r.childReduction.multiplier * 100)}%)` : ""].join(" ")
      : acc.basis === "unit_night" ? t("rates.perProperty") : t("rates.perBooking"),
    cap: capSummary(r, acc, today, t),
  }));
  const main = r.accommodationTypes[0];
  const explanation = explainRules(r, main, today, t);
  // Key facts (answer-first, for readers and for search/AI citations): next legislated change, if any.
  const nextChange = r.accommodationTypes
    .flatMap((a) => (a.seasons ?? []).filter((x) => x.validFrom && x.validFrom > today).map((x) => ({ a, from: x.validFrom! })))
    .sort((x, y) => x.from.localeCompare(y.from))[0];
  const fmtLongDate = (iso: string) => date(`${iso}T12:00:00Z`, locale, { day: "numeric", month: "long", year: "numeric" });
  const source = bestSource(r.sources ?? []);
  const anyCap = rows.find((x) => x.cap)?.cap;
  // Host guides that exist in this page's language (Italian: Italian cities; Spanish: Barcelona). Malta has its own guide row below.
  const hostGuides: [string, string][] =
    c.code === "IT" && locale === "it"
      ? [
          ["/guides/tassa-di-soggiorno-affitti-brevi", "Affitti brevi e B&B: cosa deve fare l'host"],
          ["/guides/dichiarazione-imposta-di-soggiorno", "Dichiarazione annuale: scadenza e come farla"],
          ["/guides/tassa-di-soggiorno-airbnb", "Tassa di soggiorno e Airbnb"],
          ...(r.id === "it-rome" ? ([["/guides/contributo-di-soggiorno-roma-gecos", "Roma: GECOS, versamenti e dichiarazione"]] as [string, string][]) : []),
          ["/guides/alloggiati-web", "Alloggiati Web: credenziali e schedine"],
        ]
      : r.id === "es-barcelona" && locale === "es"
        ? [["/guides/modelo-950-impuesto-estancias-turisticas", "Modelo 950: cómo declarar y pagar el impuesto"]]
        : [];

  const hostFaq = { q: t("dest.hosts.h", { place }), a: [t("dest.hosts.collect", { rate: rateSummary(r, main, today, t) }), t("dest.hosts.pay"), t("dest.hosts.platforms")].join(" ") };
  const faqs = [
    { q: seo?.how ?? t("dest.faq.how.q", { tax: r.taxName }), a: explanation.join(" ") },
    { q: t("dest.faq.children.q"), a: r.minTaxableAge ? t("dest.faq.children.exempt", { age: r.minTaxableAge }) : t("dest.faq.children.notExempt") },
    { q: t("dest.faq.cap.q"), a: anyCap ? t("dest.faq.cap.yes", { cap: anyCap }) : t("dest.faq.cap.no") },
    { q: seo?.collect ?? t("dest.faq.collect.q", { tax: r.taxName, place }), a: t("dest.faq.collect.a", { tax: r.taxName }) },
  ];

  const schema = graph(
    siteSchema(),
    pageSchema("WebPage", path, h1, seo?.desc ?? t("dest.metaDescription", { place, tax: r.taxName, year }), locale),
    [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl(path)}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Eco Tax Pay", item: pageUrl("/") },
          { "@type": "ListItem", position: 2, name: t("dest.index.title"), item: pageUrl("/destinations") },
          { "@type": "ListItem", position: 3, name: place, item: pageUrl(path) },
        ],
      },
      {
        "@type": "FAQPage",
        // The visible FAQ plus the visible "Hosting in <place>?" box (its heading is the question, its list the answer).
        mainEntity: [...faqs, hostFaq].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  );
  // pageSchema adds a two-level breadcrumb; the three-level one above replaces it.
  const nodes = (schema as { "@graph": { "@type": string; "@id"?: string }[] })["@graph"];
  const firstCrumb = nodes.findIndex((n) => n["@type"] === "BreadcrumbList");
  if (firstCrumb >= 0) nodes.splice(firstCrumb, 1);

  return (
    <PageShell title={h1} lead={t("dest.lead", { tax: r.taxName, place, country: localCountryName(c.code, c.name, locale) })} schema={schema}>
      <div className="space-y-12">
        <nav aria-label="Breadcrumb" className="-mt-6 flex flex-wrap items-center justify-center gap-1.5 text-sm text-[var(--muted)]">
          <Link href="/destinations" className="hover:text-[var(--ink)]">{t("dest.index.title")}</Link>
          {hubForCountry(c.code) && (
            <>
              <Icon name="chevronRight" size={13} />
              <Link href={`/destinations/${hubForCountry(c.code)!.slug}`} className="hover:text-[var(--ink)]">{localCountryName(c.code, c.name, locale)}</Link>
            </>
          )}
          <Icon name="chevronRight" size={13} />
          <span>{c.flag} {place}</span>
        </nav>

        <TopCta text={t("cta.inline.title")} label={t("cta.dest.btn")} href={registerHref(`dest-${d.slug}-top`)} />

        <section aria-labelledby="key-facts" className="lit rounded-[22px] p-5 sm:p-6">
          <h2 id="key-facts" className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--muted)]">{t("dest.facts.h")}</h2>
          <p className="mt-3 text-lg font-semibold leading-snug">
            {t("dest.facts.summary", { topic: seo?.kwIn ?? r.taxName, year, rate: rows[0].rate, type: rows[0].label })}
          </p>
          <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div><dt className="text-[var(--muted)]">{t("dest.facts.who")}</dt><dd className="mt-0.5 font-medium">{rows[0].who}</dd></div>
            <div><dt className="text-[var(--muted)]">{t("dest.facts.cap")}</dt><dd className="mt-0.5 font-medium">{anyCap ?? t("dest.faq.cap.no")}</dd></div>
            <div><dt className="text-[var(--muted)]">{t("dest.facts.collect")}</dt><dd className="mt-0.5 font-medium">{t("dest.facts.collectA")}</dd></div>
            <div>
              <dt className="text-[var(--muted)]">{t("dest.facts.next")}</dt>
              <dd className="mt-0.5 font-medium">
                {nextChange ? t("dest.facts.nextA", { date: fmtLongDate(nextChange.from), rate: rateSummary(r, nextChange.a, nextChange.from, t) }) : t("dest.facts.nextNone")}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-[var(--muted)]">
            {t("dest.facts.checked", { date: fmtLongDate(r.verifiedOn) })}{" "}
            {source && <a href={source} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-[var(--ink)]">{isOfficialSource(source) ? t("changes.source") : t("dest.sourcesHeading")}</a>}
          </p>
        </section>

        {/* For hosts: what a host here has to do, with the host guides for this place and language. */}
        <section aria-labelledby="hosts-h" className="panel p-6">
          <h2 id="hosts-h" className="text-xl font-semibold tracking-tight">{t("dest.hosts.h", { place })}</h2>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-[var(--muted)]">
            <li>{t("dest.hosts.collect", { rate: rateSummary(r, main, today, t) })}</li>
            <li>{t("dest.hosts.pay")}</li>
            <li>{t("dest.hosts.platforms")}</li>
          </ul>
          {hostGuides.length > 0 && (
            <nav aria-label={t("dest.hosts.guide")} className="mt-4 flex flex-wrap gap-2 text-sm">
              {hostGuides.map(([href, label]) => (
                <Link key={href} href={href} className="inline-flex items-center rounded-full border border-[var(--line-strong)] px-4 py-2 font-medium transition-colors hover:bg-white/[0.06]">{label}</Link>
              ))}
            </nav>
          )}
          <a href={registerHref(`dest-hosts-${d.slug}`)} className="btn btn-primary btn-sm mt-5">{t("dest.hosts.cta")}</a>
        </section>

        {r.id === "mt-all" && (
          // Malta host guides (English and Maltese; other languages link to the English guide).
          <nav aria-label={locale === "mt" ? "Gwidi għall-hosts" : "Guides for Malta hosts"} className="flex flex-wrap gap-2">
            {GUIDE_SLUGS.map((g) => (
              <Link key={g} href={guidePath(g)} className="inline-flex items-center rounded-full border border-[var(--line-strong)] px-4 py-2 text-sm font-medium transition-colors hover:bg-white/[0.06]">
                {GUIDE_LINKS[locale === "mt" ? "mt" : "en"][g]}
              </Link>
            ))}
          </nav>
        )}

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{seo?.rates ?? t("dest.ratesHeading", { year })}</h2>
          <div className="panel mt-4 overflow-x-auto">
            <table className="table-pro min-w-[560px]">
              <thead>
                <tr>{[t("rates.col.appliesTo"), t("rates.col.rate"), t("rates.col.whoPays"), t("rates.col.capped")].map((h) => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <tr key={x.label}>
                    <td className="font-medium">{x.label}</td>
                    <td>{x.rate}</td>
                    <td className="text-[var(--muted)]">{x.who}</td>
                    <td>{x.cap ? <span className="text-emerald-300">{x.cap}</span> : <span className="text-[var(--muted)]">{t("props.noCap")}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {r.notes && <p className="note note-info mt-4"><Icon name="info" size={16} className="mt-0.5" /> {regionNote(r.id, r.notes, t)}</p>}
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{seo?.calc ?? t("dest.calcHeading")}</h2>
          <p className="mt-2 text-[var(--muted)]">{t("dest.calcSub", { tax: r.taxName })}</p>
          <div className="mt-5">
            <DestinationCalculator ctaHref={registerHref(`dest-${d.slug}-calc`)} regionId={r.id} currency={r.currency} types={r.accommodationTypes.map((a) => ({ id: a.id, label: t.raw(`a:${a.label}`), percent: a.basis === "percent" }))} />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{seo?.faq ?? t("dest.faqHeading")}</h2>
          <div className="mt-4 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="panel group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {f.q} <Icon name="chevronDown" size={16} className="shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="text-sm text-[var(--muted)]">
          <h2 className="text-base font-semibold text-[var(--ink)]">{t("dest.sourcesHeading")}</h2>
          <p className="mt-2">{t("dest.verified", { date: date(r.verifiedOn, locale, { day: "numeric", month: "long", year: "numeric" }) })}</p>
          <ul className="mt-2 space-y-1">
            {r.sources.map((s) => (
              <li key={s}><a href={s} target="_blank" rel="noreferrer noopener" className="link break-all">{s.replace(/^https?:\/\//, "")}</a></li>
            ))}
          </ul>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs"><Icon name="shield" size={12} /> {t("changes.promiseShort")} <Link href="/destinations/changes" className="link">{t("changes.link")}</Link></p>
          <p className="mt-3 text-xs">{t("dest.disclaimer")}</p>
        </section>

        <section>
          <h2 className="text-base font-semibold">{t("dest.others")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {DESTINATIONS.filter((o) => o.slug !== d.slug).map((o) => (
              <Link key={o.slug} href={destinationPath(o)} className="btn btn-secondary btn-sm">{o.country.flag} {destSeo(o.slug, locale, year)?.kwIn ?? placeName(localizeRegion(o.region, locale))}</Link>
            ))}
          </div>
        </section>

        <FeatureCards
          heading={t("cta.feat.h")}
          items={[
            { img: "card", title: t("cta.feat.pay.t"), body: t("cta.feat.pay.b"), label: t("cta.feat.pay.l"), href: registerHref(`dest-${d.slug}-features`) },
            { img: "key", title: t("cta.feat.key.t"), body: t("cta.feat.key.b"), label: t("cta.feat.key.l"), href: howHref() },
            { img: "globe", title: t("cta.feat.rates.t"), body: t("cta.feat.rates.b"), label: t("cta.feat.rates.l"), href: destinationsHref() },
          ]}
        />

        <CtaBand
          eyebrow={t("cta.eyebrow")}
          title={seo?.cta ?? t("dest.cta.title", { tax: r.taxName })}
          body={t("dest.cta.text")}
          chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
          primary={{ label: t("cta.dest.btn"), href: registerHref(`dest-${d.slug}-band`) }}
          secondary={{ label: t("home.how"), href: howHref() }}
          note={t("gate.trialNote")}
        />
      </div>
    </PageShell>
  );
}
