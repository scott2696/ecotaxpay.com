// "What is tourist tax?" explainer (/tourist-tax), one per language, each aimed at its market's head term
// (Ahrefs via Switchboard, 28 Nov 2026: DE "Kurtaxe" 6,100/mo, IT "tassa di soggiorno" 4,900, UK "tourist tax" 3,800,
// FR "taxe de séjour" 2,600, ES "tasa turística" 900) and built around Google's "People also ask" questions for those
// searches (DataForSEO via Switchboard, 29 Nov 2026). /destinations now targets "rates by destination" instead.
// Facts: our verified rate data (src/lib/taxRules.ts) plus the official sources in EXPLAINER_SOURCES.

export const EXPLAINER_CHECKED = "2026-12-23";

export type ExplainerSection = { h2: string; paras: string[]; list?: string[] };
export type Explainer = {
  title: string;
  desc: string;
  h1: string;
  lead: string;
  sections: ExplainerSection[];
  tableH: string;
  tableNote: string;
  faq: { q: string; a: string }[];
  links: { calc: string; index: string; dest: string; guide?: { label: string; href: string } };
};

const COMMON_SOURCES = [
  { label: "Malta Tourism Authority — Environmental contribution", url: "https://mta.com.mt/services/environmental-contribution/" },
  { label: "Airbnb — Areas where tax collection by Airbnb is available", url: "https://www.airbnb.com/help/article/2509" },
];
export const EXPLAINER_SOURCES: Record<string, { label: string; url: string }[]> = {
  en: [
    { label: "City of Edinburgh Council — Visitor Levy", url: "https://www.edinburgh.gov.uk/business/visitor-levy-edinburgh" },
    { label: "Welsh Government — Visitor Levy in Wales", url: "https://www.gov.wales/VisitorLevy" },
    ...COMMON_SOURCES,
  ],
  de: [
    { label: "Bayerisches Kommunalabgabengesetz, Art. 7 Kurbeitrag", url: "https://www.gesetze-bayern.de/Content/Document/BayKAG-7" },
    { label: "Berlin — Übernachtungsteuer (City Tax)", url: "https://www.berlin.de/sen/finanzen/steuern/informationen-fuer-steuerzahler-/faq-steuern/artikel.57911.php" },
    { label: "Stadt Wien — Ortstaxe FAQ", url: "https://www.wien.gv.at/pdf/ma06/ortstaxe-faq.pdf" },
    ...COMMON_SOURCES,
  ],
  it: [
    { label: "Dipartimento Finanze — Imposta di soggiorno, disciplina del tributo", url: "https://www.finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/TARI-Imposta-di-soggiorno-e-altri-tributi-comunali/imposta-di-soggiorno/Disciplina-del-tributo/" },
    { label: "Airbnb — Riscossione della tassa di soggiorno in Italia", url: "https://www.airbnb.com/help/article/2287" },
    ...COMMON_SOURCES,
  ],
  fr: [
    { label: "Service Public Entreprendre — Taxe de séjour : tarifs", url: "https://entreprendre.service-public.fr/vosdroits/F31635" },
    { label: "Collectivités locales — Guide pratique des taxes de séjour (2026)", url: "https://www.collectivites-locales.gouv.fr/gerer-les-finances-publiques-locales/fiscalite-locale/fiscalite-indirecte-locale/taxe-de-sejour/guide-pratique-les-taxes-de-sejour" },
    { label: "Airbnb — Collecte de la taxe de séjour en France", url: "https://www.airbnb.com/help/article/2284" },
    ...COMMON_SOURCES,
  ],
  es: [
    { label: "Generalitat de Catalunya — Impuesto sobre estancias turísticas", url: "https://economia.gencat.cat/web/.content/70_tributs/Normativa/Refoses/IEET.pdf" },
    { label: "Govern de les Illes Balears — Calculadora ITS", url: "https://illessostenibles.travel/es/calculadora-its" },
    ...COMMON_SOURCES,
  ],
  mt: [...COMMON_SOURCES, { label: "Eco Contribution Portal — How it works", url: "https://eco-contribution.com/how-it-works" }],
};

