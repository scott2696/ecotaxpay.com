// Blog: English articles for holiday-rental hosts about eco and tourist taxes in different countries.
// Posts go live on their `published` date (Malta time). The public site is static, so a daily GitHub
// workflow (.github/workflows/blog-release.yml) rebuilds it when a scheduled post is due.
import { region, type BlogPost } from "./blogKit";
import { LAUNCH_POSTS } from "./blogPosts";
import { SCHEDULED_POSTS } from "./blogQueue";

export type { BlogPost, BlogSection, BlogTable } from "./blogKit";

/** Every post, live or scheduled. */
export const ALL_BLOG_POSTS: BlogPost[] = [...LAUNCH_POSTS, ...SCHEDULED_POSTS];

/** Today in Malta, YYYY-MM-DD. */
export const blogToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Malta" });
export const isScheduled = (p: BlogPost) => p.published > blogToday();
/** Local development also shows scheduled posts (marked "Scheduled") so they can be reviewed before they go live. */
const PREVIEW = process.env.NODE_ENV !== "production";
/** Posts visible now. */
export const livePosts = () => ALL_BLOG_POSTS.filter((p) => PREVIEW || !isScheduled(p));

export const blogPost = (slug: string) => livePosts().find((p) => p.slug === slug);
export const blogPath = (p: BlogPost) => `/blog/${p.slug}`;
/** Cover images were generated with Higgsfield (Soul) in a bright Mediterranean style; the index has its own. */
export const blogImage = (slug: string) => `/media/blog/${slug}.jpg`;
export const BLOG_INDEX_IMAGE = { src: blogImage("index"), alt: "Aerial view of a Mediterranean headland village with terracotta roofs, sailboats and turquoise water" };
/** Newest first. */
export const blogPostsByDate = () => livePosts().sort((a, b) => b.published.localeCompare(a.published) || ALL_BLOG_POSTS.indexOf(a) - ALL_BLOG_POSTS.indexOf(b));
/** Last change to any live post (blog index lastmod). */
export const blogUpdated = () => livePosts().filter((p) => !isScheduled(p)).map((p) => p.updated).sort().at(-1) ?? blogToday();
/** Reading time in minutes (about 220 words a minute). */
export function readingMinutes(p: BlogPost) {
  const text = [p.lead, ...p.sections.flatMap((s) => [s.h2, ...(s.paras ?? []), ...(s.list ?? []), ...(s.after ?? []), ...(s.table?.rows.flat() ?? [])]), ...p.faq.flatMap((f) => [f.q, f.a])].join(" ");
  return Math.max(2, Math.round(text.split(/\s+/).length / 220));
}
/** Official sources for a post (from the verified rates data). */
export const blogSources = (p: BlogPost) => [...new Set(p.regions.flatMap((id) => region(id).sources))];
