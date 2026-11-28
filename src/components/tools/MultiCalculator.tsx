"use client";

import { useEffect, useState } from "react";
import DestinationCalculator from "@/app/destinations/DestinationCalculator";
import { useT } from "@/i18n/client";

export type CalcDest = { slug: string; name: string; flag: string; regionId: string; currency: string; taxName: string; types: { id: string; label: string; percent: boolean }[] };

/** Pick any destination, then the same calculator as on the destination pages. `?d=<slug>` preselects one. */
export default function MultiCalculator({ dests, ctaHref, initial }: { dests: CalcDest[]; ctaHref?: string; initial?: string }) {
  const t = useT();
  const [slug, setSlug] = useState(initial ?? dests[0].slug);
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("d");
    if (d && dests.some((x) => x.slug === d)) setSlug(d);
  }, [dests]);
  const dest = dests.find((d) => d.slug === slug) ?? dests[0];
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{t("tool.chooseDest")}</span>
        <select className="input h-12 text-base" value={slug} onChange={(e) => setSlug(e.target.value)}>
          {dests.map((d) => <option key={d.slug} value={d.slug}>{d.flag} {d.name} · {d.taxName}</option>)}
        </select>
      </label>
      <div className="mt-5">
        <DestinationCalculator key={dest.slug} regionId={dest.regionId} currency={dest.currency} types={dest.types} ctaHref={ctaHref} />
      </div>
    </div>
  );
}
