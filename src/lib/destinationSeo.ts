// Search-led wording for every destination page, per language.
//
// Each language's phrasing comes from Ahrefs keyword research for that language's own markets
// (not translations of the English terms): e.g. Germans search "Kurtaxe Mallorca" / "City Tax Berlin",
// Austrians "Ortstaxe Wien", Italians "tassa di soggiorno Roma", Spaniards "tasa turística Barcelona"
// and "ecotasa", Britons "Edinburgh tourist tax" / "Rome city tax", and Malta residents "eco tax Malta".
// Research notes and raw data: strategy/seo (kept out of the public repository).
//
//   kw   – the phrase people search, used in the <title>
//   kwIn – the same phrase written naturally (with "in", "a", "à"…), used in the H1 and section headings
//   alt  – the local or official name, shown in brackets so both searches match
import type { Locale } from "@/i18n/config";

export type DestSeo = { kw: string; kwIn?: string; alt?: string };
type Lang = "en" | "de" | "it" | "fr" | "es" | "mt";

export const DEST_SEO: Record<string, Partial<Record<Lang, DestSeo>>> = {
  malta: {
    en: { kw: "Malta tourist tax", alt: "Eco Contribution" },
    de: { kw: "Kurtaxe Malta", kwIn: "Kurtaxe auf Malta", alt: "Ökobeitrag" },
    it: { kw: "Tassa di soggiorno Malta", kwIn: "Tassa di soggiorno a Malta", alt: "Eco Contribution" },
    fr: { kw: "Taxe de séjour Malte", kwIn: "Taxe de séjour à Malte", alt: "Eco Contribution" },
    es: { kw: "Tasa turística Malta", kwIn: "Tasa turística en Malta", alt: "Eco Contribution" },
    mt: { kw: "Eco tax Malta", kwIn: "L-eco tax f'Malta", alt: "Kontribuzzjoni Ambjentali" },
  },
  amsterdam: {
    en: { kw: "Amsterdam tourist tax", alt: "city tax" },
    de: { kw: "City Tax Amsterdam", kwIn: "City Tax in Amsterdam", alt: "Kurtaxe" },
    it: { kw: "Tassa di soggiorno Amsterdam", kwIn: "Tassa di soggiorno ad Amsterdam" },
    fr: { kw: "Taxe de séjour Amsterdam", kwIn: "Taxe de séjour à Amsterdam" },
    es: { kw: "Tasa turística Ámsterdam", kwIn: "Tasa turística en Ámsterdam" },
    mt: { kw: "Taxxa turistika Amsterdam", kwIn: "It-taxxa turistika f'Amsterdam" },
  },
  "balearic-islands": {
    en: { kw: "Majorca tourist tax", kwIn: "Majorca & Balearic tourist tax", alt: "Ecotasa" },
    de: { kw: "Kurtaxe Mallorca", kwIn: "Kurtaxe auf Mallorca und den Balearen", alt: "Touristensteuer" },
    it: { kw: "Tassa di soggiorno Maiorca", kwIn: "Tassa di soggiorno a Maiorca e alle Baleari", alt: "Ecotasa" },
    fr: { kw: "Taxe de séjour Majorque", kwIn: "Taxe de séjour à Majorque et aux Baléares", alt: "écotaxe" },
    es: { kw: "Tasa turística Mallorca", kwIn: "Ecotasa de Mallorca y Baleares", alt: "ecotasa" },
    mt: { kw: "Taxxa turistika Mallorca", kwIn: "It-taxxa turistika f'Mallorca u l-Baleari", alt: "Ecotasa" },
  },
  barcelona: {
    en: { kw: "Barcelona tourist tax", alt: "city tax" },
    de: { kw: "Kurtaxe Barcelona", kwIn: "Kurtaxe in Barcelona", alt: "City Tax" },
    it: { kw: "Tassa di soggiorno Barcellona", kwIn: "Tassa di soggiorno a Barcellona" },
    fr: { kw: "Taxe de séjour Barcelone", kwIn: "Taxe de séjour à Barcelone" },
    es: { kw: "Tasa turística Barcelona", kwIn: "Tasa turística en Barcelona", alt: "recargo municipal" },
    mt: { kw: "Taxxa turistika Barċellona", kwIn: "It-taxxa turistika f'Barċellona" },
  },
  berlin: {
    en: { kw: "Berlin city tax", alt: "Übernachtungsteuer" },
    de: { kw: "City Tax Berlin", kwIn: "City Tax in Berlin", alt: "Übernachtungsteuer" },
    it: { kw: "Tassa di soggiorno Berlino", kwIn: "Tassa di soggiorno a Berlino" },
    fr: { kw: "Taxe de séjour Berlin", kwIn: "Taxe de séjour à Berlin" },
    es: { kw: "Tasa turística Berlín", kwIn: "Tasa turística en Berlín" },
    mt: { kw: "Taxxa turistika Berlin", kwIn: "It-taxxa turistika f'Berlin" },
  },
  dubrovnik: {
    en: { kw: "Dubrovnik tourist tax", alt: "Croatia" },
    de: { kw: "Kurtaxe Dubrovnik", kwIn: "Kurtaxe in Dubrovnik", alt: "Kroatien" },
    it: { kw: "Tassa di soggiorno Dubrovnik", kwIn: "Tassa di soggiorno a Dubrovnik", alt: "Croazia" },
    fr: { kw: "Taxe de séjour Dubrovnik", kwIn: "Taxe de séjour à Dubrovnik", alt: "Croatie" },
    es: { kw: "Tasa turística Dubrovnik", kwIn: "Tasa turística en Dubrovnik", alt: "Croacia" },
    mt: { kw: "Taxxa turistika Dubrovnik", kwIn: "It-taxxa turistika f'Dubrovnik" },
  },
  edinburgh: {
    en: { kw: "Edinburgh tourist tax", alt: "Visitor Levy" },
    de: { kw: "Kurtaxe Edinburgh", kwIn: "Kurtaxe in Edinburgh", alt: "Visitor Levy" },
    it: { kw: "Tassa di soggiorno Edimburgo", kwIn: "Tassa di soggiorno a Edimburgo", alt: "Visitor Levy" },
    fr: { kw: "Taxe de séjour Édimbourg", kwIn: "Taxe de séjour à Édimbourg", alt: "Visitor Levy" },
    es: { kw: "Tasa turística Edimburgo", kwIn: "Tasa turística en Edimburgo", alt: "Visitor Levy" },
    mt: { kw: "Taxxa turistika Edinburgh", kwIn: "It-taxxa turistika f'Edinburgh" },
  },
  greece: {
    en: { kw: "Greece tourist tax", alt: "Climate Resilience Fee" },
    de: { kw: "Kurtaxe Griechenland", kwIn: "Kurtaxe in Griechenland", alt: "Klimagebühr" },
    it: { kw: "Tassa di soggiorno Grecia", kwIn: "Tassa di soggiorno in Grecia", alt: "tassa sul clima" },
    fr: { kw: "Taxe de séjour Grèce", kwIn: "Taxe de séjour en Grèce", alt: "taxe climat" },
    es: { kw: "Tasa turística Grecia", kwIn: "Tasa turística en Grecia", alt: "tasa climática" },
    mt: { kw: "Taxxa turistika Greċja", kwIn: "It-taxxa turistika fil-Greċja" },
  },
  lisbon: {
    en: { kw: "Lisbon tourist tax" },
    de: { kw: "Kurtaxe Lissabon", kwIn: "Kurtaxe in Lissabon", alt: "Taxa Turística" },
    it: { kw: "Tassa di soggiorno Lisbona", kwIn: "Tassa di soggiorno a Lisbona" },
    fr: { kw: "Taxe de séjour Lisbonne", kwIn: "Taxe de séjour à Lisbonne" },
    es: { kw: "Tasa turística Lisboa", kwIn: "Tasa turística en Lisboa" },
    mt: { kw: "Taxxa turistika Lisbona", kwIn: "It-taxxa turistika f'Lisbona" },
  },
  ljubljana: {
    en: { kw: "Ljubljana tourist tax" },
    de: { kw: "Kurtaxe Ljubljana", kwIn: "Kurtaxe in Ljubljana" },
    it: { kw: "Tassa di soggiorno Lubiana", kwIn: "Tassa di soggiorno a Lubiana" },
    fr: { kw: "Taxe de séjour Ljubljana", kwIn: "Taxe de séjour à Ljubljana" },
    es: { kw: "Tasa turística Liubliana", kwIn: "Tasa turística en Liubliana" },
    mt: { kw: "Taxxa turistika Ljubljana", kwIn: "It-taxxa turistika f'Ljubljana" },
  },
  oahu: {
    en: { kw: "Hawaii tourist tax", kwIn: "Hawaii tourist tax on Oʻahu", alt: "TAT" },
    de: { kw: "Touristensteuer Hawaii", kwIn: "Touristensteuer auf Oʻahu (Hawaii)", alt: "TAT" },
    it: { kw: "Tassa di soggiorno Hawaii", kwIn: "Tassa di soggiorno a Oʻahu (Hawaii)" },
    fr: { kw: "Taxe de séjour Hawaï", kwIn: "Taxe de séjour à Oʻahu (Hawaï)" },
    es: { kw: "Tasa turística Hawái", kwIn: "Tasa turística en Oʻahu (Hawái)" },
    mt: { kw: "Taxxa turistika Hawaii", kwIn: "It-taxxa turistika f'Oʻahu (Hawaii)" },
  },
  porto: {
    en: { kw: "Porto tourist tax" },
    de: { kw: "Kurtaxe Porto", kwIn: "Kurtaxe in Porto", alt: "Taxa Turística" },
    it: { kw: "Tassa di soggiorno Porto", kwIn: "Tassa di soggiorno a Porto" },
    fr: { kw: "Taxe de séjour Porto", kwIn: "Taxe de séjour à Porto" },
    es: { kw: "Tasa turística Oporto", kwIn: "Tasa turística en Oporto" },
    mt: { kw: "Taxxa turistika Porto", kwIn: "It-taxxa turistika f'Porto" },
  },
  prague: {
    en: { kw: "Prague city tax", alt: "tourist tax" },
    de: { kw: "Kurtaxe Prag", kwIn: "Kurtaxe in Prag" },
    it: { kw: "Tassa di soggiorno Praga", kwIn: "Tassa di soggiorno a Praga" },
    fr: { kw: "Taxe de séjour Prague", kwIn: "Taxe de séjour à Prague" },
    es: { kw: "Tasa turística Praga", kwIn: "Tasa turística en Praga" },
    mt: { kw: "Taxxa turistika Praga", kwIn: "It-taxxa turistika fi Praga" },
  },
  rome: {
    en: { kw: "Rome city tax", alt: "tourist tax" },
    de: { kw: "Kurtaxe Rom", kwIn: "Kurtaxe in Rom", alt: "City Tax" },
    it: { kw: "Tassa di soggiorno Roma", kwIn: "Tassa di soggiorno a Roma", alt: "Contributo di soggiorno" },
    fr: { kw: "Taxe de séjour Rome", kwIn: "Taxe de séjour à Rome" },
    es: { kw: "Tasa turística Roma", kwIn: "Tasa turística en Roma" },
    mt: { kw: "Taxxa turistika Ruma", kwIn: "It-taxxa turistika f'Ruma" },
  },
  florence: {
    en: { kw: "Florence tourist tax", alt: "city tax" },
    de: { kw: "Kurtaxe Florenz", kwIn: "Kurtaxe in Florenz", alt: "City Tax" },
    it: { kw: "Tassa di soggiorno Firenze", kwIn: "Tassa di soggiorno a Firenze", alt: "Imposta di soggiorno" },
    fr: { kw: "Taxe de séjour Florence", kwIn: "Taxe de séjour à Florence" },
    es: { kw: "Tasa turística Florencia", kwIn: "Tasa turística en Florencia" },
    mt: { kw: "Taxxa turistika Firenze", kwIn: "It-taxxa turistika f'Firenze" },
  },
  milan: {
    en: { kw: "Milan tourist tax", alt: "city tax" },
    de: { kw: "Kurtaxe Mailand", kwIn: "Kurtaxe in Mailand", alt: "City Tax" },
    it: { kw: "Tassa di soggiorno Milano", kwIn: "Tassa di soggiorno a Milano", alt: "Imposta di soggiorno" },
    fr: { kw: "Taxe de séjour Milan", kwIn: "Taxe de séjour à Milan" },
    es: { kw: "Tasa turística Milán", kwIn: "Tasa turística en Milán" },
    mt: { kw: "Taxxa turistika Milan", kwIn: "It-taxxa turistika f'Milan" },
  },
  naples: {
    en: { kw: "Naples tourist tax", alt: "city tax" },
    de: { kw: "Kurtaxe Neapel", kwIn: "Kurtaxe in Neapel", alt: "City Tax" },
    it: { kw: "Tassa di soggiorno Napoli", kwIn: "Tassa di soggiorno a Napoli", alt: "Imposta di soggiorno" },
    fr: { kw: "Taxe de séjour Naples", kwIn: "Taxe de séjour à Naples" },
    es: { kw: "Tasa turística Nápoles", kwIn: "Tasa turística en Nápoles" },
    mt: { kw: "Taxxa turistika Napli", kwIn: "It-taxxa turistika f'Napli" },
  },
  vienna: {
    en: { kw: "Vienna city tax", alt: "Ortstaxe" },
    de: { kw: "Ortstaxe Wien", kwIn: "Ortstaxe in Wien", alt: "City Tax" },
    it: { kw: "Tassa di soggiorno Vienna", kwIn: "Tassa di soggiorno a Vienna" },
    fr: { kw: "Taxe de séjour Vienne", kwIn: "Taxe de séjour à Vienne" },
    es: { kw: "Tasa turística Viena", kwIn: "Tasa turística en Viena" },
    mt: { kw: "Taxxa turistika Vjenna", kwIn: "It-taxxa turistika fi Vjenna" },
  },
};

