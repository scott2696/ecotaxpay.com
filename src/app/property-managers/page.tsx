import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, TopCta } from "@/components/cta/Cta";
import PageShell from "@/components/PageShell";
import { formatPlan, HOST_PROPERTY_LIMIT, MANAGER_PLAN } from "@/lib/pricing";
import { PARTNER_TRIAL_DAYS } from "@/lib/partners";
import { site } from "@/lib/config";
import { managerOffer } from "@/lib/offers";
import { graph, pageMeta, pageSchema, siteSchema } from "@/lib/seo";
import { appHref } from "@/lib/urls";

// The property manager plan. English only: written for the Malta launch of the 2027 rates.
const PATH = "/property-managers";
const TITLE = "Tourist tax for property managers in Malta | Eco Tax Pay";
const H1 = "Collect tourist tax across every property you manage";
const DESC = "Send every guest a payment link with the right eco-tax before they arrive. Receipts and exports for each property, at €2.50 per property a month.";

/** A partner-style sign-up link, so managers get the 60-day trial and we can see they came from here. */
const SIGN_UP = appHref(`/register?from=partner-property-managers&plan=${MANAGER_PLAN.id}`);
const eur = (n: number) => formatPlan("EUR", n, "en");
const each = eur(MANAGER_PLAN.eurPerProperty);

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(PATH, TITLE, DESC);
}

const FEATURES = [
  { h: "The right amount, worked out for you", p: "Choose each property's location and type once. The tax, exemptions and caps are calculated for every stay, using the rate in force on the check-in date." },
  { h: "Switch between properties", p: "Move from one property to another from any page and see only its guests, payments and totals, or view them all together." },
  { h: "Bookings from your calendars", p: "Connect the Airbnb, Booking.com or other calendar link for each property. See every arrival in one place." },
  { h: "A link in the guest's language", p: "Send it by chat, WhatsApp or email. Guests see how the amount was calculated and can pay before they arrive." },
  { h: "A receipt for every guest", p: "When the payment is confirmed, the guest gets a numbered PDF receipt and you see the stay marked as paid." },
  { h: "Exports for each return", p: "Download stays by period, with the property and its licence number on every row. For Malta there is an export for each eco-contribution return, monthly from January 2027." },
  { h: "Add your whole list at once", p: "Import your properties from Excel, Google Sheets or a CSV file, with their licence numbers and calendar links. You check everything before it is added." },
];

const FAQ = [
  { q: "How is the price worked out?", a: `${each} per property, per month, from ${MANAGER_PLAN.min} properties. For example, 10 properties cost ${eur(10 * MANAGER_PLAN.eurPerProperty)} a month. When you take on more, add them from your dashboard and see the new price before you confirm. After the free trial, your saved card is charged for the days left until your next bill. If you have ${HOST_PROPERTY_LIMIT} properties or fewer, the €3 host plan is cheaper.` },
  { q: "Do rooms count as properties?", a: "No. Rooms inside the same hotel, hostel, guest house or home are unlimited and free on every plan. Separate apartments each count as one property." },
  { q: "Who receives the guests' money?", a: "You do. Guests pay straight into the payment methods you add to your account, and we never hold the money or take a percentage. Those payment methods apply to the whole account, so you pass on or declare the tax for each owner as you do today." },
  { q: "Do you file the eco-contribution return for me?", a: "No. You or the licence holder still file it on the official portal. Our export gives you each stay's dates, adults, chargeable nights, amount and licence number to file from." },
  { q: "Does Airbnb or Booking.com collect Malta's eco contribution?", a: "No. The operator of the accommodation collects it from guests." },
  { q: "What happens after the free trial?", a: `You add a card when you sign up, and nothing is charged for ${PARTNER_TRIAL_DAYS} days. After that the plan renews monthly until you cancel, which you can do from your Account page.` },
];

const EXAMPLES = [5, 10, 20, 30, 50];

