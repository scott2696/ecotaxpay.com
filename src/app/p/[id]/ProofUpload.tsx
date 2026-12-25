"use client";

import Icon from "@/components/Icon";
import { useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";
import type { DocItem } from "./DocumentUpload";

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/**
 * Optional: the guest adds their payment confirmation (bank-transfer receipt, app screenshot or PDF)
 * so the host can match the money and confirm faster. Only the host can open the files.
 */
/** `ask`: shown right after the guest taps "I've paid", asking for the receipt (not marked optional). */
export default function ProofUpload({ paymentId, initial, compact = false, ask = false }: { paymentId: string; initial: DocItem[]; compact?: boolean; ask?: boolean }) {
  const t = useT();
  const [files, setFiles] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of Array.from(list)) {
        const body = new FormData();
        body.append("file", file);
        const res = await apiFetch(`/api/p/${paymentId}/proof`, { method: "POST", body });
        const data = await res.json();
        if (!res.ok) throw new Error(`${file.name}: ${data.error}`);
        setFiles(data.proofs);
        setAdded(true);
      }
    } catch (e) {
      setError(e instanceof Error && e.message ? errorText(e, t) : t("docs.uploadFailed"));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove(id: string) {
    const res = await apiFetch(`/api/p/${paymentId}/proof?doc=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) setFiles(data.proofs);
    else setError(errorText(new Error(data.error), t));
  }

  return (
    <div className={compact ? "" : "rounded-xl border border-[var(--line)] p-4"}>
      <div className="flex items-center gap-2 text-sm font-medium">
        <Icon name="paperclip" size={14} /> {t(ask ? "proof.askTitle" : "proof.title")} {!ask && <span className="font-normal text-[var(--muted)]">{t("common.optional")}</span>}
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">{t(ask ? "proof.askHint" : "proof.hint")}</p>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 rounded-lg bg-[var(--soft)] px-3 py-2 text-sm">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate"><Icon name="check" size={13} /> {d.fileName} <span className="text-[var(--muted)]">· {kb(d.size)}</span></span>
              <button type="button" onClick={() => remove(d.id)} className="shrink-0 text-xs text-[var(--muted)] underline">
                {t("common.remove")}
              </button>
            </li>
          ))}
        </ul>
      )}
      {added && <p className="mt-2 text-xs text-emerald-300">{t("proof.sent")}</p>}

      {files.length < 3 && (
        <label className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[var(--line)] px-4 py-3 text-sm font-medium hover:border-[var(--accent)] ${busy ? "opacity-60" : ""}`}>
          <input
            ref={input}
            type="file"
            className="sr-only"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
            multiple
            disabled={busy}
            onChange={(e) => upload(e.target.files)}
          />
          {busy ? t("docs.uploading") : files.length ? t("proof.addAnother") : t("proof.choose")}
        </label>
      )}
      {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
