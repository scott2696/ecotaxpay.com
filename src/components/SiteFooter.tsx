import Link from "next/link";
import { CookieSettingsLink } from "./CookieConsent";
import { getI18n } from "@/i18n/server";
import { site } from "@/lib/config";
import { Leaf } from "./SiteHeader";
import { appHref } from "@/lib/urls";

/** Footer for all public pages: company, product, legal and technical links. */
export default async function SiteFooter() {
  const { t } = await getI18n();
  const cols: [string, [string, string][]][] = [
    [t("footer.product"), [["/destinations", t("nav.destinations")], ["/tourist-tax", t("explainer.link")], ["/tourist-tax-calculator", t("tool.calc.short")], ["/tourist-tax-index", t("index.link")], ["/blog", t("nav.blog")], ["/#pricing", t("home.nav.pricing")], ["/property-managers", t("audience.pm.title")], ["/#faq", t("home.nav.faq")], [appHref("/register"), t("auth.signup")], [appHref("/login"), t("auth.login")]]],
    [t("footer.company"), [["/about", t("nav.about")], ["/contact", t("nav.contact")]]],
    [t("footer.legal"), [["/terms", t("legal.terms")], ["/privacy", t("legal.privacy")], ["/cookies", t("legal.cookies")]]],
    [t("footer.site"), [["/sitemap", "Sitemap"], ["/sitemap.xml", "XML sitemap"], ["/robots.txt", "robots.txt"]]],
  ];
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <Link href="/" className="flex items-center gap-2 font-semibold text-[var(--accent)]">
            <Leaf /> {site.name}
          </Link>
          <p className="mt-3 text-sm text-[var(--muted)]">{t("footer.tagline")}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <a href={site.social.instagram} target="_blank" rel="noopener me" aria-label="Instagram @ecotaxpay" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
              @ecotaxpay
            </a>
            <a href={site.social.facebook} target="_blank" rel="noopener me" aria-label="Facebook Eco Tax Pay" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" /></svg>
              Facebook
            </a>
          </div>
        </div>
        {cols.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="text-sm font-semibold">{title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {links.map(([href, label]) => (
                <li key={href}>
                  {href.endsWith(".xml") || href.endsWith(".txt") ? (
                    <a href={href} className="text-[var(--muted)] hover:text-[var(--ink)]">{label}</a>
                  ) : (
                    <Link href={href} className="text-[var(--muted)] hover:text-[var(--ink)]">{label}</Link>
                  )}
                </li>
              ))}
              {title === t("footer.legal") && (
                <li>
                  <CookieSettingsLink className="text-[var(--muted)] hover:text-[var(--ink)]" />
                </li>
              )}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-[var(--line)] py-6 text-center text-xs text-[var(--muted)]">
        © {new Date().getFullYear()} {site.company} · {t("home.footer")}
        <div className="mt-1.5">{site.company}, {site.companyAddress.split("\n").join(", ")}</div>
      </div>
    </footer>
  );
}
