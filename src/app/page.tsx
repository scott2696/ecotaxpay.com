import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { hostOffer, managerOffer } from "@/lib/offers";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/home/Hero";
import { CtaBand, registerHref } from "@/components/cta/Cta";
import { AfterPayment, FAQ_IDS, Faq, Features, FinalCta, Global, Pricing } from "@/components/home/Sections";
import PromoVideo from "@/components/home/PromoVideo";
import { promoVideoSchema } from "@/lib/promoVideo";
import Showcase from "@/components/home/Showcase";
import { Accuracy, Audience, Comparison, DestinationCards, Problem } from "@/components/home/MoreSections";
import StickyCta from "@/components/home/StickyCta";
import { Malta2027, MaltaAudience, MaltaCalculator, MaltaComparison, MaltaCompliance, maltaCopyFor, MaltaFacts, MaltaFaq, MaltaGuests, MaltaProblem, MaltaTrust } from "@/components/home/Malta";
import { isMaltaHome } from "@/lib/maltaHome";
import { DESTINATIONS } from "@/lib/destinations";
import type { MessageKey } from "@/i18n/messages/en";
import { getI18n } from "@/i18n/server";
import { currentHost } from "@/lib/auth";
import { demoCard } from "@/lib/demoQuote";
import { visitorCountry } from "@/lib/geo";
import { site } from "@/lib/config";
import { HOME_UPDATED, graph, LANGUAGES, pageMeta, pageSchema, siteSchema } from "@/lib/seo";
import { PLATFORMS } from "@/lib/platforms";
import { COUNTRIES } from "@/lib/taxRules";
import { appHref, publicHref } from "@/lib/urls";
import { TRIAL_DAYS, visitorPlans } from "@/lib/pricing";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale, plan } = await getI18n();
  const m = isMaltaHome(locale) ? maltaCopyFor(t, plan.label).meta : null;
  const meta = pageMeta("/", m?.title ?? t("home.metaTitle", { brand: site.name }), m?.desc ?? t("home.metaDescription"));
  return { ...meta, openGraph: { ...meta.openGraph, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] } };
}

