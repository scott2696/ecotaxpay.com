// The card brands and wallets a host can say they accept. Shared by the website and the phone app.
export type CardBrand = "visa" | "mastercard" | "amex" | "maestro" | "applepay" | "googlepay";
export const CARD_BRANDS: CardBrand[] = ["visa", "mastercard", "amex", "maestro", "applepay", "googlepay"];
export const BRAND_NAMES: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  maestro: "Maestro",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
};
