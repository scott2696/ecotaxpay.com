"use client";

import { useT } from "@/i18n/client";
import { BookingIcon } from "./BrandIcons";

/** What the host approves in Booking.com's Extranet; payment links live on this domain. */
const DOMAIN = "app.ecotaxpay.com";

/** Booking.com replaces links the host hasn't approved with "[Link was removed]": how to approve ours, once. */
export default function BookingLinkNote({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <details className={`panel-inset p-4 text-sm ${className}`}>
      <summary className="cursor-pointer font-medium">
        <span className="mx-1.5 inline-block align-[-3px]"><BookingIcon size={16} /></span>{t("bkl.title")}
      </summary>
      <p className="mt-3 text-[var(--muted)]">{t("bkl.why")}</p>
      <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-[var(--muted)]">
        <li>{t("bkl.1")}</li>
        <li>{t("bkl.2", { domain: DOMAIN })}</li>
        <li>{t("bkl.3")}</li>
      </ol>
      <p className="mt-3 text-xs text-[var(--muted)]">{t("bkl.tax")}</p>
    </details>
  );
}
