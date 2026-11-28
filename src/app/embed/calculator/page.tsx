import type { Metadata } from "next";
import MultiCalculator from "@/components/tools/MultiCalculator";
import { getI18n } from "@/i18n/server";
import { calcDests } from "@/lib/calcDests";
import { site } from "@/lib/config";

// Embeddable calculator (iframe on other websites). Not indexed; links back to the full tool.
export const metadata: Metadata = { title: "Tourist tax calculator", robots: { index: false, follow: true } };

export default async function EmbedCalculator() {
  const { t, locale } = await getI18n();
  return (
    <main className="min-h-screen bg-[var(--bg)] p-4">
      <MultiCalculator dests={calcDests(t, locale)} initial="malta" />
      <p className="mt-3 text-center text-xs text-[var(--muted)]">
        <a href={`${site.baseUrl}/tourist-tax-calculator/`} target="_blank" rel="noopener" className="underline">{t("tool.embed.powered")}</a>
      </p>
    </main>
  );
}
