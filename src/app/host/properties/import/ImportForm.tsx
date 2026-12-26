"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";
import type { CountryOption } from "@/lib/countryOptions";
import { COUNTRIES, findRegion } from "@/lib/taxRules";

type Item = { name: string; roomOf?: string; status: "new" | "exists" | "full" | "error"; problem?: string; skipped: string[]; licence?: string; address?: string; calendars: string[] };
type Preview = { ignored: string[]; forGuests: string[]; items: Item[] };

export default function ImportForm({ countries, regionId: startRegion, accommodationTypeId: startType, columns }: { countries: CountryOption[]; regionId: string; accommodationTypeId?: string; columns: string[] }) {
  const t = useT();
  const router = useRouter();
  const start = findRegion(startRegion)!;
  const [countryCode, setCountryCode] = useState(start.country.code);
  const country = COUNTRIES.find((c) => c.code === countryCode)!;
  const [regionId, setRegionId] = useState(start.region.id);
  const region = country.regions.find((r) => r.id === regionId) ?? country.regions[0];
  const [typeId, setTypeId] = useState(startType ?? "");
  const type = region.accommodationTypes.find((a) => a.id === typeId) ?? region.accommodationTypes[0];
  const [source, setSource] = useState<File | string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLElement>(null);
  useEffect(() => {
    if (preview) result.current?.focus();
  }, [preview]);


  async function send(from: File | string, add: boolean) {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append(typeof from === "string" ? "text" : "file", from);
      body.append("regionId", region.id);
      body.append("accommodationTypeId", type.id);
      if (add) body.append("add", "1");
      const res = await apiFetch("/api/host/properties/import", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (add) {
        router.push(`/host/properties?added=${data.added}`);
        router.refresh();
        return; // stays busy until the list opens
      }
      setSource(from);
      setPreview(data);
    } catch (e) {
      setError(errorText(e, t));
      if (!add) setPreview(null);
    }
    setBusy(false);
  }

  const count = (s: Item["status"]) => preview?.items.filter((i) => i.status === s).length ?? 0;
  const fresh = count("new");

  return (
    <div className="space-y-6">
      <section className="panel panel-pad">
        <h2 className="panel-title">1. {t("imp.step1")}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("imp.step1Text")}</p>
        <a href="/api/host/properties/import" download className="btn btn-secondary mt-4"><Icon name="download" size={15} /> {t("imp.template")}</a>
        <details className="group mt-4 text-sm">
          <summary className="cursor-pointer list-none text-[var(--muted)] underline underline-offset-2 [&::-webkit-details-marker]:hidden">{t("imp.columns")}</summary>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {columns.map((c, i) => <li key={c} className="pill pill-neutral pill-plain">{c}{i === 0 ? " *" : ""}</li>)}
          </ul>
          <p className="mt-3 text-[var(--muted)]">{t("imp.roomsHint")}</p>
        </details>
      </section>

      <section className="panel panel-pad">
        <h2 className="panel-title">2. {t("imp.step2")}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("imp.step2Text")}</p>
        <fieldset disabled={!!preview} className="mt-4 grid grid-cols-1 gap-4 disabled:opacity-60 sm:grid-cols-2">
          <label className="block">
            <span className="label">{t("pf.country")}</span>
            <select className="input" value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">{t("pf.city")}</span>
            <select className="input" value={region.id} onChange={(e) => setRegionId(e.target.value)} disabled={country.regions.length === 1}>
              {country.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="label">{t("pf.accType")}</span>
            <select className="input" value={type.id} onChange={(e) => setTypeId(e.target.value)}>
              {region.accommodationTypes.map((a) => <option key={a.id} value={a.id}>{t.raw(`a:${a.label}`)}</option>)}
            </select>
          </label>
        </fieldset>
      </section>

      {!preview ? (
        <section className="panel panel-pad">
          <h2 className="panel-title">3. {t("imp.step3")}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("imp.step3Text")}</p>
          <label className={`btn btn-primary mt-4 cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 ${busy ? "opacity-60" : ""}`}>
            <input
              ref={input}
              type="file"
              accept=".xlsx,.csv,.tsv,.txt,text/csv"
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) send(file, false);
                e.target.value = "";
              }}
            />
            <Icon name="upload" size={15} /> {busy ? t("docs.uploading") : t("imp.choose")}
          </label>
          <label className="mt-5 block">
            <span className="label">{t("imp.paste")}</span>
            <textarea className="input min-h-28 font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("imp.pastePh")} />
          </label>
          <button type="button" disabled={busy || !text.trim()} onClick={() => send(text, false)} className="btn btn-secondary mt-3">{t("imp.check")}</button>
        </section>
      ) : (
        <section ref={result} tabIndex={-1} className="panel panel-pad outline-none">
          <h2 className="panel-title">3. {t("imp.review")}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("imp.reviewText")}</p>
          {count("full") > 0 && (
            <div className="note note-warning mt-4 flex-col">
              <p>{t("imp.full", { count: count("full") })}</p>
              <Link href="/host/account#subscription" className="btn btn-secondary btn-sm self-start">{t("props.more")}</Link>
            </div>
          )}
          {preview.forGuests.length > 0 && <p className="mt-4 text-sm">{t("imp.forGuests", { list: preview.forGuests.join(", ") })}</p>}
          {preview.ignored.length > 0 && <p className="mt-4 text-sm text-[var(--muted)]">{t("imp.ignored", { list: preview.ignored.join(", ") })}</p>}
          <ul className="mt-4 max-h-[32rem] divide-y divide-[var(--line)] overflow-y-auto rounded-xl border border-[var(--line)]">
            {preview.items.map((i, n) => (
              <li key={n} className="flex items-start justify-between gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium break-words">{i.name || "—"}</p>
                  <p className="text-xs break-words text-[var(--muted)]">{[i.roomOf && t("props.roomOf", { name: i.roomOf }), !i.roomOf && i.licence, i.address, ...i.calendars].filter(Boolean).join(" · ")}</p>
                  {i.problem && <p className="mt-1 text-xs text-red-300">{i.problem}</p>}
                  {i.skipped.map((s) => <p key={s} className="mt-1 text-xs text-amber-200">{t("imp.leftOut", { what: s })}</p>)}
                </div>
                <span className={`pill shrink-0 ${{ new: "pill-success", exists: "pill-neutral", full: "pill-warning", error: "pill-danger" }[i.status]}`}>{t(({ new: "imp.st.new", exists: "imp.st.exists", full: "imp.st.full", error: "imp.st.error" } as const)[i.status])}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            {fresh > 0 && <button type="button" disabled={busy} onClick={() => source && send(source, true)} className="btn btn-primary"><Icon name="check" size={15} /> {busy ? t("imp.adding") : t("imp.add", { count: fresh })}</button>}
            <button type="button" disabled={busy} onClick={() => { setPreview(null); setError(null); }} className="btn btn-secondary">{t("imp.again")}</button>
          </div>
          {fresh === 0 && <p className="mt-3 text-sm text-[var(--muted)]">{t("imp.nothing")}</p>}
        </section>
      )}
      {error && <p role="alert" className="note note-danger">{error}</p>}
    </div>
  );
}