const EN: Explainer = {
  title: "What Is Tourist Tax? Who Pays, How Much & Where | Eco Tax Pay",
  desc: "Tourist tax explained: what it is, who pays and who collects it, how it's calculated, exemptions and caps, the UK levies in Edinburgh and Wales, and rates across Europe.",
  h1: "What is tourist tax?",
  lead: "Tourist tax is a local charge on overnight stays, paid by the guest and collected by the accommodation provider. Each city, region or country sets its own rules: usually a fixed amount per person per night (Malta €10 from 2027, Rome €6) or a percentage of the room price (Edinburgh 5%, Berlin 7.5%). The money funds tourism, the environment and public services.",
  sections: [
    {
      h2: "How is tourist tax calculated?",
      paras: ["There are three common methods. The rate often depends on the type of accommodation, the season or the hotel's stars."],
      list: [
        "Per person per night: a fixed amount for each guest and night (Malta, Rome, Barcelona, Lisbon).",
        "Percentage of the price: a share of the room price, usually excluding VAT (Edinburgh, Berlin, Amsterdam, Vienna).",
        "Per room or property per night: one amount whatever the number of guests (Greece).",
      ],
    },
    {
      h2: "Who pays, and who is exempt?",
      paras: [
        "The guest pays. Children are often exempt, but the age differs: under 18 in Malta, under 16 in the Balearic Islands, under 13 in Lisbon, under 10 in Rome. Many places also cap the number of nights: 5 in Edinburgh, 7 in Barcelona and Lisbon, 10 in Rome, 15 in Malta.",
      ],
    },
    {
      h2: "Who collects it?",
      paras: [
        "The host or accommodation provider collects it from the guest and pays it to the local authority. Booking platforms collect it only in some places: Airbnb, for example, collects it in France and in Italian municipalities that have registered with it, but not in Malta. Direct bookings are always the host's job.",
      ],
    },
    {
      h2: "Is there a tourist tax in the UK?",
      paras: [
        "Yes, in Scotland and soon in Wales. Edinburgh charges a Visitor Levy of 5% of the accommodation cost on the first 5 nights of a stay.",
        "In Wales, councils can introduce a Visitor Levy from 1 April 2027: £1.30 per person per night, or 75p for hostel beds and tent pitches. Cardiff is the first, for stays from 1 April 2027. England has no national tourist tax.",
      ],
    },
    {
      h2: "What happens if tourist tax isn't paid?",
      paras: [
        "The host or operator usually remains liable for tax they should have collected, and authorities can claim it from them with penalties and interest. That is why many hosts collect it before the guest arrives.",
      ],
    },
  ],
  tableH: "Tourist tax rates in Europe today",
  tableNote: "Holiday-rental rates in force today, from official sources. Each destination has its own page with exemptions, caps and a calculator.",
  faq: [
    { q: "Which countries have a tourist tax?", a: "Most of Europe's popular destinations: Italy, Spain (Catalonia and the Balearic Islands), Portugal (Lisbon, Porto), France, Greece, the Netherlands, Germany, Austria, Croatia, Malta and the Czech Republic, among others. In the UK, Edinburgh charges one and Welsh councils can from April 2027." },
    { q: "Is tourist tax a thing in the UK?", a: "Yes in Edinburgh (5% on the first 5 nights) and, from 1 April 2027, in Cardiff (£1.30 per person per night). Other Welsh councils can follow. There is no tourist tax across England." },
    { q: "Who pays the tourist tax?", a: "The guest pays it. The host or accommodation provider collects it and pays it to the authority, unless a booking platform does so in that place." },
    { q: "Do children pay tourist tax?", a: "Often not, but the age limit varies: under 18 in Malta, under 16 in the Balearic Islands, under 13 in Lisbon and under 10 in Rome." },
    { q: "Do I need to pay tourist tax in Spain?", a: "In Catalonia and the Balearic Islands, yes. Barcelona charges €9.50 per person per night in tourist apartments (up to 7 nights), and the Balearics €2 per person per day in high season for holiday rentals, plus 10% VAT." },
    { q: "Does Airbnb collect tourist tax?", a: "Only in some places. Airbnb collects it in France and in Italian municipalities registered with it, but not, for example, in Malta. Elsewhere the host collects it." },
  ],
  links: { calc: "Tourist tax calculator", index: "European Tourist Tax Index", dest: "Tourist tax rates by destination" },
};

