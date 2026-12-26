// Homepage copy for English and Maltese: global hero (hosts everywhere), Malta sections below (home market).
// Was Malta-first 2026-11-29; made global 2026-11-30 at the user's request.
// Malta-first homepage copy (English and Maltese only; the other languages keep the Europe homepage).
// Approved blueprint, 29 Nov 2026 — keyword research and competitor analysis in strategy/seo.
// Rates are passed in from the rate data (src/lib/taxRules.ts) so the copy never drifts from what we charge.
// When the 2027 legal notice is published (MALTA_NEW_RATES_FROM set), `law2027` switches the wording.

export const MALTA_HOME_LOCALES = ["en", "mt"] as const;
export const isMaltaHome = (locale: string) => (MALTA_HOME_LOCALES as readonly string[]).includes(locale);

export type MaltaVars = {
  /** "€1.50" — per adult per night now. */ rate: string;
  /** "€22.50" — cap per person per visit now. */ cap: string;
  /** 15 — nights until the cap is reached. */ capNights: number;
  /** "1 July 2026" — when the current rate started. */ since: string;
  /** "29 November 2026" — when we last checked the official sources. */ checked: string;
  /** "€3" — monthly price. */ price: string;
  /** "1 January 2027", or null while the 2027 rates are only announced. */ law2027: string | null;
  /** "€12.00" — 2 adults × 4 nights at today's rate. */ example: string;
  /** Number of destinations covered. */ count: number;
};

type Item = { title: string; body: string };
export type MaltaCopy = {
  meta: { title: string; desc: string };
  hero: { eyebrow: string; line1: string; line2: string; line3: string; sub: string; points: string[]; secondary: string };
  facts: { eyebrow: string; title: string; rows: [string, string][]; checked: string; source: string; cta: string };
  problem: { eyebrow: string; title: string; body: string; items: Item[]; close: string };
  how: { title1: string; title2: string };
  sees: { title1: string; title2: string };
  features: { title1: string; title2: string };
  pricing: { title1: string; title2: string };
  calc: { eyebrow: string; title: string; body: string; example: string; cta: string };
  y2027: { eyebrow: string; title: string; body: string[]; cta: string };
  audience: { eyebrow: string; title: string; items: (Item & { cta: "start" | "contact" | "manager" })[] };
  compare: { eyebrow: string; title: string; cols: [string, string, string]; rows: [string, string, string, string][]; note: string };
  compliance: { eyebrow: string; title: string; body: string; items: Item[]; cta: string };
  trust: { eyebrow: string; title: string; body: string; points: string[]; cta: string };
  guests: { eyebrow: string; title: string; body: string; cta: string };
  faq: { eyebrow: string; title: string; intro: string; items: { q: string; a: string }[] };
  beyond: { title: string; body: string };
  final: { title1: string; title2: string; body: string };
};

