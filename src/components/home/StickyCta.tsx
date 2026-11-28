"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Phones: a call to action pinned to the bottom once the hero has scrolled away (hidden near the end of the page). */
export default function StickyCta({ href, label, note }: { href: string; label: string; note: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 900;
      setShow(window.scrollY > window.innerHeight * 0.8 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[rgba(8,8,10,0.9)] px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <Link href={href} tabIndex={show ? 0 : -1} className="btn-silver flex h-12 w-full justify-center text-[15px]">{label}</Link>
      <p className="mt-1.5 text-center text-[11px] text-[var(--muted)]">{note}</p>
    </div>
  );
}