const DE: Explainer = {
  title: "Was ist die Kurtaxe? Wer zahlt, wie viel & wann | Eco Tax Pay",
  desc: "Kurtaxe erklärt: was sie ist, wer zahlt und wer befreit ist, Kurtaxe, Kurbeitrag, City Tax und Ortstaxe im Vergleich, wie sie berechnet wird und Sätze in Europa.",
  h1: "Was ist die Kurtaxe?",
  lead: "Die Kurtaxe ist eine örtliche Abgabe auf Übernachtungen: Der Gast zahlt sie, die Unterkunft zieht sie ein und führt sie an die Gemeinde ab. In deutschen Kur- und Erholungsorten heißt sie Kurbeitrag und finanziert Kur- und Freizeiteinrichtungen; Städte wie Berlin erheben stattdessen eine Übernachtungsteuer (City Tax), Österreich die Ortstaxe. Im Ausland ist es eine Touristensteuer, etwa 10 € pro Nacht auf Malta (ab 2027) oder 6 € in Rom.",
  sections: [
    {
      h2: "Kurtaxe, Kurbeitrag, City Tax und Ortstaxe: der Unterschied",
      paras: [
        "Kurbeitrag (umgangssprachlich Kurtaxe): Ihn dürfen staatlich anerkannte Heilbäder, Kurorte, Luftkurorte und Erholungsorte erheben, um ihre Einrichtungen und Veranstaltungen für Gäste zu finanzieren. Die Rechtsgrundlage ist das Kommunalabgabengesetz des jeweiligen Landes (in Bayern Art. 7 KAG). Beitragspflichtig sind Gäste, die dort nicht ihre Hauptwohnung haben. Dafür gibt es oft eine Gästekarte mit Vergünstigungen.",
        "Übernachtungsteuer (City Tax): eine Steuer in Städten, meist ein Prozentsatz des Zimmerpreises, in Berlin 7,5 % des Nettopreises.",
        "Ortstaxe: der österreichische Begriff; in Wien 5 % des Zimmerpreises ohne Umsatzsteuer und Frühstück, ab 1. Juli 2027 8 %.",
      ],
    },
    {
      h2: "Wie hoch ist die Kurtaxe und wie wird sie berechnet?",
      paras: ["Das legt jede Gemeinde oder Region selbst fest. Üblich sind drei Arten:"],
      list: [
        "Pro Person und Nacht ein fester Betrag (die meisten Kurorte, Malta, Rom, Barcelona, Lissabon).",
        "Ein Prozentsatz des Übernachtungspreises (Berlin, Wien, Amsterdam, Edinburgh).",
        "Pro Zimmer bzw. Unterkunft und Nacht (Griechenland).",
      ],
    },
    {
      h2: "Wer muss keine Kurtaxe zahlen?",
      paras: [
        "Das regelt die Satzung der Gemeinde. Häufig sind Kinder bis zu einem bestimmten Alter befreit oder ermäßigt; im Ausland liegt die Grenze z. B. bei unter 18 (Malta), unter 16 (Balearen) oder unter 10 Jahren (Rom). Wer in der Gemeinde seine Hauptwohnung hat, zahlt keinen Kurbeitrag.",
      ],
    },
    {
      h2: "Wann und wie bezahlt man die Kurtaxe?",
      paras: [
        "Sie wird pro Nacht berechnet, aber meist einmal für den ganzen Aufenthalt bezahlt: bei der Anreise, mit der Endabrechnung oder vorab per Zahlungslink. Viele Orte begrenzen die Zahl der Nächte (Rom 10, Malta 15). Der Vermieter haftet in der Regel für Abgaben, die er hätte einziehen müssen.",
      ],
    },
    {
      h2: "Kurtaxe bei Airbnb",
      paras: [
        "Airbnb zieht die Abgabe nur in einigen Ländern selbst ein, etwa in Frankreich und in italienischen Gemeinden, die bei Airbnb registriert sind, nicht aber auf Malta. Wo Airbnb sie nicht einzieht, und bei Direktbuchungen, muss der Gastgeber sie selbst erheben.",
      ],
    },
  ],
  tableH: "Kurtaxe und Touristensteuer in Europa heute",
  tableNote: "Heute gültige Sätze für Ferienwohnungen, aus offiziellen Quellen. Jedes Reiseziel hat eine eigene Seite mit Befreiungen, Höchstgrenzen und Rechner.",
  faq: [
    { q: "Bin ich verpflichtet, Kurtaxe zu zahlen?", a: "Ja, wenn die Gemeinde sie erhebt und Sie dort übernachten, ohne Ihre Hauptwohnung dort zu haben. Ausnahmen (z. B. für Kinder) legt die örtliche Satzung fest." },
    { q: "Was genau ist die Kurtaxe?", a: "Eine örtliche Abgabe pro Gast und Nacht, mit der Kur- und Erholungsorte ihre Einrichtungen für Gäste finanzieren. Städte erheben ähnliche Abgaben als Übernachtungsteuer oder City Tax." },
    { q: "Wie hoch ist eine Kurtaxe?", a: "Das bestimmt jeder Ort selbst. Beispiele aus unseren geprüften Daten: Malta 10 € pro Erwachsenem und Nacht (ab 2027), Rom 6 €, Berlin 7,5 % des Nettopreises, Wien 5 %." },
    { q: "Muss ich die Kurtaxe einmalig oder pro Tag bezahlen?", a: "Sie wird pro Nacht berechnet, aber meist in einem Betrag für den ganzen Aufenthalt bezahlt. Viele Orte begrenzen die Zahl der Nächte." },
    { q: "Wer braucht keine Kurtaxe zu zahlen?", a: "Das steht in der Satzung der Gemeinde. Häufig sind Kinder befreit; wer seine Hauptwohnung im Ort hat, zahlt keinen Kurbeitrag." },
    { q: "Ist City Tax gleich Kurtaxe?", a: "Nicht ganz. Die Kurtaxe (Kurbeitrag) finanziert Einrichtungen in Kur- und Erholungsorten; die City Tax ist eine Übernachtungsteuer von Städten wie Berlin. Für den Gast sind beide eine Abgabe pro Übernachtung." },
  ],
  links: { calc: "Kurtaxe-Rechner", index: "Europäischer Kurtaxe-Index", dest: "Kurtaxe nach Reiseziel" },
};

