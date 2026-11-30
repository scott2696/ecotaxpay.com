// Browser-safe: used by the partner link maker on /partners.
/** A partner's sign-up path for a name ("Rome B&B Services" → "/register?from=partner-rome-bb-services"). */
export function partnerSlug(name: string): string {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
}
