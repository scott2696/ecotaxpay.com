import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { DESTINATIONS } from "@/lib/destinations";
import { CtaBand, FeatureCards, TopCta, destinationsHref, howHref, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { site } from "@/lib/config";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMeta("/about", t("about.metaTitle", { brand: site.name }), t("about.metaDescription", { brand: site.name }));
}

const VALUES = ["accurate", "simple", "private", "fair"] as const;

export default async function About() {
  const { t, locale } = await getI18n();
  return (
    <PageShell
      title={t("about.title")}
      lead={t("about.lead")}
      schema={graph(siteSchema(), pageSchema("AboutPage", "/about", t("about.title"), t("about.metaDescription", { brand: site.name }), locale))}
    >
      <TopCta text={t("cta.about.title")} label={t("home.start")} href={registerHref("about-top")} />
      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-semibold">{t("about.why.title")}</h2>
          <p className="mt-3 text-[var(--muted)]">{t("about.why.p1")}</p>
          <p className="mt-3 text-[var(--muted)]">{t("about.why.p2")}</p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">{t("about.what.title")}</h2>
          <p className="mt-3 text-[var(--muted)]">{t("about.what.p1")}</p>
        </section>
        <section id="method" className="scroll-mt-24">
          <h2 className="text-2xl font-semibold">{t("about.method.title")}</h2>
          <ol className="mt-4 list-decimal space-y-2 ps-5 leading-relaxed text-[var(--muted)]">
            {[1, 2, 3, 4].map((n) => <li key={n}>{t(`about.method.s${n}` as "about.method.s1")}</li>)}
          </ol>
          <p className="mt-3 text-sm"><Link href="/destinations/changes" className="link">{t("changes.link")}</Link> · <Link href="/tourist-tax-index" className="link">{t("index.link")}</Link></p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">{t("about.facts.title")}</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {[
              [t("about.facts.company"), site.company],
              [t("about.facts.address"), site.companyAddress.replace(/\n/g, ", ")],
              [t("about.facts.coverage"), t("about.facts.coverageV", { count: DESTINATIONS.length })],
              [t("about.facts.languages"), "English, Español, Italiano, Français, Deutsch, Malti"],
              [t("about.facts.contact"), site.supportEmail],
              [t("about.facts.model"), t("about.facts.modelV")],
            ].map(([k, v]) => (
              <div key={k}><dt className="text-[var(--muted)]">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">{t("about.values.title")}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v} className="rounded-2xl border border-[var(--line)] p-6">
                <h3 className="font-semibold">{t(`about.value.${v}.title`)}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{t(`about.value.${v}.body`)}</p>
              </div>
            ))}
          </div>
        </section>
        <FeatureCards
          heading={t("cta.feat.h")}
          items={[
            { img: "card", title: t("cta.feat.pay.t"), body: t("cta.feat.pay.b"), label: t("cta.feat.pay.l"), href: registerHref("about-features") },
            { img: "key", title: t("cta.feat.key.t"), body: t("cta.feat.key.b"), label: t("cta.feat.key.l"), href: howHref() },
            { img: "globe", title: t("cta.feat.rates.t"), body: t("cta.feat.rates.b"), label: t("cta.feat.rates.l"), href: destinationsHref() },
          ]}
        />
        <CtaBand
          eyebrow={t("cta.eyebrow")}
          title={t("cta.about.title")}
          body={t("cta.about.body")}
          chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
          primary={{ label: t("home.start"), href: registerHref("about-band") }}
          secondary={{ label: t("nav.contact"), href: "/contact" }}
          note={t("gate.trialNote")}
        />
      </div>
    </PageShell>
  );
}
