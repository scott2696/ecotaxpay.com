import { platformName } from "@/lib/platforms";
import { removeProperty } from "../actions";
import { guideCount } from "@/lib/guide";
import type { MessageKey } from "@/i18n/messages/en";
import { getI18n } from "@/i18n/server";
import { propertyLimit, requireHost } from "@/lib/auth";
import Link from "next/link";
import Icon from "@/components/Icon";
import PageHeader, { PageBody } from "@/components/PageHeader";
import { afterPlanPayment } from "@/lib/billing";
import ManagerPlan from "../ManagerPlan";
import { listProperties } from "@/lib/store";
import RoomRows from "./RoomRows";
import { ownProperties, roomsIn } from "@/lib/rooms";
import { capSummary, rateSummary } from "@/lib/explain";
import { resolveProperty } from "@/lib/resolve";

export const dynamic = "force-dynamic";

export default async function Properties({ searchParams }: { searchParams: Promise<{ q?: string; added?: string; saved?: string; deleted?: string; hasRooms?: string; planChanged?: string; badCount?: string; planFailed?: string; planStale?: string; payNeeded?: string }> }) {
  const sp = await searchParams;
  const host = await afterPlanPayment(await requireHost(), sp.payNeeded);
  const { t } = await getI18n();
  const all = await listProperties(host.id);
  const { saved, deleted, hasRooms } = sp;
  const onManager = host.subscription.plan === "manager";
  // One card per property; its rooms are listed inside it. Search finds both.
  const own = ownProperties(all);
  const q = (sp.q ?? "").trim().toLowerCase();
  const has = (p: { name: string; licenceNumber?: string }) => `${p.name} ${p.licenceNumber ?? ""}`.toLowerCase().includes(q);
  const properties = q ? own.filter((p) => has(p) || roomsIn(p.id, all).some(has)) : own;
  const limit = propertyLimit(host);
  const full = limit !== null && own.length >= limit;
  return (
    <PageBody>
      <PageHeader
        title={t("nav.apartments")}
        description={t("props.intro")}
        actions={
          <>
            <Link href="/host/rates" className="btn btn-secondary"><Icon name="globe" size={15} /> {t("rates.title")}</Link>
            <Link href="/host/properties/import" className="btn btn-secondary"><Icon name="upload" size={15} /> {t("imp.button")}</Link>
            {full ? (
              <Link href={onManager ? "#manager-plan" : "/host/account#subscription"} className="btn btn-primary"><Icon name="plus" size={15} strokeWidth={2.25} /> {t("props.more")}</Link>
            ) : (
              <Link href="/host/properties/new" className="btn btn-primary"><Icon name="plus" size={15} strokeWidth={2.25} /> {t("props.add")}</Link>
            )}
          </>
        }
      />
      <ManagerPlan host={host} used={own.length} back="properties" result={sp} />
      {limit !== null && !onManager && own.length > 0 && <p className="mb-5 text-sm text-[var(--muted)]">{t("props.used", { count: own.length, limit })}. {t("props.roomsFree")}</p>}
      {hasRooms && <p className="note note-danger rise mb-5">{t("props.hasRooms")}</p>}
      {saved && <p className="note note-success rise mb-5"><Icon name="check" size={16} className="mt-0.5" /> {t("account.notice.saved")}</p>}
      {Number(sp.added) > 0 && <p className="note note-success rise mb-5"><Icon name="check" size={16} className="mt-0.5" /> {t("imp.done", { count: Number(sp.added) })}</p>}
      {deleted && <p className="note note-success rise mb-5"><Icon name="check" size={16} className="mt-0.5" /> {t("props.deleted")}</p>}
      {(all.length >= 8 || q) && (
        <form role="search" className="mb-5 flex max-w-md gap-2">
          <input type="search" name="q" defaultValue={sp.q} maxLength={80} placeholder={t("switch.search")} aria-label={t("switch.search")} className="input h-10 min-w-0 flex-1 text-sm" />
          <button className="btn btn-secondary btn-sm h-10">{t("find.search")}</button>
          {q && <Link href="/host/properties" className="btn btn-quiet btn-sm h-10">{t("range.clear")}</Link>}
        </form>
      )}
      {q && !properties.length && <p className="text-sm text-[var(--muted)]">{t("switch.none")}</p>}
      {own.length === 0 ? (
        <div className="panel flex flex-col items-center border-dashed p-12 text-center">
          <span className="icon-chip mb-4"><Icon name="building" size={17} /></span>
          <p className="max-w-sm text-sm text-[var(--muted)]">{t("props.empty")}</p>
          <Link href="/host/properties/new" className="btn btn-primary mt-5"><Icon name="plus" size={15} /> {t("props.add")}</Link>
          <Link href="/host/properties/import" className="link mt-4 text-sm">{t("imp.button")}</Link>
        </div>
      ) : (
        <ul className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
          {properties.map((p) => {
            const r = resolveProperty(p);
            const acc = r?.acc;
            const rooms = roomsIn(p.id, all);
            const today = new Date().toISOString().slice(0, 10);
            const count = guideCount(p.guide);
            const cals = Object.entries(p.calendars ?? {}).filter(([, v]) => v).map(([id]) => platformName(id));
            const cap = r && acc ? capSummary(r.region, acc, today, t) : null;
            return (
              <li key={p.id} className="panel flex flex-col transition-colors hover:border-[var(--line-strong)]">
                <div className="flex items-start gap-4 p-5 sm:p-6">
                  <span className="icon-chip h-11 w-11"><Icon name="building" size={19} /></span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-semibold tracking-tight">{p.name}</h2>
                    <p className="mt-0.5 text-sm text-[var(--muted)]">
                      {r?.country.flag} {r?.region.name.split(" (")[0]}
                      {r?.region.id.startsWith("custom:") ? ` (${t("props.ownRate", { country: r.country.name })})` : ""} · {acc && t.raw(`a:${acc.label}`)}
                    </p>
                  </div>
                </div>
                {r && acc && (
                  <div className="mx-5 rounded-[var(--r-md)] border border-[var(--line)] bg-white/[0.02] px-4 py-3 sm:mx-6">
                    <div className="eyebrow">{r.region.taxName}</div>
                    <div className="mt-1 text-sm font-medium">{rateSummary(r.region, acc, today, t)}</div>
                    <div className={`mt-0.5 text-xs ${cap ? "text-emerald-300" : "text-[var(--muted)]"}`}>{cap ?? t("props.noCap")}</div>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 px-5 pb-5 pt-4 sm:px-6">
                  <span className={`pill ${cals.length ? "pill-success" : "pill-neutral"}`}>{t("props.calendars", { list: cals.join(" + ") || t("props.none") })}</span>
                  <span className="pill pill-neutral pill-plain"><Icon name="file" size={12} /> {t("props.docsBadge", { value: t(`props.docs.${p.documents}` as MessageKey) })}</span>
                  <span className={`pill ${count ? "pill-neutral pill-plain" : "pill-warning"}`}>{count ? t.plural("props.guideItems", count) : t("props.guideEmpty")}</span>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[var(--line)] px-5 py-3 sm:px-6">
                  <Link href={`/host/properties/${p.id}`} className="btn btn-secondary btn-sm"><Icon name="edit" size={14} /> {t("props.edit")}</Link>
                  <Link href={`/host/properties/new?from=${p.id}`} className="btn btn-quiet btn-sm" title={t("props.copyHint")}><Icon name="copy" size={14} /> {t("props.copy")}</Link>
                  <Link href={`/host/properties/${p.id}/card`} className="btn btn-quiet btn-sm"><Icon name="receipt" size={14} /> {t("acard.button")}</Link>
                  {all.length > 1 && <Link href={`/host?apartment=${p.id}`} className="btn btn-quiet btn-sm"><Icon name="dashboard" size={14} /> {t("nav.dashboard")}</Link>}
                  <Link href={`/host/properties/new?room=${p.id}`} className="btn btn-quiet btn-sm"><Icon name="plus" size={14} /> {t("props.addRoom")}</Link>
                  {/* Two-step delete (no browser dialogs): open, then confirm. */}
                  <details data-delete className="group ms-auto">
                    <summary className="btn btn-quiet btn-sm list-none hover:text-red-300 group-open:bg-red-500/10 group-open:text-red-300 [&::-webkit-details-marker]:hidden" aria-label={`${t("props.delete")}: ${p.name}`} title={t("props.delete")}>
                      <Icon name="trash" size={14} />
                    </summary>
                  </details>
                </div>
                {rooms.length > 0 && <RoomRows rooms={q && !has(p) ? rooms.filter(has) : rooms} open={rooms.length <= 4 || (!!q && !has(p))} />}
                <DeleteConfirm id={p.id} name={p.name} text={t("props.deleteConfirmText", { name: p.name })} confirm={t("props.deleteConfirm")} />
              </li>
            );
          })}
        </ul>
      )}
    </PageBody>
  );
}

/** Confirmation strip shown under a card while its Delete is open (CSS :has, no browser dialogs). */
function DeleteConfirm({ id, text, confirm }: { id: string; name: string; text: string; confirm: string }) {
  return (
    <div className="hidden border-t border-red-400/20 bg-red-500/[0.05] px-5 py-4 text-sm sm:px-6 [li:has(details[data-delete][open])_&]:block">
      <p className="text-red-100">{text}</p>
      <form action={removeProperty.bind(null, id)} className="mt-3">
        <button className="btn btn-danger-solid btn-sm">{confirm}</button>
      </form>
    </div>
  );
}
