"use client";

import { useEffect } from "react";
import { adSource, signupFromWith } from "@/lib/adSource";

const KEY = "etp_from";
// Logged-in and guest pages use ?from= for other things (date filters, copying a property).
const SKIP = /^\/(host|admin|api|g|pay|embed)(\/|$)/;

/**
 * Remembers where a visitor came from (an ad's ?from= / utm_ / gclid) for this browser tab only
 * (sessionStorage, no cookie, nothing sent anywhere), and adds it to "Sign up" links they click, so
 * the sign-up is credited to the ad even when it landed on another page first.
 */
export default function AdSource() {
  useEffect(() => {
    if (SKIP.test(location.pathname)) return;
    try {
      const found = adSource(new URLSearchParams(location.search));
      if (found) sessionStorage.setItem(KEY, found);
    } catch {}
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      let source: string | null = null;
      try {
        source = sessionStorage.getItem(KEY);
      } catch {}
      if (!source) return;
      const url = new URL(a.href, location.href);
      if (!url.pathname.endsWith("/register")) return;
      const from = signupFromWith(url.searchParams.get("from"), source);
      if (!from || from === url.searchParams.get("from")) return;
      url.searchParams.set("from", from);
      a.href = url.toString();
      // In-app links (Next.js) navigate to their own stored href, so go to the new one ourselves.
      if (url.origin === location.origin && !a.target && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && e.button === 0) {
        e.preventDefault();
        location.assign(url.toString());
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
