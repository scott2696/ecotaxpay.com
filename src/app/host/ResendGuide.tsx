"use client";

import { useActionState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";
import { resendGuide } from "./actions";
import CopyLink from "./CopyLink";

/** After the host confirmed: send the receipt and arrival guide again by email, WhatsApp or a copied link. */
export default function ResendGuide({ id, email, phone, text, guide, sent }: { id: string; email: string; phone?: string; text: string; guide: boolean; sent: boolean }) {
  const t = useT();
  const [result, action, busy] = useActionState(resendGuide.bind(null, id), null);
  const label = t(guide ? (sent ? "resend.guideAgain" : "resend.guide") : sent ? "resend.receiptAgain" : "resend.receipt");
  return (
    <details className="group open:order-last open:w-full">
      <summary className="btn btn-secondary btn-sm list-none whitespace-nowrap [&::-webkit-details-marker]:hidden" title={label} aria-label={label}>
        <Icon name="mail" size={14} /> {t(sent ? "resend.shortAgain" : "resend.short")}
      </summary>
      <div className="dialog ms-auto mt-2 w-80 max-w-full whitespace-normal p-4 text-start text-sm">
        <p className="font-medium">{t(guide ? "resend.title" : "resend.titleReceipt")}</p>
        <form action={action} className="mt-3 space-y-2">
          <label className="block text-xs text-[var(--muted)]" htmlFor={`resend-${id}`}>{t("resend.email")}</label>
          <input id={`resend-${id}`} name="email" type="email" required maxLength={200} defaultValue={email} key={email} className="input h-9 text-sm" />
          <button disabled={busy} className="btn btn-primary btn-sm w-full"><Icon name="mail" size={14} /> {t(busy ? "resend.sending" : "resend.send")}</button>
        </form>
        <div aria-live="polite">
          {result?.ok && <p className="mt-2 text-xs text-emerald-300">{t("resend.done", { email: result.ok })}</p>}
          {result?.error && <p className="mt-2 text-xs text-amber-200">{t(`resend.error.${result.error}`)}</p>}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--line)] pt-3">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => window.open(`https://wa.me/${phone ?? ""}?text=${encodeURIComponent(`${text} ${window.location.origin}/p/${id}`)}`, "_blank", "noopener")}
          >
            {t("resend.whatsapp")}
          </button>
          <CopyLink path={`/p/${id}`} />
        </div>
      </div>
    </details>
  );
}
