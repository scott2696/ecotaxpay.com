"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";

/** Find guests by name, email or reference, and by payment status. Kept in the URL (?q=&status=). */
export default function PaymentSearch({ q, status, statuses }: { q: string; status: string; statuses: { value: string; label: string }[] }) {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function apply(patch: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.push(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  return (
    <form
      role="search"
      className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        apply({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
      }}
    >
      {/* The key puts back an empty box after "Clear". */}
      <input key={q} name="q" type="search" defaultValue={q} maxLength={80} placeholder={t("find.placeholder")} aria-label={t("find.placeholder")} className="input h-10 min-w-0 flex-1 basis-52 text-sm" />
      <button className="btn btn-secondary btn-sm h-10">{t("find.search")}</button>
      <select className="input h-10 w-auto text-sm" value={status} onChange={(e) => apply({ status: e.target.value })} aria-label={t("dash.col.status")}>
        <option value="">{t("find.all")}</option>
        {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      {(q || status) && (
        <button type="button" onClick={() => apply({ q: "", status: "" })} className="btn btn-quiet btn-sm"><Icon name="x" size={14} /> {t("range.clear")}</button>
      )}
    </form>
  );
}
