"use client";

import { useEffect, useState } from "react";
import { quoteProperties, type PlanQuote } from "./account/actions";

/** What changing the plan to `count` properties charges now, asked from Stripe. `ready` is false until the answer is for this number. */
export function usePlanQuote(count: number | null) {
  const [got, setGot] = useState<{ count: number; quote: PlanQuote } | null>(null);
  useEffect(() => {
    if (count === null) return;
    let live = true;
    const timer = setTimeout(async () => {
      const quote = await quoteProperties(count).catch(() => ({ error: true }) as PlanQuote);
      if (live) setGot({ count, quote });
    }, 350); // wait until they stop typing
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [count]);
  const quote = got && got.count === count ? got.quote : null;
  return { ready: !!quote && !quote.error, failed: !!quote?.error, due: quote?.due, at: quote?.at };
}
