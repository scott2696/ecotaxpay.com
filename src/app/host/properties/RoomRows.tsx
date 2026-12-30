import Link from "next/link";
import Icon from "@/components/Icon";
import { getI18n } from "@/i18n/server";
import type { Property } from "@/lib/store";
import { removeProperty } from "../actions";

/** The rooms inside a property, one short line each (a hotel can have dozens). */
export default async function RoomRows({ rooms, open }: { rooms: Property[]; open: boolean }) {
  const { t } = await getI18n();
  const icon = "btn btn-quiet btn-sm btn-icon";
  return (
    <details className="group/rooms border-t border-[var(--line)]" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-medium sm:px-6 [&::-webkit-details-marker]:hidden">
        {t("props.roomCount", { count: rooms.length })}
        <Icon name="chevronDown" size={15} className="text-[var(--muted)] transition-transform group-open/rooms:rotate-180" />
      </summary>
      <ul className="max-h-96 divide-y divide-[var(--line)] overflow-y-auto border-t border-[var(--line)]">
        {rooms.map((r) => (
          <li key={r.id} className="px-5 py-2 text-sm sm:px-6">
            <div className="flex flex-wrap items-center gap-1">
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              {Object.values(r.calendars ?? {}).some(Boolean) && <Icon name="calendar" size={14} className="me-1 text-emerald-300" />}
              <Link href={`/host/properties/${r.id}`} className={icon} aria-label={`${t("props.edit")}: ${r.name}`} title={t("props.edit")}><Icon name="edit" size={14} /></Link>
              <Link href={`/host/properties/new?from=${r.id}`} className={icon} aria-label={`${t("props.copy")}: ${r.name}`} title={t("props.copy")}><Icon name="copy" size={14} /></Link>
              <Link href={`/host/properties/${r.id}/card`} className={icon} aria-label={`${t("acard.button")}: ${r.name}`} title={t("acard.button")}><Icon name="receipt" size={14} /></Link>
              <Link href={`/host?apartment=${r.id}`} className={icon} aria-label={`${t("nav.dashboard")}: ${r.name}`} title={t("nav.dashboard")}><Icon name="dashboard" size={14} /></Link>
              <details className="group open:w-full">
                <summary className={`${icon} ms-auto list-none hover:text-red-300 [&::-webkit-details-marker]:hidden`} aria-label={`${t("props.delete")}: ${r.name}`} title={t("props.delete")}><Icon name="trash" size={14} /></summary>
                <form action={removeProperty.bind(null, r.id)} className="note note-danger mt-2 flex-col">
                  <p>{t("props.deleteConfirmText", { name: r.name })}</p>
                  <button className="btn btn-danger-solid btn-sm">{t("props.deleteConfirm")}</button>
                </form>
              </details>
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}
