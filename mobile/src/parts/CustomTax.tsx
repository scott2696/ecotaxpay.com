import type { CustomTax } from "@/lib/custom";
import { useI18n } from "~/i18n";
import { Check, Input, Muted, Select, Txt } from "~/ui";
import { CurrencyPick } from "./CurrencyPick";

export type CustomTaxForm = { countryName: string; placeName: string; taxName: string; currency: string; basis: CustomTax["basis"]; rate: string; percent: string; minTaxableAge: string; capType: "none" | "nights" | "amount"; maxNights: string; capAmount: string };
const cents = (n?: number) => (n ? (n / 100).toFixed(2) : "");
export const toForm = (t?: CustomTax): CustomTaxForm => ({
  countryName: t?.countryName ?? "", placeName: t?.placeName ?? "", taxName: t?.taxName ?? "Tourist Tax", currency: t?.currency ?? "EUR", basis: t?.basis ?? "person_night",
  rate: cents(t?.rateCents), percent: t?.percent ? String(t.percent) : "", minTaxableAge: t?.minTaxableAge ? String(t.minTaxableAge) : "",
  capType: t?.capPerPersonCents ? "amount" : t?.maxNights ? "nights" : "none", maxNights: t?.maxNights ? String(t.maxNights) : "", capAmount: cents(t?.capPerPersonCents),
});
/** What the server reads: numbers with a dot, whatever the phone's keyboard types. */
export const forServer = (f: CustomTaxForm) => ({ ...f, rate: f.rate.replace(",", "."), percent: f.percent.replace(",", "."), capAmount: f.capAmount.replace(",", ".") });

/** "My destination isn't listed": the host enters their local tax. */
export function CustomTaxFields({ value: v, onChange }: { value: CustomTaxForm; onChange: (v: CustomTaxForm) => void }) {
  const { t } = useI18n();
  const set = (patch: Partial<CustomTaxForm>) => onChange({ ...v, ...patch });
  const caps = [
    ["none", t("ct.cap.none"), t("ct.cap.noneHint")], ["nights", t("ct.cap.nights"), t("ct.cap.nightsHint")],
    ...(v.basis === "person_night" ? [["amount", t("ct.cap.amount"), t("ct.cap.amountHint")]] : []),
  ] as [CustomTaxForm["capType"], string, string][];
  return (
    <>
      <Muted>{t("ct.intro")}</Muted>
      <Input label={t("pf.country")} value={v.countryName} onChangeText={(x) => set({ countryName: x })} placeholder={t("ct.countryPh")} />
      <Input label={t("ct.city")} value={v.placeName} onChangeText={(x) => set({ placeName: x })} placeholder={t("ct.cityPh")} />
      <Input label={t("ct.taxName")} value={v.taxName} onChangeText={(x) => set({ taxName: x })} placeholder={t("ct.taxNamePh")} />
      <CurrencyPick label={t("ct.currency")} value={v.currency} onChange={(x) => set({ currency: x })} />
      <Select label={t("ct.how")} value={v.basis} options={[{ value: "person_night", label: t("ct.basis.person") }, { value: "unit_night", label: t("ct.basis.unit") }, { value: "percent", label: t("ct.basis.percent") }]} onChange={(basis) => set({ basis, capType: basis !== "person_night" && v.capType === "amount" ? "none" : v.capType })} />
      {v.basis === "percent" ? <Input label={`${t("ct.percent")} (%)`} value={v.percent} onChangeText={(x) => set({ percent: x })} keyboardType="decimal-pad" placeholder="5" />
        : <Input label={t("ct.amount", { currency: v.currency })} value={v.rate} onChangeText={(x) => set({ rate: x })} keyboardType="decimal-pad" placeholder="2.50" />}
      {v.basis === "person_night" && <Input label={t("ct.freeUnder")} value={v.minTaxableAge} onChangeText={(x) => set({ minTaxableAge: x })} keyboardType="number-pad" placeholder={t("ct.freeUnderPh")} />}
      <Txt size="small" weight="medium">{t("ct.capped")}</Txt>
      {caps.map(([id, label, sub]) => <Check key={id} radio on={v.capType === id} label={label} sub={sub} onPress={() => set({ capType: id })} />)}
      {v.capType === "nights" && <Input value={v.maxNights} onChangeText={(x) => set({ maxNights: x })} keyboardType="number-pad" placeholder={t("ct.maxNightsPh")} accessibilityLabel={t("ct.cap.nights")} />}
      {v.capType === "amount" && <Input value={v.capAmount} onChangeText={(x) => set({ capAmount: x })} keyboardType="decimal-pad" placeholder={t("ct.capAmountPh", { currency: v.currency })} accessibilityLabel={t("ct.cap.amount")} />}
    </>
  );
}
