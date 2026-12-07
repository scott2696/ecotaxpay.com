"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";
import { loadChat, saveConsent } from "@/components/CookieConsent";

type Tawk = { maximize?: () => void; onLoad?: () => void };

/**
 * "Chat with support" for hosts. Opens the tawk.to chat, loading it first if the host never accepted
 * the chat cookies (asking for the chat is their consent). If tawk.to can't load, usually because an
 * ad blocker blocks it, the support email is shown instead so the host is never left without help.
 */
export default function SupportChat({ email, className = "" }: { email: string; className?: string }) {
  const t = useT();
  const [state, setState] = useState<"idle" | "loading" | "blocked">("idle");

  function open() {
    const w = window as unknown as { Tawk_API?: Tawk };
    if (w.Tawk_API?.maximize) return w.Tawk_API.maximize();
    setState("loading");
    const blocked = () => setState("blocked");
    const timer = setTimeout(blocked, 8000);
    w.Tawk_API ??= {};
    w.Tawk_API.onLoad = () => {
      clearTimeout(timer);
      setState("idle");
      w.Tawk_API?.maximize?.();
    };
    saveConsent("all");
    loadChat(() => {
      clearTimeout(timer);
      blocked();
    });
  }

  return (
    <div className={className}>
      <button type="button" onClick={open} disabled={state === "loading"} title={t("support.cookieNote")} className="btn btn-secondary btn-sm w-full">
        <Icon name="mail" size={15} /> {state === "loading" ? t("support.opening") : t("support.chat")}
      </button>
      {state === "blocked" ? (
        <p role="status" className="mt-2 text-xs leading-snug text-[var(--muted)]">
          {t("support.blocked")}{" "}
          <a href={`mailto:${email}`} className="font-medium text-[var(--ink)] underline">{email}</a>
        </p>
      ) : null}
    </div>
  );
}
