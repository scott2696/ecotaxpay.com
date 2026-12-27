// Ad / campaign attribution. Where a sign-up came from is saved as Host.signupFrom (the ?from= of
// the sign-up link). Ads may land on any page, so the source is worked out from the landing URL and
// carried to the sign-up button (see components/AdSource.tsx and app/register/page.tsx).

const clean = (s: string) => s.toLowerCase().replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/**
 * A sign-up source from a landing URL's query, or null:
 * ?from=ad-google-malta → "ad-google-malta"; ?utm_source=google&utm_campaign=malta → "utm-google-malta";
 * ?gclid=… (Google Ads auto-tagging) → "ad-google"; ?fbclid=… (any Facebook/Instagram click) → "facebook".
 */
export function adSource(q: URLSearchParams): string | null {
  const from = q.get("from");
  if (from && /^[a-z]/i.test(from)) return clean(from) || null;
  const src = q.get("utm_source");
  if (src) return clean(["utm", src, q.get("utm_campaign") ?? ""].filter(Boolean).join("-")) || null;
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) return "ad-google";
  if (q.get("fbclid")) return "facebook";
  return null;
}

/**
 * The sign-up link's ?from= once an ad source is known. The ad source wins over a page's own
 * button code (so the ad gets the credit), except partner codes, which also give the longer trial.
 */
export const signupFromWith = (linkFrom: string | null, source: string | null) =>
  !source || linkFrom?.startsWith("partner-") ? linkFrom : source;
