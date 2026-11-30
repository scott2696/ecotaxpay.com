// /partners: the partner programme page (offer A: hosts get 60 days free through a partner's link).
// Published in English, Italian and Spanish only (the markets we approach first).
export const PARTNER_PAGE_LOCALES = ["en", "it", "es"] as const;
export type PartnerLocale = (typeof PARTNER_PAGE_LOCALES)[number];

type Copy = {
  title: string; desc: string; h1: string; lead: string;
  whoH: string; who: string[];
  getH: string; get: string[];
  howH: string; how: string[];
  linkH: string; linkBody: string; linkLabel: string; linkPlaceholder: string; copy: string; copied: string;
  qH: string; qBody: string; contact: string;
};

export const PARTNER_COPY: Record<PartnerLocale, Copy> = {
  en: {
    title: "Partner programme: 60 days free for your hosts | Eco Tax Pay",
    desc: "For property managers, co-hosts, accountants and host associations: hosts who sign up through your link get 60 days of Eco Tax Pay free instead of 30.",
    h1: "Recommend Eco Tax Pay to the hosts you work with",
    lead: "Hosts who sign up through your partner link get 60 days free instead of 30. Your link shows us which hosts came from you, and we help your clients get set up.",
    whoH: "Who it's for",
    who: ["Property managers and co-hosts who collect tourist tax for several properties.", "Accountants and tax advisers who file tourist-tax returns for hosts.", "Host associations, cleaning and turnover companies, and virtual assistants for hosts."],
    getH: "What your hosts get",
    get: ["60 days free (instead of 30). Card required, nothing charged during the trial, cancel at any time.", "A tourist-tax payment link for every booking, sent to the guest in their language before arrival.", "Verified rules for 18 destinations, from Malta and Rome to Barcelona and Lisbon, or their own local rate anywhere.", "The money goes straight to the host. The guest gets a numbered payment receipt.", "Exports of nights, guests, exemptions and tax per stay for the local returns."],
    howH: "How it works",
    how: ["Create your partner link below (it's free, no sign-up needed).", "Share it with your hosts, in your emails, newsletter or website.", "Hosts who sign up through it get 60 days free. We can see which hosts came from you, and we help with their first properties."],
    linkH: "Create your partner link",
    linkBody: "Type your business name. Use the same link every time so we can see which hosts came from you.",
    linkLabel: "Business name", linkPlaceholder: "e.g. Rome Short Lets", copy: "Copy link", copied: "Copied",
    qH: "Questions?", qBody: "Tell us about your business and the hosts you work with, and we'll help you get started.", contact: "Contact us",
  },
  it: {
    title: "Programma partner: 60 giorni gratis per i tuoi host | Eco Tax Pay",
    desc: "Per property manager, co-host, commercialisti e associazioni di host: chi si iscrive con il tuo link ha 60 giorni di Eco Tax Pay gratis invece di 30.",
    h1: "Consiglia Eco Tax Pay agli host con cui lavori",
    lead: "Gli host che si iscrivono con il tuo link partner hanno 60 giorni gratis invece di 30. Il link ci dice quali host arrivano da te, e aiutiamo i tuoi clienti a partire.",
    whoH: "Per chi è",
    who: ["Property manager e co-host che riscuotono la tassa di soggiorno per più alloggi.", "Commercialisti e CAF che seguono la dichiarazione dell'imposta di soggiorno degli host.", "Associazioni di host, imprese di pulizie e assistenti virtuali per host."],
    getH: "Cosa ottengono i tuoi host",
    get: ["60 giorni gratis (invece di 30). Serve la carta, nulla viene addebitato durante la prova, disdici quando vuoi.", "Un link di pagamento della tassa di soggiorno per ogni prenotazione, inviato all'ospite nella sua lingua prima dell'arrivo.", "Regole verificate per 18 destinazioni, tra cui Roma, Milano, Firenze e Napoli, oppure la tariffa del proprio Comune.", "I soldi vanno direttamente all'host. L'ospite riceve una ricevuta di pagamento numerata.", "Export di notti, ospiti, esenti e imposta di ogni soggiorno per versamenti e dichiarazione annuale."],
    howH: "Come funziona",
    how: ["Crea qui sotto il tuo link partner (gratis, senza registrazione).", "Condividilo con i tuoi host: email, newsletter o sito.", "Chi si iscrive con il link ha 60 giorni gratis. Vediamo quali host arrivano da te e li aiutiamo con i primi alloggi."],
    linkH: "Crea il tuo link partner",
    linkBody: "Scrivi il nome della tua attività. Usa sempre lo stesso link, così vediamo quali host arrivano da te.",
    linkLabel: "Nome dell'attività", linkPlaceholder: "es. Studio Rossi", copy: "Copia link", copied: "Copiato",
    qH: "Domande?", qBody: "Raccontaci della tua attività e degli host che segui: ti aiutiamo a partire.", contact: "Contattaci",
  },
  es: {
    title: "Programa de partners: 60 días gratis para tus anfitriones | Eco Tax Pay",
    desc: "Para gestores de pisos turísticos, co-hosts, gestorías y asociaciones: quien se registra con tu enlace tiene 60 días de Eco Tax Pay gratis en lugar de 30.",
    h1: "Recomienda Eco Tax Pay a los anfitriones con los que trabajas",
    lead: "Los anfitriones que se registran con tu enlace de partner tienen 60 días gratis en lugar de 30. El enlace nos dice qué anfitriones vienen de ti, y ayudamos a tus clientes a empezar.",
    whoH: "Para quién es",
    who: ["Gestores de viviendas de uso turístico y co-hosts que cobran la tasa turística de varios alojamientos.", "Gestorías y asesores que presentan el modelo 950 u otras declaraciones de anfitriones.", "Asociaciones de anfitriones, empresas de limpieza y asistentes virtuales."],
    getH: "Qué reciben tus anfitriones",
    get: ["60 días gratis (en lugar de 30). Se pide tarjeta, no se cobra nada durante la prueba, cancela cuando quieras.", "Un enlace de pago de la tasa turística para cada reserva, enviado al huésped en su idioma antes de la llegada.", "Reglas verificadas para 18 destinos, como Barcelona, Baleares, Lisboa y Oporto, o la tarifa de su propio municipio.", "El dinero va directamente al anfitrión. El huésped recibe un recibo de pago numerado.", "Exportación de noches, huéspedes, exentos e importe de cada estancia para las declaraciones."],
    howH: "Cómo funciona",
    how: ["Crea abajo tu enlace de partner (gratis, sin registrarte).", "Compártelo con tus anfitriones: email, newsletter o web.", "Quien se registra con él tiene 60 días gratis. Vemos qué anfitriones vienen de ti y les ayudamos con sus primeros alojamientos."],
    linkH: "Crea tu enlace de partner",
    linkBody: "Escribe el nombre de tu empresa. Usa siempre el mismo enlace para que veamos qué anfitriones vienen de ti.",
    linkLabel: "Nombre de la empresa", linkPlaceholder: "p. ej. Gestión BCN", copy: "Copiar enlace", copied: "Copiado",
    qH: "¿Preguntas?", qBody: "Cuéntanos sobre tu empresa y los anfitriones con los que trabajas, y te ayudamos a empezar.", contact: "Contáctanos",
  },
};

export const partnerCopy = (locale: string) => PARTNER_COPY[(PARTNER_PAGE_LOCALES as readonly string[]).includes(locale) ? (locale as PartnerLocale) : "en"];