export default function PropertyManagers() {
  const schema = graph(siteSchema(), pageSchema("WebPage", PATH, H1, DESC, "en"), [
    {
      "@type": "SoftwareApplication",
      "@id": `${site.baseUrl}/#app`, // the same product as on the homepage
      name: site.name,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Tourist tax collection for property managers",
      operatingSystem: "Web browser (desktop and mobile)",
      description: DESC,
      url: site.baseUrl,
      image: `${site.baseUrl}/media/og.jpg`,
      audience: { "@type": "BusinessAudience", audienceType: "Holiday-rental property managers" },
      featureList: FEATURES.map((f) => f.h),
      offers: managerOffer(),
      publisher: { "@id": `${site.baseUrl}/#organization` },
    },
    { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]);
  return (
    <PageShell title={H1} lead="One account for all your properties. Every guest gets a payment link with the right amount, and you get the receipts and records." schema={schema}>
      <div lang="en">
        <TopCta text={`${each} per property a month. ${PARTNER_TRIAL_DAYS} days free.`} label="Start free" href={SIGN_UP} />

        <section aria-labelledby="malta-2027">
          <h2 id="malta-2027" className="text-2xl font-semibold tracking-tight">Malta&apos;s rate rises on 1 January 2027</h2>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">
            For holiday rentals, the eco contribution goes from €1.50 to €10 per adult, per night. The most one guest pays per visit goes from €22.50 to €80.
          </p>
          <div className="mt-5 overflow-x-auto rounded-[20px] border border-[var(--line)]">
            <table className="w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-[var(--line)] text-sm text-[var(--muted)]">
                  <th scope="col" className="p-4 font-medium">Two adults staying</th>
                  <th scope="col" className="p-4 text-right font-medium">Check-in until 31 Dec 2026</th>
                  <th scope="col" className="p-4 text-right font-medium">Check-in from 1 Jan 2027</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {[3, 7, 14].map((n) => (
                  <tr key={n} className="border-b border-[var(--line)] last:border-0">
                    <th scope="row" className="p-4 font-normal">{n} nights</th>
                    <td className="p-4 text-right text-[var(--muted)]">{eur(2 * Math.min(1.5 * n, 22.5))}</td>
                    <td className="p-4 text-right font-semibold">{eur(2 * Math.min(10 * n, 80))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Source: Malta Tourism Authority, which says the amounts are provisional until the final legal text is published. Under-18s don&apos;t pay. See our <Link href="/destinations/changes" className="underline underline-offset-4">rate changelog</Link>.
          </p>
        </section>

        <section className="mt-16" aria-labelledby="features">
          <h2 id="features" className="text-2xl font-semibold tracking-tight">What you get for each property</h2>
          <dl className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.h}>
                <dt className="font-semibold">{f.h}</dt>
                <dd className="mt-1.5 leading-relaxed text-[var(--muted)]">{f.p}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="pricing" className="mt-16 scroll-mt-24" aria-labelledby="pricing-title">
          <h2 id="pricing-title" className="text-2xl font-semibold tracking-tight">{each} per property, per month</h2>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">Everything is included, with no transaction fees. The plan starts at {MANAGER_PLAN.min} properties.</p>
          <ul className="mt-5 divide-y divide-[var(--line)] rounded-[20px] border border-[var(--line)] tabular-nums">
            {EXAMPLES.map((n) => (
              <li key={n} className="flex items-center justify-between px-5 py-3.5">
                <span className="text-[var(--muted)]">{n} properties</span>
                <span className="font-semibold">{eur(n * MANAGER_PLAN.eurPerProperty)} a month</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16" aria-labelledby="questions">
          <h2 id="questions" className="text-2xl font-semibold tracking-tight">Questions from managers</h2>
          <dl className="mt-6 space-y-7">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1.5 leading-relaxed text-[var(--muted)]">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <CtaBand
          title="Start with your next arrivals"
          body="Add your properties, connect their calendars and send the first links."
          primary={{ label: `Start ${PARTNER_TRIAL_DAYS} days free`, href: SIGN_UP }}
          secondary={{ label: "Ask us a question", href: "/contact" }}
          note={`Card required, nothing charged today. Cancel before day ${PARTNER_TRIAL_DAYS} and you won't pay.`}
        />
      </div>
    </PageShell>
  );
}
