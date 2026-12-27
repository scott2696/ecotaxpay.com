"use client";

import Icon from "@/components/Icon";
import { useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";
import type { DocItem } from "./DocumentUpload";

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/**
 * Its own section below the payment options, before "I've paid": the guest adds their payment confirmation (bank
 * receipt, app screenshot or PDF), so it reaches the host together with "I've paid". Required:
 * the host checks it before confirming. Only the host can open the files.
 */
export default function ProofUpload({
  ref,
  paymentId,
  amount,
  files,
  missing,
  onChange,
  onBusy,
  onPick,
}: {
  ref: React.Ref<HTMLDivElement>;
  paymentId: string;
  amount: string;
  files: DocItem[];
  /** The guest tapped "I've paid" without a receipt. */
  missing: boolean;
  onChange: (files: DocItem[]) => void;
  onBusy: (busy: boolean) => void;
  onPick: () => void;
}) {
  const t = useT();
  const [busy, setBusyState] = useState(false);
  const setBusy = (b: boolean) => {
    setBusyState(b);
    onBusy(b);
  };
  const [error, setError] = useState<string | null>(null);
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
        onChange(data.proofs);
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
    if (res.ok) onChange(data.proofs);
    else setError(errorText(new Error(data.error), t));
  }

  return (
    <div ref={ref} className="panel panel-pad">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Icon name="paperclip" size={14} /> {t("proof.title")} <span className="font-normal text-red-300">{t("common.required")}</span>
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">{t("proof.hint")}</p>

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
      {files.length > 0 && <p className="mt-2 text-xs text-emerald-300">{t("proof.added", { amount })}</p>}

      {files.length < 3 && (
        <label className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed ${missing ? "border-red-300" : "border-[var(--line)]"} px-4 py-3 text-sm font-medium hover:border-[var(--accent)] ${busy ? "opacity-60" : ""}`}>
          <input
            ref={input}
            type="file"
            className="sr-only"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
            multiple
            disabled={busy}
            onClick={onPick}
            onChange={(e) => upload(e.target.files)}
          />
          {busy ? t("docs.uploading") : files.length ? t("proof.addAnother") : t("proof.choose")}
        </label>
      )}
      {missing && !error && <p role="alert" className="mt-2 text-sm text-red-300">{t("proof.needed")}</p>}
      {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
