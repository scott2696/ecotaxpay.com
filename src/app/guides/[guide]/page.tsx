import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { date } from "@/i18n/translate";
import { AIRBNB_GUIDE_CHECKED, LANG_GUIDES, getLangGuide } from "@/lib/airbnbGuides";
import { site } from "@/lib/config";
import { OG_IMAGE, graph, pageMeta, pageUrl, siteSchema } from "@/lib/seo";

// Single-language host guides (French, Italian and Spanish). The static export publishes each one only
// in its own language (/fr/guides/…, /it/guides/…).
export function generateStaticParams() {
  return LANG_GUIDES.map((g) => ({ guide: g.slug }));
}

// Page labels per guide language.
const LABELS = {
  fr: { crumb: "Taxe de séjour", checked: "Vérifié le", official: "sources officielles en bas de page", faq: "Questions fréquentes", more: "À lire aussi", explainer: "Taxe de séjour : définition et fonctionnement", dest: "Taxe de séjour par destination", calc: "Calculateur de taxe de séjour", sources: "Sources", calcBtn: "Calculateur" },
  it: { crumb: "Tassa di soggiorno", checked: "Verificato il", official: "fonti ufficiali in fondo alla pagina", faq: "Domande frequenti", more: "Leggi anche", explainer: "Tassa di soggiorno: cos'è e come funziona", dest: "Tassa di soggiorno per destinazione", calc: "Calcolo tassa di soggiorno", sources: "Fonti", calcBtn: "Calcolatore" },
  es: { crumb: "Tasa turística", checked: "Comprobado el", official: "fuentes oficiales al final de la página", faq: "Preguntas frecuentes", more: "Lee también", explainer: "Tasa turística: qué es y cómo funciona", dest: "Tasa turística por destino", calc: "Calculadora de tasa turística", sources: "Fuentes", calcBtn: "Calculadora" },
} as const;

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
  const l = LABELS[g.locale];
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
      image: OG_IMAGE,
      url: pageUrl(path),
      mainEntityOfPage: pageUrl(path),
      author: { "@id": `${site.baseUrl}/#organization` },
      publisher: { "@id": `${site.baseUrl}/#organization` },
      citation: g.sources.map((s) => s.url),
      audience: { "@type": "BusinessAudience", audienceType: "Short-term rental hosts and accommodation providers" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl(path)}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.baseUrl },
        { "@type": "ListItem", position: 2, name: l.crumb, item: pageUrl("/tourist-tax") },
        { "@type": "ListItem", position: 3, name: g.breadcrumb, item: pageUrl(path) },
      ],
    },
    { "@type": "FAQPage", mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]);

  return (
    <PageShell title={g.h1} lead={g.lead} schema={schema}>
      <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
        <Link href="/" className="link">{site.name}</Link> / <Link href="/tourist-tax" className="link">{l.crumb}</Link> / <span>{g.breadcrumb}</span>
      </nav>
      <p className="mt-2 text-sm text-[var(--muted)]">{l.checked} {checked} · {l.official}</p>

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
          <h2 className="text-2xl font-semibold tracking-tight">{l.faq}</h2>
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
          <h2 className="text-lg font-semibold">{l.more}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {LANG_GUIDES.filter((o) => o.locale === g.locale && o.slug !== g.slug).map((o) => (
              <li key={o.slug}><Link href={`/guides/${o.slug}`} className="link">{o.h1}</Link></li>
            ))}
            <li><Link href="/tourist-tax" className="link">{l.explainer}</Link></li>
            <li><Link href="/destinations" className="link">{l.dest}</Link></li>
            <li><Link href="/tourist-tax-calculator" className="link">{l.calc}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold">{l.sources}</h2>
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
        secondary={{ label: l.calcBtn, href: "/tourist-tax-calculator" }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
