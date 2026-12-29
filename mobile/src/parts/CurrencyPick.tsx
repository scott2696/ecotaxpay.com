import { ALL_CURRENCIES, POPULAR_CURRENCIES } from "@/lib/currencies";
import { useI18n } from "~/i18n";
import { Select } from "~/ui";

const popular = new Set<string>(POPULAR_CURRENCIES);
const list = [...POPULAR_CURRENCIES, ...ALL_CURRENCIES.filter((c) => !popular.has(c))];
/** What is written around the number ("€", "euros"). iPhones can't split a formatted amount any other way. */
const around = (formatted: string) => formatted.replace(/[\d.,\s]/g, " ").trim().replace(/\s+/g, " ");
/** The currency's name in the host's language ("Euro"), where the phone knows it. */
function nameOf(code: string, locale: string) {
  try {
    const name = around(new Intl.NumberFormat(locale, { style: "currency", currency: code, currencyDisplay: "name" }).format(2));
    return name && name !== code ? `${code} · ${name}` : code;
  } catch {
    return code;
  }
}
export function CurrencyPick({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const { t, locale } = useI18n();
  return <Select label={label ?? t("quick.currency")} value={value} options={list.map((c) => ({ value: c, label: nameOf(c, locale) }))} onChange={onChange} />;
}
export function currencySign(code: string) {
  try {
    return around(new Intl.NumberFormat("en-GB", { style: "currency", currency: code }).format(0)) || code;
  } catch {
    return code;
  }
}
