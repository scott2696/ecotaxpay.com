"use client";

import Icon from "@/components/Icon";
import { useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { money } from "@/i18n/translate";
import { apiFetch, errorText } from "@/lib/api";

type Match = { id: string; guest: string; reference: string; amountCents: number; currency: string; line: string; kind: "ok" | "amount"; foundAmounts?: number[] };

/** Dashboard: upload the bank's CSV statement, see which waiting payments arrived, confirm them together. */
export default function StatementMatch() {
  const t = useT();
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ lines: number; waiting: number; matches: Match[] } | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<number | null>(null);

  const open = () => {
    setResult(null);
    setError(null);
    setDone(null);
    dlg.current?.showModal();
  };

  async function upload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await apiFetch("/api/host/statement", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      setPicked(new Set(data.matches.filter((m: Match) => m.kind === "ok").map((m: Match) => m.id)));
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch("/api/host/statement/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [...picked] }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDone(data.confirmed);
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setBusy(false);
    }
  }

  const ok = result?.matches.filter((m) => m.kind === "ok") ?? [];
  const off = result?.matches.filter((m) => m.kind === "amount") ?? [];
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <>
      <button type="button" onClick={open} className="btn btn-secondary">
        <Icon name="receipt" size={15} /> <span className="hidden sm:inline">{t("statement.button")}</span>
      </button>
      <dialog ref={dlg} onClick={(e) => e.target === dlg.current && dlg.current?.close()} className="dialog w-[min(40rem,calc(100vw-2rem))]">
        <div className="max-h-[85vh] overflow-y-auto p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{t("statement.title")}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{t("statement.intro")}</p>
            </div>
            <button type="button" onClick={() => dlg.current?.close()} className="btn btn-quiet btn-sm btn-icon" aria-label={t("common.close")}><Icon name="x" size={16} /></button>
          </div>

          {done !== null ? (
            <div className="mt-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--soft)] text-xl">✓</div>
              <p className="font-medium">{t.plural("statement.confirmedN", done)}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{t("statement.receiptsSent")}</p>
              <button type="button" onClick={() => window.location.reload()} className="btn btn-primary mt-5">{t("common.close")}</button>
            </div>
          ) : (
            <>
              {!result && (
                <ol className="mt-5 list-decimal space-y-1.5 ps-5 text-sm">
                  <li>{t("statement.step1")}</li>
                  <li>{t("statement.step2")}</li>
                  <li>{t("statement.step3")}</li>
                </ol>
              )}

              {result && (
                <div className="mt-5 space-y-4">
                  <p className="text-sm text-[var(--muted)]">{t("statement.scanned", { lines: String(result.lines), waiting: String(result.waiting) })}</p>
                  {ok.length === 0 && off.length === 0 && <p className="note">{t("statement.none")}</p>}
                  {ok.length > 0 && (
                    <div>
                      <div className="mb-2 text-sm font-medium">{t.plural("statement.foundN", ok.length)}</div>
                      <ul className="space-y-2">
                        {ok.map((m) => (
                          <li key={m.id}>
                            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-3 hover:bg-[var(--soft)]">
                              <input type="checkbox" checked={picked.has(m.id)} onChange={() => toggle(m.id)} className="mt-1 accent-[var(--accent)]" />
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-baseline justify-between gap-2">
                                  <span className="font-medium">{m.guest}</span>
                                  <span className="font-semibold tabular-nums">{money(m.amountCents, m.currency, t.locale)}</span>
                                </span>
                                <span className="mt-0.5 block font-mono text-xs text-[var(--muted)]">{m.reference}</span>
                                <span className="mt-1 block truncate text-xs text-[var(--muted)]" title={m.line}>{m.line}</span>
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {off.length > 0 && (
                    <div>
                      <div className="mb-2 text-sm font-medium text-amber-300">{t.plural("statement.mismatchN", off.length)}</div>
                      <ul className="space-y-2">
                        {off.map((m) => (
                          <li key={m.id} className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-3 text-sm">
                            <span className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="font-medium">{m.guest} · <span className="font-mono text-xs">{m.reference}</span></span>
                              <span className="tabular-nums">{t("statement.expected", { amount: money(m.amountCents, m.currency, t.locale) })}</span>
                            </span>
                            <span className="mt-1 block truncate text-xs text-[var(--muted)]" title={m.line}>{m.line}</span>
                            <span className="mt-1 block text-xs">{t("statement.mismatchHint")}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {error && <p className="note note-danger mt-4">{error}</p>}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <label className={`btn ${result ? "btn-secondary" : "btn-primary"} cursor-pointer ${busy ? "opacity-60" : ""}`}>
                  <input ref={input} type="file" accept=".csv,.txt,.tsv,text/csv" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files)} />
                  <Icon name="upload" size={15} /> {busy && !result ? t("docs.uploading") : result ? t("statement.another") : t("statement.choose")}
                </label>
                {ok.length > 0 && (
                  <button type="button" disabled={busy || picked.size === 0} onClick={confirm} className="btn btn-primary">
                    <Icon name="check" size={15} /> {t.plural("statement.confirmN", picked.size)}
                  </button>
                )}
              </div>
              <p className="mt-4 flex gap-2 text-xs text-[var(--muted)]"><Icon name="lock" size={13} className="mt-px" /> {t("statement.privacy")}</p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