const en = (v: MaltaVars): MaltaCopy => ({
  meta: {
    title: "Collect Tourist Tax & Malta Eco Tax From Guests | Eco Tax Pay",
    desc: "Collect tourist tax from every guest before they arrive, in any city or country, from Malta's eco tax to Rome and Barcelona. No guest fees. Try it for free.",
  },
  hero: {
    eyebrow: "For hosts everywhere · from Malta to Rome",
    line1: "Collect tourist\u00a0tax",
    line2: "before",
    line3: "your guests arrive.",
    sub: `Eco Tax Pay works out the right tourist, city or eco tax for every booking in ${v.count} destinations, or your own local rate anywhere, sends your guest a payment link in their language, and gives you a numbered receipt. Your guest pays the tax and nothing else, straight to you.`,
    points: [
      `Verified rates for ${v.count} destinations, from Malta and Rome to Barcelona and Lisbon, or set your own`,
      "Airbnb, Booking.com, Vrbo and 20+ more calendars",
      "No fee for your guests: card, bank transfer, Revolut, PayPal and more go straight to you",
    ],
    secondary: "See what your guest receives",
  },
  facts: {
    eyebrow: "At a glance",
    title: "Malta eco tax at a glance",
    rows: [
      ["Rate", `${v.rate} per night for every guest aged 18 or over, since ${v.since}`],
      ["Cap", `${v.cap} per person per visit (${v.capNights} nights)`],
      ["Who pays", "The guest. Children under 18 don't pay (keep a record that you checked their age)."],
      ["Who collects it", "The licensed accommodation operator, who declares it and pays it over"],
      ["On the receipt", "A separate item on the fiscal receipt, with no VAT and no commission"],
      ["Returns", "Every month from January 2027 on the Eco Contribution Portal, by the last day of the following month, even with no bookings. Q4 2026: by 15 February 2027"],
      ["2027", v.law2027 ? `New rates from ${v.law2027}: €10 a night for short lets (cap €80), €8 for hotels (cap €64)` : "€10 for short lets and €8 for hotels announced in Budget 2027; not law yet"],
    ],
    checked: `Checked ${v.checked}`,
    source: "Source: Malta Tourism Authority",
    cta: "Read the full Malta eco tax guide",
  },
  problem: {
    eyebrow: "Sound familiar?",
    title: "Airbnb and Booking.com don't collect every tourist tax. In Malta, you do.",
    body: "The guest owes it, but the law makes you collect it, record it and pay it over. Most hosts still do that by hand.",
    items: [
      { title: "Cash left on the kitchen table", body: `“Just leave ${v.example} by the coffee machine.” Then you count it, note it and hope it's all there.` },
      { title: "A screenshot is not a payment", body: "A guest's banking-app screenshot proves nothing. Back to your statement you go." },
      { title: "Chasing guests after check-out", body: "Once they've left Malta, the eco-tax you didn't collect is still yours to pay." },
    ],
    close: "Eco Tax Pay settles it before arrival, so there is nothing to chase.",
  },
  how: { title1: "From booking", title2: "to receipt." },
  sees: { title1: "What your", title2: "guest sees." },
  features: { title1: "Everything the eco contribution needs,", title2: "in one place." },
  pricing: { title1: "One price for you.", title2: "Nothing extra for your guests." },
  calc: {
    eyebrow: "Calculator",
    title: "Work out the eco tax for any stay",
    body: `Choose the dates, the adults and any children. Guests under 18 are left out and the ${v.cap} cap is applied automatically.`,
    example: `Example: 2 adults staying 4 nights pay ${v.example} (2 × 4 × ${v.rate}).`,
    cta: "Collect this from your guest automatically",
  },
  y2027: {
    eyebrow: "2027",
    title: v.law2027 ? "The 2027 eco tax rise: €10 a night from 1 January" : "The 2027 eco tax rise: what is announced, and what is law",
    body: v.law2027
      ? [
          `From ${v.law2027} the eco contribution is €10 per adult a night for short lets, capped at €80, and €8 for hotels and guest houses, capped at €64.`,
          "Eco Tax Pay already uses the new rates for every stay from that date. You don't have to change a thing.",
        ]
      : [
          "Budget 2027, presented on 26 October 2026, announced a rise from 1 January 2027: €10 per adult a night for short lets (capped at €80), and €8 for hotels and guest houses (capped at €64).",
          `When we last checked, on ${v.checked}, no legal notice had been published, so ${v.rate} still applies.`,
          "The day the new rate becomes law, Eco Tax Pay switches every new link to it. You don't have to change a thing.",
        ],
    cta: "Track every rate change",
  },
  audience: {
    eyebrow: "Who it's for",
    title: "Built for every kind of host",
    items: [
      { title: "One or two holiday lets", body: "Set up in ten minutes. Links go out from your phone, and the eco-tax is settled before the keys are.", cta: "start" },
      { title: "B&Bs and guest houses", body: "Many rooms, one list. See who has paid today and send the rest a reminder.", cta: "start" },
      { title: "Property managers", body: "Every owner's properties in one account, with stays and receipts per property for each owner's return. €2.50 per property, per month.", cta: "manager" },
      { title: "Hotels and aparthotels", body: "Hotel, aparthotel and hostel rates and caps are built in, including the announced 2027 hotel rate.", cta: "contact" },
    ],
  },
  compare: {
    eyebrow: "Compare",
    title: "Eco Tax Pay compared with cash, transfers and guest-fee apps",
    cols: ["Cash or bank transfer", "Guest-fee apps", "Eco Tax Pay"],
    rows: [
      ["Extra fee for your guest", "None", "A service fee on every booking", "None"],
      ["Where the money goes", "To you", "Through the app's payment account", "Straight to you"],
      ["Works without a channel manager", "Yes", "Varies", "Yes, with any calendar"],
      ["Correct amount, cap and 18+ rule", "Your own maths", "Yes", "Yes"],
      ["Numbered receipt for the guest", "No", "Yes", "Yes"],
      ["Languages for your guest", "Yours", "Mostly English", "Six"],
      ["Rates checked against official sources, with dates", "No", "Not shown", "Yes, with a public changelog"],
      ["Cost to you", "Your time", "Free for the host", `${v.price} a month after 30 days free`],
    ],
    note: "Guest-fee apps typically add about €1.50–€2 to each booking. At six bookings a month, your guests pay more than our whole subscription.",
  },
  compliance: {
    eyebrow: "Compliance",
    title: "Staying compliant with the Malta Tourism Authority",
    body: "Collecting the eco-tax is half the job. These are the rules that catch hosts out.",
    items: [
      { title: "Monthly return deadlines", body: "From January 2027, returns and payment are due every month, by the last day of the following month, through the official eco-contribution portal. The Q4 2026 return is due by 15 February 2027." },
      { title: "Nil returns", body: "No bookings in a month? A return is still due." },
      { title: "The receipt rule", body: "The eco contribution must appear on your fiscal receipt as its own item, without VAT or commission. Eco Tax Pay's payment receipt shows it on its own line too, and records every stay." },
      { title: "Your MTA licence", body: "Holiday lets in Malta and Gozo need a Malta Tourism Authority licence before they take guests, and the licence holder is responsible for the eco contribution." },
      { title: "Guests under 18", body: "Guests count as 18 or over unless you have evidence. From 2027, keep a register of ages and the evidence for anyone under 18, such as a passport or ID, in case the MTA asks for it." },
    ],
    cta: "How to file the eco contribution return",
  },
  trust: {
    eyebrow: "Trust",
    title: "Your money and your guests' data stay yours",
    body: "Payments go straight to your own account: Eco Tax Pay never holds the eco-tax. We are a Malta-based company, independent of the Malta Tourism Authority.",
    points: [
      "Card payments run on your own Stripe or card provider",
      "Data hosted in the EU (Frankfurt)",
      "ID documents are optional and visible only to you",
      "Every rate checked against official sources, with a public changelog",
    ],
    cta: "How we research every rate",
  },
  guests: {
    eyebrow: "For guests",
    title: "Staying in Malta? What guests pay",
    body: `If you're 18 or over, you pay ${v.rate} per night, up to ${v.cap} per visit. Children don't pay. Your host collects it, usually before arrival, and gives you a receipt.`,
    cta: "Malta tourist tax explained",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Malta eco tax questions, answered",
    intro: "What Malta hosts ask before they start. Each answer is checked against the official sources.",
    items: [
      {
        q: "How much is the eco tax in Malta?",
        a: v.law2027
          ? `${v.rate} per night for each guest aged 18 or over, up to ${v.cap} per person per visit, until ${v.law2027}. From then, €10 a night for short lets (cap €80) and €8 for hotels (cap €64).`
          : `${v.rate} per night for each guest aged 18 or over, up to ${v.cap} per person per visit, since ${v.since}. A rise to €10 for short lets and €8 for hotels from 2027 has been announced but is not yet law.`,
      },
      { q: "Does Airbnb collect the eco tax in Malta?", a: "No. Neither Airbnb nor Booking.com collects Malta's eco contribution. The host collects it from each guest and declares it to the Malta Tourism Authority." },
      { q: "Who has to pay the eco contribution?", a: "Every guest aged 18 or over in licensed tourist accommodation in Malta and Gozo. The operator collects it and pays it over." },
      { q: "Are children charged?", a: "No. Guests under 18 do not pay the eco contribution." },
      { q: "When is the eco-contribution return due?", a: "From January 2027, every month: by the last day of the following month, through the official eco-contribution portal. The Q4 2026 return is due by 15 February 2027. A nil return is due even when you had no bookings." },
      { q: "How do guests pay with Eco Tax Pay?", a: "Through a personal link: by card through your own payment link, bank transfer, Revolut, PayPal, Wise and more. The money goes straight to you, and card payments through Stripe are confirmed automatically." },
      { q: "Does Eco Tax Pay file my return?", a: "Not yet. You file it on the official portal as usual; Eco Tax Pay gives you a numbered receipt for every guest and an export of every stay, so the return takes minutes." },
      { q: "What does it cost?", a: `${v.price} a month after a 30-day free trial, for up to 3 properties with unlimited rooms. Property managers pay €2.50 per property, per month. No fee for your guests and no commission on the eco-tax.` },
    ],
  },
  beyond: { title: `Tourist tax rates for ${v.count} destinations`, body: "One account for every property you host: verified rates for Malta, Rome, Florence, Milan, Naples, Barcelona, the Balearic Islands, Lisbon, Porto, Greece, Amsterdam, Berlin, Vienna, Prague, Edinburgh, Dubrovnik, Ljubljana and Oʻahu, or your own local rate anywhere else." },
  final: { title1: "Collect your next guest's", title2: "tourist tax in two minutes.", body: "Add your property, connect your calendar and send the first link today. 30 days free." },
});

