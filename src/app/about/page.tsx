import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { CtaBand, FeatureCards, destinationsHref, howHref, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { site } from "@/lib/config";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMeta("/about", t("about.metaTitle", { brand: site.name }), t("about.metaDescription"));
}

const VALUES = ["accurate", "simple", "private", "fair"] as const;

export default async function About() {
  const { t, locale } = await getI18n();
  return (
    <PageShell
      title={t("about.title")}
      lead={t("about.lead")}
      schema={graph(siteSchema(), pageSchema("AboutPage", "/about", t("about.title"), t("about.metaDescription"), locale))}
    >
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
