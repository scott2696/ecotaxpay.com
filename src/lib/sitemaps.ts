// Public, indexable pages, grouped into sub-sitemaps under one sitemap index (/sitemap.xml).
// Host area, guest payment links and APIs are private (see robots.ts).
import { LEGAL_UPDATED } from "@/components/LegalPage";
import { absolute, HOME_UPDATED } from "./seo";
import { promoVideo } from "./promoVideo";
import { isPublicPath, STATIC_LANGS, STATIC_SITE } from "./urls";
import { DESTINATIONS, destinationPath } from "./destinations";
import { LAST_FULL_CHECK } from "./rateChanges";
import { HUBS, hubDestinations } from "./hubs";
import { INDEX_UPDATED } from "./touristTaxIndex";
import { GUIDE_CHECKED, GUIDE_LOCALES, GUIDE_SLUGS, guidePath } from "./maltaGuides";
import { AIRBNB_GUIDE_CHECKED, LANG_GUIDES } from "./airbnbGuides";
import { EXPLAINER_CHECKED } from "./touristTaxExplainer";
import { PARTNER_PAGE_LOCALES } from "./partnersPage";
import { blogPath, blogUpdated, isScheduled, livePosts } from "./blog";

/** Last change to the destination page template itself (30 Nov 2026: "Hosting in <place>?" box), not to the rates. */
const DESTINATION_PAGES_CHANGED = "2026-11-30";

const SITEMAP_PAGE_UPDATED = [HOME_UPDATED, blogUpdated()].sort().at(-1)!;

type Freq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
/** `langs`: only these languages have the page (Malta guides: English and Maltese). */
export type SitemapPage = { path: string; priority: number; changefreq: Freq; updated: string; langs?: readonly string[]; video?: ReturnType<typeof promoVideo> };

/** `updated`: when the page's content last changed (YYYY-MM-DD; legal pages follow LEGAL_UPDATED). */
export const SITEMAPS: Record<string, SitemapPage[]> = {
  page: [
    { path: "/", priority: 1, changefreq: "weekly", updated: HOME_UPDATED, video: promoVideo() }, // How it works: automatic payment links, documents choice
    { path: "/register", priority: 0.8, changefreq: "monthly", updated: "2026-12-26" },
    { path: "/about", priority: 0.7, changefreq: "monthly", updated: "2026-12-27" },
    { path: "/contact", priority: 0.6, changefreq: "monthly", updated: "2026-12-27" },
    { path: "/tourist-tax", priority: 0.9, changefreq: "monthly", updated: EXPLAINER_CHECKED },
    { path: "/tourist-tax-calculator", priority: 0.8, changefreq: "monthly", updated: "2026-11-28" },
    { path: "/tourist-tax-index", priority: 0.8, changefreq: "monthly", updated: INDEX_UPDATED },
    { path: "/partners", priority: 0.6, changefreq: "monthly", updated: "2026-11-30", langs: PARTNER_PAGE_LOCALES },
    { path: "/property-managers", priority: 0.8, changefreq: "monthly", updated: "2026-12-26", langs: ["en"] },
    { path: "/login", priority: 0.3, changefreq: "yearly", updated: "2026-11-20" },
    { path: "/sitemap", priority: 0.2, changefreq: "monthly", updated: SITEMAP_PAGE_UPDATED }, // the newest blog post is listed there
  ],
  destination: [
    { path: "/destinations", priority: 0.8, changefreq: "monthly", updated: DESTINATIONS.map((d) => d.region.verifiedOn).sort().at(-1)! },
    { path: "/destinations/changes", priority: 0.6, changefreq: "weekly", updated: LAST_FULL_CHECK },
    ...HUBS.map((h) => ({ path: `/destinations/${h.slug}`, priority: 0.7, changefreq: "monthly" as const, updated: hubDestinations(h).map((d) => d.region.verifiedOn).sort().at(-1)! })),
    ...DESTINATIONS.map((d) => ({ path: destinationPath(d), priority: 0.7, changefreq: "monthly" as const, updated: [d.region.verifiedOn, DESTINATION_PAGES_CHANGED].sort().at(-1)! })),
    ...GUIDE_SLUGS.map((g) => ({ path: guidePath(g), priority: 0.7, changefreq: "monthly" as const, updated: GUIDE_CHECKED, langs: GUIDE_LOCALES })),
    ...LANG_GUIDES.map((g) => ({ path: `/guides/${g.slug}`, priority: 0.7, changefreq: "monthly" as const, updated: g.checked ?? AIRBNB_GUIDE_CHECKED, langs: [g.locale] })),
  ],
  // Blog: English only.
  blog: [
    { path: "/blog", priority: 0.7, changefreq: "weekly", updated: blogUpdated(), langs: ["en"] },
    ...livePosts().filter((p) => !isScheduled(p)).map((p) => ({ path: blogPath(p), priority: 0.6, changefreq: "monthly" as const, updated: p.updated, langs: ["en"] })),
  ],
  legal: [
    { path: "/terms", priority: 0.3, changefreq: "yearly", updated: LEGAL_UPDATED["/terms"] },
    { path: "/privacy", priority: 0.3, changefreq: "yearly", updated: LEGAL_UPDATED["/privacy"] },
    { path: "/cookies", priority: 0.3, changefreq: "yearly", updated: LEGAL_UPDATED["/cookies"] },
  ],
};

