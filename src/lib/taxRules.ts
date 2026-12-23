// Tourist / eco tax rules per destination.
//
// ⚠️ Rates change often and published sources sometimes disagree. Every region
// carries `verifiedOn` + `sources`. Confirm each rate with the official authority
// before taking live payments, and update `verifiedOn` when you do.
//
// All money is in integer cents. Season dates are "MM-DD" (inclusive) and may
// wrap the new year (e.g. from "11-01" to "04-30").

export type Basis =
  | "person_night" // rate × taxable guests × nights
  | "unit_night" // rate × nights (per room / property, guest count irrelevant)
  | "percent"; // percent of the nightly accommodation price

export type Season = {
  from: string;
  to: string;
  /** Amount in the region's minor currency unit (cents, pence, haléř…). Not used for percent taxes. */
  rateCents?: number;
  /** For percent taxes whose percentage changes on a date. */
  percent?: number;
  label?: string;
  /** Optional legal validity window (YYYY-MM-DD): from inclusive, until exclusive. Used for rate changes. */
  validFrom?: string;
  validUntil?: string;
  /** Maximum per person for the whole stay (person_night only). Taken from the rate in force at check-in. */
  capPerPersonCents?: number;
};

export type AccommodationType = {
  id: string;
  label: string;
  /** Plural phrase used in the guest explanation ("staying in hotels"). */
  guestLabel?: string;
  basis: Basis;
  seasons?: Season[]; // for person_night / unit_night
  percent?: number; // for percent basis, e.g. 12.5
  /** Night cap for this type only (overrides the region's maxNights), e.g. Milan caps rentals at 14 but not B&Bs. */
  maxNights?: number;
};

export type Region = {
  id: string;
  name: string;
  /** How the place is named in a sentence ("In Malta, …"). Defaults to `name`. */
  placeName?: string;
  taxName: string;
  /** ISO currency code. Only currencies with 2 decimal places are supported. */
  currency: string;
  /** Guests younger than this are exempt (omit = everyone pays). */
  minTaxableAge?: number;
  /** Only the first N nights of a stay are taxed. */
  maxNights?: number;
  /** Multiplier applied from night `fromNight` onwards (e.g. 50% from the 9th night). */
  longStay?: { fromNight: number; multiplier: number };
  /** The rate in force on the check-in date applies to the whole stay (Malta: official portal rule), instead of night by night. */
  rateByCheckIn?: boolean;
  /** VAT added on top of the tax (percent), e.g. 10 in the Balearic Islands. */
  vatPercent?: number;
  /** Guests aged fromAge–toAge (inclusive) pay a fraction, e.g. Croatia: 12–17 pay 50%. */
  childReduction?: { fromAge: number; toAge: number; multiplier: number };
  accommodationTypes: AccommodationType[];
  notes?: string;
  verifiedOn: string;
  sources: string[];
};

export type Country = { code: string; name: string; flag: string; regions: Region[] };

// Malta Budget 2027: from 1 Jan 2027 holiday rentals (apartments, houses, rooms) pay
// €10/adult/night capped at €80, and hotels and other collective accommodation pay
// €8/adult/night capped at €64. Until then both pay €1.50 (cap €22.50).
// Announced in the Budget; check the legal notice (legislation.mt / MTA) and adjust this
// date if it starts later. Nights before this date keep the old rate.
// Set to null to switch the new rates off again.
// On: the Malta Tourism Authority states the new rates apply to stays checking in from 1 January 2027
// (MTA environmental contribution page, checked 23 Dec 2026; Eco-Contribution Act as amended on the basis of Bill No. 15 of 2026).
export const MALTA_NEW_RATES_FROM: string | null = "2027-01-01";

