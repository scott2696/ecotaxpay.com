// Malta host guides (English and Maltese only — Malta searches are in English, and the other languages would
// only duplicate them). Served at /malta/<slug>. Every fact is from an official page listed in `sources`,
// read on CHECKED. Keep amounts in sync with src/lib/taxRules.ts (mt-all).

export const GUIDE_LOCALES = ["en", "mt"] as const;
export const GUIDE_CHECKED = "2026-12-26";

export type GuideSection = { h2: string; paras?: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } };
export type Guide = {
  slug: string;
  title: string; // <title>, ≤ 62 characters with the brand
  desc: string; // meta description, ≤ 160
  h1: string;
  lead: string; // answer-first paragraph
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  cta: { title: string; body: string };
};

export const GUIDE_SLUGS = ["mta-licence", "eco-contribution-return", "airbnb-eco-tax", "booking-com-eco-tax"] as const;
export type GuideSlug = (typeof GUIDE_SLUGS)[number];

export const GUIDE_SOURCES: Record<GuideSlug, { label: string; url: string }[]> = {
  "mta-licence": [
    { label: "Malta Tourism Authority: Short-let rented accommodation", url: "https://mta.com.mt/licenses-applications/short-let-rented-accommodation/" },
    { label: "Malta Tourism Authority: Environmental contribution", url: "https://mta.com.mt/services/environmental-contribution/" },
    { label: "MTA Guidelines on the eco contribution (including the changes from 1 January 2027)", url: "https://cms.mta.com.mt/api/media/file/Eco-Contribution-Guidelines-2027.pdf" },
  ],
  "eco-contribution-return": [
    { label: "Eco Contribution Portal: How it works and deadlines", url: "https://eco-contribution.com/how-it-works" },
    { label: "MTA and MHRA: Notice to operators on the changes from 1 January 2027", url: "https://cms.mta.com.mt/api/media/file/Eco-Contribution-2027-Notice-to-Accommodation-Operators.pdf" },
    { label: "MTA Guidelines on the eco contribution (including the changes from 1 January 2027)", url: "https://cms.mta.com.mt/api/media/file/Eco-Contribution-Guidelines-2027.pdf" },
    { label: "Eco-Contribution Act (Cap. 473)", url: "https://legislation.mt/eli/cap/473/eng/pdf" },
  ],
  "airbnb-eco-tax": [
    { label: "Airbnb Help Centre: Areas where tax collection by Airbnb is available", url: "https://www.airbnb.com/help/article/2509" },
    { label: "Malta Tourism Authority: Environmental contribution", url: "https://mta.com.mt/services/environmental-contribution/" },
    { label: "MTA Guidelines on the eco contribution (including the changes from 1 January 2027)", url: "https://cms.mta.com.mt/api/media/file/Eco-Contribution-Guidelines-2027.pdf" },
  ],
  "booking-com-eco-tax": [
    { label: "Malta Tourism Authority: Environmental contribution", url: "https://mta.com.mt/services/environmental-contribution/" },
    { label: "MTA Guidelines on the eco contribution (including the changes from 1 January 2027)", url: "https://cms.mta.com.mt/api/media/file/Eco-Contribution-Guidelines-2027.pdf" },
    { label: "Eco Contribution Portal: How it works", url: "https://eco-contribution.com/how-it-works" },
  ],
};

// Quarterly up to Q4 2026, monthly from January 2027 (by the last day of the following month).
const deadlineTable = (head: string[], m: { oct: string; dec: string; jan: string; feb: string; mar: string; apr: string; may: string }, then: string[]) => ({
  head,
  rows: [
    [`Q4 2026 (${m.oct} – ${m.dec})`, `15 ${m.feb} 2027`],
    [`${m.jan} 2027`, `28 ${m.feb} 2027`],
    [`${m.feb} 2027`, `31 ${m.mar} 2027`],
    [`${m.mar} 2027`, `30 ${m.apr} 2027`],
    [`${m.apr} 2027`, `31 ${m.may} 2027`],
    then,
  ],
});