export default async function Home() {
  const host = await currentHost();
  const { t, locale, plan } = await getI18n();
  // Sample stay for the visitor's country (?country=ES previews another one).
  // English and Maltese homepages are Malta-first (approved blueprint, 29 Nov 2026); the others stay Europe-first.
  const malta = isMaltaHome(locale) ? maltaCopyFor(t, plan.label) : null;
  const card = demoCard(malta ? "MT" : await visitorCountry(), t);
  const k = (key: string) => t(key as MessageKey);
  const primary = host ? { href: appHref("/host"), label: t("home.toDashboard") } : { href: appHref("/register"), label: t("home.start") };

  // Product + FAQ structured data (the FAQ text matches what's shown on the page).
  const faqText = (id: string) => (id === "cancel" ? [1, 2, 3].map((n) => k(`cancel.step${n}`).replace(/\*\*/g, "")).join(" ") : t(`home.faq.${id}.a` as MessageKey, { count: DESTINATIONS.length }));
  const schema = graph(siteSchema(), pageSchema("WebPage", "/", malta?.meta.title ?? t("home.metaTitle", { brand: site.name }), malta?.meta.desc ?? t("home.metaDescription"), locale, HOME_UPDATED), [
    {
      "@type": "SoftwareApplication",
      "@id": `${site.baseUrl}/#app`,
      name: site.name,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Tourist tax collection for holiday rentals",
      operatingSystem: "Web browser (desktop and mobile)",
      description: malta?.meta.desc ?? t("home.metaDescription"),
      url: site.baseUrl,
      image: `${site.baseUrl}/media/og.jpg`,
      screenshot: `${site.baseUrl}/media/og.jpg`,
      inLanguage: LANGUAGES,
      audience: { "@type": "BusinessAudience", audienceType: "Holiday-rental hosts, B&Bs, guest houses and property managers" },
      areaServed: [...COUNTRIES.map((c) => ({ "@type": "Country", name: c.name })), { "@type": "Place", name: "Worldwide (custom tax rates)" }],
      featureList: [
        `Automatic tourist / eco tax calculation for ${COUNTRIES.length} countries, or a custom rate anywhere`,
        "Payment links in any of 156 currencies, with each currency's own decimals",
        "Personal payment links for guests in their own language",
        "Guests pay the host directly: Visa, Mastercard, Amex, Apple Pay, Google Pay (via the host's card link, e.g. Stripe or SumUp), bank transfer, Revolut, PayPal, Wise, Bizum, MB WAY, Satispay, TWINT, Wero",
        "The guest uploads their payment receipt on the payment page, then says they have paid; the host is notified, sees where the money was sent, and confirms",
        "Receipt and arrival guide go to the guest only after the host confirms, and the host can send them again by email, WhatsApp or link",
        `Calendar sync with ${PLATFORMS.length - 1}+ platforms: Airbnb, Booking.com, Vrbo, Misterb&b, Expedia, Agoda, channel managers and any iCal link`,
        "Several properties: switch between them, or see upcoming guests and payments for all of them together",
        "Hotels, hostels and B&Bs: unlimited rooms inside each property",
        "Synced bookings are kept until the host removes them, with restore",
        "Numbered PDF receipts by email and WhatsApp",
        "Hostaway, Guesty and Beds24 connections: bookings arrive with the number of adults and children",
        "Automatic payment links for hosts with a connected property management system: sent a chosen number of days before arrival, with a ready-made message or the host's own",
        "Guest documents (passport / ID) per property: not asked, optional or required",
        "Private arrival guide once the host confirms payment, also as a PDF to download, share or keep from the email, for arrivals with no signal or Wi-Fi",
        "Stays by period and CSV export for accountants, with each property's licence / registration numbers",
        "Licence and registration numbers per property, several per property where needed (e.g. MTA licence, Italian CIN and CIR, Spanish tourist licence and Registro Único, Greek AMA), with country-specific guidance for 13 countries",
        "Works on phones and desktops",
        "Live chat support from the host dashboard, with an email fallback if the chat is blocked",
        `${TRIAL_DAYS}-day free trial: the card is verified by Stripe at sign-up and nothing is charged until the trial ends`,
      ],
      offers: [hostOffer(), managerOffer()],
      publisher: { "@id": `${site.baseUrl}/#organization` },
    },
    promoVideoSchema(),
    {
      "@type": "FAQPage",
      mainEntity: malta
        ? malta.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
        : FAQ_IDS.map((id) => ({ "@type": "Question", name: k(`home.faq.${id}.q`), acceptedAnswer: { "@type": "Answer", text: faqText(id) } })),
    },
  ]);

  const faqCta = (
    <CtaBand
      eyebrow={t("cta.eyebrow")}
      title={t("faq.cta.title")}
      body={t("faq.cta.body")}
      chips={[t("cta.chip.exact"), t("cta.chip.direct"), t("cta.chip.langs"), t("cta.chip.receipt")]}
      primary={{ label: t("home.start"), href: registerHref("home-faq") }}
      secondary={{ label: t("home.how"), href: "#how" }}
      note={t("gate.trialNote")}
    />
  );

  return (
    <div className="bg-[var(--bg)]">
      <JsonLd data={schema} />
      <SiteHeader />
      {malta ? (
        <main>
          <Hero card={card} copy={{ ...malta.hero, secondary: { label: malta.hero.secondary, href: "#after-title" } }} />
          <Showcase demo={card} title={[malta.how.title1, malta.how.title2]} />
          <PromoVideo href={host ? primary.href : registerHref("home-video")} />
          <DestinationCards t={t} title={malta.beyond.title} body={malta.beyond.body} />
          <MaltaFacts c={malta} />
          <MaltaProblem c={malta} />
          <AfterPayment t={t} demo={card} title={[malta.sees.title1, malta.sees.title2]} />
          <MaltaCalculator c={malta} t={t} />
          <Malta2027 c={malta} />
          <MaltaAudience c={malta} t={t} />
          <Features t={t} demo={card} title={[malta.features.title1, malta.features.title2]} />
          <MaltaComparison c={malta} />
          <Pricing t={t} href={primary.href} cta={primary.label} plan={plan} plans={await visitorPlans(locale)} title={[malta.pricing.title1, malta.pricing.title2]} />
          <MaltaCompliance c={malta} lang={locale === "mt" ? "mt" : "en"} />
          <MaltaTrust c={malta} />
          <MaltaGuests c={malta} />
          <MaltaFaq c={malta} t={t} cta={faqCta} />
          <FinalCta t={t} href={primary.href} cta={primary.label} copy={malta.final} />
        </main>
      ) : (
        <main>
          <Hero card={card} />
          <Showcase demo={card} />
          <PromoVideo href={host ? primary.href : registerHref("home-video")} />
          <Problem t={t} />
          <AfterPayment t={t} demo={card} />
          <Accuracy t={t} />
          <DestinationCards t={t} />
          <Features t={t} demo={card} />
          <Audience t={t} />
          <Comparison t={t} price={plan.label} />
          <Global t={t} />
          <Pricing t={t} href={primary.href} cta={primary.label} plan={plan} plans={await visitorPlans(locale)} />
          <Faq
            t={t}
            count={DESTINATIONS.length}
            contactHref={publicHref("/contact")}
            cta={faqCta}
          />
          <FinalCta t={t} href={primary.href} cta={primary.label} />
        </main>
      )}
      {!host && <StickyCta href={primary.href} label={primary.label} note={t("gate.trialNote")} />}
      <SiteFooter />
    </div>
  );
}