const lc = (s: string) => s.charAt(0).toLocaleLowerCase() + s.slice(1);

/** Title, H1, description and section headings for a destination page in one language. */
export function destSeo(slug: string, locale: Locale | string, year: number) {
  const lang = (["en", "de", "it", "fr", "es", "mt"].includes(locale.slice(0, 2)) ? locale.slice(0, 2) : "en") as Lang;
  const s = DEST_SEO[slug]?.[lang] ?? DEST_SEO[slug]?.en;
  if (!s) return null;
  const kw = s.kw;
  const kwIn = s.kwIn ?? s.kw;
  const alt = s.alt;
  const fit = (withAlt: string, without: string) => (alt && withAlt.length <= 62 ? withAlt : without);
  const T = {
    en: {
      title: fit(`${kw} ${year}: ${alt} rates & calculator`, `${kw} ${year}: rates, exemptions & calculator`),
      desc: `${kw} ${year}: current rates, who pays, exemptions and caps, with official sources and a free calculator. Hosts: collect it before arrival.`,
      rates: `${kwIn} rates for ${year}`, calc: `${kwIn} calculator`, faq: `${kwIn}: questions and answers`, how: `How much is the ${kwIn}?`, cta: `Collect the ${kwIn} without the paperwork`, collect: `How do hosts collect the ${kwIn}?`,
    },
    de: {
      title: fit(`${kw} ${year}: ${alt}, Sätze & Rechner`, `${kw} ${year}: Sätze, Befreiungen & Rechner`),
      desc: `${kw} ${year}: aktuelle Sätze, wer zahlt, Befreiungen, Obergrenzen, offizielle Quellen und kostenloser Rechner. Für Gastgeber: vorab einziehen.`,
      rates: `${kwIn}: Sätze ${year}`, calc: `${kwIn} berechnen`, faq: `${kwIn}: häufige Fragen`, how: `Wie hoch ist die ${kwIn}?`, cta: `${kwIn} ohne Papierkram einziehen`, collect: `Wie ziehen Gastgeber die ${kwIn} ein?`,
    },
    it: {
      title: fit(`${kw} ${year} (${alt}): tariffe e calcolo`, `${kw} ${year}: tariffe, esenzioni e calcolo`),
      desc: `${kw} ${year}: tariffe, chi paga, esenzioni e tetti, con fonti ufficiali e calcolo gratuito. Per gli host: incassala prima dell'arrivo.`,
      rates: `${kwIn}: tariffe ${year}`, calc: `Calcolo della ${lc(kwIn)}`, faq: `${kwIn}: domande frequenti`, how: `Quanto costa la ${lc(kwIn)}?`, cta: `Riscuoti la ${lc(kwIn)} senza burocrazia`, collect: `Come riscuotono gli host la ${lc(kwIn)}?`,
    },
    fr: {
      title: fit(`${kw} ${year} (${alt}) : tarifs et calcul`, `${kw} ${year} : tarifs, exonérations et calcul`),
      desc: `${kw} ${year} : tarifs, qui paie, exonérations et plafonds, sources officielles et calculateur gratuit. Hôtes : encaissez-la avant l'arrivée.`,
      rates: `${kwIn} : tarifs ${year}`, calc: `Calculer la ${lc(kwIn)}`, faq: `${kwIn} : questions fréquentes`, how: `Combien coûte la ${lc(kwIn)} ?`, cta: `Encaissez la ${lc(kwIn)} sans paperasse`, collect: `Comment les hôtes encaissent-ils la ${lc(kwIn)} ?`,
    },
    es: {
      title: fit(`${kw} ${year} (${alt}): tarifas y calculadora`, `${kw} ${year}: tarifas, exenciones y calculadora`),
      desc: `${kw} ${year}: tarifas, quién paga, exenciones y topes, con fuentes oficiales y calculadora gratis. Anfitriones: cóbrala antes de la llegada.`,
      rates: `${kwIn}: tarifas ${year}`, calc: `Calcular la ${lc(kwIn)}`, faq: `${kwIn}: preguntas frecuentes`, how: `¿Cuánto es la ${lc(kwIn)}?`, cta: `Cobra la ${lc(kwIn)} sin papeleo`, collect: `¿Cómo cobran los anfitriones la ${lc(kwIn)}?`,
    },
    mt: {
      title: fit(`${kw} ${year} (${alt}): rati u kalkulatur`, `${kw} ${year}: rati, eżenzjonijiet u kalkulatur`),
      desc: `${kw} ${year}: rati, min iħallas, eżenzjonijiet u limiti, b'sorsi uffiċjali u kalkulatur b'xejn. Għall-ospitanti: iġborha qabel il-wasla.`,
      rates: `${kwIn}: rati ${year}`, calc: `${kwIn}: kalkulatur`, faq: `${kwIn}: mistoqsijiet frekwenti`, how: `Kemm hi ${lc(kwIn)}?`, cta: `Iġbor ${lc(kwIn)} mingħajr karti`, collect: `Kif jiġbru l-ospitanti ${lc(kwIn)}?`,
    },
  }[lang];
  // Fallback when the short form is still long: drop the middle words, keep keyword + year + calculator.
  const short = { en: "rates & calculator", de: "Sätze & Rechner", it: "tariffe e calcolo", fr: "tarifs et calcul", es: "tarifas y calculadora", mt: "rati u kalkulatur" }[lang];
  if (T.title.length > 62) T.title = `${kw} ${year}${lang === "fr" ? " :" : ":"} ${short}`;
  return { kw, kwIn, alt, h1: alt ? `${kwIn} ${year} (${alt})` : `${kwIn} ${year}`, ...T };
}
