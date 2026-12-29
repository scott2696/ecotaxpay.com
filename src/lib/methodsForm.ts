// Checks everything a host types about how guests pay them. Used by the website and the phone app.
import { CARD_BRANDS } from "./cardBrands";
import { activeMethods, isWiseUrl, normalizeAccountNumber, normalizeBic, normalizeIban, normalizeIntlPhone, normalizePaypal, normalizeRevtag, normalizeRouting, normalizeSortCode, normalizeUrl, normalizeWero } from "./payMethods";
import { getHost, updateHost, type CardBrandId, type Host, type PaymentMethods, type PayMethodId } from "./store";

/** `get` returns what was typed in a field ("on" for a ticked box). `bad` lists the fields that need fixing. */
export function parsePaymentMethods(get: (field: string) => unknown): { methods: PaymentMethods } | { bad: string[] } {
  const text = (k: string, max = 200) => String(get(k) ?? "").trim().slice(0, max);
  const on = (k: string) => get(k) === "on";
  const bad: string[] = [];
  const pick = <V,>(enabled: boolean, raw: string, field: string, parse: (v: string) => V | null): V | undefined => {
    if (!enabled) return undefined;
    const v = parse(raw);
    if (v === null) bad.push(field);
    return v ?? undefined;
  };

  // Bank transfer: every field is required, so transfers work from abroad (SWIFT) as well as within SEPA.
  const bankOn = on("bankOn");
  const bankType = (["iban", "uk", "us"] as const).find((v) => v === get("bankType")) ?? "iban";
  const need = (field: string, value: string) => {
    if (bankOn && !value) bad.push(field);
    return value;
  };
  const holder = need("holder", text("holder", 120));
  const holderAddress = need("holderAddress", text("holderAddress", 160));
  const bankName = need("bankName", text("bankName", 80));
  const bankAddress = need("bankAddress", text("bankAddress", 160));
  const bic = pick(bankOn, text("bic", 20), "bic", normalizeBic);
  const iban = pick(bankOn && bankType === "iban", text("iban", 50), "iban", normalizeIban);
  const sortCode = pick(bankOn && bankType === "uk", text("sortCode", 12), "sortCode", normalizeSortCode);
  const routingNumber = pick(bankOn && bankType === "us", text("routingNumber", 12), "routingNumber", normalizeRouting);
  const accountNumber = pick(bankOn && bankType !== "iban", text("accountNumber", 20), "accountNumber", (v) => normalizeAccountNumber(v, bankType === "uk" ? "uk" : "us"));
  // The BIC's country (letters 5–6) must match the IBAN's, or the transfer will bounce.
  if (iban && bic && iban.slice(0, 2) !== bic.slice(4, 6)) bad.push("bic");
  const linkUrl = pick(on("linkOn"), text("linkUrl", 300), "linkUrl", (v) => normalizeUrl(v));
  const cardUrl = pick(on("cardOn"), text("cardUrl", 300), "cardUrl", (v) => normalizeUrl(v));
  const brands = (prefix: string): CardBrandId[] => CARD_BRANDS.filter((b) => on(`${prefix}_${b}`));
  // Every field is checked before anything is saved (a wrong entry must never be dropped silently).
  const revolut = pick(on("revolutOn"), text("revolut", 60), "revolut", normalizeRevtag);
  const paypal = pick(on("paypalOn"), text("paypal", 80), "paypal", normalizePaypal);
  const wise = pick(on("wiseOn"), text("wise", 200), "wise", isWiseUrl);
  const bizum = pick(on("bizumOn"), text("bizum", 30), "bizum", normalizeIntlPhone);
  const mbway = pick(on("mbwayOn"), text("mbway", 30), "mbway", normalizeIntlPhone);
  const satispay = pick(on("satispayOn"), text("satispay", 30), "satispay", normalizeIntlPhone);
  const twint = pick(on("twintOn"), text("twint", 30), "twint", normalizeIntlPhone);
  const wero = pick(on("weroOn"), text("wero", 120), "wero", normalizeWero);

  if (bad.length) return { bad }; // nothing is saved, and the form keeps what was typed
  return {
    methods: {
      card: cardUrl ? { url: cardUrl, provider: text("cardProvider", 40) || undefined, brands: brands("card") } : undefined,
      bank: bankOn
        ? { holder, holderAddress, accountType: bankType, iban, sortCode, routingNumber, accountNumber, bic, bankName, bankAddress }
        : undefined,
      revolut,
      paypal,
      wise,
      bizum,
      mbway,
      satispay,
      twint,
      wero,
      link: linkUrl ? { url: linkUrl, label: text("linkLabel", 40) || undefined } : undefined,
      note: text("note", 500) || undefined,
    },
  };
}

/** Save them, and report which methods are now stored (read back from the saved account). */
export async function storePaymentMethods(host: Host, get: (field: string) => unknown): Promise<{ ok: true; saved: PayMethodId[] } | { ok: false; bad: string[] }> {
  const parsed = parsePaymentMethods(get);
  if ("bad" in parsed) return { ok: false, bad: parsed.bad };
  await updateHost(host.id, { paymentMethods: parsed.methods });
  return { ok: true, saved: activeMethods((await getHost(host.id))?.paymentMethods) };
}
