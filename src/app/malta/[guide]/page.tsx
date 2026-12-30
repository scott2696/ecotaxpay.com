import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { site } from "@/lib/config";
import { DESTINATIONS, destinationPath } from "@/lib/destinations";
import { GUIDE_CHECKED, GUIDE_LINKS, GUIDE_SLUGS, GUIDE_SOURCES, getGuide, guidePath, type GuideSlug } from "@/lib/maltaGuides";
import { OG_IMAGE, graph, pageMeta, pageUrl, siteSchema } from "@/lib/seo";

// Malta host guides (English and Maltese; the static export publishes only those two).
// Keyword targets (Ahrefs via Switchboard, 29 Nov 2026): "mta license" 100/mo MT, "mta license malta" 70,
// "malta airbnb license exemptions" 70, "eco tax payment malta" 20, "eco tax return malta" 10, Airbnb/Booking.com host questions.

export function generateStaticParams() {
  return GUIDE_SLUGS.map((guide) => ({ guide }));
}

type Props = { params: Promise<{ guide: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide } = await params;
  const { locale } = await getI18n();
  const g = getGuide(guide, locale);
  if (!g) return {};
  return pageMeta(guidePath(g.slug as GuideSlug), g.title, g.desc);
}

export default async function MaltaGuide({ params }: Props) {
  const { guide } = await params;
  const { t, locale } = await getI18n();
  const g = getGuide(guide, locale);
  if (!g) notFound();
  const slug = g.slug as GuideSlug;
  const path = guidePath(slug);
  const links = GUIDE_LINKS[locale === "mt" ? "mt" : "en"];
  const checked = date(`${GUIDE_CHECKED}T12:00:00Z`, locale, { day: "numeric", month: "long", year: "numeric" });
  const malta = DESTINATIONS.find((d) => d.region.id === "mt-all");
  const maltaHref = malta ? destinationPath(malta) : "/destinations";
  const sources = GUIDE_SOURCES[slug];
  const mt = locale === "mt";

  const schema = graph(siteSchema(), [
    {
      "@type": "Article",
      "@id": `${pageUrl(path)}#article`,
      headline: g.h1,
      description: g.desc,
      inLanguage: locale,
      dateModified: GUIDE_CHECKED,
      image: OG_IMAGE,
      url: pageUrl(path),
      mainEntityOfPage: pageUrl(path),
      author: { "@id": `${site.baseUrl}/#organization` },
      publisher: { "@id": `${site.baseUrl}/#organization` },
      about: { "@type": "Place", name: "Malta" },
      audience: { "@type": "BusinessAudience", audienceType: "Short-term rental hosts and accommodation providers" },
      citation: sources.map((s) => s.url),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl(path)}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.baseUrl },
        { "@type": "ListItem", position: 2, name: mt ? "Eco tax ta' Malta" : "Malta eco tax", item: pageUrl(maltaHref) },
        { "@type": "ListItem", position: 3, name: g.h1, item: pageUrl(path) },
      ],
    },
    { "@type": "FAQPage", mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]);

  return (
    <PageShell title={g.h1} lead={g.lead} schema={schema}>
      <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
        <Link href="/" className="link">{site.name}</Link> / <Link href={maltaHref} className="link">{mt ? "Eco tax ta' Malta" : "Malta eco tax"}</Link> / <span>{links[slug]}</span>
      </nav>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {mt ? "Iċċekkjat" : "Checked"} {checked} · {mt ? "sorsi uffiċjali hawn taħt" : "official sources below"}
      </p>

      <div className="mt-8"><TopCta text={g.cta.title} label={t("home.start")} href={registerHref(`malta-${slug}-top`)} /></div>

      <article className="space-y-12">
        {g.sections.map((s) => (
          <section key={s.h2}>
            <h2 className="text-2xl font-semibold tracking-tight">{s.h2}</h2>
            {s.paras?.map((p) => <p key={p} className="mt-4 leading-relaxed text-[var(--muted)]">{p}</p>)}
            {s.list && (
              <ul className="mt-4 list-disc space-y-2 ps-5 leading-relaxed text-[var(--muted)]">
                {s.list.map((li) => <li key={li}>{li}</li>)}
              </ul>
            )}
            {s.table && (
              <div className="panel mt-5 overflow-x-auto">
                <table className="table-pro">
                  <thead><tr>{s.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i === 1 ? "font-semibold" : ""}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{mt ? "Mistoqsijiet" : "Common questions"}</h2>
          <div className="mt-4 space-y-5">
            {g.faq.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1 leading-relaxed text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </article>

      <section className="mt-12 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">{mt ? "Gwidi oħra għall-hosts f'Malta" : "More guides for Malta hosts"}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href={maltaHref} className="link">{mt ? "L-eco tax ta' Malta: rati u kalkulatur" : "Malta eco tax: rates and calculator"}</Link></li>
            {GUIDE_SLUGS.filter((s) => s !== slug).map((s) => (
              <li key={s}><Link href={guidePath(s)} className="link">{links[s]}</Link></li>
            ))}
            <li><Link href="/" className="link">{mt ? "Iġbor l-eco tax ta' Malta awtomatikament" : "Collect Malta's eco tax automatically"}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold">{mt ? "Sorsi" : "Sources"}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {sources.map((s) => <li key={s.url}><a href={s.url} className="link" rel="noopener">{s.label}</a></li>)}
          </ul>
          <p className="mt-3 text-xs text-[var(--muted)]">{t("faq.disclaimer")}</p>
        </div>
      </section>

      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={g.cta.title}
        body={g.cta.body}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref(`malta-${slug}`) }}
        secondary={{ label: mt ? "Il-gwida tal-eco tax ta' Malta" : "Malta eco tax guide", href: maltaHref }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
