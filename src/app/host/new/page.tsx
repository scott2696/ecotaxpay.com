import { requireHost } from "@/lib/auth";
import { hasPaymentMethods } from "@/lib/payMethods";
import Link from "next/link";
import Icon from "@/components/Icon";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { getPayment, listProperties } from "@/lib/store";
import { redirect } from "next/navigation";
import { seasonsInForce } from "@/lib/explain";
import { resolveProperty } from "@/lib/resolve";
import { CURATED } from "@/i18n/config";
import { getI18n, loadMessages } from "@/i18n/server";
import { makeT } from "@/i18n/translate";
import type { GuestTemplates } from "../SendPanel";
import QuickLinkForm, { type QuickEdit } from "./QuickLinkForm";
import RequestForm, { type Prefill, type PropertyOption } from "./RequestForm";
import { QUICK_CURRENCIES } from "@/lib/quick";

export const dynamic = "force-dynamic";

type SP = Record<string, string | undefined>;
const isDate = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

// Opened from "Upcoming guests" with ?property=&checkin=&checkout=&ref= to prefill an imported booking.
export default async function NewRequest({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  let prefill: Prefill = { propertyId: sp.property, checkIn: isDate(sp.checkin), checkOut: isDate(sp.checkout), bookingRef: sp.ref?.slice(0, 60), guestName: sp.name?.slice(0, 120) };
  // Booking from the list: a connected system knows who is staying; a calendar link doesn't, so the guest will say.
  const num = (v?: string) => Math.min(10, Math.max(0, Math.round(Number(v)) || 0));
  if (sp.property && prefill.checkIn) {
    if (Number(sp.adults) > 0)
      prefill = { ...prefill, adults: Math.min(20, Math.round(Number(sp.adults))), childAges: [...Array(num(sp.children)).fill(8), ...Array(num(sp.infants)).fill(1)].slice(0, 10), via: sp.via?.slice(0, 20) || "other" };
    else prefill.byGuest = true;
  }
  if (sp.on === "airbnb") prefill = { ...prefill, airbnb: true, byGuest: false };
  let quick = sp.quick === "1";
  const host = await requireHost();
  // ?edit=<id>: correct an unpaid link. Paid, reported-as-paid or someone else's links can't be edited.
  let quickEdit: QuickEdit | undefined;
  let editing: { name: string; amount: string } | undefined;
  if (sp.edit) {
    const p = await getPayment(sp.edit);
    if (!p || p.hostId !== host.id || p.removedAt || p.status !== "pending" || p.reportedPaidAt) redirect("/host");
    const q = p.quote;
    editing = { name: p.guestName || p.guestEmail || "", amount: String(q.totalCents) };
    if (q.manual) {
      quick = true;
      quickEdit = { id: p.id, amount: (q.totalCents / 100).toFixed(2), currency: q.currency, description: q.taxName ?? "", guestName: p.guestName };
    } else {
      quick = false;
      prefill = {
        editId: p.id,
        propertyId: p.propertyId,
        checkIn: q.checkIn,
        checkOut: q.checkOut,
        bookingRef: p.bookingRef,
        guestName: p.guestName,
        guestEmail: p.guestEmail,
        guestPhone: p.guestPhone ? `+${p.guestPhone}` : "",
        adults: q.adults,
        childAges: q.childAges,
        byGuest: !!p.guestsToConfirm,
        airbnb: p.platform === "airbnb",
        nightlyPrice: p.nightlyPriceCents ? (p.nightlyPriceCents / 100).toFixed(2) : undefined,
      };
    }
  }
  const { t, plan } = await getI18n();
  // The guest message in every hand-translated language, so the host can write to the guest in theirs.
  const templates: GuestTemplates = Object.fromEntries(
    await Promise.all(
      Object.entries(CURATED).map(async ([code, label]) => {
        const tt = makeT(code, (await loadMessages(code)).messages);
        return [
          code,
          {
            label,
            message: tt("send.message"),
            messageNoAmount: tt("send.messageNoAmount"),
            subject: tt("send.subject"),
            quickMessage: tt("send.messageQuick"),
            quickMessageAnon: tt("send.messageQuickAnon"),
            airbnbMessage: tt("air.message"),
            defaultTax: tt("quick.defaultTax"),
            host: host.businessName || host.name,
          },
        ];
      }),
    ),
  );
  const properties: PropertyOption[] = (await listProperties(host.id)).flatMap((p) => {
    const r = resolveProperty(p);
    if (!r) return [];
    const pct = r.acc.basis === "percent" ? (seasonsInForce(r.acc.seasons ?? [], new Date().toISOString().slice(0, 10))[0]?.percent ?? r.acc.percent) : undefined;
    return [{
      id: p.id,
      name: p.name,
      info: {
        flag: r.country.flag,
        place: r.region.name.split(" (")[0],
        accLabel: t.raw(`a:${r.acc.label}`),
        taxName: r.region.taxName,
        basis: r.acc.basis,
        percent: pct,
        currency: r.region.currency,
        minTaxableAge: r.region.minTaxableAge,
      },
    }];
  });
  return (
    <PageBody>
      <PageHeader back={{ href: "/host", label: t("nav.dashboard") }} title={editing ? t("edit.title") : t("dash.newLink")} description={editing ? t("edit.sub") : t("form.pageSub")} />
      {!hasPaymentMethods(host) ? (
        <div className="panel flex flex-col items-center p-10 text-center">
          <span className="icon-chip mb-4"><Icon name="wallet" size={17} /></span>
          <p className="font-medium">{t("err.methodsFirst")}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("methods.intro")}</p>
          <Link href="/host/payment-methods" className="btn btn-primary mt-4">{t("methods.add")}</Link>
        </div>
      ) : (
        <>
          {!editing && <nav className="seg mb-6 max-w-full" aria-label={t("dash.newLink")}>
            {[
              { href: "/host/new", label: t("quick.tab.full"), active: !quick, icon: "calendar" as const },
              { href: "/host/new?quick=1", label: t("quick.tab.quick"), active: quick, icon: "zap" as const },
            ].map((tab) => (
              <Link key={tab.href} href={tab.href} aria-current={tab.active ? "page" : undefined} className="!h-9 !px-4">
                <Icon name={tab.icon} size={15} /> {tab.label}
              </Link>
            ))}
          </nav>}
          {quick ? (
            <QuickLinkForm edit={quickEdit} templates={templates} defaultCurrency={(QUICK_CURRENCIES as readonly string[]).includes(plan.currency) ? plan.currency : "EUR"} />
          ) : properties.length ? (
            <RequestForm properties={properties} prefill={prefill} templates={templates} />
          ) : (
            <div className="panel flex flex-col items-center border-dashed p-10 text-center">
              <span className="icon-chip mb-4"><Icon name="building" size={17} /></span>
              <p className="text-[var(--muted)]">{t("form.addFirst")}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link href="/host/properties/new" className="btn btn-primary"><Icon name="plus" size={15} /> {t("props.add")}</Link>
                <Link href="/host/new?quick=1" className="btn btn-secondary"><Icon name="zap" size={15} /> {t("quick.orQuick")}</Link>
              </div>
            </div>
          )}
        </>
      )}
    </PageBody>
  );
}
