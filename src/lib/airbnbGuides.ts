// Single-language host guides at /guides/<slug>: each exists only in the language its searchers use
// (FR "taxe de séjour airbnb" 400/mo, IT "tassa di soggiorno airbnb" 200/mo — Ahrefs via Switchboard).
// Questions from Google's "People also ask" for those searches (DataForSEO via Switchboard, 29 Nov 2026).
// Facts: Airbnb Help Centre articles 2284 (France) and 2287 (Italy), French and Italian government pages.
import type { Guide } from "./maltaGuides";

export const AIRBNB_GUIDE_CHECKED = "2026-11-29";

export type LangGuide = Guide & { locale: "fr" | "it"; sources: { label: string; url: string }[]; breadcrumb: string };

export const LANG_GUIDES: LangGuide[] = [
  {
    locale: "fr",
    slug: "taxe-de-sejour-airbnb",
    breadcrumb: "Taxe de séjour et Airbnb",
    title: "Taxe de séjour Airbnb : qui la collecte ? | Eco Tax Pay",
    desc: "Airbnb collecte-t-il la taxe de séjour ? Ce que fait la plateforme en France, ce que l'hôte doit régler, les exonérations, et le cas des réservations directes et des autres sites.",
    h1: "Taxe de séjour et Airbnb : ce que l'hôte doit savoir",
    lead: "En France, Airbnb collecte automatiquement la taxe de séjour sur les réservations faites sur Airbnb et la reverse aux communes, taxes additionnelles comprises. Pour ces réservations, l'hôte n'a rien à collecter ni à déclarer. Il reste responsable de la taxe sur les réservations directes et sur les plateformes qui ne la collectent pas.",
    sections: [
      {
        h2: "Est-ce qu'Airbnb paie la taxe de séjour ?",
        paras: [
          "Airbnb ne la paie pas : il la collecte auprès du voyageur au moment de la réservation et la reverse à la commune au nom de l'hôte. Depuis janvier 2020, la loi impose aux plateformes de la collecter pour les hôtes non professionnels ; Airbnb précise que pour les réservations faites sur Airbnb, les hôtes, professionnels compris, n'ont rien à faire.",
          "Airbnb collecte aussi la taxe additionnelle départementale et la taxe régionale lorsqu'elles s'appliquent.",
        ],
      },
      {
        h2: "Ce que l'hôte doit faire sur Airbnb",
        list: [
          "Choisir la catégorie de classement de l'hébergement dans l'onglet Réglementations de l'annonce : le taux applicable est alors défini automatiquement.",
          "Sans cette information, Airbnb applique le tarif des meublés non classés (entre 1 % et 5 % du prix de la nuitée par personne).",
          "Vérifier les montants collectés dans Compte > Historique des transactions > Revenus bruts.",
        ],
      },
      {
        h2: "Quel est le montant de la taxe de séjour ?",
        paras: [
          "Il est voté par chaque commune. Pour un hébergement classé, c'est un montant en euros par personne et par nuit ; pour un meublé non classé, un pourcentage (1 % à 5 %) du coût de la nuitée par personne, dans la limite du tarif le plus élevé de la commune.",
        ],
      },
      {
        h2: "Qui est exonéré ?",
        list: [
          "Les mineurs.",
          "Les titulaires d'un contrat de travail saisonnier employés dans la commune.",
          "Les personnes en hébergement d'urgence ou en relogement temporaire.",
          "Les occupants de locaux dont le loyer est inférieur au montant fixé par la commune.",
        ],
        paras: ["Airbnb propose une procédure de remboursement pour les voyageurs exonérés : elle est décrite dans son centre d'aide."],
      },
      {
        h2: "Réservations directes et autres plateformes",
        paras: [
          "Pour une réservation directe, c'est l'hébergeur qui collecte la taxe auprès du voyageur, la déclare et la reverse à la commune. Sur les autres plateformes, vérifiez dans votre espace hôte si elles la collectent pour votre commune.",
          "Eco Tax Pay sert aux réservations que les plateformes ne couvrent pas : vous saisissez le tarif de votre commune, et chaque voyageur reçoit un lien de paiement dans sa langue avec un reçu.",
        ],
      },
    ],
    faq: [
      { q: "Est-ce qu'Airbnb collecte la taxe de séjour ?", a: "Oui, en France, sur toutes les réservations faites sur Airbnb. Il la reverse à la commune au nom de l'hôte." },
      { q: "Qui doit payer la taxe de séjour sur Airbnb ?", a: "Le voyageur. Elle est ajoutée au prix au moment de la réservation, sans réduire le versement de l'hôte." },
      { q: "L'hôte doit-il déclarer la taxe de séjour collectée par Airbnb ?", a: "Non, pour les réservations faites sur Airbnb l'hôte n'a ni collecte, ni reversement, ni déclaration à faire." },
      { q: "Est-ce que Booking collecte la taxe de séjour ?", a: "Cela dépend de la plateforme et de la commune : vérifiez dans votre espace partenaire. À défaut, c'est l'hébergeur qui la collecte." },
      { q: "Peut-on refuser qu'Airbnb collecte la taxe de séjour ?", a: "Non. En acceptant les conditions d'Airbnb, l'hôte l'autorise à la collecter en son nom." },
    ],
    cta: { title: "Réservations directes : encaissez la taxe de séjour avant l'arrivée.", body: "Eco Tax Pay calcule la taxe avec le tarif de votre commune, envoie au voyageur un lien de paiement dans sa langue et émet un reçu numéroté." },
    sources: [
      { label: "Airbnb — Collecte et versement par Airbnb de la taxe de séjour en France", url: "https://www.airbnb.fr/help/article/2284" },
      { label: "Service Public Entreprendre — Taxe de séjour : tarifs", url: "https://entreprendre.service-public.fr/vosdroits/F31635" },
      { label: "Collectivités locales — Guide pratique des taxes de séjour (2026)", url: "https://www.collectivites-locales.gouv.fr/gerer-les-finances-publiques-locales/fiscalite-locale/fiscalite-indirecte-locale/taxe-de-sejour/guide-pratique-les-taxes-de-sejour" },
    ],
  },
  {
    locale: "it",
    slug: "tassa-di-soggiorno-airbnb",
    breadcrumb: "Tassa di soggiorno e Airbnb",
    title: "Tassa di soggiorno Airbnb: chi la riscuote e come | Eco Tax Pay",
    desc: "Airbnb riscuote la tassa di soggiorno? Dal 2024 sì, per gli affitti brevi nei Comuni registrati. Come verificarlo, cosa resta all'host, dichiarazione annuale ed esenzioni.",
    h1: "Tassa di soggiorno e Airbnb: chi la riscuote",
    lead: "Dal 1° gennaio 2024 Airbnb deve riscuotere l'imposta di soggiorno per le locazioni brevi (fino a 30 giorni) nei Comuni che si sono registrati sul suo portale, e la versa al Comune per l'host. Dove il Comune non è registrato, per le altre strutture ricettive e per le prenotazioni dirette, la riscossione resta compito dell'host.",
    sections: [
      {
        h2: "Da quando Airbnb riscuote la tassa di soggiorno?",
        paras: [
          "Con la legge di bilancio 2024, che ha modificato l'art. 4, comma 5-bis, del D.L. 50/2017, Airbnb ha l'obbligo di riscuotere l'imposta per le locazioni brevi dal 1° gennaio 2024, nei Comuni registrati al suo portale. In alcuni Comuni la riscuoteva già prima, per accordo.",
          "Se Airbnb inizia a riscuoterla nel tuo Comune, resti responsabile per le prenotazioni fatte prima della data di avvio, che Airbnb comunica agli host.",
        ],
      },
      {
        h2: "Come verificare se Airbnb la riscuote nel tuo Comune",
        list: [
          "Tocca o clicca su Annunci e seleziona l'annuncio.",
          "Nell'Editor annunci, seleziona Modifica preferenze.",
          "Tocca o clicca su Tasse: le imposte riscosse da Airbnb compaiono nella sezione \"Tasse locali riscosse e versate da Airbnb\".",
        ],
        paras: ["Se il Comune applica tariffe per stelle o categoria catastale, indica la classe dell'alloggio in Modifica preferenze > Regolamenti."],
      },
      {
        h2: "Quando la tassa di soggiorno resta all'host",
        list: [
          "Il Comune non è registrato sul portale di Airbnb.",
          "La struttura non è una locazione breve (per esempio una struttura ricettiva extra-alberghiera).",
          "Prenotazioni dirette o arrivate da altri canali.",
          "Prenotazioni fatte prima dell'avvio della riscossione da parte di Airbnb.",
        ],
      },
      {
        h2: "Chi fa la dichiarazione annuale?",
        paras: [
          "Per i soggiorni su cui Airbnb ha riscosso e versato l'imposta, la dichiarazione annuale la presenta Airbnb. L'host può doverla presentare comunque se affitta anche direttamente o su altri canali. Gli importi riscossi da Airbnb compaiono nel report dei guadagni lordi.",
        ],
      },
      {
        h2: "Esenzioni e rimborsi",
        paras: [
          "Le esenzioni le decide il regolamento di ogni Comune (spesso minori sotto i 12 o 14 anni, residenti, chi assiste malati ricoverati). Airbnb ha una procedura di rimborso per gli ospiti esenti, descritta nel suo centro assistenza.",
          "Per le prenotazioni che Airbnb non copre, Eco Tax Pay calcola l'imposta con le tariffe del Comune (Roma, Milano, Firenze, Napoli già pronte) e invia all'ospite un link di pagamento nella sua lingua, con ricevuta.",
        ],
      },
    ],
    faq: [
      { q: "Airbnb riscuote la tassa di soggiorno?", a: "Sì, per le locazioni brevi nei Comuni registrati sul suo portale, come prevede la legge dal 2024. Puoi verificarlo in Annunci > Modifica preferenze > Tasse." },
      { q: "Da quando Airbnb riscuote la tassa di soggiorno?", a: "L'obbligo vale dal 1° gennaio 2024; in alcuni Comuni Airbnb la riscuoteva già prima. Per ogni Comune Airbnb comunica la data di avvio." },
      { q: "Come riscuotere la tassa di soggiorno Airbnb se Airbnb non lo fa?", a: "L'host la incassa dall'ospite, per esempio all'arrivo o in anticipo con un link di pagamento, e la versa al Comune, rilasciando una ricevuta." },
      { q: "Chi presenta la dichiarazione dell'imposta di soggiorno?", a: "Airbnb, per i soggiorni su cui l'ha riscossa. L'host, per le prenotazioni dirette o su altri canali." },
      { q: "La tassa di soggiorno può essere rimborsata?", a: "Sì, agli ospiti esenti secondo il regolamento comunale: Airbnb ha una procedura di rimborso dedicata." },
    ],
    cta: { title: "Prenotazioni dirette e altri canali: incassa l'imposta prima dell'arrivo.", body: "Eco Tax Pay calcola la tassa di soggiorno con le tariffe del Comune, invia all'ospite un link nella sua lingua e rilascia una ricevuta numerata." },
    sources: [
      { label: "Airbnb — Riscossione e pagamento della tassa di soggiorno in Italia", url: "https://www.airbnb.it/help/article/2287" },
      { label: "Dipartimento Finanze — Imposta di soggiorno, disciplina del tributo", url: "https://www.finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/TARI-Imposta-di-soggiorno-e-altri-tributi-comunali/imposta-di-soggiorno/Disciplina-del-tributo/" },
    ],
  },
];

export const LANG_GUIDE_PAGES = LANG_GUIDES.map((g) => ({ path: `/guides/${g.slug}`, locale: g.locale }));
export const getLangGuide = (slug: string) => LANG_GUIDES.find((g) => g.slug === slug) ?? null;
