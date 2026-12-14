import { money, pct, peace, rate, tax, type BlogPost } from "./blogKit";

// Scheduled articles, one every 3 days. Each goes live on its `published` date (Malta time).
// Every rate and example comes from taxRules.ts via blogKit, so the posts follow any rate update.

const BCN = (season: number) => rate("es-barcelona", "apartment", season);
const MIL_NOW = rate("it-milan", "short-rental", 0);
const MIL_2027 = rate("it-milan", "short-rental", 1);

/** Scheduled articles, one every 3 days. */
export const SCHEDULED_POSTS: BlogPost[] = [
  {
    slug: "edinburgh-visitor-levy-short-lets",
    imageAlt: "Edinburgh Old Town street at dusk with colourful shopfronts below tall stone tenements and the castle above",
    title: "Edinburgh Visitor Levy for Short-Let Hosts | Eco Tax Pay",
    desc: `Edinburgh's visitor levy is ${pct("gb-edinburgh", "apartment")} of the accommodation cost for the first 5 nights of a stay. How short-let hosts work it out, with examples.`,
    h1: "Edinburgh's visitor levy: what short-let hosts need to charge",
    lead: `Since 24 July 2026, overnight stays in Edinburgh carry a visitor levy of ${pct("gb-edinburgh", "apartment")} of the accommodation cost, for the first 5 nights of each stay. Here is how it works for a short let, with examples.`,
    topic: "Scotland",
    published: "2026-12-17",
    updated: "2026-12-17",
    regions: ["gb-edinburgh"],
    sections: [
      {
        h2: "How the levy is worked out",
        list: [
          `${pct("gb-edinburgh", "apartment")} of the cost of the accommodation, excluding VAT and extras.`,
          "Only the first 5 nights of a stay are charged. A longer stay pays nothing more after night 5.",
          "It is a percentage of the price, not a charge per person: the number of guests and their ages do not change it.",
          "Stays booked and paid for before 1 October 2025 are exempt.",
        ],
      },
      {
        h2: "Worked examples",
        list: [
          `A flat at £150 a night for 3 nights: ${tax("gb-edinburgh", "apartment", "2026-08-10", 3, 2, [], 150)}.`,
          `The same flat for 7 nights: ${tax("gb-edinburgh", "apartment", "2026-08-10", 7, 2, [], 150)}, because only the first 5 nights count.`,
          `A room at £90 a night for 2 nights: ${tax("gb-edinburgh", "room", "2027-03-10", 2, 1, [], 90)}.`,
        ],
      },
      {
        h2: "What counts as the accommodation cost",
        paras: [
          "The levy is charged on the price of the accommodation itself, without VAT and without extras. If you charge separately for things such as cleaning or breakfast, check the council's guidance on whether they count, because it changes the amount.",
          "Because the levy follows your price, it changes with seasonal pricing and discounts. Work it out from the actual price of each booking rather than using a flat amount.",
        ],
      },
      {
        h2: "Collecting it as a host",
        paras: [
          "The accommodation provider collects the levy and pays it over to the City of Edinburgh Council. Tell guests about it in your listing or booking confirmation, collect it before arrival, and keep the price, dates and amount of every stay so your returns match your bookings.",
          "If a booking platform collects the levy for your listing, do not charge it a second time.",
        ],
      },
    ],
    faq: [
      { q: "How much is the Edinburgh tourist tax?", a: `${pct("gb-edinburgh", "apartment")} of the accommodation cost, excluding VAT and extras, for the first 5 nights of a stay.` },
      { q: "Do children pay the Edinburgh visitor levy?", a: "The levy is a percentage of the accommodation price, not a charge per person, so the number and ages of guests do not change it." },
      { q: "When did the Edinburgh visitor levy start?", a: "It applies to stays from 24 July 2026. Stays booked and paid for before 1 October 2025 are exempt." },
    ],
    cta: {
      title: "Edinburgh host? Let every booking work out its own levy.",
      body: `Eco Tax Pay works out the levy from each booking's price, caps it at 5 nights, sends your guest a payment link before arrival and keeps a record of every stay for your returns. ${peace}`,
    },
  },
  {
    slug: "spain-tourist-tax-guide",
    imageAlt: "Colourful Spanish old town street with geranium-filled balconies and the blue sea at the end",
    title: "Spain Tourist Tax 2026: Guide for Holiday Hosts | Eco Tax Pay",
    desc: "Spain has no national tourist tax. How Barcelona's tax and the Balearic ecotasa compare for holiday rentals: rates, exemptions, limits and examples.",
    h1: "Spain's tourist taxes in 2026: what holiday-rental hosts charge, region by region",
    lead: "Spain has no national tourist tax. Regions and cities decide for themselves, and for holiday rentals the two that matter most are Catalonia, with Barcelona's city surcharge on top, and the Balearic Islands' ecotasa.",
    topic: "Spain",
    published: "2026-12-20",
    updated: "2026-12-20",
    regions: ["es-barcelona", "es-balearic"],
    sections: [
      {
        h2: "Barcelona and the Balearic Islands compared",
        table: {
          head: ["", "Barcelona", "Balearic Islands"],
          rows: [
            ["Holiday rental rate", `${BCN(0)} per person per night (from 1 April 2026)`, `${rate("es-balearic", "apartment", 0)} per person per day (May–October), ${rate("es-balearic", "apartment", 1)} (November–April)`],
            ["Who is exempt", "Guests aged 16 or under", "Guests under 16"],
            ["Limit", "Up to 7 nights per person", "Half rate from the 9th day"],
            ["Extras", "City surcharge rises every April until 2029", "10% VAT on top"],
          ],
        },
      },
      {
        h2: "Worked examples",
        list: [
          `A couple in a Barcelona tourist apartment for 4 nights in June 2026: ${tax("es-barcelona", "apartment", "2026-06-10", 4, 2)}.`,
          `A couple in a Mallorca holiday apartment for 7 nights in July: ${tax("es-balearic", "apartment", "2026-07-01", 7, 2)} including VAT.`,
        ],
        after: ["Same couple, similar stay, very different amounts: Barcelona's rate is per night and much higher, while the Balearic rate depends on the season."],
      },
      {
        h2: "Elsewhere in Spain",
        paras: [
          "Some other cities have introduced or are planning their own tourist taxes. Before you take bookings, check with your town hall and regional government whether one applies to your property, and from when.",
        ],
      },
      {
        h2: "What to do as a host",
        list: [
          "Check the rule for your exact city and type of accommodation (hotels often pay different rates).",
          "Work out the amount per booking, with each guest's age and the real number of nights.",
          "Collect it before arrival and keep a record of every stay for your declarations.",
        ],
      },
    ],
    faq: [
      { q: "Does Spain have a tourist tax?", a: "Not nationally. Regions and cities set their own: the best known are Catalonia's (with Barcelona's surcharge) and the Balearic Islands' ecotasa." },
      { q: "How much is the tourist tax in Barcelona?", a: `For a tourist apartment, ${BCN(0)} per person per night from 1 April 2026, up to 7 nights, rising to ${BCN(1)} from 1 April 2027.` },
      { q: "Do children pay tourist tax in Spain?", a: "It depends on the region: in Barcelona guests aged 16 or under are exempt, and in the Balearic Islands guests under 16." },
    ],
    cta: {
      title: "Hosting in Spain? Charge the right tax for every region, every time.",
      body: `Eco Tax Pay knows Barcelona's and the Balearic Islands' rules, works out the exact amount for each booking, sends your guest a payment link in their language and keeps a receipt for every stay. ${peace}`,
    },
  },
  {
    slug: "milan-tourist-tax-2027",
    imageAlt: "Elegant Milan street corner in winter with ochre palazzi, green shutters and festive lights",
    title: "Milan Tourist Tax Falls to €4.80 in 2027 | Eco Tax Pay",
    desc: `Milan's imposta di soggiorno drops from ${MIL_NOW} to ${MIL_2027} per person per night on 1 January 2027. What short-let and B&B hosts need to change.`,
    h1: `Milan's tourist tax drops from ${MIL_NOW} to ${MIL_2027} on 1 January 2027: what hosts need to change`,
    lead: `From 1 January 2027, Milan's imposta di soggiorno for short-term rentals, holiday homes, B&Bs and guest houses falls from ${MIL_NOW} to ${MIL_2027} per person per night. Stays that run across New Year pay both rates.`,
    topic: "Italy",
    published: "2026-12-23",
    updated: "2026-12-23",
    regions: ["it-milan"],
    sections: [
      {
        h2: "The new rate",
        list: [
          `Until 31 December 2026: ${MIL_NOW} per person per night (in force since 1 April 2026).`,
          `From 1 January 2027: ${MIL_2027} per person per night (Giunta deliberation 1481 of 12 November 2026).`,
          "Guests under 18 do not pay.",
          "Short-term rentals and holiday homes are taxed for up to 14 consecutive nights; B&Bs and guest houses for the whole stay.",
        ],
      },
      {
        h2: "Worked examples",
        list: [
          `A couple in a short let for 3 nights in December 2026: ${tax("it-milan", "short-rental", "2026-12-20", 3, 2)}.`,
          `The same couple for 3 nights in February 2027: ${tax("it-milan", "short-rental", "2027-02-10", 3, 2)}.`,
          `A couple staying 4 nights from 30 December 2026: ${tax("it-milan", "short-rental", "2026-12-30", 4, 2)}, with two nights at each rate.`,
          `A couple in a short let for 20 nights in February 2027: ${tax("it-milan", "short-rental", "2027-02-01", 20, 2)} (14 nights taxed), or ${tax("it-milan", "bnb", "2027-02-01", 20, 2)} in a B&B (every night taxed).`,
        ],
      },
      {
        h2: "What to change before 1 January",
        list: [
          "Update the tax shown in your listing, house rules and booking confirmations for 2027 stays.",
          "For stays across New Year, charge each night at the rate in force that night.",
          `If you already collected ${MIL_NOW} for nights in 2027, the guest only owes ${MIL_2027} for those nights: adjust or refund the difference.`,
          "Keep the dates, guests and amount of every stay for your declarations.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Milan in 2027?", a: `${MIL_2027} per person per night for short-term rentals, holiday homes, B&Bs and guest houses, from 1 January 2027. Guests under 18 do not pay.` },
      { q: "What if a stay runs across New Year?", a: `Each night pays the rate in force that night: ${MIL_NOW} for nights in 2026 and ${MIL_2027} for nights in 2027.` },
      { q: "Is there a maximum number of nights in Milan?", a: "Short-term rentals and holiday homes are taxed for up to 14 consecutive nights. B&Bs and guest houses are taxed for the whole stay." },
    ],
    cta: {
      title: "Milan's rate changes on 1 January. Your bookings can change with it.",
      body: `Eco Tax Pay charges each night at the rate in force, applies the under-18 exemption and the 14-night limit, and gets the tax paid before arrival with a receipt for every stay. ${peace}`,
    },
  },
  {
    slug: "amsterdam-tourist-tax-holiday-rentals",
    imageAlt: "Amsterdam canal with tall gabled houses, bicycles on a bridge and calm water reflections",
    title: "Amsterdam Tourist Tax 2026 for Holiday Rentals | Eco Tax Pay",
    desc: `Amsterdam's tourist tax is ${pct("nl-amsterdam", "apartment", 0)} of the overnight price in 2026, with a rise to ${pct("nl-amsterdam", "apartment", 1)} approved for 2027. How holiday-rental hosts work it out.`,
    h1: `Amsterdam tourist tax for holiday rentals: ${pct("nl-amsterdam", "apartment", 0)} now, and the planned rise for 2027`,
    lead: `In 2026, Amsterdam's tourist tax is ${pct("nl-amsterdam", "apartment", 0)} of the overnight price, excluding VAT. A rise to ${pct("nl-amsterdam", "apartment", 1)} from 1 January 2027 was reported as approved by the city council on 12 November 2026; the official ordinance had not been published when we last checked.`,
    topic: "Netherlands",
    published: "2026-12-26",
    updated: "2026-12-26",
    regions: ["nl-amsterdam"],
    sections: [
      {
        h2: "How it works",
        list: [
          `${pct("nl-amsterdam", "apartment", 0)} of the price of each night, excluding VAT (2026).`,
          "It is a percentage of the price, so the number of guests does not change it, but your nightly price does.",
          "There is no limit on the number of nights.",
        ],
      },
      {
        h2: "Worked examples",
        list: [
          `An apartment at €200 a night for 3 nights in 2026: ${tax("nl-amsterdam", "apartment", "2026-06-01", 3, 2, [], 200)}.`,
          `The same stay in 2027, if the ${pct("nl-amsterdam", "apartment", 1)} rate is confirmed: ${tax("nl-amsterdam", "apartment", "2027-06-01", 3, 2, [], 200)}.`,
        ],
      },
      {
        h2: "Why percentage taxes catch hosts out",
        paras: [
          "Because the tax follows your price, a flat amount per booking will almost always be wrong. Seasonal prices, discounts and last-minute deals all change it. Work it out from the actual price of each booking, and keep that calculation with the guest's receipt.",
        ],
      },
      {
        h2: "Getting ready for 2027",
        paras: [
          "If you take bookings for 2027 now, tell guests that the tourist tax may be higher than in 2026, and charge the rate in force for the nights of their stay. We will update our Amsterdam rates once the 2027 ordinance is published.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Amsterdam?", a: `${pct("nl-amsterdam", "apartment", 0)} of the overnight price, excluding VAT, in 2026.` },
      { q: "Is Amsterdam's tourist tax going up in 2027?", a: `A rise to ${pct("nl-amsterdam", "apartment", 1)} from 1 January 2027 was reported as approved on 12 November 2026. The official ordinance had not been published at our last check.` },
      { q: "Is the Amsterdam tourist tax per person?", a: "No. It is a percentage of the price of the accommodation, whatever the number of guests." },
    ],
    cta: {
      title: "Amsterdam host? Let the tax follow your price automatically.",
      body: `Eco Tax Pay works out Amsterdam's percentage from each booking's own price, sends your guest a payment link before arrival and keeps a numbered receipt for every stay. ${peace}`,
    },
  },
  {
    slug: "italy-tourist-tax-cities",
    imageAlt: "Colourful Italian cliffside village with pastel houses above a small harbour and turquoise sea",
    title: "Italy Tourist Tax 2026: City Rates for Hosts | Eco Tax Pay",
    desc: "How Italy's imposta di soggiorno compares for holiday rentals in Rome, Florence, Milan and Naples: rates, age exemptions and night limits, with examples.",
    h1: "Italy's tourist tax in 2026: how Rome, Florence, Milan and Naples compare for holiday rentals",
    lead: "In Italy, each comune sets its own tourist tax (imposta or contributo di soggiorno). For a holiday rental in the four busiest cities, the rate, the age exemption and the night limit are all different.",
    topic: "Italy",
    published: "2026-12-29",
    updated: "2026-12-29",
    regions: ["it-rome", "it-florence", "it-milan", "it-naples"],
    sections: [
      {
        h2: "The four cities compared",
        table: {
          head: ["City", "Short let, per person per night", "Who is exempt", "Nights taxed"],
          rows: [
            ["Rome", rate("it-rome", "apartment"), "Under 10", "Up to 10 in a row"],
            ["Florence", rate("it-florence", "short-rental"), "Under 12", "Up to 7 in a row"],
            ["Milan", `${MIL_NOW} (${MIL_2027} from 1 January 2027)`, "Under 18", "Up to 14 in a row"],
            ["Naples", rate("it-naples", "short-rental"), "14 and under", "Up to 14 in a row"],
          ],
        },
        after: ["Hotels pay different rates, usually by star rating, and some other types of accommodation have their own rates too."],
      },
      {
        h2: "Worked examples",
        list: [
          `A couple for 4 nights in Rome: ${tax("it-rome", "apartment", "2026-09-01", 4, 2)}.`,
          `A couple for 5 nights in Florence: ${tax("it-florence", "short-rental", "2026-09-01", 5, 2)}.`,
          `A couple for 3 nights in Milan in February 2027: ${tax("it-milan", "short-rental", "2027-02-10", 3, 2)}.`,
          `A couple for 4 nights in a Naples short let: ${tax("it-naples", "short-rental", "2026-09-01", 4, 2)}.`,
          `Two adults and an 11-year-old for 9 nights in Florence: ${tax("it-florence", "short-rental", "2026-09-01", 9, 2, [11])}, because the child is exempt and only 7 nights count.`,
        ],
      },
      {
        h2: "Registration and platforms",
        paras: [
          "Each city has its own system for declaring and paying the tax. In Naples, for example, hosts register on the GEIS portal, and platforms with an agreement with the city collect the tax for bookings made through them.",
          "Check whether a platform already collects the tax for your listing, and never charge it twice.",
        ],
      },
    ],
    faq: [
      { q: "Does Italy have a national tourist tax?", a: "No. Each comune decides whether to charge one and sets its own rates, exemptions and limits." },
      { q: "Which Italian city has the highest tourist tax for short lets?", a: `Of these four, Milan was highest in 2026 at ${MIL_NOW} per person per night, but it falls to ${MIL_2027} from 1 January 2027.` },
      { q: "Do children pay tourist tax in Italy?", a: "It depends on the city: under-10s are exempt in Rome, under-12s in Florence, under-18s in Milan and children aged 14 and under in Naples." },
    ],
    cta: {
      title: "Hosting in Italy? Get every city's rules right without looking them up.",
      body: `Eco Tax Pay applies the right rate, age exemption and night limit for your city, sends your guest a payment link in their language and keeps a receipt and record of every stay. ${peace}`,
    },
  },
  {
    slug: "barcelona-tourist-tax-holiday-apartments",
    imageAlt: "Narrow Barcelona old-quarter street with ornate iron balconies full of plants in warm sunlight",
    title: "Barcelona Tourist Tax for Holiday Apartments | Eco Tax Pay",
    desc: `Barcelona's tourist tax for tourist apartments is ${BCN(0)} per person per night, up to 7 nights, rising every April to 2029. How it is made up, with examples.`,
    h1: `Barcelona tourist tax for holiday apartments: ${BCN(0)} a night, rising every April`,
    lead: `A tourist apartment in Barcelona charges ${BCN(0)} per guest per night: the Catalan tourist tax of €4.50 plus the city surcharge of €5.00. Guests aged 16 or under do not pay, and only the first 7 nights count. The city surcharge goes up by €1 every April until 2029.`,
    topic: "Spain",
    published: "2027-01-01",
    updated: "2027-01-01",
    regions: ["es-barcelona"],
    sections: [
      {
        h2: "How the rate is made up",
        table: {
          head: ["Stays from", "Catalan tax", "City surcharge", "Total per person per night"],
          rows: [
            ["1 April 2026", "€4.50", "€5.00", BCN(0)],
            ["1 April 2027", "€4.50", "€6.00", BCN(1)],
            ["1 April 2028", "€4.50", "€7.00", BCN(2)],
            ["1 April 2029", "€4.50", "€8.00", BCN(3)],
          ],
        },
        after: ["These are the rates for tourist-use homes (HUTs), holiday houses and rooms. Hotels pay different rates."],
      },
      {
        h2: "Worked examples",
        list: [
          `A couple for 4 nights in a tourist apartment in June 2026: ${tax("es-barcelona", "apartment", "2026-06-10", 4, 2)}.`,
          `Two adults and a 16-year-old for 10 nights: ${tax("es-barcelona", "apartment", "2026-06-10", 10, 2, [16])}, because the 16-year-old is exempt and only 7 nights count.`,
          `A couple for 7 nights from 29 March 2027: ${tax("es-barcelona", "apartment", "2027-03-29", 7, 2)}, with 3 nights at the old rate and 4 at the new one.`,
        ],
      },
      {
        h2: "Plan for the April rise",
        paras: [
          "Guests often book months ahead. When you quote the tax for a stay after 1 April, use the rate for those nights, and say in your booking confirmation that the amount is set by law and rises each April.",
        ],
      },
    ],
    faq: [
      { q: "How much is the Barcelona tourist tax until April 2027?", a: `For a tourist apartment, ${BCN(0)} per person per night (from 1 April 2026 to 31 March 2027), for up to 7 nights.` },
      { q: "Do children pay the Barcelona tourist tax?", a: "Guests aged 16 or under are exempt." },
      { q: "Is the Barcelona tourist tax going up?", a: `Yes. The city surcharge rises by €1 every 1 April, taking the total for tourist apartments to ${BCN(1)} in 2027, ${BCN(2)} in 2028 and ${BCN(3)} in 2029.` },
    ],
    cta: {
      title: "Barcelona's rate changes every April. Your quotes can keep up on their own.",
      body: `Eco Tax Pay charges each night at the rate in force, applies the age exemption and the 7-night limit, and gets the tax paid before arrival with a receipt for every stay. ${peace}`,
    },
  },
  {
    slug: "portugal-tourist-tax-lisbon-porto",
    imageAlt: "Steep Lisbon street with a yellow tram, blue azulejo-tiled facades and the river in the distance",
    title: "Portugal Tourist Tax: Lisbon & Porto for Hosts | Eco Tax Pay",
    desc: `Lisbon charges ${rate("pt-lisbon", "apartment")} and Porto ${rate("pt-porto", "apartment")} per guest per night, up to 7 nights, with different child ages. A comparison for holiday-rental hosts.`,
    h1: "Portugal's tourist tax for holiday rentals: Lisbon vs Porto",
    lead: `Portugal's tourist taxes are set by each municipality. In Lisbon it is ${rate("pt-lisbon", "apartment")} per guest per night and in Porto ${rate("pt-porto", "apartment")}, both for up to 7 nights, but the age at which children start paying is different.`,
    topic: "Portugal",
    published: "2027-01-04",
    updated: "2027-01-04",
    regions: ["pt-lisbon", "pt-porto"],
    sections: [
      {
        h2: "Lisbon and Porto compared",
        table: {
          head: ["", "Lisbon", "Porto"],
          rows: [
            ["Rate per guest per night", rate("pt-lisbon", "apartment"), rate("pt-porto", "apartment")],
            ["In force since", "1 September 2024", "1 December 2024"],
            ["Children exempt", "Under 13", "12 and under"],
            ["Nights taxed", "Up to 7 per stay", "Up to 7 in a row"],
            ["Other exemptions", "Stays for medical treatment", "Medical stays; people with a disability of 60% or more"],
          ],
        },
      },
      {
        h2: "Worked examples",
        list: [
          `Two adults and a 10-year-old for 5 nights in Lisbon: ${tax("pt-lisbon", "apartment", "2026-09-01", 5, 2, [10])} (the child does not pay).`,
          `Two adults and a 13-year-old for 5 nights in Porto: ${tax("pt-porto", "apartment", "2026-09-01", 5, 2, [13])} (the 13-year-old pays).`,
          `A couple for 10 nights: ${tax("pt-lisbon", "apartment", "2026-09-01", 10, 2)} in Lisbon and ${tax("pt-porto", "apartment", "2026-09-01", 10, 2)} in Porto, because only 7 nights count.`,
        ],
      },
      {
        h2: "Elsewhere in Portugal",
        paras: [
          "Many other municipalities charge their own taxa turística, with their own rates, seasons and exemptions. Check with your câmara municipal before you take bookings. Porto has said it is reviewing its regulation, but no new rate had been adopted at our last check.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Lisbon?", a: `${rate("pt-lisbon", "apartment")} per guest per night, for up to 7 nights. Children under 13 do not pay.` },
      { q: "How much is the tourist tax in Porto?", a: `${rate("pt-porto", "apartment")} per guest per night, for up to 7 consecutive nights (a maximum of ${money("pt-porto", 2100)} per person). Children aged 12 and under do not pay.` },
      { q: "Does all of Portugal have a tourist tax?", a: "No. Each municipality decides, and many have one. Check with the câmara municipal where your property is." },
    ],
    cta: {
      title: "Hosting in Portugal? Get the child ages and night limits right every time.",
      body: `Eco Tax Pay applies Lisbon's and Porto's rules to each booking, sends your guest a payment link in their language and keeps a receipt and a record of every stay. ${peace}`,
    },
  },
  {
    slug: "rome-tourist-tax-short-lets",
    imageAlt: "Rome Trastevere lane with ochre buildings, green shutters, cascading ivy and a parked scooter",
    title: "Rome City Tax for Short Lets and B&Bs | Eco Tax Pay",
    desc: `Rome's contributo di soggiorno for short lets is ${rate("it-rome", "apartment")} per person per night, up to 10 nights, with under-10s exempt. All non-hotel rates and examples.`,
    h1: "Rome's city tax (contributo di soggiorno) for short lets and B&Bs",
    lead: `In Rome, guests in short-term rentals, holiday apartments, rooms and B&Bs pay a contributo di soggiorno of ${rate("it-rome", "apartment")} per person per night, for up to 10 consecutive nights. Children under 10 do not pay.`,
    topic: "Italy",
    published: "2027-01-07",
    updated: "2027-01-07",
    regions: ["it-rome"],
    sections: [
      {
        h2: "Rates for non-hotel accommodation",
        table: {
          head: ["Accommodation", "Per person per night"],
          rows: [
            ["Guest house (affittacamere), 1st category", rate("it-rome", "guesthouse1")],
            ["Short-term rentals, holiday apartments (case vacanze), rooms, 2nd category guest houses, B&Bs, agriturismi", rate("it-rome", "apartment")],
            ["3rd category guest houses, 2nd category holiday apartments", rate("it-rome", "guesthouse3")],
            ["Hostels", rate("it-rome", "hostel")],
          ],
        },
        after: ["These rates have applied since 1 October 2023. Hotels pay between €4 and €10 depending on their stars."],
      },
      {
        h2: "Worked examples",
        list: [
          `A couple in a short let for 4 nights: ${tax("it-rome", "apartment", "2026-09-01", 4, 2)}.`,
          `Two adults with children aged 9 and 12, for 12 nights: ${tax("it-rome", "apartment", "2026-09-01", 12, 2, [9, 12])}. The 9-year-old is exempt and only 10 nights count.`,
        ],
      },
      {
        h2: "Tips for Rome hosts",
        list: [
          "Know your category: the rate depends on how your accommodation is classified.",
          "Count the night limit per stay: after 10 consecutive nights nothing more is due.",
          "Ask guests for the ages of any children when they book, so you can apply the under-10 exemption.",
          "Collect before arrival and keep a record of every stay for your declarations.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Rome for an Airbnb?", a: `For a short-term rental, ${rate("it-rome", "apartment")} per person per night, for up to 10 consecutive nights.` },
      { q: "Do children pay the Rome city tax?", a: "Children under 10 are exempt." },
      { q: "How much is the Rome city tax for hotels?", a: "Hotels pay between €4 and €10 per person per night, depending on their stars." },
    ],
    cta: {
      title: "Rome host? Let every booking work out its own city tax.",
      body: `Eco Tax Pay applies the right Rome rate for your accommodation, the under-10 exemption and the 10-night limit, and gets it paid before arrival with a receipt for every stay. ${peace}`,
    },
  },
  {
    slug: "percentage-city-taxes-berlin-vienna-amsterdam",
    imageAlt: "Elegant European city apartment with tall windows, ornate walls, a green velvet sofa and flowers",
    title: "Percentage Tourist Taxes: Berlin, Vienna & More | Eco Tax Pay",
    desc: "Berlin, Vienna, Amsterdam and Edinburgh charge tourist tax as a percentage of the room price. How they compare, what counts as the price, and examples.",
    h1: "Tourist taxes charged as a percentage: Berlin, Vienna, Amsterdam and Edinburgh compared",
    lead: "Some cities do not charge a fixed amount per guest. Instead, the tourist tax is a percentage of what you charge for the room, so it rises and falls with your prices. Here is how four of them compare.",
    topic: "Explainer",
    published: "2027-01-10",
    updated: "2027-01-10",
    regions: ["de-berlin", "at-vienna", "nl-amsterdam", "gb-edinburgh"],
    sections: [
      {
        h2: "Four percentage taxes compared",
        table: {
          head: ["City", "Rate", "Charged on", "Limit"],
          rows: [
            ["Berlin", pct("de-berlin", "apartment"), "Net room price, without VAT and extras such as breakfast", "None"],
            ["Vienna", `${pct("at-vienna", "apartment", 0)} (${pct("at-vienna", "apartment", 1)} from 1 July 2027)`, "Room price, without VAT and breakfast", "None"],
            ["Amsterdam", `${pct("nl-amsterdam", "apartment", 0)} in 2026 (${pct("nl-amsterdam", "apartment", 1)} reported for 2027)`, "Overnight price, without VAT", "None"],
            ["Edinburgh", pct("gb-edinburgh", "apartment"), "Accommodation cost, without VAT and extras", "First 5 nights"],
          ],
        },
      },
      {
        h2: "The same stay in four cities",
        paras: ["A 3-night stay at 120 a night (euros, or pounds in Edinburgh):"],
        list: [
          `Berlin: ${tax("de-berlin", "apartment", "2026-09-01", 3, 2, [], 120)}`,
          `Vienna: ${tax("at-vienna", "apartment", "2026-09-01", 3, 2, [], 120)}, or ${tax("at-vienna", "apartment", "2027-08-01", 3, 2, [], 120)} for a stay after 1 July 2027`,
          `Amsterdam: ${tax("nl-amsterdam", "apartment", "2026-09-01", 3, 2, [], 120)} in 2026`,
          `Edinburgh: ${tax("gb-edinburgh", "apartment", "2026-09-01", 3, 2, [], 120)}`,
        ],
        after: [`For a 10-night stay at the same price, Berlin's tax grows to ${tax("de-berlin", "apartment", "2026-09-01", 10, 2, [], 120)}, while Edinburgh's stops at ${tax("gb-edinburgh", "apartment", "2026-09-01", 10, 2, [], 120)} because only 5 nights count.`],
      },
      {
        h2: "Getting percentage taxes right",
        list: [
          "Use the real price of each booking, after discounts, not your standard rate.",
          "Leave out VAT and the extras each city excludes, such as breakfast.",
          "The number of guests does not change the amount, but the price and the number of nights do.",
          "Rates change: Vienna's rises in July 2027 and Amsterdam's is due to rise in 2027.",
        ],
      },
    ],
    faq: [
      { q: "Which cities charge tourist tax as a percentage?", a: "Among others, Berlin, Vienna, Amsterdam and Edinburgh charge a percentage of the room price instead of a fixed amount per guest." },
      { q: "Does the number of guests change a percentage tourist tax?", a: "No. It is worked out from the price of the accommodation, so only the price and the number of nights matter." },
      { q: "Is VAT included when working out the percentage?", a: "No. In all four cities the percentage is worked out on the price without VAT, and some extras are left out too." },
    ],
    cta: {
      title: "Percentage taxes, worked out from every booking's real price.",
      body: `Eco Tax Pay calculates the tax from each stay's own nightly price, applies each city's limits, and gets it paid before arrival with a numbered receipt for every booking. ${peace}`,
    },
  },
  {
    slug: "prague-tourist-fee-hosts",
    imageAlt: "Prague old town rooftops at sunrise with red roofs, pastel baroque facades, spires and a stone bridge",
    title: "Prague Local Tourist Fee: A Guide for Hosts | Eco Tax Pay",
    desc: `Prague's local tourist fee is ${rate("cz-prague", "apartment")} per guest per night, with under-18s exempt. How hosts charge and collect it, with examples.`,
    h1: `Prague's local tourist fee: ${rate("cz-prague", "apartment")} per guest per night, explained for hosts`,
    lead: `Every guest aged 18 or over staying in paid accommodation in Prague pays a local tourist fee of ${rate("cz-prague", "apartment")} per night. Hosts collect it and pay it to the city.`,
    topic: "Czechia",
    published: "2027-01-13",
    updated: "2027-01-13",
    regions: ["cz-prague"],
    sections: [
      {
        h2: "How the fee works",
        list: [
          `${rate("cz-prague", "apartment")} per person per night, in every type of accommodation.`,
          "Guests under 18 do not pay, under the Czech law on local fees.",
          "It is charged in Czech koruna, so work out the amount in CZK even if you price your stay in euros.",
        ],
      },
      {
        h2: "Worked examples",
        list: [
          `A couple for 4 nights: ${tax("cz-prague", "apartment", "2026-09-01", 4, 2)}.`,
          `Two adults and a 15-year-old for 4 nights: ${tax("cz-prague", "apartment", "2026-09-01", 4, 2, [15])} (the 15-year-old does not pay).`,
        ],
      },
      {
        h2: "Will it go up?",
        paras: [
          "Prague 1, the city-centre district, has been pushing for a higher fee, but no increase had been adopted at our last check. We will update our Prague rates if that changes.",
        ],
      },
      {
        h2: "Collecting it as a host",
        list: [
          "Mention the fee in your listing and booking confirmation.",
          "Collect it before arrival, in CZK or the equivalent your guest pays in.",
          "Keep each stay's dates, number of adult guests and amount for your declarations to the city.",
        ],
      },
    ],
    faq: [
      { q: "How much is the tourist tax in Prague?", a: `${rate("cz-prague", "apartment")} per person per night for guests aged 18 or over.` },
      { q: "Do children pay the Prague tourist fee?", a: "No. Guests under 18 are exempt." },
      { q: "Is the Prague tourist fee going up?", a: "Prague 1 has called for an increase, but none had been adopted at our last check." },
    ],
    cta: {
      title: "Prague host? Collect the tourist fee before guests arrive.",
      body: `Eco Tax Pay works out the fee in CZK for every booking, applies the under-18 exemption, sends your guest a payment link in their language and keeps a receipt for every stay. ${peace}`,
    },
  },
];
