import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { AIRBNB_GUIDE_CHECKED, LANG_GUIDES, getLangGuide } from "@/lib/airbnbGuides";
import { site } from "@/lib/config";
import { graph, pageMeta, pageUrl, siteSchema } from "@/lib/seo";

// Single-language host guides (French and Italian Airbnb guides). The static export publishes each one only
// in its own language (/fr/guides/…, /it/guides/…).
export function generateStaticParams() {
  return LANG_GUIDES.map((g) => ({ guide: g.slug }));
}

type Props = { params: Promise<{ guide: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getLangGuide((await params).guide);
  return g ? pageMeta(`/guides/${g.slug}`, g.title, g.desc) : {};
}

export default async function LangGuidePage({ params }: Props) {
  const g = getLangGuide((await params).guide);
  if (!g) notFound();
  const { t } = await getI18n();
  const path = `/guides/${g.slug}`;
  const fr = g.locale === "fr";
  const checkedOn = g.checked ?? AIRBNB_GUIDE_CHECKED;
  const checked = date(`${checkedOn}T12:00:00Z`, g.locale, { day: "numeric", month: "long", year: "numeric" });

  const schema = graph(siteSchema(), [
    {
      "@type": "Article",
      "@id": `${pageUrl(path)}#article`,
      headline: g.h1,
      description: g.desc,
      inLanguage: g.locale,
      dateModified: checkedOn,
      url: pageUrl(path),
      mainEntityOfPage: pageUrl(path),
      author: { "@id": `${site.baseUrl}/#organization` },
      publisher: { "@id": `${site.baseUrl}/#organization` },
      citation: g.sources.map((s) => s.url),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl(path)}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.baseUrl },
        { "@type": "ListItem", position: 2, name: fr ? "Taxe de séjour" : "Tassa di soggiorno", item: pageUrl("/tourist-tax") },
        { "@type": "ListItem", position: 3, name: g.breadcrumb, item: pageUrl(path) },
      ],
    },
    { "@type": "FAQPage", mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]);

  return (
    <PageShell title={g.h1} lead={g.lead} schema={schema}>
      <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
        <Link href="/" className="link">{site.name}</Link> / <Link href="/tourist-tax" className="link">{fr ? "Taxe de séjour" : "Tassa di soggiorno"}</Link> / <span>{g.breadcrumb}</span>
      </nav>
      <p className="mt-2 text-sm text-[var(--muted)]">{fr ? "Vérifié le" : "Verificato il"} {checked} · {fr ? "sources officielles en bas de page" : "fonti ufficiali in fondo alla pagina"}</p>

      <div className="mt-8"><TopCta text={g.cta.title} label={t("home.start")} href={registerHref(`guide-${g.slug}-top`)} /></div>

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
          </section>
        ))}
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{fr ? "Questions fréquentes" : "Domande frequenti"}</h2>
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
          <h2 className="text-lg font-semibold">{fr ? "À lire aussi" : "Leggi anche"}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {LANG_GUIDES.filter((o) => o.locale === g.locale && o.slug !== g.slug).map((o) => (
              <li key={o.slug}><Link href={`/guides/${o.slug}`} className="link">{o.h1}</Link></li>
            ))}
            <li><Link href="/tourist-tax" className="link">{fr ? "Taxe de séjour : définition et fonctionnement" : "Tassa di soggiorno: cos'è e come funziona"}</Link></li>
            <li><Link href="/destinations" className="link">{fr ? "Taxe de séjour par destination" : "Tassa di soggiorno per destinazione"}</Link></li>
            <li><Link href="/tourist-tax-calculator" className="link">{fr ? "Calculateur de taxe de séjour" : "Calcolo tassa di soggiorno"}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold">{fr ? "Sources" : "Fonti"}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {g.sources.map((s) => <li key={s.url}><a href={s.url} className="link" rel="noopener">{s.label}</a></li>)}
          </ul>
          <p className="mt-3 text-xs text-[var(--muted)]">{t("faq.disclaimer")}</p>
        </div>
      </section>

      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={g.cta.title}
        body={g.cta.body}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref(`guide-${g.slug}`) }}
        secondary={{ label: fr ? "Calculateur" : "Calcolatore", href: "/tourist-tax-calculator" }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
