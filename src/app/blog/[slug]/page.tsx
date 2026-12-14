import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import { CtaBand, InlineCta, TopCta, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { blogImage, blogPath, blogPost, blogPostsByDate, blogSources, isScheduled, livePosts, readingMinutes, type BlogTable } from "@/lib/blog";
import { site } from "@/lib/config";
import { DESTINATIONS, destinationPath } from "@/lib/destinations";
import { graph, pageMeta, pageUrl, siteSchema } from "@/lib/seo";

// Blog articles: English only (the static export publishes them at /blog/<slug>/ in English).
export function generateStaticParams() {
  return livePosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = blogPost((await params).slug);
  if (!p) return {};
  const meta = pageMeta(blogPath(p), p.title, p.desc);
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: p.published, modifiedTime: p.updated, images: [{ url: blogImage(p.slug), width: 1400, height: 788, alt: p.imageAlt }] } };
}

const longDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Table({ table }: { table: BlogTable }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--line)]">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-white/[0.04] text-[var(--ink)]">
          <tr>{table.head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i} className="border-t border-[var(--line)]">
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="px-4 py-3 font-medium text-[var(--ink)]">{c}</th> : <td key={j} className="px-4 py-3 text-[var(--muted)]">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function BlogPostPage({ params }: Props) {
  const p = blogPost((await params).slug);
  if (!p) notFound();
  const { t } = await getI18n();
  const path = blogPath(p);
  const sources = blogSources(p);
  const destinations = DESTINATIONS.filter((d) => p.regions.includes(d.region.id));
  const checked = destinations.map((d) => d.region.verifiedOn).sort().at(-1);
  const more = blogPostsByDate().filter((o) => o.slug !== p.slug).slice(0, 3);
  const half = Math.ceil(p.sections.length / 2);

  const schema = graph(siteSchema(), [
    {
      "@type": "BlogPosting",
      "@id": `${pageUrl(path)}#article`,
      headline: p.h1,
      description: p.desc,
      inLanguage: "en",
      datePublished: p.published,
      dateModified: p.updated,
      url: pageUrl(path),
      mainEntityOfPage: pageUrl(path),
      image: { "@type": "ImageObject", url: `${site.baseUrl}${blogImage(p.slug)}`, width: 1400, height: 788, caption: p.imageAlt },
      thumbnailUrl: `${site.baseUrl}${blogImage(`${p.slug}-sm`)}`,
      articleSection: p.topic,
      keywords: [...new Set([p.topic, ...destinations.flatMap((d) => [d.region.taxName, d.region.placeName ?? d.region.name]), "tourist tax", "holiday rental hosts"])].join(", "),
      isAccessibleForFree: true,
      wordCount: readingMinutes(p) * 220,
      author: { "@id": `${site.baseUrl}/#organization` },
      publisher: { "@id": `${site.baseUrl}/#organization` },
      isPartOf: { "@id": `${pageUrl("/blog")}#blog` },
      ...(sources.length ? { citation: sources } : {}),
      about: destinations.map((d) => ({ "@type": "Place", name: d.region.placeName ?? d.region.name })),
      audience: { "@type": "BusinessAudience", audienceType: "Holiday-rental hosts and short-term rental owners" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl(path)}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.baseUrl },
        { "@type": "ListItem", position: 2, name: "Blog", item: pageUrl("/blog") },
        { "@type": "ListItem", position: 3, name: p.h1, item: pageUrl(path) },
      ],
    },
    { "@type": "FAQPage", mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]);

  const signUp = (where: string) => registerHref(`blog-${p.slug}-${where}`);
  const section = (s: (typeof p.sections)[number]) => (
    <section key={s.h2}>
      <h2 className="text-2xl font-semibold tracking-tight">{s.h2}</h2>
      {s.paras?.map((x) => <p key={x} className="mt-4 leading-relaxed text-[var(--muted)]">{x}</p>)}
      {s.list && (
        <ul className="mt-4 list-disc space-y-2 ps-5 leading-relaxed text-[var(--muted)]">
          {s.list.map((li) => <li key={li}>{li}</li>)}
        </ul>
      )}
      {s.table && <Table table={s.table} />}
      {s.after?.map((x) => <p key={x} className="mt-4 leading-relaxed text-[var(--muted)]">{x}</p>)}
    </section>
  );

  return (
    <PageShell
      title={p.h1}
      lead={p.lead}
      schema={schema}
      image={{ src: blogImage(p.slug), alt: p.imageAlt }}
      crumbs={
        <nav aria-label="Breadcrumb">
          <Link href="/" className="link">{site.name}</Link> / <Link href="/blog" className="link">Blog</Link> / <span className="text-white">{p.topic}</span>
        </nav>
      }
      meta={
        <>
          {isScheduled(p) && <span className="me-2 rounded-full bg-amber-400/90 px-2 py-0.5 text-xs font-semibold text-black">Scheduled: not live until {longDate(p.published)}</span>}
          Updated <time dateTime={p.updated}>{longDate(p.updated)}</time>
          {p.updated !== p.published && <> · Published <time dateTime={p.published}>{longDate(p.published)}</time></>} · {readingMinutes(p)} min read
        </>
      }
    >
      <div className="mt-8"><TopCta text={p.cta.title} label={t("home.start")} href={signUp("top")} /></div>

      <article className="space-y-12">
        {p.sections.slice(0, half).map(section)}
        <InlineCta title="Peace of mind for every booking" body="The right amount worked out for you, paid by the guest before arrival, with a receipt and a record of every stay." label={t("home.start")} href={signUp("mid")} />
        {p.sections.slice(half).map(section)}
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
          <div className="mt-4 space-y-5">
            {p.faq.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1 leading-relaxed text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </article>

      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title={p.cta.title}
        body={p.cta.body}
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: signUp("bottom") }}
        secondary={{ label: "Tourist tax calculator", href: "/tourist-tax-calculator" }}
        note={t("gate.trialNote")}
      />

      <section className="grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">Keep reading</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {more.map((o) => <li key={o.slug}><Link href={blogPath(o)} className="link">{o.h1}</Link></li>)}
            {destinations.map((d) => <li key={d.slug}><Link href={destinationPath(d)} className="link">{d.region.taxName}: current rates for {d.region.placeName ?? d.region.name}</Link></li>)}
            <li><Link href="/destinations" className="link">Tourist tax rates by destination</Link></li>
          </ul>
        </div>
        {sources.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold">Official sources</h2>
            <ul className="mt-3 space-y-2 break-words text-sm">
              {sources.map((u) => <li key={u}><a href={u} className="link" rel="noopener">{new URL(u).hostname.replace(/^www\./, "")}</a></li>)}
            </ul>
          </div>
        )}
      </section>
      <p className="mt-8 text-xs text-[var(--muted)]">
        General information for hosts{checked ? `, with rates checked against official sources on ${longDate(checked)}` : ""}. It is not legal or tax advice: always confirm the rules with the local authority.
      </p>
    </PageShell>
  );
}
