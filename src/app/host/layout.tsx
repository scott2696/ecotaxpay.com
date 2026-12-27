import Link from "next/link";
import { redirect } from "next/navigation";
import LanguagePicker from "@/components/LanguagePicker";
import Icon from "@/components/Icon";
import { getI18n, languageOptions } from "@/i18n/server";
import { currentHost, isSubscribed } from "@/lib/auth";
import { hasPaymentMethods } from "@/lib/payMethods";
import { settleDemoSubscription } from "@/lib/billing";
import { site } from "@/lib/config";
import { listPayments, listProperties, updateHost } from "@/lib/store";
import { logout, openBillingPortal } from "./account/actions";
import { date } from "@/i18n/translate";
import { Mark } from "@/components/SiteHeader";
import HostMenu from "./HostMenu";
import SupportChat from "@/components/SupportChat";
import PropertySwitcher from "./shell/PropertySwitcher";
import { inOrder, parentOf } from "@/lib/rooms";
import { SidebarLinks, TabBar, type NavItem } from "./shell/HostNav";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function HostLayout({ children }: { children: React.ReactNode }) {
  const found = await currentHost(); // pages redirect to /login themselves if this is null
  const host = found ? await settleDemoSubscription(found) : null;
  // No active subscription (never paid, or it ended): the account is closed until they subscribe.
  if (host && !isSubscribed(host)) redirect("/subscribe");
  const { t, locale } = await getI18n();
  // Remember the host's language for their notification emails.
  if (host && host.locale !== locale) await updateHost(host.id, { locale });
  const languages = await languageOptions();

  // Guests who said they paid and wait for the host to check the bank and confirm.
  const waiting = host ? (await listPayments(host.id)).filter((p) => p.status === "pending" && p.reportedPaidAt && !p.removedAt) : [];
  const toConfirm = waiting.length;
  // Hosts with several properties can move between them from every page.
  const owned = host ? await listProperties(host.id) : [];
  const places = inOrder(owned).map((p) => ({ id: p.id, name: p.name, room: !!parentOf(p, owned), waiting: waiting.filter((w) => w.propertyId === p.id).length }));
  const nav: NavItem[] = [
    { href: "/host", label: t("nav.dashboard"), icon: "dashboard", badge: toConfirm, badgeLabel: t.plural("nav.toConfirm", toConfirm) },
    { href: "/host/properties", label: t("nav.apartments"), icon: "building" },
    { href: "/host/payment-methods", label: t("nav.methods"), icon: "wallet" },
    { href: "/host/calendars", label: t("nav.calendars"), icon: "calendar" },
    { href: "/host/rates", label: t("nav.rates"), icon: "globe" },
    { href: "/host/account", label: t("nav.account"), icon: "user" },
  ];
  // The phone's bottom bar has room for four; the menu button above lists every page.
  const tabs = nav.filter((n) => n.href !== "/host/payment-methods" && n.href !== "/host/calendars");
  const create: NavItem = { href: "/host/new", label: t("dash.newLink"), icon: "plus" };
  const initials = (host?.name || host?.email || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-dvh">
      {/* Desktop: sidebar */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-[var(--sidebar-w)] flex-col border-e border-[var(--line)] bg-[linear-gradient(180deg,#0a0b0d_0%,#060607_100%)] lg:flex">
        <div className="flex h-16 items-center px-5">
          <Link href="/host" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <Mark size={26} /> {site.name}
          </Link>
        </div>
        <div className="px-4">
          <Link href={create.href} className="btn btn-primary w-full">
            <Icon name="plus" size={16} strokeWidth={2.25} /> {create.label}
          </Link>
        </div>
        {places.length > 1 && <div className="mt-3 px-3"><PropertySwitcher items={places} /></div>}
        <nav aria-label={t("nav.main")} className="mt-6 flex-1 overflow-y-auto px-4">
          <SidebarLinks items={nav} />
        </nav>
        <div className="space-y-3 border-t border-[var(--line)] p-4">
          <SupportChat email={site.supportEmail} />
          <LanguagePicker options={languages} />
          {host && (
            <div className="flex items-center gap-3 rounded-[var(--r-md)] border border-[var(--line)] bg-white/[0.02] p-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[image:var(--silver-soft)] text-xs font-semibold text-[var(--on-accent)]">{initials}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{host.name}</span>
                <span className="block truncate text-xs text-[var(--muted)]">{host.email}</span>
              </span>
              <form action={logout}>
                <button className="btn btn-quiet btn-sm btn-icon" aria-label={t("nav.logout")} title={t("nav.logout")}>
                  <Icon name="logout" size={16} />
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>

      {/* Phone / tablet: top bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(5,7,15,0.82)] backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link href="/host" className="flex min-w-0 items-center gap-2.5 font-semibold tracking-tight">
            <Mark size={24} /> <span className="truncate">{site.name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <LanguagePicker options={languages} />
            <HostMenu links={[...nav, create].map(({ href, label }) => ({ href, label }))} logout={host ? logout : undefined} />
          </div>
        </div>
        {places.length > 1 && <div className="px-2 pb-2"><PropertySwitcher items={places} /></div>}
      </header>

      <div className="lg:ps-[var(--sidebar-w)]">
        {host && isSubscribed(host) && !hasPaymentMethods(host) && (
          <div className="border-b border-amber-400/20 bg-amber-400/[0.07] px-4 py-2.5 text-center text-sm text-amber-100">
            {t("banner.methods")}{" "}
            <Link href="/host/payment-methods" className="font-semibold underline underline-offset-2">{t("methods.add")}</Link>
          </div>
        )}
        {host && host.subscription.status === "trialing" && host.subscription.currentPeriodEnd && (() => {
          const end = host.subscription.currentPeriodEnd!;
          const days = Math.max(0, Math.ceil((new Date(end).getTime() - Date.now()) / 86400000));
          const when = date(end, locale, { day: "numeric", month: "long" });
          return (
            <div className="border-b border-[var(--line)] bg-white/[0.03] px-4 py-2.5 text-center text-sm">
              <span className="font-semibold">{t.plural("trial.daysLeft", days)}</span>{" · "}
              {host.subscription.cardOnFile ? t("trial.withCard", { date: when }) : t("trial.noCard", { date: when })}{" "}
              {!host.subscription.cardOnFile && !host.subscription.demo && host.subscription.stripeCustomerId && (
                <form action={openBillingPortal} className="inline">
                  <button className="font-semibold underline underline-offset-2">{t("trial.addCard")}</button>
                </form>
              )}
            </div>
          );
        })()}
        <div className="pb-28 lg:pb-12">{children}</div>
      </div>

      {host && <TabBar items={tabs} create={create} />}
    </div>
  );
}