type RatePeriod = { rateCents: number; capPerPersonCents?: number };
function rateChange(current: RatePeriod, next: RatePeriod, from: string | null): Season[] {
  if (!from) return [{ from: "01-01", to: "12-31", ...current }];
  return [
    { from: "01-01", to: "12-31", ...current, validUntil: from },
    { from: "01-01", to: "12-31", ...next, validFrom: from },
  ];
}

type Rate = Pick<AccommodationType, "basis" | "seasons" | "percent" | "maxNights">;
/** Several accommodation types that the law taxes the same way. Keep ids stable: saved apartments reference them. */
function sameRate(rate: Rate, guestLabel: string, types: [id: string, label: string][]): AccommodationType[] {
  return types.map(([id, label]) => ({ id, label, guestLabel, ...rate }));
}
const allYear = (rateCents: number): Season[] => [{ from: "01-01", to: "12-31", rateCents }];

// The usual list for places where every type pays the same rate.
const EVERY_TYPE: [string, string][] = [
  ["apartment", "Apartment"],
  ["room", "Room in a home"],
  ["guesthouse", "Guest house"],
  ["bnb", "Bed & breakfast"],
  ["house", "Holiday house / villa"],
  ["hotel", "Hotel"],
  ["aparthotel", "Aparthotel / serviced apartment"],
  ["hostel", "Hostel"],
  ["any", "Other accommodation"],
];