const iso = (day: string) => `${day}T00:00:00+00:00`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Browsers render the XML with this stylesheet; search engines read the XML itself.
const HEAD = `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n`;

function xml(body: string) {
  return new Response(HEAD + body, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex" },
  });
}

const videoXml = (v: NonNullable<SitemapPage["video"]>) =>
  `    <video:video>\n      <video:thumbnail_loc>${esc(v.thumbnail)}</video:thumbnail_loc>\n      <video:title>${esc(v.title)}</video:title>\n      <video:description>${esc(v.description)}</video:description>\n      <video:content_loc>${esc(v.file)}</video:content_loc>\n      <video:duration>${v.seconds}</video:duration>\n      <video:publication_date>${v.uploaded}</video:publication_date>\n    </video:video>\n`;

/** /sitemap.xml: the index of all sub-sitemaps. */
export function sitemapIndex() {
  const items = Object.entries(SITEMAPS)
    .map(([name, pages]) => {
      const last = pages.map((p) => p.updated).sort().at(-1)!;
      return `  <sitemap>\n    <loc>${esc(absolute(`/${name}-sitemap.xml`))}</loc>\n    <lastmod>${iso(last)}</lastmod>\n  </sitemap>`;
    })
    .join("\n");
  return xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`);
}

/** /<name>-sitemap.xml: the pages in one group. */
export function sitemapFor(name: keyof typeof SITEMAPS) {
  // Static public site: every language has its own address (/es/about …), linked as hreflang alternates.
  const langs = STATIC_SITE ? STATIC_LANGS : ["en"];
  // Pages are served at /about/ on the static site (no redirect); sign-up and login live on the app domain.
  const localized = (lang: string, path: string) => {
    const p = lang === "en" ? path : `/${lang}${path === "/" ? "/" : path}`;
    return absolute(STATIC_SITE && !p.endsWith("/") ? `${p}/` : p);
  };
  const items = SITEMAPS[name]
    .filter((p) => !STATIC_SITE || isPublicPath(p.path))
    .flatMap((p) =>
      langs.filter((l) => !p.langs || p.langs.includes(l)).map((lang) => {
        const alternates = STATIC_SITE
          ? [...STATIC_LANGS.filter((l) => !p.langs || p.langs.includes(l)).map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(localized(l, p.path))}"/>`), ...(!p.langs || p.langs.includes("en") ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(localized("en", p.path))}"/>`] : [])].join("\n") + "\n"
          : "";
        return `  <url>\n    <loc>${esc(localized(lang, p.path))}</loc>\n${alternates}    <lastmod>${iso(p.updated)}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n${p.video ? videoXml(p.video) : ""}  </url>`;
      }),
    )
    .join("\n");
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${SITEMAPS[name].some((p) => p.video) ? ' xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"' : ""}${STATIC_SITE ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ""}>\n${items}\n</urlset>\n`);
}
