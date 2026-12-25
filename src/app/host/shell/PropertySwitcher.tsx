"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";

/** A property, or a room right after the property it's in. `waiting` = payments to confirm. */
export type SwitchItem = { id: string; name: string; room: boolean; waiting: number };

const SEARCH_FROM = 8;

/**
 * Move from one property to another from any page: opens on hover (mouse) or tap, with arrows to step through.
 * The choice is in the dashboard's address (?apartment=<id>); the dates chosen there are kept.
 */
export default function PropertySwitcher({ items }: { items: SwitchItem[] }) {
  const t = useT();
  const pathname = usePathname();
  const params = useSearchParams();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState<false | "hover" | "click">(false);
  const [query, setQuery] = useState("");

  const onDashboard = pathname === "/host";
  const at = onDashboard ? items.findIndex((i) => i.id === params.get("apartment")) : -1;
  const current = items[at];

  const close = () => {
    clearTimeout(timer.current);
    setOpen(false);
    setQuery("");
  };
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const href = (id?: string) => {
    const next = new URLSearchParams();
    if (id) next.set("apartment", id);
    if (onDashboard) for (const k of ["from", "to", "view", "at"]) if (params.get(k)) next.set(k, params.get(k)!);
    return next.size ? `/host?${next}` : "/host";
  };
  // Stepping goes round: all properties, the first one, … the last one, and back to all.
  const step = (by: number) => {
    const n = items.length + 1;
    return href(items[((at + 1 + by + n) % n) - 1]?.id);
  };
  const q = query.trim().toLowerCase();
  const found = q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;

  function keys(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open) {
      close();
      button.current?.focus();
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = [...(box.current?.querySelectorAll<HTMLElement>("[data-option]") ?? [])];
    if (!links.length) return;
    e.preventDefault();
    const i = links.indexOf(document.activeElement as HTMLElement);
    links[(i + (e.key === "ArrowDown" ? 1 : i < 0 ? 0 : -1) + links.length) % links.length].focus();
  }
  const row = (on: boolean) => `flex min-h-10 items-center gap-2 rounded-[var(--r-md)] px-3 py-1.5 text-sm transition-colors ${on ? "bg-white/[0.08] font-medium" : "text-[var(--muted)] hover:bg-white/[0.05] hover:text-[var(--ink)]"}`;
  const arrow = "btn btn-quiet btn-sm btn-icon shrink-0";

  return (
    <div
      ref={box}
      className="relative flex items-center gap-0.5"
      onKeyDown={keys}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        if (!open) timer.current = setTimeout(() => setOpen("hover"), 120);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        if (open === "hover") timer.current = setTimeout(close, 250);
      }}
    >
      <Link href={step(-1)} className={arrow} aria-label={t("switch.prev")} title={t("switch.prev")}><Icon name="chevronLeft" size={16} /></Link>
      <button
        ref={button}
        type="button"
        aria-expanded={!!open}
        aria-label={`${t("switch.label")}: ${current?.name ?? t("switch.all")}`}
        onClick={() => {
          clearTimeout(timer.current);
          if (open === "click") close();
          else setOpen("click");
        }}
        className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[var(--r-md)] border border-[var(--line-strong)] bg-white/[0.03] px-2.5 text-start text-sm font-medium hover:bg-white/[0.06]"
      >
        <span className="min-w-0 flex-1 truncate">{current?.name ?? t("switch.all")}</span>
        <Icon name="chevronDown" size={15} className={`shrink-0 text-[var(--muted)] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <Link href={step(1)} className={arrow} aria-label={t("switch.next")} title={t("switch.next")}><Icon name="chevronRight" size={16} /></Link>

      {open && (
        // The padding bridges the gap, so moving the mouse down to the list doesn't close it.
        <div className="absolute start-0 top-full z-50 w-full min-w-[15.5rem] pt-1.5 lg:w-80">
          <div className="rounded-[var(--r-lg)] border border-[var(--line-strong)] bg-[image:var(--panel-raised)] bg-[#0e0f12] p-1.5 shadow-[var(--shadow-2)]">
            {items.length >= SEARCH_FROM && (
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("switch.search")} aria-label={t("switch.search")} className="input mb-1.5 h-10 text-sm" />
            )}
            <ul className="max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain">
              {!q && (
                <li><Link data-option href={href()} onClick={close} aria-current={onDashboard && !current ? "true" : undefined} className={row(onDashboard && !current)}><Icon name="dashboard" size={15} className="shrink-0" /> {t("switch.all")}</Link></li>
              )}
              {found.map((i) => (
                <li key={i.id}>
                  <Link data-option href={href(i.id)} onClick={close} aria-current={i.id === current?.id ? "true" : undefined} className={`${row(i.id === current?.id)} ${i.room ? "ps-8" : ""}`}>
                    {!i.room && <Icon name="building" size={15} className="shrink-0" />}
                    <span className="min-w-0 flex-1 break-words">{i.name}</span>
                    {i.waiting > 0 && <span aria-label={t.plural("nav.toConfirm", i.waiting)} title={t.plural("nav.toConfirm", i.waiting)} className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-[image:var(--silver)] px-1.5 text-[0.6875rem] font-bold leading-5 text-[#0a0a0b]">{i.waiting}</span>}
                  </Link>
                </li>
              ))}
              {!found.length && <li className="px-3 py-3 text-sm text-[var(--muted)]">{t("switch.none")}</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
