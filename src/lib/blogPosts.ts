import { peace, rate, region, tax, type BlogPost } from "./blogKit";
import { MALTA_NEW_RATES_FROM } from "./taxRules";

/** The launch articles (14 December 2026). */
export const LAUNCH_POSTS: BlogPost[] = [
  {
    slug: "collect-tourist-tax-before-arrival",
    imageAlt: "Sunlit holiday apartment entrance with house keys and flowers on a table, the sea beyond the open door",
    title: "How to Collect Tourist Tax Before Guests Arrive | Eco Tax Pay",
    desc: "A practical checklist for holiday-rental hosts: know your local eco or tourist tax, tell guests early, collect it before check-in and keep the records your return needs.",
    h1: "How to collect the tourist tax before your guests arrive",
    lead: "Chasing guests for a few euros of eco tax at the door is awkward, easy to forget and hard to prove later. Here is a simple routine that gets the tax paid before check-in, with a record of every stay.",
    topic: "Host guide",
    published: "2026-12-14",
    updated: "2026-12-14",
    regions: [],
    sections: [
      {
        h2: "Why collecting at check-in goes wrong",
        paras: [
          "Most eco and tourist taxes are owed by the guest but collected by you, the host, who then declares and pays them to the authority. When collection is left until arrival, three things tend to happen: the guest has no cash, the conversation feels like an extra charge sprung on them, and nobody writes down exactly how many adults stayed for how many nights.",
          "That last point matters most. When you file your return, the authority expects the amount to match the stays you hosted. A missing or rough record is what turns a small tax into a stressful one.",
        ],
      },
      {
        h2: "1. Know exactly how your local tax is charged",
        paras: ["Before you can charge the right amount, check four things for your area. They differ a lot from one place to the next:"],
        list: [
          "The basis: per person per night (Malta, the Balearic Islands), per room or apartment per night (Greece), or a percentage of the price (Amsterdam, Berlin).",
          "Who is exempt: often children under a set age (under 16 in the Balearic Islands, under 18 in Malta).",
          "Caps and discounts: a maximum number of nights or a maximum per person (Malta caps it per adult per stay), or a lower rate after a number of days (the Balearic Islands halve it from the 9th day).",
          "Seasons and changes: many places charge more in summer, and rates change, often on 1 January.",
        ],
        after: ["Our destination pages list the current rules, each checked against the official source with the date we last checked it."],
      },
      {
        h2: "2. Tell guests about the tax before they book or arrive",
        paras: [
          "Guests accept a local tax much more easily when they hear about it early and see that it is set by law, not by you. Mention it in your listing or house rules, and again in your booking confirmation, with the amount and a short line on what it pays for.",
          "If a booking platform already collects the tax for your listing, say so and do not charge it again. Check your platform's tax settings for your area, because this varies by country and city.",
        ],
      },
      {
        h2: "3. Collect it before check-in, not at the door",
        paras: [
          "Send each guest the exact amount with a way to pay online a few days before arrival. Card, bank transfer and phone payment apps all work; what matters is that the payment is in your account before the guest needs the door code.",
          "A good trick is to tie the arrival information to the payment: the address, key box code and Wi-Fi go out once the tax is paid. Guests are motivated to pay, and you never have to ask twice.",
        ],
      },
      {
        h2: "4. Keep a record of every stay",
        paras: ["For each booking, keep what your return will ask for. As a minimum:"],
        list: [
          "Check-in and check-out dates and the number of nights",
          "How many guests stayed, and how many of them were taxable",
          "The amount collected, the date it was paid and how",
          "A receipt for the guest, numbered so you can find it again",
          "Your licence or registration number for the property",
        ],
        after: ["With this in one place, the return becomes a matter of adding up a quarter's stays instead of searching old messages."],
      },
      {
        h2: "5. File and pay on time",
        paras: [
          "Put your return deadlines in your calendar the day you start hosting. Some places want a return even when you had no bookings in that period (Malta asks for a nil return). Late returns can lead to penalties and interest, so it pays to keep the routine simple enough that it never slips.",
        ],
      },
    ],
    faq: [
      { q: "Do I have to collect the tourist tax if the guest refuses to pay?", a: "In most places the host is responsible for collecting the tax and paying it over, even if a guest does not pay. Collecting before arrival, and telling guests about the tax early, avoids this situation almost entirely." },
      { q: "Does Airbnb collect the tourist tax for me?", a: "In some cities and regions it does, in others it does not. Check the tax settings for your listing on each platform. If the platform collects it, do not charge the guest a second time." },
      { q: "What records should I keep for my eco tax return?", a: "Keep the stay dates, number of nights, number of guests and taxable guests, the amount collected, when it was paid, and a receipt for each booking, together with your property's licence number." },
    ],
    cta: {
      title: "Collect the tax before arrival, and stop worrying about it.",
      body: `Eco Tax Pay works out the exact amount for every stay from the official rules, sends your guest a payment link in their language, sends the arrival guide once you confirm the payment, and keeps a numbered receipt for every booking, ready for your return. ${peace}`,
    },
  },
  {
    slug: "greece-climate-resilience-fee",
    imageAlt: "Whitewashed Greek island lane with blue doors and pink bougainvillea above the Aegean Sea",
    title: "Greece Tourist Tax 2026: Climate Fee for Hosts | Eco Tax Pay",
    desc: `How much is the tourist tax in Greece? Short-term rentals pay the Climate Resilience Fee per apartment per night: ${rate("gr-all", "apartment", 0)} from April to October, ${rate("gr-all", "apartment", 1)} from November to March. Examples for hosts.`,
    h1: "How much is the tourist tax in Greece? The Climate Resilience Fee explained for hosts",
    lead: `Since 1 January 2025, every short-term rental in Greece charges the Climate Resilience Fee: ${rate("gr-all", "apartment", 0)} per apartment per night from April to October, and ${rate("gr-all", "apartment", 1)} from November to March. Unlike most tourist taxes, it does not depend on how many guests stay.`,
    topic: "Greece",
    published: "2026-12-14",
    updated: "2026-12-14",
    regions: ["gr-all"],
    sections: [
      {
        h2: "What the Climate Resilience Fee is",
        paras: [
          "The Climate Resilience Fee (in Greek, Τέλος Ανθεκτικότητας στην Κλιματική Κρίση) is charged on overnight stays to help Greece cope with the climate crisis, from wildfires to floods. The amounts for short-term rentals are set by Law 5162/2024, article 24, in force since 1 January 2025.",
          "For short-term rentals the fee is charged per property per night. Two guests or six guests in the same apartment pay the same amount.",
        ],
      },
      {
        h2: "Rates for short-term rentals in 2026",
        table: {
          head: ["Property", "April to October", "November to March"],
          rows: [
            ["Apartment, room or house up to 80 m²", `${rate("gr-all", "apartment", 0)} per night`, `${rate("gr-all", "apartment", 1)} per night`],
            ["Detached house or villa over 80 m²", `${rate("gr-all", "detached-80", 0)} per night`, `${rate("gr-all", "detached-80", 1)} per night`],
          ],
        },
        after: ["Hotels and licensed rooms-to-let pay different amounts, set by their star rating. This article covers short-term rentals only."],
      },
      {
        h2: "Worked examples",
        list: [
          `A one-bedroom apartment in Athens, 7 nights from 10 July: ${tax("gr-all", "apartment", "2026-07-10", 7, 2)}.`,
          `A villa over 80 m² on Crete, 5 nights from 3 August: ${tax("gr-all", "detached-80", "2026-08-03", 5, 4, [8, 12])}, whether 2 or 6 people stay.`,
          `A studio in Thessaloniki, 4 nights from 12 February: ${tax("gr-all", "apartment", "2027-02-12", 4, 1)}.`,
        ],
        after: ["The season follows the night itself: a stay from 29 October to 3 November pays the April–October rate for the first nights and the November–March rate after that."],
      },
      {
        h2: "Who collects and pays it",
        paras: [
          "The host collects the fee from the guest and declares and pays it to the Greek tax authority, AADE. Keep the dates and the amount of every stay so your declarations match your bookings.",
          "If a booking platform collects the fee for your listing, do not charge it again. Check the tax settings on each platform you use.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Greece for an Airbnb?", a: `For a short-term rental apartment it is ${rate("gr-all", "apartment", 0)} per night from April to October and ${rate("gr-all", "apartment", 1)} per night from November to March. A detached house over 80 m² pays ${rate("gr-all", "detached-80", 0)} and ${rate("gr-all", "detached-80", 1)}.` },
      { q: "Is the Greek climate fee charged per person?", a: "No. For short-term rentals it is charged per apartment, room or house per night, whatever the number of guests." },
      { q: "Do children pay the Climate Resilience Fee?", a: "The fee is not charged per person, so there is no separate child rate: the property pays the same nightly amount however many adults or children stay." },
    ],
    cta: {
      title: "Hosting in Greece? Get the climate fee paid before guests arrive.",
      body: `Eco Tax Pay applies the right Greek rate for every night of the stay, sends your guest a payment link in their language and keeps a numbered receipt and record of every booking for your AADE declarations. ${peace}`,
    },
  },
  {
    slug: "mallorca-ecotasa-holiday-rentals",
    imageAlt: "Turquoise cove in Mallorca with golden limestone cliffs, pine trees and small boats",
    title: "Mallorca Tourist Tax 2026: Ecotasa for Hosts | Eco Tax Pay",
    desc: `The Balearic ecotasa for holiday rentals: ${rate("es-balearic", "apartment", 0)} per person per day in summer, ${rate("es-balearic", "apartment", 1)} in winter, half price from day 9, 10% VAT on top. Worked examples.`,
    h1: "Mallorca tourist tax in 2026: how the Balearic ecotasa works for holiday rentals",
    lead: `In Mallorca, Menorca, Ibiza and Formentera, holiday-rental guests aged 16 or over pay the Sustainable Tourism Tax, known as the ecotasa: ${rate("es-balearic", "apartment", 0)} per person per day from May to October and ${rate("es-balearic", "apartment", 1)} from November to April, plus 10% VAT.`,
    topic: "Spain",
    published: "2026-12-14",
    updated: "2026-12-14",
    regions: ["es-balearic"],
    sections: [
      {
        h2: "What the ecotasa pays for",
        paras: [
          "The Balearic Islands' Sustainable Tourism Tax (Impost de Turisme Sostenible, ITS) funds environmental and heritage projects across the islands. It applies to every type of tourist accommodation, from hotels to holiday homes, and the amount depends on the type of property and the season.",
        ],
      },
      {
        h2: "Rates per person per day",
        table: {
          head: ["Accommodation", "1 May to 31 October", "1 November to 30 April"],
          rows: [
            ["Holiday rentals, tourist apartments, 1–3★ hotels", rate("es-balearic", "apartment", 0), rate("es-balearic", "apartment", 1)],
            ["4★ and 3★ superior hotels", rate("es-balearic", "hotel-4", 0), rate("es-balearic", "hotel-4", 1)],
            ["5★, 5★ grand luxury and 4★ superior hotels", rate("es-balearic", "hotel-5", 0), rate("es-balearic", "hotel-5", 1)],
            ["Hostales, guest houses, campsites, youth hostels", rate("es-balearic", "guesthouse", 0), rate("es-balearic", "guesthouse", 1)],
          ],
        },
        after: ["10% VAT is added on top of the tax. Guests under 16 do not pay."],
      },
      {
        h2: "The 9th-day discount",
        paras: [
          "From the 9th day of a stay in the same accommodation, the tax is halved. A guest who stays two weeks pays the full rate for the first 8 days and half for the rest.",
        ],
      },
      {
        h2: "Worked examples",
        list: [
          `Two adults and a 10-year-old in a holiday apartment in Palma, 7 nights from 1 July: ${tax("es-balearic", "apartment", "2026-07-01", 7, 2, [10])} including VAT (the child does not pay).`,
          `The same family staying 14 nights from 1 July: ${tax("es-balearic", "apartment", "2026-07-01", 14, 2, [10])} including VAT, with the half rate from day 9.`,
          `A couple in a villa in Menorca, 5 nights from 10 November: ${tax("es-balearic", "holiday-rental", "2026-11-10", 5, 2)} including VAT.`,
        ],
      },
      {
        h2: "Collecting and paying it as a host",
        paras: [
          "The accommodation provider collects the tax from guests and pays it to the Balearic tax agency (ATIB), declaring the stays for each period. Because the amount depends on each guest's age, the season and the length of the stay, it is worth working it out per booking and keeping that calculation with the guest's receipt.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Mallorca?", a: `For a holiday rental it is ${rate("es-balearic", "apartment", 0)} per person aged 16+ per day from May to October and ${rate("es-balearic", "apartment", 1)} from November to April, halved from the 9th day, plus 10% VAT.` },
      { q: "Do children pay the Mallorca tourist tax?", a: "No. Guests under 16 are exempt from the Balearic Sustainable Tourism Tax." },
      { q: "Is the ecotasa the same in Ibiza, Menorca and Formentera?", a: "Yes. The same Balearic rates apply on all four islands." },
    ],
    cta: {
      title: "Let every Balearic booking work out its own ecotasa.",
      body: `Eco Tax Pay applies the season, the under-16 exemption, the 9th-day discount and VAT automatically, sends your guest a payment link in their language and keeps a receipt for every stay. ${peace}`,
    },
  },
  {
    slug: "is-there-a-tourist-tax-in-malta",
    imageAlt: "Valletta street of honey-coloured limestone and colourful wooden balconies at sunset above the harbour",
    title: "Is There a Tourist Tax in Malta? 2026 & 2027 | Eco Tax Pay",
    desc: "Yes. From 1 January 2027 Malta's eco contribution is €10 per adult per night in holiday rentals (cap €80) and €8 in hotels (cap €64). What hosts collect, with examples.",
    h1: "Is there a tourist tax in Malta? The eco contribution in 2026 and 2027",
    lead: `Yes. Guests aged 18 or over staying in licensed accommodation in Malta and Gozo pay the eco contribution. For stays checking in from 1 January 2027 it is ${rate("mt-all", "apartment", 1)} per night in holiday rentals (up to €80 per person per stay) and ${rate("mt-all", "hotel", 1)} in hotels (up to €64); stays checking in up to 31 December 2026 pay ${rate("mt-all", "apartment", 0)} (up to €22.50). The host collects it and, from January 2027, declares and pays it every month.`,
    topic: "Malta",
    published: "2026-12-14",
    updated: "2026-12-26",
    regions: ["mt-all"],
    sections: [
      {
        h2: "How Malta's eco contribution works",
        list: [
          `From 1 January 2027: ${rate("mt-all", "apartment", 1)} per adult (18+) per night in holiday rentals, capped at €80 per person per stay, so nights after the 8th are free.`,
          `Hotels, guest houses, hostels and other collective accommodation: ${rate("mt-all", "hotel", 1)} per adult per night, capped at €64.`,
          `Check-ins up to 31 December 2026: ${rate("mt-all", "apartment", 0)} per night, capped at €22.50, for the whole stay.`,
          "Guests under 18 do not pay.",
          "The rate in force on the check-in date applies to the whole stay.",
          "The licence holder collects it, files a return and pays it on the Eco Contribution Portal: every month from January 2027, by the last day of the following month.",
        ],
      },
      {
        h2: "Worked examples",
        list: [
          `Two adults, 7 nights in a holiday apartment from 10 January 2027: ${tax("mt-all", "apartment", "2027-01-10", 7, 2)}.`,
          `The same stay in a hotel: ${tax("mt-all", "hotel", "2027-01-10", 7, 2)}.`,
          `Two adults, 7 nights checking in on 1 August 2026: ${tax("mt-all", "apartment", "2026-08-01", 7, 2)}.`,
          `Two adults and a 17-year-old, 7 nights from 10 January 2027: ${tax("mt-all", "apartment", "2027-01-10", 7, 2, [17])} (the 17-year-old does not pay).`,
          `One adult, 20 nights from 10 January 2027: ${tax("mt-all", "apartment", "2027-01-10", 20, 1)}, the cap.`,
        ],
      },
      {
        h2: "The new rates from 1 January 2027",
        paras: [
          MALTA_NEW_RATES_FROM
            ? `The new rates apply to stays checking in from 1 January 2027: €10 per adult per night for holiday rentals (capped at €80) and €8 for hotels (capped at €64).`
            : "Malta's Budget 2027, announced on 26 October 2026, plans to raise the eco contribution from 1 January 2027 to €10 per adult per night for holiday rentals (capped at €80) and €8 for hotels and other collective accommodation (capped at €64). As of our last check, this has not yet been published as law, so the current rate still applies. We will update this article and our Malta pages as soon as a legal notice is published.",
          "A couple staying a week in a holiday apartment now pays €140 instead of €21. The check-in date decides the rate for the whole stay: a stay that starts on 30 December 2026 and ends in January pays €1.50 a night throughout. The Malta Tourism Authority notes that amounts remain provisional until the final legislative text is published.",
        ],
      },
    ],
    faq: [
      { q: "Do you pay tourist tax in Malta?", a: `Yes. Adults aged 18 or over pay the eco contribution, collected by the accommodation: from 1 January 2027, ${rate("mt-all", "apartment", 1)} per night in holiday rentals and ${rate("mt-all", "hotel", 1)} in hotels, up to a maximum per stay.` },
      { q: "Is Malta's eco tax going up in 2027?", a: "Yes. From 1 January 2027 it is €10 per adult per night for holiday rentals (capped at €80 per stay) and €8 for hotels and other collective accommodation (capped at €64). Stays checking in up to 31 December 2026 keep the €1.50 rate." },
      { q: "Who pays the eco contribution in Malta: host or guest?", a: "The guest pays it, but the licence holder is responsible for collecting it and paying it to the authorities, every month from January 2027." },
    ],
    cta: {
      title: "Malta host? Make the eco contribution the easy part of every stay.",
      body: `Eco Tax Pay applies the right rate, the 18+ rule and the cap to every booking, gets it paid before arrival and keeps each stay's dates, adults and amount ready for your monthly return. ${peace}`,
    },
  },
  {
    slug: "eco-tax-vs-tourist-tax",
    imageAlt: "Wildflowers on a green Mediterranean cliff above a turquoise sea and a colourful seaside town",
    title: "Eco Tax vs Tourist Tax: What Hosts Need to Know | Eco Tax Pay",
    desc: "What an eco tax is, how it differs from a city tourist tax, and how Malta's eco contribution, the Balearic ecotasa and Greece's climate fee compare for holiday-rental hosts.",
    h1: "Eco tax vs tourist tax: what is the difference for holiday-rental hosts?",
    lead: "An eco tax is a tourist tax with a purpose: the money is set aside for the environment, nature or climate protection. For a host, the way you charge and pay it is much the same. The details are what differ, as these three examples show.",
    topic: "Explainer",
    published: "2026-12-14",
    updated: "2026-12-14",
    regions: ["mt-all", "es-balearic", "gr-all"],
    sections: [
      {
        h2: "What makes a tax an “eco” tax",
        paras: [
          "Most cities charge a tourist tax (city tax, Kurtaxe, tassa di soggiorno) that goes into the general budget or tourism promotion. An eco tax is earmarked by law for environmental work: protecting coastlines, cleaning beaches, managing water, or adapting to climate change.",
          "For the guest and the host, an eco tax looks like any other overnight tax. It is charged per night, collected by the accommodation, and declared and paid to the authority.",
        ],
      },
      {
        h2: "Three eco taxes compared",
        table: {
          head: ["", "Malta", "Balearic Islands", "Greece"],
          rows: [
            ["Name", region("mt-all").taxName, "Sustainable Tourism Tax (ecotasa)", region("gr-all").taxName],
            ["Charged", "Per adult per night", "Per person per day", "Per property per night"],
            ["Holiday rental rate", rate("mt-all", "apartment", 0), `${rate("es-balearic", "apartment", 0)} summer, ${rate("es-balearic", "apartment", 1)} winter`, `${rate("gr-all", "apartment", 0)} summer, ${rate("gr-all", "apartment", 1)} winter`],
            ["Who is exempt", "Under 18", "Under 16", "No age rule (per property)"],
            ["Limits", "Capped per person per stay", "Half rate from day 9", "Higher rate for houses over 80 m²"],
            ["Extras", "Rate on check-in date applies", "10% VAT on top", "Paid to AADE"],
          ],
        },
      },
      {
        h2: "A week for a family of four, three ways",
        paras: ["Two adults and two children aged 10 and 17, in a holiday apartment for 7 nights from 1 August:"],
        list: [
          `Malta: ${tax("mt-all", "apartment", "2026-08-01", 7, 2, [10, 17])}, because only the two adults pay.`,
          `Mallorca: ${tax("es-balearic", "apartment", "2026-08-01", 7, 2, [10, 17])} including VAT, because the 17-year-old pays too.`,
          `Greece: ${tax("gr-all", "apartment", "2026-08-01", 7, 2, [10, 17])}, because the fee is per apartment, not per person.`,
        ],
        after: ["Same family, same week, three very different amounts. This is why a single flat fee per booking almost never matches what you owe."],
      },
      {
        h2: "What this means for you as a host",
        list: [
          "Check the rule for your exact area and property type, not just the country.",
          "Work the amount out per booking, with the real number of guests and their ages.",
          "Tell guests about it before arrival and collect it before check-in.",
          "Keep a record of every stay for your return.",
        ],
      },
    ],
    faq: [
      { q: "Is an eco tax the same as a tourist tax?", a: "It is a kind of tourist tax. The difference is that the money from an eco tax is reserved by law for environmental or climate projects." },
      { q: "Who pays the eco tax, the host or the guest?", a: "The guest pays it, but the host or accommodation provider usually has to collect it and pay it to the authority." },
      { q: "Which countries in Europe have an eco tax?", a: "Among others, Malta (eco contribution), Spain's Balearic Islands (Sustainable Tourism Tax) and Greece (Climate Resilience Fee). Many cities also charge a general tourist tax." },
    ],
    cta: {
      title: "Whatever your local eco tax, charge it right every time.",
      body: `Eco Tax Pay knows the rules for Malta, the Balearic Islands, Greece and many more destinations, sends your guest a payment link before arrival and keeps a numbered receipt for every stay. ${peace}`,
    },
  },
];
