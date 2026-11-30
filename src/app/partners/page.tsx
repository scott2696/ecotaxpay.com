import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { partnerCopy } from "@/lib/partnersPage";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";
import PartnerLink from "./PartnerLink";

// Partner programme (offer A): hosts who sign up through a partner's link get 60 days free.
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const c = partnerCopy(locale);
  return pageMeta("/partners", c.title, c.desc);
}

export default async function Partners() {
  const { locale } = await getI18n();
  const c = partnerCopy(locale);
  const schema = graph(siteSchema(), pageSchema("WebPage", "/partners", c.h1, c.desc, locale));
  const list = (items: string[]) => (
    <ul className="mt-4 list-disc space-y-2 ps-5 leading-relaxed text-[var(--muted)]">{items.map((x) => <li key={x}>{x}</li>)}</ul>
  );
  return (
    <PageShell title={c.h1} lead={c.lead} schema={schema}>
      <article className="space-y-12">
        <section><h2 className="text-2xl font-semibold tracking-tight">{c.whoH}</h2>{list(c.who)}</section>
        <section><h2 className="text-2xl font-semibold tracking-tight">{c.getH}</h2>{list(c.get)}</section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{c.howH}</h2>
          <ol className="mt-4 list-decimal space-y-2 ps-5 leading-relaxed text-[var(--muted)]">{c.how.map((x) => <li key={x}>{x}</li>)}</ol>
        </section>
        <section className="panel p-6">
          <h2 className="text-xl font-semibold tracking-tight">{c.linkH}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{c.linkBody}</p>
          <PartnerLink base={registerHref("partner-")} label={c.linkLabel} placeholder={c.linkPlaceholder} copy={c.copy} copied={c.copied} />
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{c.qH}</h2>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">{c.qBody}</p>
          <Link href="/contact" className="btn btn-primary mt-5">{c.contact}</Link>
        </section>
      </article>
    </PageShell>
  );
}