const IT: Explainer = {
  title: "Tassa di soggiorno: cos'è, chi paga e quanto | Eco Tax Pay",
  desc: "La tassa di soggiorno spiegata: cos'è, chi la paga e chi è esente, quanto costa e come si calcola, chi la riscuote (anche su Airbnb) e le tariffe in Europa.",
  h1: "Tassa di soggiorno: cos'è e come funziona",
  lead: "La tassa (o imposta) di soggiorno è un tributo locale sui pernottamenti: la paga l'ospite, la riscuote la struttura o l'host e la versa al Comune. In Italia è prevista dall'art. 4 del D.Lgs. 23/2011: ogni Comune che la istituisce decide tariffe ed esenzioni, di regola fino a 5 € a notte, e il gettito finanzia turismo, beni culturali e servizi locali.",
  sections: [
    {
      h2: "Quali Comuni possono applicarla?",
      paras: [
        "I Comuni capoluogo di provincia, le unioni di Comuni e i Comuni inclusi negli elenchi regionali delle località turistiche o città d'arte. La misura è graduale in proporzione al prezzo, di regola fino a 5 € per notte; la legge consente importi più alti in alcuni casi (per esempio Milano applica 9,50 € agli affitti brevi nel 2026, scendendo a 4,80 € dal 2027).",
      ],
    },
    {
      h2: "Quanto si paga e come si calcola?",
      paras: ["Tariffa × persone soggette × notti, entro il numero massimo di notti stabilito dal Comune. Esempi dalle nostre tariffe verificate:"],
      list: [
        "Roma: 6 € a persona a notte negli affitti brevi, dai 10 anni in su, massimo 10 notti.",
        "Firenze: dai 12 anni in su, massimo 7 notti.",
        "Malta: dal 1° gennaio 2027, 10 € per ogni adulto a notte negli affitti turistici, fino a 80 € a soggiorno (8 € negli hotel, fino a 64 €).",
      ],
    },
    {
      h2: "Chi non paga la tassa di soggiorno?",
      paras: [
        "Le esenzioni le decide il regolamento di ogni Comune. Le più comuni riguardano i minori sotto una certa età (10 anni a Roma, 12 a Firenze), i residenti, chi assiste malati ricoverati e le forze dell'ordine in servizio. Controlla sempre il regolamento del tuo Comune.",
      ],
    },
    {
      h2: "Chi la riscuote, anche su Airbnb?",
      paras: [
        "Il gestore della struttura o l'host la incassa dall'ospite e la versa al Comune. Dal 2024 le piattaforme che incassano il pagamento, come Airbnb, devono riscuoterla per le locazioni brevi nei Comuni che si sono registrati con loro. Per le prenotazioni dirette e sugli altri canali resta compito dell'host.",
      ],
    },
    {
      h2: "Si paga ogni giorno? E se non si paga?",
      paras: [
        "Si calcola per notte, ma di solito si paga in un'unica volta all'arrivo, alla partenza o in anticipo con un link di pagamento. Il gestore resta responsabile dell'imposta che avrebbe dovuto riscuotere e della dichiarazione annuale, con sanzioni in caso di omissione.",
      ],
    },
  ],
  tableH: "Tassa di soggiorno in Europa oggi",
  tableNote: "Tariffe in vigore oggi per gli affitti brevi, da fonti ufficiali. Ogni destinazione ha la sua pagina con esenzioni, tetti e calcolatore.",
  faq: [
    { q: "Perché bisogna pagare la tassa di soggiorno?", a: "Perché il Comune l'ha istituita per legge: il gettito finanzia turismo, beni culturali e ambientali e servizi pubblici locali (art. 4 D.Lgs. 23/2011)." },
    { q: "La tassa di soggiorno è obbligatoria per tutti?", a: "È obbligatoria per chi pernotta nel Comune che la applica, salvo le esenzioni del regolamento comunale, ad esempio i bambini sotto una certa età." },
    { q: "La tassa di soggiorno deve essere pagata ogni giorno?", a: "No: si calcola per notte ma si paga di solito una volta sola per tutto il soggiorno, entro il numero massimo di notti previsto dal Comune." },
    { q: "Quando non si paga la tassa di soggiorno?", a: "Quando il Comune non la applica o quando si rientra in un'esenzione del regolamento comunale (età, residenza, motivi sanitari, servizio)." },
    { q: "Airbnb riscuote la tassa di soggiorno?", a: "Sì, per le locazioni brevi nei Comuni registrati sul portale di Airbnb, come previsto dalla legge di bilancio 2024. Altrove, e per le prenotazioni dirette, la riscuote l'host." },
    { q: "Quanto si paga la tassa di soggiorno negli alberghi?", a: "Dipende dal Comune e dalle stelle. A Roma, per esempio, gli hotel pagano da 4 a 10 € a persona a notte." },
  ],
  links: { calc: "Calcolo tassa di soggiorno", index: "Indice europeo della tassa di soggiorno", dest: "Tassa di soggiorno per destinazione", guide: { label: "Tassa di soggiorno e Airbnb: guida per host", href: "/guides/tassa-di-soggiorno-airbnb" } },
};

