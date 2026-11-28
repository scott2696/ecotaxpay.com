import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import CopyText from "@/components/CopyText";
import { CtaBand, howHref, registerHref } from "@/components/cta/Cta";
import MultiCalculator from "@/components/tools/MultiCalculator";
import StickyCta from "@/components/home/StickyCta";
import { getI18n } from "@/i18n/server";
import { calcDests } from "@/lib/calcDests";
import { site } from "@/lib/config";
import { DESTINATIONS } from "@/lib/destinations";
import { graph, pageMeta, pageSchema, pageUrl, siteSchema } from "@/lib/seo";

// Free tourist tax calculator for every destination, plus an embeddable version (link-earning asset).
// Search targets per market: "tourist tax calculator" (UK), "Kurtaxe berechnen" (DE),
// "calcolo tassa di soggiorno" (IT), "calcul taxe de séjour" (FR), "calcular tasa turística" (ES).
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const year = new Date().getFullYear();
  return pageMeta("/tourist-tax-calculator", t("tool.calc.metaTitle", { year }), t("tool.calc.metaDescription", { count: DESTINATIONS.length }));
}

export default async function TouristTaxCalculator() {
  const { t, locale } = await getI18n();
  const year = new Date().getFullYear();
  const embed = `<iframe src="${site.baseUrl}/embed/calculator/?d=malta" title="Tourist tax calculator" width="100%" height="620" style="border:0;border-radius:16px" loading="lazy"></iframe>\n<p style="font-size:13px">Tourist tax calculator by <a href="${site.baseUrl}/tourist-tax-calculator/">Eco Tax Pay</a></p>`;
  const schema = graph(
    siteSchema(),
    pageSchema("WebPage", "/tourist-tax-calculator", t("tool.calc.h1", { year }), t("tool.calc.metaDescription", { count: DESTINATIONS.length }), locale),
    [{ "@type": "WebApplication", name: t("tool.calc.h1", { year }), url: pageUrl("/tourist-tax-calculator"), applicationCategory: "FinanceApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: { "@id": `${site.baseUrl}/#organization` } }],
  );
  return (
    <PageShell title={t("tool.calc.h1", { year })} lead={t("tool.calc.lead", { count: DESTINATIONS.length })} schema={schema}>
      <section className="panel panel-pad">
        <MultiCalculator dests={calcDests(t, locale)} ctaHref={registerHref("calculator")} initial="malta" />
      </section>
      <p className="mt-4 text-sm text-[var(--muted)]">
        {t("tool.calc.note")} <Link href="/destinations" className="link">{t("tool.calc.allRates")}</Link> · <Link href="/tourist-tax-index" className="link">{t("index.link")}</Link>
      </p>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight">{t("tool.calc.howH")}</h2>
        <ol className="mt-4 list-decimal space-y-2 ps-5 leading-relaxed text-[var(--muted)]">
          <li>{t("tool.calc.how1")}</li>
          <li>{t("tool.calc.how2")}</li>
          <li>{t("tool.calc.how3")}</li>
        </ol>
      </section>

      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={t("tool.calc.ctaTitle")}
        body={t("cta.index.body")}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref("calculator-band") }}
        secondary={{ label: t("home.how"), href: howHref() }}
        note={t("gate.trialNote")}
      />

      <section id="embed" className="scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight">{t("tool.embed.h")}</h2>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">{t("tool.embed.body")}</p>
        <CopyText value={embed} />
        <p className="mt-2 text-xs text-[var(--muted)]">{t("tool.embed.hint")}</p>
      </section>
      <StickyCta href={registerHref("calculator-sticky")} label={t("home.start")} note={t("gate.trialNote")} />
    </PageShell>
  );
}
