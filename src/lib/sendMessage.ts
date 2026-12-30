// The message a host sends with a payment link, in the guest's language. Shared by the website and the phone app.
export type MessageTemplate = { message: string; /** The guest enters the party size, so the amount isn't known yet. */ messageNoAmount?: string; subject: string; quickMessage: string; quickMessageAnon: string; defaultTax: string; host?: string; /** For Airbnb guests: a reminder without any link. */ airbnbMessage?: string };
export type MessageData = { url: string; guestName: string; amount: string; taxName: string; checkIn: string; checkOut: string; propertyName: string; quick?: boolean; airbnb?: boolean };

export function guestMessage(tpl: MessageTemplate, lang: string, d: MessageData): { subject: string; message: string } {
  const first = d.guestName.trim().split(/\s+/)[0] || "";
  const fmt = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long", timeZone: "UTC" });
  const tax = d.taxName || tpl.defaultTax;
  // No name yet (e.g. a calendar booking): "Hello {name}," becomes "Hello," in every language.
  const fill = (s: string) =>
    (first ? s : s.replace(/ \{name\}/g, "")).replace(/\{(\w+)\}/g, (m, k: string) =>
      ({ name: first, property: d.propertyName, from: d.checkIn && fmt(d.checkIn), to: d.checkOut && fmt(d.checkOut), tax, amount: d.amount, url: d.url, host: tpl.host ?? "" } as Record<string, string>)[k] ?? m).replace(/\n{3,}/g, "\n\n").trim();
  return {
    subject: fill(tpl.subject).replace(/^./, (c) => c.toLocaleUpperCase()),
    message: fill(d.airbnb && tpl.airbnbMessage ? tpl.airbnbMessage : d.quick ? (first ? tpl.quickMessage : tpl.quickMessageAnon) : (!d.amount && tpl.messageNoAmount) || tpl.message),
  };
}

/** What a host can put in their own automatic message. Not the amount: it isn't always known before the guest answers. */
export const OWN_FIELDS = ["name", "property", "from", "to", "tax", "url"] as const;
export const OWN_MAX = 2000;
/** What's wrong with a host's own text, as a message key; null when it can be sent. */
export function ownTextProblem(text: string): "auto.err.link" | "auto.err.field" | "auto.err.long" | null {
  if (text.length > OWN_MAX) return "auto.err.long";
  if (!text.includes("{url}")) return "auto.err.link";
  const known = OWN_FIELDS.map((f) => `{${f}}`) as string[];
  return (text.match(/\{[^{}]*\}/g) ?? []).every((m) => known.includes(m)) ? null : "auto.err.field";
}
/** The same template with the host's own words. */
export const withOwnText = (tpl: MessageTemplate, text: string): MessageTemplate => ({ ...tpl, message: text, messageNoAmount: text });
