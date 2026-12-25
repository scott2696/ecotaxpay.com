"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import { apiFetch, errorText } from "@/lib/api";

/** After "I've paid": lets the guest go back to the payment step if something went wrong. */
export default function RedoPayment({ paymentId }: { paymentId: string }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function redo() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/p/${paymentId}/reported`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.reload();
    } catch (e) {
      setError(errorText(e, t));
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--line)] p-4">
      <div className="text-sm font-medium">{t("pay.redoTitle")}</div>
      <p className="mt-1 text-xs text-[var(--muted)]">{t("pay.redoText")}</p>
      {error && <p className="note note-danger mt-3">{error}</p>}
      <button type="button" onClick={redo} disabled={busy} className="btn btn-secondary mt-3 w-full disabled:cursor-not-allowed">
        {busy ? t("pay.sending") : t("pay.redoButton")}
      </button>
    </div>
  );
}