const EN: Record<GuideSlug, Guide> = {
  "mta-licence": {
    slug: "mta-licence",
    title: "MTA Licence for Short Lets in Malta (2026 Rules) | Eco Tax Pay",
    desc: "Who needs an MTA licence for a short let in Malta, what the 2026 regulations changed, the documents, timeframes, and the link to the eco contribution.",
    h1: "MTA licence for short lets in Malta: the 2026 rules",
    lead: "Any holiday let in Malta or Gozo needs a Malta Tourism Authority licence before it takes guests. Since the Tourism Accommodation Regulations, 2026 (S.L. 409.24, published 15 April 2026), operating a short let without prior MTA authorisation is expressly prohibited, and the licence holder is the person who must collect the eco contribution.",
    sections: [
      {
        h2: "Who needs an MTA licence?",
        paras: [
          "The law calls a short let \"holiday premises\": any building in which accommodation, services and amenities are provided for tourists, other than a hotel, guest house, hostel, or the ordinary residence of the owner or tenant. Apartments, studios, villas, farmhouses, terraced houses and maisonettes let to tourists all fall under it.",
          "Whether a particular set-up is exempt (for example, a room in the home you live in) depends on the facts. Ask the MTA Licensing Office (licensing.mta@visitmalta.com) before you take bookings.",
        ],
      },
      {
        h2: "What changed with the 2026 regulations",
        list: [
          "Operating a short let without prior MTA authorisation is expressly prohibited.",
          "Applications need proof of valid development permission, certification that the premises meet the approved plans, valid insurance (including common parts) and a waste management plan.",
          "A named person must be reachable 24 hours a day for complaints, and a notice outside the property must show the licence number and 24/7 contact details.",
          "In an apartment block, the building administrator must be notified once the licence is issued.",
          "Occupancy is capped at two persons per bedroom and ten per unit (unless the property has independent access from a public road); basements may not be used as bedrooms.",
          "Bookings are capped at 90 consecutive days.",
          "Operating without a valid licence brings a three-year disqualification that also attaches to the property.",
        ],
      },
      {
        h2: "Documents you need",
        list: [
          "ID card (both sides) for the applicant, designated person and operator",
          "Police conduct certificate for the applicant and operator",
          "Company or partnership documents and a resolution appointing a representative, if the applicant is a company or partnership",
          "The latest approved Planning Authority permit with drawings, the unit outlined in red (or a Pre-1968 Compliance Certificate)",
          "An architect's certificate that the premises match the permit and are fit for habitation",
          "Third-party liability insurance covering the property and common parts",
          "A waste collection management plan",
        ],
      },
      {
        h2: "How long it takes",
        paras: [
          "The MTA vets an application in about 5 days, then inspects the premises. Approval follows within 60 days of a complete application; the clock stops while you supply missing documents. If you don't answer a request within 90 days, the application is treated as withdrawn, without a refund. Fees are set in S.L. 409.05.",
        ],
      },
      {
        h2: "Your licence and the eco contribution",
        paras: [
          "The licence holder is legally responsible for collecting the eco contribution from every guest aged 18 or over and paying it over. You can let a third party collect it for you, but the responsibility stays with you. Licence holders are registered for the eco contribution automatically from MTA records, and file their returns on the official Eco Contribution Portal: every month from January 2027.",
        ],
      },
    ],
    faq: [
      { q: "Do I need an MTA licence for Airbnb in Malta?", a: "Yes. A home let to tourists on Airbnb, Booking.com or directly is holiday premises and needs an MTA licence before it takes guests. Operating without one is prohibited." },
      { q: "Are there exemptions from the MTA short-let licence?", a: "The definition of holiday premises excludes hotels, guest houses, hostels (which have their own licences) and the ordinary residence of the owner or tenant. Whether your set-up qualifies depends on the facts; confirm with the MTA Licensing Office before taking bookings." },
      { q: "How long does an MTA licence take?", a: "About 5 days for vetting, then an inspection, with a decision within 60 days of a complete application." },
      { q: "Who collects the eco contribution on a licensed short let?", a: "The licence holder. It can be collected by someone else on your behalf, but the legal responsibility stays with the licence holder." },
    ],
    cta: { title: "Licensed? Collect the eco contribution before guests arrive.", body: "Eco Tax Pay works out the eco tax for every booking, sends your guest a link in their language, and keeps a record of every stay for your monthly return." },
  },
  "eco-contribution-return": {
    slug: "eco-contribution-return",
    title: "Eco Contribution Return Malta: Deadlines & Filing | Eco Tax Pay",
    desc: "Malta's eco contribution return is monthly from January 2027. The deadlines, the last quarterly return, late penalties, nil returns and what to keep.",
    h1: "How to file and pay the eco contribution return in Malta",
    lead: "From 1 January 2027, licensed accommodation providers in Malta file an eco contribution return and pay it every month, by the last day of the following month: January's return is due by 28 February 2027. The last quarterly return, for October to December 2026, is due by 15 February 2027. Returns are filed on the official Eco Contribution Portal (eco-contribution.com), run by the MHRA on behalf of the Malta Tourism Authority.",
    sections: [
      {
        h2: "Return deadlines",
        paras: ["The Malta Tourism Authority published the monthly rule with the 2027 rates. It is based on Bill No. 15 of 2026, and different periods can still be set by regulations, so check the MTA page before your first monthly return."],
        table: deadlineTable(["Stays checking in", "File and pay by"], { oct: "October", dec: "December", jan: "January", feb: "February", mar: "March", apr: "April", may: "May" }, ["Every month after that", "The last day of the following month"]),
      },
      {
        h2: "Penalties for a late return",
        paras: ["For returns due from 1 January 2027, a late return costs €100 for the first month, €150 for the second, €200 for the third and so on, up to €2,250 per return. If the eco contribution due for the period is under €250, the penalty is at most €50. Late payment is separate: interest of 0.6% for each month or part of a month on the unpaid amount."],
      },
      {
        h2: "Where to file",
        paras: [
          "Returns for periods up to Q2 2026 go through the old Malta Tax and Customs Administration (MTCA) channel. From Q3 2026 every return goes through the Eco Contribution Portal. Properties are pre-registered from MTA records: you confirm your details when you onboard.",
          "You can file without a property management system by entering your figures or uploading a spreadsheet. Submissions and payments can be delegated to someone else, separately or together, without changing the licence holder.",
        ],
      },
      {
        h2: "What the return needs",
        list: [
          "Check-in and check-out date of each stay",
          "The number of adults (18 or over) per booking",
          "The MTA licence number of the property each guest stayed in",
          "Totals for the period: person-nights, nights of guests under 18, nights over 10 per person, chargeable nights and the amount due",
        ],
        paras: ["A stay goes in the return for the period it starts in, even if it ends in the next one. The nights are not split, and the check-in date also sets the rate and cap (except for stays invoiced to a business by 31 December 2026)."],
      },
      {
        h2: "Nil returns",
        paras: ["If the property had no short-stay bookings in a period, was let long-term, or was closed, you still file a nil return. If some nights in the period were short stays, declare those bookings."],
      },
      {
        h2: "Paying",
        paras: ["Pay in the portal or by bank transfer. One payment can cover several licences or properties using the group payment reference the portal generates."],
      },
      {
        h2: "Records and receipts to keep",
        list: [
          "A fiscal receipt for every guest showing the eco contribution separately from the accommodation price (it carries no VAT or commission).",
          "A register of guests' ages, with the evidence for anyone under 18, such as a passport, ID card or birth certificate. The MTA can ask to see it, and without evidence a guest counts as 18 or over. This changed with the 2027 guidelines: the earlier ones said not to keep copies of ID. Don't send these documents with your return.",
          "For check-ins up to 31 December 2026 only: if a guest already paid at another property on the same visit, a copy of that receipt. From 1 January 2027 each property is a separate visit, so the full cap applies again and there is no reduction.",
          "For an English-language student who is exempt from 1 January 2027 (staying with a licensed host family at the host's home, or in the school's own student-only accommodation), the school's confirmation of enrolment and course dates.",
        ],
      },
    ],
    faq: [
      { q: "When is the eco contribution return due in Malta?", a: "From January 2027, every month: by the last day of the following month, so January is due by 28 February 2027. The last quarterly return, for October to December 2026, is due by 15 February 2027." },
      { q: "Where do I file the eco contribution return?", a: "From Q3 2026, on the Eco Contribution Portal (eco-contribution.com). Returns up to Q2 2026 go through the MTCA's existing channel." },
      { q: "Do I need to file if I had no bookings?", a: "Yes. A nil return is required for every period, even with no short-stay bookings." },
      { q: "Which return does a stay over two months go in?", a: "The one for the month it starts in. A guest arriving on 30 January and leaving on 4 February is declared in January's return." },
      { q: "What is the penalty for a late eco contribution return?", a: "From 1 January 2027, €100 for the first month, €150 for the second, €200 for the third and so on, up to €2,250 per return (at most €50 if less than €250 is due). Unpaid amounts also carry 0.6% interest a month." },
      { q: "Can Eco Tax Pay file my return?", a: "Not yet. Eco Tax Pay records every stay with its dates, adults and amount, and exports them for each month, so you can enter or upload the figures in the portal in minutes." },
    ],
    cta: { title: "Make the monthly return a five-minute job.", body: "Eco Tax Pay collects the eco tax before arrival and keeps every stay's dates, adults and amount ready to export for your return." },
  },
  "airbnb-eco-tax": {
    slug: "airbnb-eco-tax",
    title: "Malta Eco Tax on Airbnb: What Hosts Must Do | Eco Tax Pay",
    desc: "Airbnb does not collect Malta's eco contribution. How Airbnb hosts in Malta charge it: the rate, the 18+ rule, the nightly price, receipts and payment.",
    h1: "Malta eco tax on Airbnb: what hosts must do",
    lead: "Airbnb does not collect Malta's eco contribution: Malta is not on Airbnb's list of places where it collects and pays tax for hosts. As the licence holder, you collect it from each guest aged 18 or over (€10 a night from 1 January 2027, up to €80 per person per visit; €1.50, up to €22.50, for check-ins until 31 December 2026) and declare it every month from January 2027.",
    sections: [
      {
        h2: "Does Airbnb collect the eco tax in Malta?",
        paras: ["No. Airbnb publishes the countries and regions where it collects and remits tax for hosts, and Malta is not among them. The law puts the duty to collect and pay on the licence holder, and the official portal cross-checks Airbnb and Booking.com data, so missing eco-tax is easy to spot."],
      },
      {
        h2: "Don't add it to your nightly price",
        paras: ["The eco contribution is not part of the price of the accommodation. It must be shown separately on the guest's fiscal receipt and carries no VAT or commission. If you build it into your nightly rate, Airbnb charges its service fee on it and the guest can't see it as a separate amount."],
      },
      {
        h2: "Airbnb's guest count is not the 18+ count",
        paras: ["Airbnb's booking only tells you how many guests are coming, and its 'adults' are not the same as Malta's 18-or-over rule. Ask the guest how many are 18 or over. If someone is under 18, record their age and keep the evidence, such as a passport or ID: from 2027 the MTA can ask to see it."],
      },
      {
        h2: "How to collect it from Airbnb guests",
        list: [
          "Say in your listing that Malta's eco contribution (€10 per adult per night from 1 January 2027, max €80) is paid separately.",
          "Before arrival, message the guest with the amount and a way to pay: a payment link, bank transfer or Revolut.",
          "Give a fiscal receipt that shows the eco contribution on its own line.",
          "Record the stay (dates, adults, amount) for your monthly return.",
        ],
      },
      {
        h2: "How Eco Tax Pay handles Airbnb bookings",
        paras: ["Connect your Airbnb calendar and every reservation appears with its amount ready. Send the guest a ready-made message with a personal payment link, in their language. They pay you directly, get a payment receipt and your arrival guide, and the stay is recorded for your return."],
      },
    ],
    faq: [
      { q: "Does Airbnb pay the Malta eco tax for me?", a: "No. Malta is not one of the places where Airbnb collects and remits tax. The licence holder collects it from each guest and pays it over." },
      { q: "Can I include the eco tax in my Airbnb price?", a: "It's better not to. The eco contribution must be shown separately from the accommodation price on the fiscal receipt, without VAT or commission. If it's inside your nightly rate, Airbnb's fee applies to it too." },
      { q: "How much eco tax does an Airbnb guest pay in Malta?", a: "From 1 January 2027, €10 per night for each guest aged 18 or over, up to €80 per person per visit (stays checking in up to 31 December 2026 pay €1.50, up to €22.50). Children under 18 don't pay." },
      { q: "Can I ask Airbnb guests to pay the eco tax before arrival?", a: "Yes. Many hosts send a payment link before arrival so the tax is settled before check-in." },
    ],
    cta: { title: "Collect the eco tax from every Airbnb guest automatically.", body: "Connect your Airbnb calendar, send each guest a link in their language, and get paid directly. No fee for your guests." },
  },
  "booking-com-eco-tax": {
    slug: "booking-com-eco-tax",
    title: "Malta Eco Tax on Booking.com: A Guide for Hosts | Eco Tax Pay",
    desc: "How Booking.com hosts in Malta handle the eco contribution: show it to guests before they book, keep it out of the room price, count adults 18+, and collect it.",
    h1: "Malta eco tax on Booking.com: what hosts need to do",
    lead: "The licence holder must collect Malta's eco contribution from every guest aged 18 or over and pay it over, whichever site the booking came from. On Booking.com, that means showing the tax to guests before they book, keeping it out of your room price, and collecting it from the guest yourself.",
    sections: [
      {
        h2: "Who collects the eco tax on Booking.com bookings?",
        paras: ["You do, as the licence holder. Under the Eco-Contribution Act and the MTA's guidelines, the duty to collect and pay cannot be shifted: someone else may collect for you, but you stay responsible. The official portal cross-checks Booking.com data."],
      },
      {
        h2: "Show it to guests before they book",
        paras: ["Add Malta's eco contribution to your property's taxes and charges in the Booking.com Extranet, so guests see it before they book. Describe it as €10 per person aged 18 or over per night, up to €80 per stay (from 1 January 2027; €1.50, up to €22.50, before). If you can't edit the setting yourself, ask Booking.com partner support through the Extranet inbox."],
      },
      {
        h2: "Keep it out of the room price",
        paras: ["The eco contribution is not part of the accommodation fee. It must be shown separately on the fiscal receipt and carries no VAT or commission, so don't build it into your rates."],
      },
      {
        h2: "Count adults aged 18 or over",
        paras: ["Check how many guests are 18 or over before you charge. For a guest under 18, record their age and keep the evidence, such as a passport or ID: from 2027 the MTA can ask to see it."],
      },
      {
        h2: "Collecting it from Booking.com guests",
        paras: ["You can collect at check-in, or before arrival with a payment link so nothing is left to chase. Eco Tax Pay connects to your Booking.com calendar, works out each stay's eco tax, and sends the guest a ready-made message with a link in their language. The money goes straight to you."],
      },
    ],
    faq: [
      { q: "Does Booking.com collect Malta's eco tax?", a: "Don't count on it. The law makes the licence holder responsible for collecting the eco contribution from each guest and paying it over." },
      { q: "Should the eco tax be included in my Booking.com rates?", a: "No. It must be shown separately from the accommodation price, without VAT or commission. Show it as a tax in your Extranet settings instead." },
      { q: "When should I collect the eco tax from Booking.com guests?", a: "At check-in at the latest. Sending a payment link before arrival means it's settled before the guest gets the keys." },
    ],
    cta: { title: "Collect the eco tax from every Booking.com guest.", body: "Connect your Booking.com calendar and send each guest a payment link in their language. They pay you directly; you get a record for your return." },
  },
};