const mt = (v: MaltaVars): MaltaCopy => ({
  meta: {
    title: "Iġbor it-Taxxa Turistika u l-Eco Tax ta' Malta | Eco Tax Pay",
    desc: "Iġbor it-taxxa turistika mingħand kull mistieden qabel jasal, f'kull belt jew pajjiż: l-eco tax ta' Malta, Ruma, Barċellona u aktar. Links f'6 lingwi. Ipprovah b'xejn.",
  },
  hero: {
    eyebrow: "Għal hosts kullimkien · minn Malta sa Ruma",
    line1: "Iġbor it-taxxa\u00a0turistika",
    line2: "qabel",
    line3: "jaslu l-mistednin tiegħek.",
    sub: `Eco Tax Pay jikkalkula t-taxxa turistika, tal-belt jew eco t-tajba għal kull booking f'${v.count} destinazzjoni, jew ir-rata lokali tiegħek kullimkien, jibgħat lill-mistieden link tal-ħlas bil-lingwa tiegħu, u jagħtik riċevuta numerata. Il-mistieden iħallas it-taxxa biss, direttament lilek.`,
    points: [
      `Rati ċċekkjati għal ${v.count} destinazzjoni, minn Malta u Ruma sa Barċellona u Lisbona, jew issettja r-rata tiegħek`,
      "Airbnb, Booking.com, Vrbo u aktar minn 20 kalendarju ieħor",
      "L-ebda ħlas żejjed għall-mistednin: karta, bank transfer, Revolut, PayPal u aktar jaslu direttament għandek",
    ],
    secondary: "Ara x'jirċievi l-mistieden",
  },
  facts: {
    eyebrow: "Fil-qosor",
    title: "L-eco tax ta' Malta fil-qosor",
    rows: [
      ["Rata", `${v.rate} kull lejl għal kull mistieden ta' 18-il sena jew aktar, mill-${v.since}`],
      ["Limitu", `${v.cap} għal kull persuna kull żjara (${v.capNights} lejl)`],
      ["Min iħallas", "Il-mistieden. It-tfal taħt it-18-il sena ma jħallsux (żomm rekord li ċċekkjajt l-età)."],
      ["Min jiġborha", "L-operatur liċenzjat tal-akkomodazzjoni, li jiddikjaraha u jħallasha"],
      ["Fuq ir-riċevuta", "Item separat fuq ir-riċevuta fiskali, mingħajr VAT u mingħajr kummissjoni"],
      ["Ritorni", "Kull xahar minn Jannar 2027 fuq il-Portal tal-Eco Contribution, sal-aħħar jum tax-xahar ta' wara, anke mingħajr bookings. Q4 2026: sal-15 ta' Frar 2027"],
      ["2027", v.law2027 ? `Rati ġodda mill-${v.law2027}: €10 kull lejl għal short lets (limitu €80), €8 għal lukandi (limitu €64)` : "€10 għal short lets u €8 għal lukandi mħabbra fil-Baġit 2027; għadhom mhumiex liġi"],
    ],
    checked: `Iċċekkjat ${v.checked}`,
    source: "Sors: Awtorità Maltija għat-Turiżmu",
    cta: "Aqra l-gwida sħiħa tal-eco tax ta' Malta",
  },
  problem: {
    eyebrow: "Tagħraf din?",
    title: "Airbnb u Booking.com ma jiġbrux kull taxxa turistika. F'Malta, int tiġborha.",
    body: "Il-mistieden għandu jħallasha, iżda l-liġi tobbligak tiġborha, tirreġistraha u tħallasha. Ħafna hosts għadhom jagħmlu dan bl-idejn.",
    items: [
      { title: "Flus kontanti fuq il-mejda tal-kċina", body: `“Ħalli ${v.example} ħdejn il-magna tal-kafè.” Imbagħad tgħoddhom, tniżżilhom u tittama li hemm kollox.` },
      { title: "Screenshot mhuwiex ħlas", body: "Screenshot mill-app tal-bank ma jipprova xejn. Lura għall-istatement tal-bank." },
      { title: "Tiġri wara l-mistednin wara li jitilqu", body: "Ladarba jkunu telqu minn Malta, l-eco tax li ma ġbartx xorta trid tħallasha int." },
    ],
    close: "Eco Tax Pay jsolviha qabel il-wasla, għalhekk m'hemm lil ħadd x'tiġri warajh.",
  },
  how: { title1: "Mill-booking", title2: "sar-riċevuta." },
  sees: { title1: "X'jara", title2: "l-mistieden tiegħek." },
  features: { title1: "Kull ma teħtieġ il-kontribuzzjoni ambjentali,", title2: "f'post wieħed." },
  pricing: { title1: "Prezz wieħed għalik.", title2: "Xejn żejjed għall-mistednin." },
  calc: {
    eyebrow: "Kalkulatur",
    title: "Ikkalkula l-eco tax għal kull soġġorn",
    body: `Agħżel id-dati, l-adulti u t-tfal. Il-mistednin taħt it-18-il sena jitħallew barra u l-limitu ta' ${v.cap} jiġi applikat awtomatikament.`,
    example: `Eżempju: 2 adulti għal 4 iljieli jħallsu ${v.example} (2 × 4 × ${v.rate}).`,
    cta: "Iġbor dan mingħand il-mistieden awtomatikament",
  },
  y2027: {
    eyebrow: "2027",
    title: "Iż-żieda fl-eco tax tal-2027: x'ġie mħabbar, u x'inhu liġi",
    body: v.law2027
      ? [
          `Mill-${v.law2027} il-kontribuzzjoni ambjentali hija €10 kull adult kull lejl għal short lets, b'limitu ta' €80, u €8 għal lukandi u guest houses, b'limitu ta' €64.`,
          "Eco Tax Pay diġà juża r-rati l-ġodda għal kull soġġorn minn dik id-data. M'għandek tibdel xejn.",
        ]
      : [
          "Il-Baġit 2027, ippreżentat fis-26 ta' Ottubru 2026, ħabbar żieda mill-1 ta' Jannar 2027: €10 kull adult kull lejl għal short lets (limitu €80), u €8 għal lukandi u guest houses (limitu €64).",
          `L-aħħar darba li ċċekkjajna, fil-${v.checked}, ma kien ġie ppubblikat l-ebda avviż legali, għalhekk għadha tapplika r-rata ta' ${v.rate}.`,
          "Il-jum li r-rata l-ġdida ssir liġi, Eco Tax Pay jaqleb kull link ġdid għaliha. M'għandek tibdel xejn.",
        ],
    cta: "Segwi kull bidla fir-rati",
  },
  audience: {
    eyebrow: "Għal min hu",
    title: "Mibni għal kull tip ta' host",
    items: [
      { title: "Kiri wieħed jew tnejn għall-btajjel", body: "Tibda f'għaxar minuti. Il-links joħorġu mill-mowbajl tiegħek, u l-eco tax titħallas qabel ma tingħata ċ-ċavetta.", cta: "start" },
      { title: "B&Bs u guest houses", body: "Ħafna kmamar, lista waħda. Ara min ħallas illum u ibgħat reminder lill-bqija.", cta: "start" },
      { title: "Property managers", body: "Il-proprjetajiet ta' kull sid f'kont wieħed, bis-soġġorni u r-riċevuti għal kull proprjetà għar-ritorn ta' kull sid. €2.50 għal kull proprjetà, kull xahar.", cta: "manager" },
      { title: "Lukandi u aparthotels", body: "Ir-rati u l-limiti tal-lukandi, aparthotels u hostels huma inklużi, inkluża r-rata mħabbra għal-lukandi tal-2027.", cta: "contact" },
    ],
  },
  compare: {
    eyebrow: "Qabbel",
    title: "Eco Tax Pay meta mqabbel ma' flus kontanti, transfers u apps b'ħlas għall-mistieden",
    cols: ["Kontanti jew bank transfer", "Apps b'ħlas għall-mistieden", "Eco Tax Pay"],
    rows: [
      ["Ħlas żejjed għall-mistieden", "Xejn", "Service fee fuq kull booking", "Xejn"],
      ["Fejn imorru l-flus", "Għandek", "Permezz tal-kont tal-ħlas tal-app", "Direttament għandek"],
      ["Jaħdem mingħajr channel manager", "Iva", "Jiddependi", "Iva, ma' kull kalendarju"],
      ["Ammont, limitu u regola tat-18 korretti", "Il-kalkoli tiegħek", "Iva", "Iva"],
      ["Riċevuta numerata għall-mistieden", "Le", "Iva", "Iva"],
      ["Lingwi għall-mistieden", "Tiegħek", "L-aktar bl-Ingliż", "Sitta"],
      ["Rati ċċekkjati ma' sorsi uffiċjali, bid-dati", "Le", "Mhux muri", "Iva, b'changelog pubbliku"],
      ["Kemm jiswielek", "Il-ħin tiegħek", "B'xejn għall-host", `${v.price} fix-xahar wara 30 jum b'xejn`],
    ],
    note: "Apps b'ħlas għall-mistieden normalment iżidu madwar €1.50–€2 fuq kull booking. B'sitt bookings fix-xahar, il-mistednin tiegħek iħallsu aktar mill-abbonament kollu tagħna.",
  },
  compliance: {
    eyebrow: "Konformità",
    title: "Kif tibqa' konformi mal-Awtorità Maltija għat-Turiżmu",
    body: "Il-ġbir tal-eco tax huwa nofs ix-xogħol. Dawn huma r-regoli li jaqbdu lill-hosts.",
    items: [
      { title: "L-iskadenzi tar-ritorn kull xahar", body: "Minn Jannar 2027, ir-ritorni u l-ħlas huma dovuti kull xahar, sal-aħħar jum tax-xahar ta' wara, permezz tal-portal uffiċjali tal-eco-contribution. Ir-ritorn tal-Q4 2026 huwa dovut sal-15 ta' Frar 2027." },
      { title: "Ritorni nil", body: "L-ebda booking f'xahar? Xorta jrid isir ritorn." },
      { title: "Ir-regola tar-riċevuta", body: "Il-kontribuzzjoni ambjentali trid tidher fuq ir-riċevuta fiskali tiegħek bħala item separat, mingħajr VAT jew kummissjoni. Ir-riċevuta tal-ħlas ta' Eco Tax Pay turiha wkoll fuq linja għaliha, u tirreġistra kull soġġorn." },
      { title: "Il-liċenzja tal-MTA tiegħek", body: "Il-kiri għall-btajjel f'Malta u Għawdex jeħtieġ liċenzja tal-Awtorità Maltija għat-Turiżmu qabel jilqa' mistednin, u d-detentur tal-liċenzja huwa responsabbli għall-kontribuzzjoni ambjentali." },
      { title: "Mistednin taħt it-18", body: "Il-mistednin jitqiesu ta' 18-il sena jew aktar sakemm ma tiċċekkjax. Żomm rekord li ċċekkjajt l-età tat-tfal, iżda żżommx kopji tad-dokumenti tal-identità għal dan." },
    ],
    cta: "Kif tagħmel ir-ritorn tal-eco contribution",
  },
  trust: {
    eyebrow: "Fiduċja",
    title: "Il-flus tiegħek u d-data tal-mistednin jibqgħu tiegħek",
    body: "Il-ħlasijiet imorru direttament fil-kont tiegħek: Eco Tax Pay qatt ma jżomm l-eco tax. Aħna kumpanija bbażata f'Malta, indipendenti mill-Awtorità Maltija għat-Turiżmu.",
    points: [
      "Il-ħlasijiet bil-karta jsiru permezz tal-Stripe jew il-fornitur tal-karti tiegħek",
      "Data ospitata fl-UE (Frankfurt)",
      "Id-dokumenti tal-identità huma fakultattivi u jarahom int biss",
      "Kull rata ċċekkjata ma' sorsi uffiċjali, b'changelog pubbliku",
    ],
    cta: "Kif nirriċerkaw kull rata",
  },
  guests: {
    eyebrow: "Għall-mistednin",
    title: "Se toqgħod Malta? X'iħallsu l-mistednin",
    body: `Jekk għandek 18-il sena jew aktar, tħallas ${v.rate} kull lejl, sa ${v.cap} kull żjara. It-tfal ma jħallsux. Il-host tiegħek jiġborha, normalment qabel il-wasla, u jagħtik riċevuta.`,
    cta: "It-taxxa turistika ta' Malta spjegata",
  },
  faq: {
    eyebrow: "Mistoqsijiet",
    title: "Mistoqsijiet dwar l-eco tax ta' Malta, imwieġba",
    intro: "Dak li jistaqsu l-hosts f'Malta qabel jibdew. Kull tweġiba hija ċċekkjata mas-sorsi uffiċjali.",
    items: [
      {
        q: "Kemm hi l-eco tax f'Malta?",
        a: v.law2027
          ? `${v.rate} kull lejl għal kull mistieden ta' 18-il sena jew aktar, sa ${v.cap} għal kull persuna kull żjara, sal-${v.law2027}. Minn dakinhar, €10 kull lejl għal short lets (limitu €80) u €8 għal lukandi (limitu €64).`
          : `${v.rate} kull lejl għal kull mistieden ta' 18-il sena jew aktar, sa ${v.cap} għal kull persuna kull żjara, mill-${v.since}. Żieda għal €10 għal short lets u €8 għal lukandi mill-2027 ġiet imħabbra iżda għadha mhix liġi.`,
      },
      { q: "Airbnb jiġbor l-eco tax f'Malta?", a: "Le. La Airbnb u lanqas Booking.com ma jiġbru l-kontribuzzjoni ambjentali ta' Malta. Il-host jiġborha mingħand kull mistieden u jiddikjaraha lill-Awtorità Maltija għat-Turiżmu." },
      { q: "Min irid iħallas il-kontribuzzjoni ambjentali?", a: "Kull mistieden ta' 18-il sena jew aktar f'akkomodazzjoni turistika liċenzjata f'Malta u Għawdex. L-operatur jiġborha u jħallasha." },
      { q: "It-tfal iħallsu?", a: "Le. Il-mistednin taħt it-18-il sena ma jħallsux il-kontribuzzjoni ambjentali." },
      { q: "Meta jrid isir ir-ritorn tal-eco-contribution?", a: "Minn Jannar 2027, kull xahar: sal-aħħar jum tax-xahar ta' wara, permezz tal-portal uffiċjali tal-eco-contribution. Ir-ritorn tal-Q4 2026 huwa dovut sal-15 ta' Frar 2027. Ritorn nil huwa dovut anke meta ma kellekx bookings." },
      { q: "Kif iħallsu l-mistednin b'Eco Tax Pay?", a: "Permezz ta' link personali: bil-karta permezz tal-link tal-ħlas tiegħek, bank transfer, Revolut, PayPal, Wise u aktar. Il-flus jaslu direttament għandek, u l-ħlasijiet bil-karta permezz ta' Stripe jiġu kkonfermati awtomatikament." },
      { q: "Eco Tax Pay jagħmel ir-ritorn għalija?", a: "Għadu le. Tagħmlu fuq il-portal uffiċjali bħas-soltu; Eco Tax Pay jagħtik riċevuta numerata għal kull mistieden u export ta' kull soġġorn, għalhekk ir-ritorn jieħu ftit minuti." },
      { q: "Kemm jiswa?", a: `${v.price} fix-xahar wara prova ta' 30 jum b'xejn, għal sa 3 proprjetajiet bi kmamar bla limitu. Il-property managers iħallsu €2.50 għal kull proprjetà, kull xahar. L-ebda ħlas għall-mistednin u l-ebda kummissjoni fuq l-eco tax.` },
    ],
  },
  beyond: { title: `Rati tat-taxxa turistika għal ${v.count} destinazzjoni`, body: "Kont wieħed għal kull proprjetà: rati ċċekkjati għal Malta, Ruma, Firenze, Milan, Napli, Barċellona, il-Baleari, Lisbona, Porto, il-Greċja, Amsterdam, Berlin, Vjenna, Praga, Edinburgh, Dubrovnik, Ljubljana u Oʻahu, jew ir-rata lokali tiegħek kullimkien ieħor." },
  final: { title1: "Iġbor it-taxxa turistika tal-mistieden li jmiss", title2: "f'żewġ minuti.", body: "Żid il-proprjetà tiegħek, qabbad il-kalendarju u ibgħat l-ewwel link illum. 30 jum b'xejn." },
});

export function maltaCopy(locale: string, v: MaltaVars): MaltaCopy {
  return locale === "mt" ? mt(v) : en(v);
}