const FR: Explainer = {
  title: "Taxe de séjour : c'est quoi, qui la paie et combien ? | Eco Tax Pay",
  desc: "La taxe de séjour expliquée : définition, qui la paie et qui en est exonéré, calcul au réel ou au forfait, collecte par Airbnb, et tarifs en France et en Europe.",
  h1: "Taxe de séjour : définition et fonctionnement",
  lead: "La taxe de séjour est un impôt local sur les nuitées : le voyageur la paie, l'hébergeur ou la plateforme la collecte et la reverse à la commune. En France, chaque commune (ou intercommunalité) décide de l'appliquer, au réel par personne ou au forfait par hébergement, et en fixe les tarifs selon le type et le classement de l'hébergement.",
  sections: [
    {
      h2: "Comment est calculée la taxe de séjour ?",
      paras: ["Au réel : tarif applicable × nombre de nuitées × nombre de personnes imposables. Au forfait : tarif par unité de capacité d'accueil, sans tenir compte des occupants réels."],
      list: [
        "Hébergements classés : un tarif en euros par personne et par nuit, encadré par la loi selon le classement.",
        "Hébergements non classés : entre 1 % et 5 % du coût par personne de la nuitée, dans la limite du tarif le plus élevé adopté par la commune.",
        "Des taxes additionnelles départementale et régionale peuvent s'y ajouter.",
      ],
    },
    {
      h2: "Qui est exonéré de la taxe de séjour ?",
      paras: ["La loi (art. L. 2333-31 du CGCT) prévoit quatre exonérations :"],
      list: [
        "les personnes mineures ;",
        "les titulaires d'un contrat de travail saisonnier employés dans la commune ;",
        "les personnes bénéficiant d'un hébergement d'urgence ou d'un relogement temporaire ;",
        "les personnes occupant des locaux dont le loyer est inférieur à un montant fixé par le conseil municipal.",
      ],
    },
    {
      h2: "Qui collecte la taxe de séjour ?",
      paras: [
        "L'hébergeur, ou la plateforme quand elle encaisse le paiement. Airbnb collecte automatiquement la taxe de séjour sur les réservations faites en France sur Airbnb ; l'hôte n'a rien à déclarer pour ces réservations. Pour les réservations directes, c'est l'hébergeur qui la collecte et la reverse à la commune.",
      ],
    },
    {
      h2: "Et à l'étranger ?",
      paras: [
        "La plupart des destinations européennes ont leur propre taxe : 6 € par personne et par nuit à Rome, 9,50 € à Barcelone, 10 € par adulte à Malte en 2027, 7,5 % du prix à Berlin. Les âges exonérés et les plafonds changent d'un pays à l'autre.",
      ],
    },
  ],
  tableH: "Taxe de séjour en Europe aujourd'hui",
  tableNote: "Tarifs en vigueur aujourd'hui pour les locations de vacances, issus de sources officielles. Chaque destination a sa page avec exonérations, plafonds et calculateur.",
  faq: [
    { q: "Qui doit payer la taxe de séjour ?", a: "Le voyageur qui séjourne dans la commune sans y être domicilié. L'hébergeur ou la plateforme la collecte et la reverse à la commune." },
    { q: "Comment est calculée une taxe de séjour ?", a: "Au réel : tarif × nuitées × personnes imposables. Pour un hébergement non classé, le tarif est un pourcentage (1 % à 5 %) du coût de la nuitée par personne." },
    { q: "Qui est exonéré de la taxe de séjour ?", a: "Les mineurs, les saisonniers employés dans la commune, les personnes en hébergement d'urgence ou relogement temporaire, et les occupants de locaux dont le loyer est sous le seuil fixé par la commune." },
    { q: "Est-ce qu'Airbnb paie la taxe de séjour ?", a: "Airbnb la collecte auprès des voyageurs pour les réservations faites en France sur Airbnb et la reverse aux communes. Ce n'est pas l'hôte qui la paie, mais le voyageur." },
    { q: "Quand ne pas payer la taxe de séjour ?", a: "Si vous êtes dans un des cas d'exonération prévus par la loi, ou si la commune n'a pas institué la taxe sur la période de votre séjour." },
  ],
  links: { calc: "Calculateur de taxe de séjour", index: "Indice européen de la taxe de séjour", dest: "Taxe de séjour par destination", guide: { label: "Taxe de séjour et Airbnb : le guide pour les hôtes", href: "/guides/taxe-de-sejour-airbnb" } },
};