export const COUNTRIES: Country[] = [
  {
    code: "ES",
    name: "Spain",
    flag: "🇪🇸",
    regions: [
      {
        id: "es-balearic",
        name: "Balearic Islands (Mallorca, Menorca, Ibiza, Formentera)",
        placeName: "the Balearic Islands",
        taxName: "Sustainable Tourism Tax (Ecotasa / ITS)",
        currency: "EUR",
        minTaxableAge: 16,
        // Official: half price from the 9th day of a stay in the same establishment, and 10% VAT on top.
        longStay: { fromNight: 9, multiplier: 0.5 },
        vatPercent: 10,
        accommodationTypes: [
          ...sameRate(
            { basis: "person_night", seasons: [
              { from: "05-01", to: "10-31", rateCents: 200, label: "High season" },
              { from: "11-01", to: "04-30", rateCents: 50, label: "Low season" },
            ] },
            "holiday rentals, tourist apartments (1–3 keys) and 1–3★ hotels",
            [
              ["apartment", "Apartment / tourist apartment"],
              ["holiday-rental", "Holiday house / villa"],
              ["room", "Room in a home"],
              ["hotel-3", "1–3★ hotel"],
            ],
          ),
          ...sameRate(
            { basis: "person_night", seasons: [
              { from: "05-01", to: "10-31", rateCents: 300, label: "High season" },
              { from: "11-01", to: "04-30", rateCents: 75, label: "Low season" },
            ] },
            "4★ and 3★ superior hotels",
            [["hotel-4", "4★ / 3★ superior hotel"]],
          ),
          ...sameRate(
            { basis: "person_night", seasons: [
              { from: "05-01", to: "10-31", rateCents: 400, label: "High season" },
              { from: "11-01", to: "04-30", rateCents: 100, label: "Low season" },
            ] },
            "5★, 5★ grand luxury and 4★ superior hotels",
            [["hotel-5", "5★ / 4★ superior hotel"]],
          ),
          ...sameRate(
            { basis: "person_night", seasons: [
              { from: "05-01", to: "10-31", rateCents: 100, label: "High season" },
              { from: "11-01", to: "04-30", rateCents: 25, label: "Low season" },
            ] },
            "hostales, guest houses, campsites and youth hostels",
            [
              ["guesthouse", "Guest house (hostal)"],
              ["hostel", "Youth hostel (albergue)"],
            ],
          ),
        ],
        notes: "Official tariffs of the Govern de les Illes Balears (Agència d'Estratègia Turística): per person aged 16+ per day, high season 1 May–31 October, low season 1 November–30 April; 50% less from the 9th day in the same establishment; 10% VAT is added on top.",
        verifiedOn: "2026-11-29",
        sources: [
          "https://illessostenibles.travel/es/calculadora-its",
          "https://www.atib.es/DescargaDocs/Manual%20viviendas%20turisticas.pdf",
        ],
      },
      {
        id: "es-barcelona",
        name: "Barcelona",
        taxName: "Tourist Tax (IEET + city surcharge)",
        currency: "EUR",
        minTaxableAge: 17,
        maxNights: 7,
        // €4.50 Catalan tax (Llei 5/2017 art. 34, as amended by Llei 2/2026) + Barcelona surcharge (ordinance, BOPB 2-2-2026):
        // €5 from 1 Apr 2026, €6 from 1 Apr 2027, €7 from 1 Apr 2028, €8 from 1 Apr 2029.
        accommodationTypes: sameRate({ basis: "person_night", seasons: [
          { from: "01-01", to: "12-31", rateCents: 950, validUntil: "2027-04-01" },
          { from: "01-01", to: "12-31", rateCents: 1050, validFrom: "2027-04-01", validUntil: "2028-04-01" },
          { from: "01-01", to: "12-31", rateCents: 1150, validFrom: "2028-04-01", validUntil: "2029-04-01" },
          { from: "01-01", to: "12-31", rateCents: 1250, validFrom: "2029-04-01" },
        ] }, "tourist apartments and rooms", [
          ["apartment", "Tourist apartment (HUT)"],
          ["house", "Holiday house / villa"],
          ["room", "Room in a home"],
        ]),
        notes: "Official: €4.50 Catalan tourist tax for tourist-use homes (Barcelona city rate from 1 April 2026, Llei 2/2026) plus the Barcelona city surcharge of €5.00 (1 April 2026 – 31 March 2027), rising to €6, €7 and €8 on 1 April 2027, 2028 and 2029 (municipal ordinance, BOPB 2 February 2026). Guests aged 16 or under are exempt; up to 7 nights per person. Hotels pay different rates (not set up).",
        verifiedOn: "2026-11-29",
        sources: [
          "https://economia.gencat.cat/web/.content/70_tributs/Normativa/Refoses/IEET.pdf",
          "https://ajuntament.barcelona.cat/hisenda/sites/default/files/normativa/2026-02/2.2-ordenanca-recarrec-turistic.pdf",
        ],
      },
    ],
  },
  {
    code: "PT",
    name: "Portugal",
    flag: "🇵🇹",
    regions: [
      {
        id: "pt-lisbon",
        name: "Lisbon",
        taxName: "Municipal Tourist Tax (Taxa Turística)",
        currency: "EUR",
        minTaxableAge: 13,
        maxNights: 7,
        accommodationTypes: sameRate({ basis: "person_night", seasons: allYear(400) }, "any accommodation", EVERY_TYPE),
        notes: "Official: Taxa Municipal Turística de Dormida of €4 per guest per night since 1 September 2024, up to 7 nights per stay; guests under 13 are exempt, as are stays for medical treatment (Câmara Municipal de Lisboa, Aviso 18684/2024).",
        verifiedOn: "2026-11-29",
        sources: [
          "https://www.lisboa.pt/cidade-informa/noticias/detalhe/taxa-turistica-de-dormida-sobe-para-4-euros",
          "https://www.lisboa.pt/fileadmin/info_administrativa/normativas/taxas_precos/DR_n165_2s_aviso_18684_2024_2_26_08_2024_alteracao_reg_geral_taxas_precos_outras_receitas.pdf",
        ],
      },
      {
        id: "pt-porto",
        name: "Porto",
        taxName: "Municipal Tourist Tax (Taxa Turística)",
        currency: "EUR",
        minTaxableAge: 13,
        maxNights: 7,
        accommodationTypes: sameRate({ basis: "person_night", seasons: allYear(300) }, "any accommodation", EVERY_TYPE),
        notes: "Official: Taxa Municipal Turística of €3 per guest per night since 1 December 2024, up to 7 consecutive nights (€21); children aged 12 and under are exempt, as are medical stays and people with a disability of 60% or more (Câmara Municipal do Porto). The city has said it is reviewing the regulation; no new rate has been adopted.",
        verifiedOn: "2026-11-29",
        sources: [
          "https://atividadeseconomicas.cm-porto.pt/alojamento-local/taxa-municipal-turistica-do-porto",
          "https://atividadeseconomicas.cm-porto.pt/files/uploads/cms/tmt_folhetos2024_EN.pdf",
          "https://taxaturistica.cm-porto.pt/Content/documents/Regulamento.pdf",
        ],
      },
    ],
  },
  {
    code: "IT",
    name: "Italy",
    flag: "🇮🇹",
    regions: [
      {
        id: "it-rome",
        name: "Rome",
        taxName: "Contributo di Soggiorno",
        currency: "EUR",
        minTaxableAge: 10,
        maxNights: 10,
        accommodationTypes: [
          ...sameRate({ basis: "person_night", seasons: allYear(600) }, "short-term rentals, rooms, guest houses, B&Bs and agriturismi", [
            ["apartment", "Apartment (casa vacanze)"],
            ["short-rental", "Short-term rental"],
            ["room", "Room in a home"],
            ["guesthouse", "Guest house (affittacamere, 2nd category)"],
            ["bnb", "Bed & breakfast"],
            ["agriturismo", "Agriturismo / tourist residence"],
          ]),
          ...sameRate({ basis: "person_night", seasons: allYear(700) }, "1st category guest houses", [["guesthouse1", "Guest house (affittacamere, 1st category)"]]),
          ...sameRate({ basis: "person_night", seasons: allYear(500) }, "3rd category guest houses and 2nd category holiday apartments", [
            ["guesthouse3", "Guest house (affittacamere, 3rd category)"],
            ["apartment2", "Apartment (casa vacanze, 2nd category)"],
          ]),
          ...sameRate({ basis: "person_night", seasons: allYear(350) }, "hostels", [["hostel", "Hostel"]]),
        ],
        notes: "Official tariffs of Roma Capitale (Giunta deliberation 255/2023, in force since 1 October 2023), up to 10 consecutive nights. Hotels pay €4–10 depending on stars (not set up here).",
        verifiedOn: "2026-11-28",
        sources: [
          "https://www.comune.roma.it/web-resources/cms/documents/Nuove_tariffe_contributo_di_soggiorno_dal_01.10.2023_logo.pdf",
          "https://www.comune.roma.it/web/it/scheda-servizi.page?contentId=INF41430",
        ],
      },
      {
        id: "it-naples",
        name: "Naples",
        taxName: "Imposta di Soggiorno",
        currency: "EUR",
        minTaxableAge: 15,
        maxNights: 14,
        accommodationTypes: [
          ...sameRate({ basis: "person_night", seasons: allYear(600) }, "short-term rentals", [
            ["short-rental", "Short-term rental"],
            ["room", "Room in a home"],
          ]),
          ...sameRate({ basis: "person_night", seasons: allYear(550) }, "B&Bs, guest houses and holiday homes", [
            ["bnb", "Bed & breakfast"],
            ["guesthouse", "Guest house"],
            ["apartment", "Apartment (casa vacanze)"],
          ]),
        ],
        notes: "Official tariffs of the Comune di Napoli (Giunta deliberation 89 of 12 March 2026, in force since 1 May 2026): €6.00 for short-term rentals (locazioni brevi) and €5.50 for other non-hotel accommodation, per person per night, up to 14 consecutive nights. Guests aged 14 and under and Naples residents are exempt. Hosts must register on GEIS Portal; platforms with an agreement with the city collect it for bookings made through them.",
        verifiedOn: "2026-11-28",
        sources: ["https://www.comune.napoli.it/articolo_tematico/tributi-locali/imposta-di-soggiorno/imposta-di-soggiorno-2026/"],
      },
      {
        id: "it-milan",
        name: "Milan",
        taxName: "Imposta di Soggiorno",
        currency: "EUR",
        minTaxableAge: 18,
        accommodationTypes: [
          // Rentals and holiday homes: taxed up to 14 consecutive nights (Regolamento art. 4 c.3 and art. 18 c.3).
          ...sameRate({ basis: "person_night", maxNights: 14, seasons: rateChange({ rateCents: 950 }, { rateCents: 480 }, "2027-01-01") }, "short-term rentals and holiday homes", [
            ["short-rental", "Short-term rental"],
            ["room", "Room in a home"],
            ["apartment", "Apartment (casa vacanze)"],
          ]),
          // B&Bs, affittacamere / foresterie lombarde and locande: taxed for the whole stay.
          ...sameRate({ basis: "person_night", seasons: rateChange({ rateCents: 950 }, { rateCents: 480 }, "2027-01-01") }, "B&Bs and guest houses", [
            ["bnb", "Bed & breakfast"],
            ["guesthouse", "Guest house"],
          ]),
        ],
        notes: "Official tariffs of the Comune di Milano: €9.50 per person per night for B&Bs, guest houses (affittacamere, locande), holiday homes and short-term rentals from 1 April 2026 (Giunta deliberation 144/2026), falling to €4.80 from 1 January 2027 (Giunta deliberation 1481 of 12 November 2026). Under-18s are exempt. Short-term rentals and holiday homes are taxed up to 14 consecutive nights; B&Bs and guest houses for the whole stay.",
        verifiedOn: "2026-11-28",
        sources: [
          "https://www.comune.milano.it/documents/20118/1016509/Tariffe+2026+decorrenza+1%C2%B0aprile+2026.pdf",
          "https://milano.entrateonline.net/",
          "https://www.comune.milano.it/documents/20118/1270694/Regolamento+Imposta+di+Soggiorno+2026.pdf",
        ],
      },
      {
        id: "it-florence",
        name: "Florence",
        taxName: "Imposta di Soggiorno",
        currency: "EUR",
        minTaxableAge: 12,
        maxNights: 7,
        accommodationTypes: [
          ...sameRate({ basis: "person_night", seasons: allYear(600) }, "holiday rentals, B&Bs, guest houses and holiday homes", [
            ["short-rental", "Short-term rental"],
            ["room", "Room in a home"],
            ["apartment", "Apartment (casa vacanze)"],
            ["bnb", "Bed & breakfast"],
            ["guesthouse", "Guest house"],
          ]),
        ],
        notes: "Official tariffs of the Comune di Firenze (Giunta deliberation DG/2024/00535, in force since 1 February 2025): €6.00 per person per night for locazioni turistiche, affittacamere, B&Bs and holiday homes (CAV); historic residences pay €7.00 and hotels €3.50–8.00 (not set up here). Taxed up to 7 consecutive nights; children are exempt until their 12th birthday (Regolamento in force from 1 November 2026, art. 2 and 5).",
        verifiedOn: "2026-11-28",
        sources: [
          "https://www.comune.firenze.it/sites/www.comune.fi.it/files/deliberazione_di_giunta_completa-dg_2024_00599_00535-1.pdf",
          "https://servizi.comune.fi.it/sites/www.comune.fi.it/files/regolamento_su_imposta_di_soggiorno_in_vigore_dal_1_novembre_2026_1.pdf",
          "https://www.comune.firenze.it/imposta-di-soggiorno-informati",
        ],
      },
    ],
  },
  {
    code: "GR",
    name: "Greece",
    flag: "🇬🇷",
    regions: [
      {
        id: "gr-all",
        name: "All of Greece",
        placeName: "Greece",
        taxName: "Climate Resilience Fee",
        currency: "EUR",
        accommodationTypes: [
          ...sameRate(
            { basis: "unit_night", seasons: [
              { from: "04-01", to: "10-31", rateCents: 800, label: "Peak season" },
              { from: "11-01", to: "03-31", rateCents: 200, label: "Off season" },
            ] },
            "short-term rentals",
            [
              ["apartment", "Apartment (short-term rental)"],
              ["room", "Room (short-term rental)"],
              ["short-rental", "House / villa up to 80 m² (short-term rental)"],
            ],
          ),
          ...sameRate(
            { basis: "unit_night", seasons: [
              { from: "04-01", to: "10-31", rateCents: 1500, label: "Peak season" },
              { from: "11-01", to: "03-31", rateCents: 400, label: "Off season" },
            ] },
            "detached houses over 80 m²",
            [["detached-80", "Detached house / villa over 80 m²"]],
          ),
        ],
        notes: "Official: Law 5162/2024 (Government Gazette A' 198, 5 Dec 2024), art. 24, in force since 1 January 2025: per room or apartment per day, short-term rentals €8 (April–October) and €2 (November–March); detached houses over 80 m² €15 and €4. Hotels and licensed rooms-to-let pay different, star-based amounts (not set up). Declared and paid to AADE.",
        verifiedOn: "2026-11-29",
        sources: [
          "https://stegasi.gov.gr/programs/epivoli-telous-anthektikotitas-stis-vrachychronies-misthoseis/",
          "https://migration.gov.gr/wp-content/uploads/2025/03/nomos_5162_2024.pdf",
          "https://www.aade.gr/sites/default/files/2025-09/FAQs_braxixronias_misthosis1_0.pdf",
        ],
      },
    ],
  },
  {
    code: "MT",
    name: "Malta",
    flag: "🇲🇹",
    regions: [
      {
        id: "mt-all",
        name: "Malta & Gozo",
        placeName: "Malta",
        taxName: "Eco Contribution",
        currency: "EUR",
        minTaxableAge: 18,
        rateByCheckIn: true,
        accommodationTypes: [
          // Short lets: €1.50 → €10 (cap €80) from MALTA_NEW_RATES_FROM.
          ...sameRate(
            { basis: "person_night", seasons: rateChange({ rateCents: 150, capPerPersonCents: 2250 }, { rateCents: 1000, capPerPersonCents: 8000 }, MALTA_NEW_RATES_FROM) },
            "holiday rentals (apartments, houses and rooms)",
            [
              ["apartment", "Apartment / flat"],
              ["room", "Room in a home"],
              ["house", "Holiday house / villa / farmhouse"],
              ["bnb", "Bed & breakfast"],
              ["other", "Other holiday rental"],
            ],
          ),
          // Hotels & collective accommodation: €1.50 → €8 (cap €64) from MALTA_NEW_RATES_FROM.
          ...sameRate(
            { basis: "person_night", seasons: rateChange({ rateCents: 150, capPerPersonCents: 2250 }, { rateCents: 800, capPerPersonCents: 6400 }, MALTA_NEW_RATES_FROM) },
            "hotels, guest houses and hostels",
            [
              ["hotel", "Hotel"],
              ["aparthotel", "Aparthotel"],
              ["guesthouse", "Guest house"],
              ["hostel", "Hostel"],
            ],
          ),
        ],
        notes: "From 1 January 2027 (Malta Tourism Authority): €10 per adult per night for holiday rentals and other accommodation, capped at €80 per visit, and €8 for collective accommodation (hotels, guest houses, hostels), capped at €64. Stays checking in up to 31 December 2026 pay €1.50, capped at €22.50, for the whole stay. The rate in force on the check-in date applies to the whole stay. The MTA notes that amounts stay provisional until the final legislative text.",
        verifiedOn: "2026-12-23",
        sources: [
          "https://mta.com.mt/services/environmental-contribution/",
          "https://eco-contribution.com/how-it-works",
        ],
      },
    ],
  },
  {
    code: "AT",
    name: "Austria",
    flag: "🇦🇹",
    regions: [
      {
        id: "at-vienna",
        name: "Vienna",
        taxName: "Local Tax (Ortstaxe)",
        currency: "EUR",
        accommodationTypes: sameRate(
          { basis: "percent", percent: 5, seasons: [
            { from: "01-01", to: "12-31", percent: 5, validUntil: "2027-07-01" },
            { from: "01-01", to: "12-31", percent: 8, validFrom: "2027-07-01" },
          ] },
          "any accommodation",
          EVERY_TYPE,
        ),
        notes: "5% of the room price excluding VAT and breakfast; 8% from 1 July 2027 (hotels are lobbying to freeze it at 5%).",
        verifiedOn: "2026-11-28",
        sources: ["https://www.wko.at/wien/tourismus-freizeitwirtschaft/hotellerie/aktuelle-ortstaxe-wien", "https://www.wien.gv.at/pdf/ma06/ortstaxe-faq.pdf"],
      },
    ],
  },
  {
    code: "HR",
    name: "Croatia",
    flag: "🇭🇷",
    regions: [
      {
        id: "hr-dubrovnik",
        name: "Dubrovnik",
        taxName: "Tourist Tax (Turistička pristojba)",
        currency: "EUR",
        minTaxableAge: 12,
        childReduction: { fromAge: 12, toAge: 17, multiplier: 0.5 },
        accommodationTypes: sameRate(
          { basis: "person_night", seasons: [
            { from: "04-01", to: "09-30", rateCents: 265, label: "Peak season" },
            { from: "10-01", to: "03-31", rateCents: 185, label: "Off season" },
          ] },
          "any accommodation",
          EVERY_TYPE,
        ),
        notes: "Each Croatian town sets its own rate. For anywhere else in Croatia, use 'Other destination'.",
        verifiedOn: "2026-11-20",
        sources: ["https://gov.hr/en/tourist-tax/1520", "https://www.etoa.org/tourist-tax-rates/croatia"],
      },
    ],
  },
  {
    code: "CZ",
    name: "Czechia",
    flag: "🇨🇿",
    regions: [
      {
        id: "cz-prague",
        name: "Prague",
        taxName: "Local Tourist Fee",
        currency: "CZK",
        minTaxableAge: 18,
        accommodationTypes: sameRate({ basis: "person_night", seasons: [{ from: "01-01", to: "12-31", rateCents: 5000 }] }, "any accommodation", EVERY_TYPE),
        notes: "CZK 50 per person per night. Under-18 exemption from the Czech local fees law. Prague 1 is pushing for an increase; none adopted as of Nov 2026.",
        verifiedOn: "2026-11-28",
        sources: ["https://sdileneubytovani.praha.eu/jnp/en/for_accommodation_providers/local_tourist_fee.html"],
      },
    ],
  },
  {
    code: "SI",
    name: "Slovenia",
    flag: "🇸🇮",
    regions: [
      {
        id: "si-ljubljana",
        name: "Ljubljana",
        taxName: "Tourist Tax",
        currency: "EUR",
        minTaxableAge: 7,
        childReduction: { fromAge: 7, toAge: 17, multiplier: 0.5 },
        accommodationTypes: sameRate({ basis: "person_night", seasons: [{ from: "01-01", to: "12-31", rateCents: 313 }] }, "any accommodation", EVERY_TYPE),
        notes: "€2.50 tourist tax + €0.63 promotion tax. The child rules (under 7 free, 7–17 half) are from Slovenian national law; confirm with Visit Ljubljana.",
        verifiedOn: "2026-11-20",
        sources: ["https://www.visitljubljana.com/en/about-ljubljana-tourism/tourist-tax-in-ljubljana"],
      },
    ],
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    regions: [
      {
        id: "gb-edinburgh",
        name: "Edinburgh",
        taxName: "Edinburgh Visitor Levy",
        currency: "GBP",
        maxNights: 5,
        accommodationTypes: sameRate({ basis: "percent", percent: 5 }, "any accommodation", EVERY_TYPE),
        notes: "5% of the accommodation cost excluding VAT and extras, first 5 nights only. Stays booked and paid before 1 October 2025 are exempt.",
        verifiedOn: "2026-11-28",
        sources: ["https://www.edinburgh.gov.uk/business/visitor-levy-edinburgh", "https://www.edinburgh.gov.uk/news/article/14452/edinburgh-visitor-levy-comes-into-effect"],
      },
    ],
  },
  {
    code: "NL",
    name: "Netherlands",
    flag: "🇳🇱",
    regions: [
      {
        id: "nl-amsterdam",
        name: "Amsterdam",
        taxName: "Tourist Tax (Toeristenbelasting)",
        currency: "EUR",
        accommodationTypes: sameRate(
          { basis: "percent", percent: 12.5, seasons: [
            { from: "01-01", to: "12-31", percent: 12.5, validUntil: "2027-01-01" },
            { from: "01-01", to: "12-31", percent: 16, validFrom: "2027-01-01" },
          ] },
          "any accommodation",
          EVERY_TYPE,
        ),
        notes: "Official: 12.5% of the overnight price excluding VAT in 2026 (Gemeente Amsterdam). The rise to 16% from 1 January 2027 was reported as approved by the city council on 12 November 2026; the official 2027 ordinance had not yet been published when we checked, and we will confirm it once it is.",
        verifiedOn: "2026-11-29",
        sources: [
          "https://www.amsterdam.nl/belastingen/toeristenbelasting/",
          "https://nltimes.nl/2026/11/12/amsterdam-approves-sharp-tourist-tax-increase-despite-objections-businesses",
        ],
      },
    ],
  },
  {
    code: "DE",
    name: "Germany",
    flag: "🇩🇪",
    regions: [
      {
        id: "de-berlin",
        name: "Berlin",
        taxName: "City Tax (Übernachtungsteuer)",
        currency: "EUR",
        accommodationTypes: sameRate({ basis: "percent", percent: 7.5 }, "any accommodation", EVERY_TYPE),
        notes: "7.5% of the net room price (excluding VAT and extras like breakfast). The old 21-night limit no longer applies.",
        verifiedOn: "2026-11-28",
        sources: ["https://www.berlin.de/sen/finanzen/steuern/informationen-fuer-steuerzahler-/faq-steuern/artikel.57911.php"],
      },
    ],
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    regions: [
      {
        id: "us-oahu",
        name: "Oʻahu (Honolulu)",
        placeName: "Oʻahu",
        taxName: "Transient Accommodations Tax (State 11% + Oʻahu 3%)",
        currency: "USD",
        accommodationTypes: sameRate({ basis: "percent", percent: 14 }, "any accommodation", EVERY_TYPE),
        notes: "State TAT of 11% (from 1 January 2026, Act 96) plus the Oʻahu county TAT of 3%, both on the gross rent, for stays under 180 days. Hawaii's General Excise Tax is separate and not included.",
        verifiedOn: "2026-11-28",
        sources: [
          "https://files.hawaii.gov/tax/news/announce/ann25-03.pdf",
          "https://www.honolulu.gov/bfs/wp-content/uploads/sites/62/2025/05/OTAT_Announcement_2022-01.pdf",
        ],
      },
    ],
  },
];

/** Destination the host form opens on. */
export const DEFAULT_REGION_ID = "mt-all";

export function findRegion(regionId: string): { country: Country; region: Region } | null {
  for (const country of COUNTRIES) {
    const region = country.regions.find((r) => r.id === regionId);
    if (region) return { country, region };
  }
  return null;
}
