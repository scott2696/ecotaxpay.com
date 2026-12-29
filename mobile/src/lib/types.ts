// The shapes the server sends, taken from the server's own code so the two can't disagree.
import type { HostView, PaymentDetail, PaymentView, PropertyView, StayView } from "@/lib/mobileTypes";
import type { PaymentGroup } from "@/lib/paymentFilter";
import type { PaymentMethods, PayMethodId } from "@/lib/store";
import type { Country } from "@/lib/taxRules";

export type { HostView, PaymentDetail, PaymentGroup, PaymentMethods, PaymentView, PayMethodId, PropertyView, StayView };
export type Money = { currency: string; cents: number };
export type Me = {
  host: HostView;
  hasMethods: boolean;
  toConfirm: number;
  ownProperties: number;
  properties: { id: string; name: string; room: boolean; waiting: number }[];
  site: { url: string; support: string; chat?: string };
  token?: string;
};
export type Dashboard = {
  counts: { paid: number; waiting: number; confirm: number };
  tax: Money[];
  outstanding: Money[];
  monthly: { month: string; totals: Money[] }[];
  byRegion: { name: string; cents: number; currency: string }[];
  confirm: PaymentView[];
  recent: PaymentView[];
  connected: boolean;
  stays: StayView[];
  stayCount: number;
  suggestStripe: boolean;
  malta: { periods: string[]; missing: { id: string; name: string }[] } | null;
};
export type Totals = { paid: number; waiting: number; confirm: number; refunded: number; tax: Money[] };
export type PaymentPage = { rows: PaymentView[]; page: number; pages: number; total: number; totals: Totals; byProperty: ({ id: string; name: string } & Totals)[] };
export type Stays = { connected: boolean; stays: StayView[]; removed: StayView[]; errors: { source: string; propertyName: string; text: string }[] };
export type PropertyList = { properties: PropertyView[]; used: number; limit: number | null };
export type Methods = { methods: PaymentMethods; active: PayMethodId[]; stripe: { name?: string; lastEventAt?: string; lastResult?: string } | null };
export type Rates = { countries: (Country & { label: string })[] };
