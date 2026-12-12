"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";

/**
 * "Save your arrival guide": guests often arrive with no signal or Wi-Fi, so they're asked to keep the
 * guide on their phone. Download the PDF, or on phones share it straight to Files, WhatsApp, notes, etc.
 */
export default function SaveGuide({ id, fileName, title, email }: { id: string; fileName: string; title: string; email?: string }) {
  const t = useT();
  const href = `/api/p/${id}/guide`;
  const [canShare, setCanShare] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "copied">("idle");

  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  async function share() {
    setState("busy");
    try {
      // Share the PDF itself where the phone supports files (iOS, Android); otherwise the guide's link.
      const blob = await (await fetch(href)).blob();
      const file = new File([blob], fileName, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title });
      else await navigator.share({ title, url: location.href.split("?")[0] });
      setState("idle");
    } catch {
      setState("idle"); // cancelled
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href.split("?")[0]);
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    } catch {}
  }

  return (
    <section className="panel panel-pad border-[var(--accent)]/40">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon name="download" size={18} /> {t("saveGuide.title")}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{t("saveGuide.text")}</p>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <a href={href} download={fileName} className="btn btn-primary btn-lg">
          <Icon name="file" size={17} /> {t("saveGuide.download")}
        </a>
        {canShare ? (
          <button type="button" onClick={share} disabled={state === "busy"} className="btn btn-secondary btn-lg">
            <Icon name="upload" size={17} /> {t("saveGuide.share")}
          </button>
        ) : (
          <button type="button" onClick={copy} className="btn btn-secondary btn-lg">
            <Icon name={state === "copied" ? "check" : "copy"} size={17} /> {state === "copied" ? t("saveGuide.copied") : t("saveGuide.copy")}
          </button>
        )}
      </div>
      {email && <p className="mt-3 text-xs text-[var(--muted)]">{t("saveGuide.emailed", { email })}</p>}
    </section>
  );
}
