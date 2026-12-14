import Link from "next/link";
import PageShell from "@/components/PageShell";
import { CtaBand, TopCta, registerHref } from "@/components/cta/Cta";
import { getI18n } from "@/i18n/server";
import { BLOG_INDEX_IMAGE, blogImage, blogPath, blogPostsByDate, blogUpdated, isScheduled, readingMinutes } from "@/lib/blog";
import { site } from "@/lib/config";
import { graph, pageMeta, pageUrl, siteSchema } from "@/lib/seo";

const TITLE = "Eco Tax & Tourist Tax Blog for Hosts | Eco Tax Pay";
const DESC = "Plain-English articles for holiday-rental hosts on eco taxes and tourist taxes in Malta, Greece, the Balearic Islands and beyond: rates, worked examples and how to collect them.";

const meta = pageMeta("/blog", TITLE, DESC);
export const metadata = { ...meta, openGraph: { ...meta.openGraph, images: [{ url: BLOG_INDEX_IMAGE.src, width: 1400, height: 788, alt: BLOG_INDEX_IMAGE.alt }] } };

const longDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function BlogIndex() {
  const { t } = await getI18n();
  const posts = blogPostsByDate();
  const schema = graph(siteSchema(), [
    {
      "@type": "Blog",
      "@id": `${pageUrl("/blog")}#blog`,
      name: `${site.name} blog`,
      description: DESC,
      url: pageUrl("/blog"),
      inLanguage: "en",
      image: `${site.baseUrl}${BLOG_INDEX_IMAGE.src}`,
      publisher: { "@id": `${site.baseUrl}/#organization` },
      blogPost: posts.map((p) => ({ "@type": "BlogPosting", "@id": `${pageUrl(blogPath(p))}#article`, headline: p.h1, description: p.desc, url: pageUrl(blogPath(p)), image: `${site.baseUrl}${blogImage(p.slug)}`, datePublished: p.published, dateModified: p.updated })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.baseUrl },
        { "@type": "ListItem", position: 2, name: "Blog", item: pageUrl("/blog") },
      ],
    },
  ]);

  return (
    <PageShell title="Eco tax & tourist tax, explained for hosts"
      lead="Rates, rules and worked examples for the eco and tourist taxes your guests pay, country by country, and how to collect them without the stress."
      schema={schema}
      image={BLOG_INDEX_IMAGE}
      crumbs={<nav aria-label="Breadcrumb"><Link href="/" className="link">{site.name}</Link> / <span className="text-white">Blog</span></nav>}
      meta={<>Updated <time dateTime={blogUpdated()}>{longDate(blogUpdated())}</time> · {posts.length} articles</>}
    >
      <TopCta text="Collect the eco tax before guests arrive, and stop worrying about it." label={t("home.start")} href={registerHref("blog-index-top")} />
      <ul className="space-y-4">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={blogPath(p)} className="group flex flex-col gap-4 overflow-hidden rounded-[22px] border border-[var(--line)] bg-white/[0.02] p-3 transition-colors hover:border-[var(--line-strong)] hover:bg-white/[0.04] sm:flex-row sm:items-center sm:gap-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={blogImage(`${p.slug}-sm`)} alt={p.imageAlt} width={640} height={360} loading="lazy" decoding="async" className="aspect-video w-full shrink-0 rounded-[16px] object-cover sm:w-56" />
              <div className="min-w-0 px-2 pb-2 sm:px-0 sm:py-2 sm:pe-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
                {isScheduled(p) && <span className="me-2 rounded-full bg-amber-400/90 px-2 py-0.5 text-[10px] font-semibold tracking-normal text-black">Scheduled</span>}
                {p.topic} · <time dateTime={p.published}>{longDate(p.published)}</time> · {readingMinutes(p)} min read
              </p>
              <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight group-hover:underline">{p.h1}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{p.desc}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <CtaBand
        eyebrow={t("cta.eyebrow")}
        title="Peace of mind for every booking."
        body="Eco Tax Pay works out the exact eco or tourist tax for every stay, sends your guest a payment link in their language before arrival, and keeps a numbered receipt and a record of every booking for your return."
        chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
        primary={{ label: t("home.start"), href: registerHref("blog-index") }}
        secondary={{ label: "Tourist tax by destination", href: "/destinations" }}
        note={t("gate.trialNote")}
      />
    </PageShell>
  );
}
