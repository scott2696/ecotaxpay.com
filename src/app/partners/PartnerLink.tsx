"use client";
import { useState } from "react";
import { partnerSlug } from "@/lib/partnerSlug";

/** Type a business name → that partner's sign-up link (…/register?from=partner-<name>). */
export default function PartnerLink({ base, label, placeholder, copy, copied }: { base: string; label: string; placeholder: string; copy: string; copied: string }) {
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const slug = partnerSlug(name);
  const link = slug.length >= 2 ? `${base}${slug}` : "";
  return (
    <div className="mt-4 space-y-3">
      <label className="block text-sm font-medium">
        {label}
        <input className="input mt-1 w-full" value={name} placeholder={placeholder} maxLength={60} onChange={(e) => { setName(e.target.value); setDone(false); }} />
      </label>
      {link && (
        <div className="flex flex-wrap items-center gap-2">
          <code className="break-all rounded-lg border border-[var(--line)] px-3 py-2 text-sm">{link}</code>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigator.clipboard.writeText(link).then(() => setDone(true))}>{done ? copied : copy}</button>
        </div>
      )}
    </div>
  );
}
