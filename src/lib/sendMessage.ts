// The message a host sends with a payment link, in the guest's language. Shared by the website and the phone app.
export type MessageTemplate = { message: string; /** The guest enters the party size, so the amount isn't known yet. */ messageNoAmount?: string; subject: string; quickMessage: string; quickMessageAnon: string; defaultTax: string; host?: string };
export type MessageData = { url: string; guestName: string; amount: string; taxName: string; checkIn: string; checkOut: string; propertyName: string; quick?: boolean };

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
    message: fill(d.quick ? (first ? tpl.quickMessage : tpl.quickMessageAnon) : (!d.amount && tpl.messageNoAmount) || tpl.message),
  };
}
