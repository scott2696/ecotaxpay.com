// Structured data for the two kinds of plan (homepage and /property-managers).
import { site } from "./config";
import { PARTNER_TRIAL_DAYS } from "./partners";
import { HOST_PROPERTY_LIMIT, MANAGER_PLAN, TRIAL_DAYS } from "./pricing";
import { appHref } from "./urls";

const common = {
  "@type": "Offer",
  priceCurrency: "EUR",
  availability: "https://schema.org/InStock",
  category: "subscription",
  seller: { "@id": `${site.baseUrl}/#organization` },
};
const perMonth = { "@type": "UnitPriceSpecification", priceCurrency: "EUR", billingDuration: "P1M" };

export const hostOffer = () => ({
  ...common,
  "@id": `${site.baseUrl}/#offer-host`,
  name: "Host plan",
  url: appHref("/register"),
  price: "3.00",
  description: `${TRIAL_DAYS}-day free trial, then €3 a month (or 3, 6 or 12 months at once) for up to ${HOST_PROPERTY_LIMIT} properties with unlimited rooms. Card verified at sign-up; cancel before the trial ends and nothing is charged.`,
  priceSpecification: { ...perMonth, price: "3.00", unitText: "MONTH", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" } },
});

export const managerOffer = () => {
  const price = MANAGER_PLAN.eurPerProperty.toFixed(2);
  return {
    ...common,
    "@id": `${site.baseUrl}/#offer-manager`,
    name: "Property manager plan",
    url: `${site.baseUrl}/property-managers/`,
    price,
    description: `€${price} per property, per month, from ${MANAGER_PLAN.min} properties, with unlimited rooms in each. ${PARTNER_TRIAL_DAYS}-day free trial from the property manager page; cancel before it ends and nothing is charged.`,
    eligibleQuantity: { "@type": "QuantitativeValue", minValue: MANAGER_PLAN.min, unitText: "property" },
    priceSpecification: { ...perMonth, price, unitText: "property per month", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "property" } },
  };
};