const MT: Record<GuideSlug, Guide> = {
  "mta-licence": {
    slug: "mta-licence",
    title: "Liċenzja tal-MTA għal Short Lets f'Malta (2026) | Eco Tax Pay",
    desc: "Min jeħtieġ liċenzja tal-MTA għal short let f'Malta, x'inbidel bir-regolamenti tal-2026, id-dokumenti, iż-żmien, u r-rabta mal-kontribuzzjoni ambjentali.",
    h1: "Liċenzja tal-MTA għal short lets f'Malta: ir-regoli tal-2026",
    lead: "Kull kiri għall-btajjel f'Malta jew Għawdex jeħtieġ liċenzja tal-Awtorità Maltija għat-Turiżmu qabel jilqa' mistednin. Mir-Regolamenti dwar l-Akkomodazzjoni Turistika, 2026 (L.S. 409.24, ippubblikati fil-15 ta' April 2026), it-tħaddim ta' short let mingħajr awtorizzazzjoni minn qabel tal-MTA huwa espressament ipprojbit, u d-detentur tal-liċenzja huwa l-persuna li trid tiġbor il-kontribuzzjoni ambjentali.",
    sections: [
      {
        h2: "Min jeħtieġ liċenzja tal-MTA?",
        paras: [
          "Il-liġi ssejjaħ short let \"holiday premises\": kull bini fejn tingħata akkomodazzjoni, servizzi u faċilitajiet lit-turisti, minbarra lukanda, guest house, hostel, jew ir-residenza ordinarja tas-sid jew tal-kerrej. Appartamenti, studios, villel, razzetti, terraced houses u maisonettes mikrija lit-turisti kollha jaqgħu taħtha.",
          "Jekk arranġament partikolari huwiex eżentat (pereżempju, kamra fid-dar fejn tgħix) jiddependi mill-fatti. Staqsi lill-Uffiċċju tal-Liċenzjar tal-MTA (licensing.mta@visitmalta.com) qabel tieħu bookings.",
        ],
      },
      {
        h2: "X'inbidel bir-regolamenti tal-2026",
        list: [
          "It-tħaddim ta' short let mingħajr awtorizzazzjoni minn qabel tal-MTA huwa espressament ipprojbit.",
          "L-applikazzjonijiet jeħtieġu prova ta' permess tal-iżvilupp validu, ċertifikazzjoni li l-post jaqbel mal-pjanti approvati, assigurazzjoni valida (inklużi l-partijiet komuni) u pjan tal-immaniġġjar tal-iskart.",
          "Persuna msemmija trid tkun disponibbli 24 siegħa kuljum għall-ilmenti, u avviż barra l-proprjetà jrid juri n-numru tal-liċenzja u kuntatt 24/7.",
          "F'blokka ta' appartamenti, l-amministratur tal-bini jrid jiġi infurmat ladarba tinħareġ il-liċenzja.",
          "L-okkupazzjoni hija limitata għal żewġ persuni kull kamra tas-sodda u għaxra kull unità (sakemm il-proprjetà ma jkollhiex aċċess indipendenti minn triq pubblika); il-kantini ma jistgħux jintużaw bħala kmamar tas-sodda.",
          "Il-bookings huma limitati għal 90 jum konsekuttiv.",
          "It-tħaddim mingħajr liċenzja valida jġib skwalifika ta' tliet snin li tapplika wkoll għall-proprjetà.",
        ],
      },
      {
        h2: "Id-dokumenti li għandek bżonn",
        list: [
          "Karta tal-identità (iż-żewġ naħat) tal-applikant, tal-persuna nominata u tal-operatur",
          "Ċertifikat tal-kondotta tal-applikant u tal-operatur",
          "Dokumenti tal-kumpanija jew tas-soċjetà u riżoluzzjoni li taħtar rappreżentant, jekk l-applikant huwa kumpanija jew soċjetà",
          "L-aħħar permess approvat tal-Awtorità tal-Ippjanar bil-pjanti, bl-unità mmarkata bl-aħmar (jew Ċertifikat ta' Konformità Pre-1968)",
          "Ċertifikat ta' perit li l-post jaqbel mal-permess u tajjeb għall-abitazzjoni",
          "Assigurazzjoni third-party liability li tkopri l-proprjetà u l-partijiet komuni",
          "Pjan tal-ġbir u l-immaniġġjar tal-iskart",
        ],
      },
      {
        h2: "Kemm tieħu żmien",
        paras: ["L-MTA tivverifika l-applikazzjoni f'madwar 5 ijiem, imbagħad tispezzjona l-post. L-approvazzjoni tingħata fi żmien 60 jum minn applikazzjoni kompluta; iż-żmien jieqaf sakemm tibgħat id-dokumenti nieqsa. Jekk ma twieġibx għal talba fi żmien 90 jum, l-applikazzjoni titqies irtirata, mingħajr rifużjoni. It-tariffi huma stabbiliti fil-L.S. 409.05."],
      },
      {
        h2: "Il-liċenzja tiegħek u l-kontribuzzjoni ambjentali",
        paras: ["Id-detentur tal-liċenzja huwa legalment responsabbli biex jiġbor il-kontribuzzjoni ambjentali mingħand kull mistieden ta' 18-il sena jew aktar u jħallasha. Tista' tħalli lil ħaddieħor jiġborha għalik, iżda r-responsabbiltà tibqa' tiegħek. Id-detenturi tal-liċenzji jiġu rreġistrati awtomatikament mir-rekords tal-MTA, u jagħmlu r-ritorni fuq il-Portal uffiċjali tal-Eco Contribution: kull xahar minn Jannar 2027."],
      },
    ],
    faq: [
      { q: "Għandi bżonn liċenzja tal-MTA għal Airbnb f'Malta?", a: "Iva. Dar mikrija lit-turisti fuq Airbnb, Booking.com jew direttament hija holiday premises u teħtieġ liċenzja tal-MTA qabel tilqa' mistednin. It-tħaddim mingħajrha huwa pprojbit." },
      { q: "Hemm eżenzjonijiet mil-liċenzja tal-MTA għal short lets?", a: "Id-definizzjoni ta' holiday premises teskludi lukandi, guest houses, hostels (li għandhom il-liċenzji tagħhom) u r-residenza ordinarja tas-sid jew tal-kerrej. Jekk l-arranġament tiegħek jikkwalifikax jiddependi mill-fatti; ikkonferma mal-Uffiċċju tal-Liċenzjar tal-MTA qabel tieħu bookings." },
      { q: "Kemm tieħu żmien liċenzja tal-MTA?", a: "Madwar 5 ijiem għall-verifika, imbagħad spezzjoni, b'deċiżjoni fi żmien 60 jum minn applikazzjoni kompluta." },
      { q: "Min jiġbor il-kontribuzzjoni ambjentali fuq short let liċenzjat?", a: "Id-detentur tal-liċenzja. Tista' tinġabar minn ħaddieħor f'ismek, iżda r-responsabbiltà legali tibqa' tad-detentur tal-liċenzja." },
    ],
    cta: { title: "Liċenzjat? Iġbor il-kontribuzzjoni ambjentali qabel jaslu l-mistednin.", body: "Eco Tax Pay jikkalkula l-eco tax għal kull booking, jibgħat lill-mistieden link bil-lingwa tiegħu, u jżomm rekord ta' kull soġġorn għar-ritorn ta' kull xahar." },
  },
  "eco-contribution-return": {
    slug: "eco-contribution-return",
    title: "Ritorn tal-Eco Contribution f'Malta: Skadenzi | Eco Tax Pay",
    desc: "Ir-ritorn tal-eco contribution f'Malta jsir kull xahar minn Jannar 2027. L-iskadenzi, l-aħħar ritorn ta' kull kwart, il-penali, ritorni nil u x'iżżomm.",
    h1: "Kif tagħmel u tħallas ir-ritorn tal-eco contribution f'Malta",
    lead: "Mill-1 ta' Jannar 2027, il-fornituri ta' akkomodazzjoni liċenzjata f'Malta jagħmlu r-ritorn tal-eco contribution u jħallsu kull xahar, sal-aħħar jum tax-xahar ta' wara: ir-ritorn ta' Jannar huwa dovut sat-28 ta' Frar 2027. L-aħħar ritorn ta' kull kwart, għal Ottubru sa Diċembru 2026, huwa dovut sal-15 ta' Frar 2027. Ir-ritorni jsiru fuq il-Portal uffiċjali tal-Eco Contribution (eco-contribution.com), immexxi mill-MHRA f'isem l-Awtorità Maltija għat-Turiżmu.",
    sections: [
      {
        h2: "L-iskadenzi tar-ritorn",
        paras: ["L-Awtorità Maltija għat-Turiżmu ppubblikat ir-regola ta' kull xahar mar-rati tal-2027. Hija bbażata fuq l-Abbozz ta' Liġi Nru 15 tal-2026, u perjodi differenti għadhom jistgħu jiġu stabbiliti b'regolamenti, għalhekk iċċekkja l-paġna tal-MTA qabel l-ewwel ritorn ta' xahar."],
        table: deadlineTable(["Soġġorni li jibdew", "Ritorn u ħlas sa"], { oct: "Ottubru", dec: "Diċembru", jan: "Jannar", feb: "Frar", mar: "Marzu", apr: "April", may: "Mejju" }, ["Kull xahar wara dan", "L-aħħar jum tax-xahar ta' wara"]),
      },
      {
        h2: "Penali għal ritorn tard",
        paras: ["Għal ritorni dovuti mill-1 ta' Jannar 2027, ritorn tard jiswa €100 għall-ewwel xahar, €150 għat-tieni, €200 għat-tielet u jibqa' jiżdied, sa €2,250 għal kull ritorn. Jekk l-eco contribution dovuta għall-perjodu tkun inqas minn €250, il-penali ma taqbiżx €50. Il-ħlas tard huwa separat: imgħax ta' 0.6% għal kull xahar jew parti minn xahar fuq l-ammont mhux imħallas."],
      },
      {
        h2: "Fejn issir ir-ritorn",
        paras: [
          "Ir-ritorni sal-Q2 2026 isiru mill-kanal antik tal-Amministrazzjoni tat-Taxxa u d-Dwana (MTCA). Mill-Q3 2026 kull ritorn isir mill-Portal tal-Eco Contribution. Il-proprjetajiet huma rreġistrati minn qabel mir-rekords tal-MTA: tikkonferma d-dettalji tiegħek meta tidħol.",
          "Tista' tagħmel ir-ritorn mingħajr sistema ta' ġestjoni tal-proprjetà billi ddaħħal iċ-ċifri jew ittella' spreadsheet. Is-sottomissjonijiet u l-ħlasijiet jistgħu jiġu ddelegati lil ħaddieħor, separatament jew flimkien, mingħajr ma jinbidel id-detentur tal-liċenzja.",
        ],
      },
      {
        h2: "X'jeħtieġ ir-ritorn",
        list: ["Id-data tal-wasla u tat-tluq ta' kull soġġorn", "In-numru ta' adulti (18-il sena jew aktar) f'kull booking", "In-numru tal-liċenzja tal-MTA tal-proprjetà fejn qagħad kull mistieden", "It-totali tal-perjodu: iljieli-persuna, iljieli ta' mistednin taħt it-18, iljieli 'l fuq minn 10 għal kull persuna, iljieli taxxabbli u l-ammont dovut"],
        paras: ["Soġġorn jidħol fir-ritorn tal-perjodu li jibda fih, anke jekk jintemm fil-perjodu ta' wara. L-iljieli ma jinqasmux, u d-data tal-wasla tistabbilixxi wkoll ir-rata u l-limitu (ħlief għal soġġorni ffatturati lil negozju sal-31 ta' Diċembru 2026)."],
      },
      {
        h2: "Ritorni nil",
        paras: ["Jekk il-proprjetà ma kellha l-ebda booking qasir f'perjodu, kienet mikrija fit-tul, jew kienet magħluqa, xorta trid tagħmel ritorn nil. Jekk xi iljieli fil-perjodu kienu soġġorni qosra, iddikjara dawk il-bookings."],
      },
      {
        h2: "Il-ħlas",
        paras: ["Ħallas fil-portal jew bi bank transfer. Ħlas wieħed jista' jkopri diversi liċenzji jew proprjetajiet bir-referenza tal-ħlas tal-grupp li joħroġ il-portal."],
      },
      {
        h2: "Rekords u riċevuti li għandek iżżomm",
        list: [
          "Riċevuta fiskali għal kull mistieden li turi l-kontribuzzjoni ambjentali separata mill-prezz tal-akkomodazzjoni (mingħajr VAT jew kummissjoni).",
          "Reġistru tal-etajiet tal-mistednin, bil-prova għal kull min għandu inqas minn 18-il sena, bħal passaport, karta tal-identità jew ċertifikat tat-twelid. L-MTA tista' titlob li tarah, u mingħajr prova mistieden jitqies ta' 18-il sena jew aktar. Dan inbidel bil-linji gwida tal-2027: dawk ta' qabel qalu li m'għandekx iżżomm kopji tal-ID. Tibgħatx dawn id-dokumenti mar-ritorn.",
          "Għal check-ins sal-31 ta' Diċembru 2026 biss: jekk mistieden diġà ħallas f'proprjetà oħra matul l-istess żjara, kopja ta' dik ir-riċevuta. Mill-1 ta' Jannar 2027 kull proprjetà hija żjara separata, għalhekk il-limitu sħiħ japplika mill-ġdid u m'hemmx tnaqqis.",
          "Għal student tal-Ingliż li huwa eżentat mill-1 ta' Jannar 2027 (joqgħod ma' familja ospitanti liċenzjata fid-dar tagħha, jew f'akkomodazzjoni tal-iskola għall-istudenti biss), il-konferma tal-iskola tar-reġistrazzjoni u tad-dati tal-kors.",
        ],
      },
    ],
    faq: [
      { q: "Meta jrid isir ir-ritorn tal-eco contribution f'Malta?", a: "Minn Jannar 2027, kull xahar: sal-aħħar jum tax-xahar ta' wara, għalhekk Jannar huwa dovut sat-28 ta' Frar 2027. L-aħħar ritorn ta' kull kwart, għal Ottubru sa Diċembru 2026, huwa dovut sal-15 ta' Frar 2027." },
      { q: "Fejn nagħmel ir-ritorn tal-eco contribution?", a: "Mill-Q3 2026, fuq il-Portal tal-Eco Contribution (eco-contribution.com). Ir-ritorni sal-Q2 2026 isiru mill-kanal eżistenti tal-MTCA." },
      { q: "Irrid nagħmel ritorn jekk ma kellix bookings?", a: "Iva. Ritorn nil huwa meħtieġ għal kull perjodu, anke mingħajr bookings qosra." },
      { q: "F'liema ritorn jidħol soġġorn fuq xahrejn?", a: "Fir-ritorn tax-xahar li jibda fih. Mistieden li jasal fit-30 ta' Jannar u jitlaq fl-4 ta' Frar jiġi ddikjarat fir-ritorn ta' Jannar." },
      { q: "X'inhi l-penali għal ritorn tard?", a: "Mill-1 ta' Jannar 2027, €100 għall-ewwel xahar, €150 għat-tieni, €200 għat-tielet u jibqa' jiżdied, sa €2,250 għal kull ritorn (sa €50 jekk ikun dovut inqas minn €250). Ammonti mhux imħallsa jġorru wkoll imgħax ta' 0.6% fix-xahar." },
      { q: "Eco Tax Pay jista' jagħmel ir-ritorn għalija?", a: "Għadu le. Eco Tax Pay jirreġistra kull soġġorn bid-dati, l-adulti u l-ammont, u jesportahom għal kull xahar, biex iddaħħal jew ittella' ċ-ċifri fil-portal fi ftit minuti." },
    ],
    cta: { title: "Agħmel ir-ritorn ta' kull xahar xogħol ta' ħames minuti.", body: "Eco Tax Pay jiġbor l-eco tax qabel il-wasla u jżomm id-dati, l-adulti u l-ammont ta' kull soġġorn lesti biex tesportahom għar-ritorn." },
  },
  "airbnb-eco-tax": {
    slug: "airbnb-eco-tax",
    title: "L-Eco Tax ta' Malta fuq Airbnb: Gwida għall-Hosts | Eco Tax Pay",
    desc: "Airbnb ma jiġborx l-eco contribution ta' Malta. Kif il-hosts fuq Airbnb jiġbruha: ir-rata, ir-regola tat-18, il-prezz tal-lejl, ir-riċevuti u l-ħlas.",
    h1: "L-eco tax ta' Malta fuq Airbnb: x'għandhom jagħmlu l-hosts",
    lead: "Airbnb ma jiġborx il-kontribuzzjoni ambjentali ta' Malta: Malta mhix fil-lista ta' Airbnb tal-postijiet fejn jiġbor u jħallas it-taxxa għall-hosts. Bħala detentur tal-liċenzja, int tiġborha mingħand kull mistieden ta' 18-il sena jew aktar (€10 kull lejl mill-1 ta' Jannar 2027, sa €80 għal kull persuna kull żjara; €1.50, sa €22.50, għal check-ins sal-31 ta' Diċembru 2026) u tiddikjaraha kull xahar minn Jannar 2027.",
    sections: [
      {
        h2: "Airbnb jiġbor l-eco tax f'Malta?",
        paras: ["Le. Airbnb jippubblika l-pajjiżi u r-reġjuni fejn jiġbor u jħallas it-taxxa għall-hosts, u Malta mhix fosthom. Il-liġi tpoġġi d-dmir li tinġabar u titħallas fuq id-detentur tal-liċenzja, u l-portal uffiċjali jqabbel id-data ta' Airbnb u Booking.com, għalhekk eco tax nieqsa tidher malajr."],
      },
      {
        h2: "Iżżidhiex mal-prezz tal-lejl",
        paras: ["Il-kontribuzzjoni ambjentali mhix parti mill-prezz tal-akkomodazzjoni. Trid tidher separata fuq ir-riċevuta fiskali tal-mistieden u ma fihiex VAT jew kummissjoni. Jekk iddaħħalha fir-rata tal-lejl, Airbnb jieħu s-service fee tiegħu fuqha u l-mistieden ma jarahiex bħala ammont separat."],
      },
      {
        h2: "L-għadd tal-mistednin ta' Airbnb mhux l-għadd ta' 18+",
        paras: ["Il-booking ta' Airbnb jgħidlek biss kemm ġejjin mistednin, u l-'adulti' tiegħu mhumiex l-istess bħar-regola ta' Malta ta' 18-il sena jew aktar. Staqsi lill-mistieden kemm minnhom għandhom 18-il sena jew aktar. Jekk xi ħadd għandu inqas minn 18, niżżel l-età tiegħu u żomm il-prova, bħal passaport jew ID: mill-2027 l-MTA tista' titlob li taraha."],
      },
      {
        h2: "Kif tiġborha mingħand il-mistednin ta' Airbnb",
        list: [
          "Għid fil-listing li l-kontribuzzjoni ambjentali ta' Malta (€10 kull adult kull lejl mill-1 ta' Jannar 2027, massimu €80) titħallas separatament.",
          "Qabel il-wasla, ibgħat messaġġ lill-mistieden bl-ammont u mod kif iħallas: link tal-ħlas, bank transfer jew Revolut.",
          "Agħti riċevuta fiskali li turi l-kontribuzzjoni ambjentali fuq linja għaliha.",
          "Irreġistra s-soġġorn (dati, adulti, ammont) għar-ritorn ta' kull xahar.",
        ],
      },
      {
        h2: "Kif Eco Tax Pay jimmaniġġja l-bookings ta' Airbnb",
        paras: ["Qabbad il-kalendarju ta' Airbnb u kull riżervazzjoni tidher bl-ammont lest. Ibgħat lill-mistieden messaġġ lest b'link personali tal-ħlas, bil-lingwa tiegħu. Iħallsek direttament, jirċievi riċevuta tal-ħlas u l-gwida tal-wasla tiegħek, u s-soġġorn jiġi rreġistrat għar-ritorn."],
      },
    ],
    faq: [
      { q: "Airbnb iħallas l-eco tax ta' Malta għalija?", a: "Le. Malta mhix wieħed mill-postijiet fejn Airbnb jiġbor u jħallas it-taxxa. Id-detentur tal-liċenzja jiġborha mingħand kull mistieden u jħallasha." },
      { q: "Nista' ninkludi l-eco tax fil-prezz ta' Airbnb?", a: "Aħjar le. Il-kontribuzzjoni ambjentali trid tidher separata mill-prezz tal-akkomodazzjoni fuq ir-riċevuta fiskali, mingħajr VAT jew kummissjoni. Jekk tkun fir-rata tal-lejl, il-fee ta' Airbnb japplika għaliha wkoll." },
      { q: "Kemm eco tax iħallas mistieden ta' Airbnb f'Malta?", a: "Mill-1 ta' Jannar 2027, €10 kull lejl għal kull mistieden ta' 18-il sena jew aktar, sa €80 għal kull persuna kull żjara (soġġorni b'check-in sal-31 ta' Diċembru 2026 iħallsu €1.50, sa €22.50). It-tfal taħt it-18 ma jħallsux." },
      { q: "Nista' nitlob lill-mistednin ta' Airbnb iħallsu l-eco tax qabel il-wasla?", a: "Iva. Ħafna hosts jibagħtu link tal-ħlas qabel il-wasla biex it-taxxa tkun imħallsa qabel iċ-check-in." },
    ],
    cta: { title: "Iġbor l-eco tax mingħand kull mistieden ta' Airbnb awtomatikament.", body: "Qabbad il-kalendarju ta' Airbnb, ibgħat lil kull mistieden link bil-lingwa tiegħu, u tħallas direttament. L-ebda ħlas żejjed għall-mistednin." },
  },
  "booking-com-eco-tax": {
    slug: "booking-com-eco-tax",
    title: "L-Eco Tax ta' Malta fuq Booking.com | Eco Tax Pay",
    desc: "Kif il-hosts fuq Booking.com f'Malta jimmaniġġjaw l-eco contribution: urih lill-mistednin qabel jibbukkjaw, żommha barra mill-prezz, u iġborha.",
    h1: "L-eco tax ta' Malta fuq Booking.com: x'għandhom jagħmlu l-hosts",
    lead: "Id-detentur tal-liċenzja jrid jiġbor il-kontribuzzjoni ambjentali ta' Malta mingħand kull mistieden ta' 18-il sena jew aktar u jħallasha, ikun minn fejn ikun ġie l-booking. Fuq Booking.com, dan ifisser li turi t-taxxa lill-mistednin qabel jibbukkjaw, iżżommha barra mill-prezz tal-kamra, u tiġborha int mingħand il-mistieden.",
    sections: [
      {
        h2: "Min jiġbor l-eco tax fuq bookings ta' Booking.com?",
        paras: ["Int, bħala detentur tal-liċenzja. Taħt l-Att dwar l-Eco-Contribution u l-linji gwida tal-MTA tal-2026, id-dmir li tinġabar u titħallas ma jistax jiġi trasferit: ħaddieħor jista' jiġborha għalik, iżda int tibqa' responsabbli. Il-portal uffiċjali jqabbel id-data ta' Booking.com."],
      },
      {
        h2: "Urih lill-mistednin qabel jibbukkjaw",
        paras: ["Żid il-kontribuzzjoni ambjentali ta' Malta mat-taxxi u l-ħlasijiet tal-proprjetà tiegħek fl-Extranet ta' Booking.com, biex il-mistednin jarawha qabel jibbukkjaw. Iddeskriviha bħala €10 għal kull persuna ta' 18-il sena jew aktar kull lejl, sa €80 kull soġġorn (mill-1 ta' Jannar 2027; €1.50, sa €22.50, qabel). Jekk ma tistax tbiddel is-setting int, staqsi lis-support ta' Booking.com mill-inbox tal-Extranet."],
      },
      {
        h2: "Żommha barra mill-prezz tal-kamra",
        paras: ["Il-kontribuzzjoni ambjentali mhix parti mill-prezz tal-akkomodazzjoni. Trid tidher separata fuq ir-riċevuta fiskali u ma fihiex VAT jew kummissjoni, għalhekk iddaħħalhiex fir-rati tiegħek."],
      },
      {
        h2: "Għodd l-adulti ta' 18-il sena jew aktar",
        paras: ["Iċċekkja kemm mill-mistednin għandhom 18-il sena jew aktar qabel tiġbor. Għal mistieden taħt it-18, żomm rekord li ċċekkjajt l-età tiegħu, iżda żżommx kopja tal-ID tiegħu għal dan."],
      },
      {
        h2: "Kif tiġborha mingħand il-mistednin ta' Booking.com",
        paras: ["Tista' tiġborha maċ-check-in, jew qabel il-wasla b'link tal-ħlas biex ma jibqa' xejn x'tiġri warajh. Eco Tax Pay jitqabbad mal-kalendarju ta' Booking.com, jikkalkula l-eco tax ta' kull soġġorn, u jibgħat lill-mistieden messaġġ lest b'link bil-lingwa tiegħu. Il-flus jaslu direttament għandek."],
      },
    ],
    faq: [
      { q: "Booking.com jiġbor l-eco tax ta' Malta?", a: "Toqgħodx fuqu. Il-liġi tagħmel lid-detentur tal-liċenzja responsabbli biex jiġbor il-kontribuzzjoni ambjentali mingħand kull mistieden u jħallasha." },
      { q: "L-eco tax għandha tkun inkluża fir-rati ta' Booking.com?", a: "Le. Trid tidher separata mill-prezz tal-akkomodazzjoni, mingħajr VAT jew kummissjoni. Urih bħala taxxa fis-settings tal-Extranet minflok." },
      { q: "Meta għandi niġbor l-eco tax mingħand mistednin ta' Booking.com?", a: "L-aktar tard maċ-check-in. Jekk tibgħat link tal-ħlas qabel il-wasla, tkun imħallsa qabel il-mistieden jieħu ċ-ċwievet." },
    ],
    cta: { title: "Iġbor l-eco tax mingħand kull mistieden ta' Booking.com.", body: "Qabbad il-kalendarju ta' Booking.com u ibgħat lil kull mistieden link tal-ħlas bil-lingwa tiegħu. Iħallsek direttament; ikollok rekord għar-ritorn." },
  },
};

export function getGuide(slug: string, locale: string): Guide | null {
  if (!(GUIDE_SLUGS as readonly string[]).includes(slug)) return null;
  return (locale === "mt" ? MT : EN)[slug as GuideSlug];
}

/** Short labels for links (homepage, Malta page, footer). */
export const GUIDE_LINKS: Record<"en" | "mt", Record<GuideSlug, string>> = {
  en: { "mta-licence": "MTA licence guide", "eco-contribution-return": "Eco contribution returns", "airbnb-eco-tax": "Malta eco tax on Airbnb", "booking-com-eco-tax": "Malta eco tax on Booking.com" },
  mt: { "mta-licence": "Gwida tal-liċenzja tal-MTA", "eco-contribution-return": "Ritorni tal-eco contribution", "airbnb-eco-tax": "L-eco tax ta' Malta fuq Airbnb", "booking-com-eco-tax": "L-eco tax ta' Malta fuq Booking.com" },
};
export const guidePath = (slug: GuideSlug) => `/malta/${slug}`;