const ES: Explainer = {
  title: "Tasa turística: qué es, quién la paga y cuánto | Eco Tax Pay",
  desc: "La tasa turística explicada: qué es, quién la paga y quién está exento, cómo se calcula, quién la cobra (también en Airbnb) y las tarifas en España y Europa.",
  h1: "¿Qué es la tasa turística?",
  lead: "La tasa turística es un impuesto local sobre las pernoctaciones: la paga el huésped, la cobra el alojamiento y la ingresa en la administración. En España no existe una tasa estatal; la aplican algunas comunidades, como Cataluña (impuesto sobre estancias en establecimientos turísticos) y las Islas Baleares (impuesto de turismo sostenible o ecotasa).",
  sections: [
    {
      h2: "¿Cómo se calcula la tasa turística?",
      paras: ["Hay tres métodos habituales:"],
      list: [
        "Una cantidad por persona y noche (Barcelona, Baleares, Lisboa, Roma, Malta).",
        "Un porcentaje del precio de la habitación (Berlín, Ámsterdam, Viena, Edimburgo).",
        "Una cantidad por habitación o vivienda y noche (Grecia).",
      ],
    },
    {
      h2: "La tasa turística en Cataluña y Baleares",
      paras: [
        "Barcelona: 9,50 € por persona y noche en viviendas de uso turístico (4,50 € del impuesto catalán + 5 € de recargo municipal), hasta 7 noches; exentos los menores de 16 años o menos. El recargo sube 1 € cada 1 de abril hasta 2029.",
        "Baleares: 2 € por persona y día en temporada alta y 0,50 € en baja para viviendas turísticas, más 10 % de IVA; exentos los menores de 16 años y 50 % menos desde el 9.º día.",
      ],
    },
    {
      h2: "¿Quién la cobra?",
      paras: [
        "El titular del alojamiento la cobra al huésped y la ingresa en la administración. Algunas plataformas la cobran en ciertos países (Airbnb lo hace en Francia y en municipios italianos registrados), pero en las reservas directas siempre es tarea del anfitrión.",
      ],
    },
  ],
  tableH: "Tasa turística en Europa hoy",
  tableNote: "Tarifas vigentes hoy para alquiler vacacional, de fuentes oficiales. Cada destino tiene su página con exenciones, topes y calculadora.",
  faq: [
    { q: "¿Qué ciudades cobran tasa turística?", a: "En España, las de Cataluña (con Barcelona a la cabeza) y las Islas Baleares. En Europa, entre otras, Roma, Florencia, Milán, Lisboa, Oporto, Ámsterdam, Berlín, Viena, Praga, Edimburgo, Grecia y Malta." },
    { q: "¿Cuánto hay que pagar de tasa turística en Cataluña?", a: "Depende del municipio y del tipo de alojamiento. En Barcelona, una vivienda turística paga 9,50 € por persona y noche en 2026, hasta 7 noches." },
    { q: "¿Quién no paga la tasa turística?", a: "Depende del lugar: en Cataluña los menores de 16 años o menos, en Baleares los menores de 16." },
    { q: "¿Cuánto se paga de tasa turística en Mallorca?", a: "En viviendas turísticas, 2 € por persona y día de mayo a octubre y 0,50 € de noviembre a abril, más 10 % de IVA, con un 50 % menos desde el 9.º día." },
  ],
  links: { calc: "Calculadora de tasa turística", index: "Índice europeo de la tasa turística", dest: "Tasa turística por destino" },
};

