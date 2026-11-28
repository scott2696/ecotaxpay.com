"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { useT } from "@/i18n/client";

/** A read-only value with a Copy button (e.g. a webhook address). */
export default function CopyText({ value }: { value: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <div className="mt-2 flex flex-wrap items-stretch gap-2">
      <code className="min-w-0 flex-1 break-all rounded-[var(--r-sm)] border border-[var(--line)] bg-white/[0.03] px-3 py-2 font-mono text-xs">{value}</code>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => {
          navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
      >
        <Icon name={done ? "check" : "copy"} size={14} /> {done ? t("common.copied") : t("common.copy")}
      </button>
    </div>
  );
}
