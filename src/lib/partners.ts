// Partner programme (offer A, agreed 30 Nov 2026): hosts who sign up through a partner's link
// (/register?from=partner-<name>) get a longer free trial. Partners don't get paid; the link only
// tracks which partner a host came from (Host.signupFrom) and extends the trial.
import { TRIAL_DAYS } from "./pricing";

export const PARTNER_TRIAL_DAYS = 60;

/** Sign-ups from our own /property-managers page: tracked like a partner link, but with the normal trial. */
const MANAGERS_PAGE = "property-managers";

/** "partner-rome-bnb-services" → "rome-bnb-services"; anything else → null. */
export function partnerCode(signupFrom?: string | null): string | null {
  const m = /^partner-([a-z0-9][a-z0-9-]{1,50})$/i.exec(signupFrom ?? "");
  return m ? m[1].toLowerCase() : null;
}

/** Free-trial length for a host, by where they signed up. */
export function trialDaysFor(signupFrom?: string | null): number {
  const partner = partnerCode(signupFrom);
  return partner && partner !== MANAGERS_PAGE ? PARTNER_TRIAL_DAYS : TRIAL_DAYS;
}

export { partnerSlug } from "./partnerSlug";