const MT: Explainer = {
  title: "X'inhi t-Taxxa Turistika? Min Iħallasha u Kemm | Eco Tax Pay",
  desc: "It-taxxa turistika spjegata: x'inhi, min iħallasha u min jiġborha, kif tinħadem, eżenzjonijiet u limiti, l-eco contribution ta' Malta u r-rati fl-Ewropa.",
  h1: "X'inhi t-taxxa turistika?",
  lead: "It-taxxa turistika hija ħlas lokali fuq iljieli ta' akkomodazzjoni: iħallasha l-mistieden, jiġborha l-host jew l-operatur u jħallasha lill-awtorità. F'Malta tissejjaħ kontribuzzjoni ambjentali (eco contribution): €10 kull lejl għal kull mistieden ta' 18-il sena jew aktar f'kiri għall-btajjel mill-1 ta' Jannar 2027, sa €80 kull żjara (€8 f'lukandi, sa €64).",
  sections: [
    {
      h2: "Kif tinħadem?",
      paras: ["Hemm tliet metodi komuni:"],
      list: [
        "Ammont fiss għal kull persuna kull lejl (Malta, Ruma, Barċellona, Lisbona).",
        "Perċentwal tal-prezz tal-kamra (Berlin, Amsterdam, Vjenna, Edinburgh).",
        "Ammont għal kull kamra jew proprjetà kull lejl (il-Greċja).",
      ],
    },
    {
      h2: "Min iħallas u min hu eżentat?",
      paras: ["Il-mistieden. It-tfal spiss huma eżentati, iżda l-età tvarja: taħt it-18 f'Malta, taħt is-16 fil-Baleari, taħt l-10 f'Ruma. Ħafna postijiet jillimitaw in-numru ta' iljieli: 15 f'Malta, 10 f'Ruma, 7 f'Barċellona."],
    },
    {
      h2: "Min jiġborha?",
      paras: ["Il-host jew l-operatur jiġborha mingħand il-mistieden u jħallasha lill-awtorità. Airbnb jiġborha biss f'xi postijiet (bħal Franza u xi komuni Taljani), mhux f'Malta."],
    },
  ],
  tableH: "It-taxxa turistika fl-Ewropa llum",
  tableNote: "Rati fis-seħħ illum għal kiri għall-btajjel, minn sorsi uffiċjali. Kull destinazzjoni għandha l-paġna tagħha b'eżenzjonijiet, limiti u kalkulatur.",
  faq: [
    { q: "Hemm taxxa turistika f'Malta?", a: "Iva, il-kontribuzzjoni ambjentali: mill-1 ta' Jannar 2027, €10 kull lejl għal kull mistieden ta' 18-il sena jew aktar f'kiri għall-btajjel, sa €80 kull żjara, u €8 f'lukandi, sa €64. Check-ins sal-31 ta' Diċembru 2026 iħallsu €1.50, sa €22.50." },
    { q: "Min iħallas it-taxxa turistika?", a: "Il-mistieden. Il-host jew l-operatur jiġborha u jħallasha lill-awtorità." },
    { q: "It-tfal iħallsu t-taxxa turistika?", a: "Spiss le, iżda l-età tvarja: taħt it-18 f'Malta, taħt is-16 fil-Baleari, taħt l-10 f'Ruma." },
  ],
  links: { calc: "Kalkulatur tat-taxxa turistika", index: "Indiċi Ewropew tat-taxxa turistika", dest: "Taxxa turistika skont id-destinazzjoni" },
};

const ALL: Record<string, Explainer> = { en: EN, de: DE, it: IT, fr: FR, es: ES, mt: MT };
export const getExplainer = (locale: string) => ALL[locale] ?? EN;
