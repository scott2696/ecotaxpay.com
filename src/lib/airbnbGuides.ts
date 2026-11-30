// Single-language host guides at /guides/<slug>: each exists only in the language its searchers use
// (FR "taxe de séjour airbnb" 400/mo, IT "tassa di soggiorno airbnb" 200/mo — Ahrefs via Switchboard).
// Questions from Google's "People also ask" for those searches (DataForSEO via Switchboard, 29 Nov 2026).
// Facts: Airbnb Help Centre articles 2284 (France) and 2287 (Italy), French and Italian government pages.
import type { Guide } from "./maltaGuides";

export const AIRBNB_GUIDE_CHECKED = "2026-11-29";

/** `checked`: when this guide's facts were last verified (defaults to AIRBNB_GUIDE_CHECKED). */
export type LangGuide = Guide & { locale: "fr" | "it" | "es"; sources: { label: string; url: string }[]; breadcrumb: string; checked?: string };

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
  // Italian host guides (Ahrefs via Switchboard, 30 Nov 2026: "dichiarazione imposta di soggiorno" and variants
  // ≈1,500/mo, "tassa di soggiorno affitti brevi / B&B / come pagare al comune / booking" ≈800/mo — all host searches).
  // Facts: art. 4 D.Lgs. 23/2011 (Normattiva, text in force 12 Aug 2026), art. 4 c. 5-ter D.L. 50/2017,
  // MEF Dipartimento delle Finanze pages and the official instructions for the return (31 Mar 2022).
  {
    locale: "it",
    slug: "dichiarazione-imposta-di-soggiorno",
    checked: "2026-11-30",
    breadcrumb: "Dichiarazione annuale",
    title: "Dichiarazione imposta di soggiorno: scadenza e come farla | Eco Tax Pay",
    desc: "Dichiarazione annuale dell'imposta di soggiorno: chi la presenta (anche per affitti brevi e Airbnb), scadenza del 30 giugno, come si invia all'Agenzia delle Entrate, cosa indicare e sanzioni.",
    h1: "Dichiarazione annuale dell'imposta di soggiorno: guida per gestori e host",
    lead: "La dichiarazione annuale dell'imposta di soggiorno si presenta solo in via telematica, tramite i servizi dell'Agenzia delle Entrate, entro il 30 giugno dell'anno successivo: per il 2026 la scadenza è il 30 giugno 2027. La presenta il gestore della struttura ricettiva e, per le locazioni brevi, chi incassa il canone o interviene nel pagamento. Si presenta una dichiarazione per ogni Comune, con i dati trimestre per trimestre.",
    sections: [
      {
        h2: "Chi deve presentare la dichiarazione",
        paras: [
          "Il gestore della struttura ricettiva è responsabile del pagamento dell'imposta di soggiorno, con diritto di rivalsa sugli ospiti, e della presentazione della dichiarazione (art. 4, comma 1-ter, D.Lgs. 23/2011, come modificato dall'art. 180 del D.L. 34/2020).",
          "Per le locazioni brevi (fino a 30 giorni) lo stesso obbligo vale per chi incassa il canone o interviene nel pagamento, compresi agenzie e portali (art. 4, comma 5-ter, D.L. 50/2017). Per i soggiorni su cui Airbnb ha riscosso e versato l'imposta, la dichiarazione la presenta Airbnb; l'host la presenta per le prenotazioni dirette e per gli altri canali.",
          "Il modello statale non si applica direttamente nelle Province autonome di Trento e Bolzano, in Valle d'Aosta e in Friuli-Venezia Giulia, che hanno un proprio tributo.",
        ],
      },
      {
        h2: "Scadenza: 30 giugno dell'anno successivo",
        list: [
          "Anno d'imposta 2026: entro il 30 giugno 2027.",
          "Anno d'imposta 2025: la scadenza era il 30 giugno 2026.",
          "Per correggere o integrare una dichiarazione già inviata si trasmette una \"Dichiarazione sostitutiva\" completa, anche dopo il 30 giugno.",
        ],
      },
      {
        h2: "Come si presenta, passo per passo",
        list: [
          "Accedi all'area riservata dell'Agenzia delle Entrate con le credenziali Fisconline/Entratel, oppure affidati a un intermediario abilitato (per esempio il tuo commercialista o un CAF).",
          "Scegli l'anno d'imposta e il tipo: \"Nuova dichiarazione\", \"Dichiarazione sostitutiva\" o \"Dichiarazione multipla\" (se servono più invii).",
          "Inserisci i dati del gestore o di chi incassa il canone, e del dichiarante se è un'altra persona.",
          "Per ogni struttura nel Comune compila i dati della struttura e i quattro trimestri (vedi sotto).",
          "Nel riquadro Versamenti indica l'importo annuale complessivo versato al Comune per tutte le strutture, arrotondato all'euro.",
          "Premi Trasmetti e inserisci il PIN: la ricevuta con il protocollo resta scaricabile nell'area riservata.",
        ],
      },
      {
        h2: "Una dichiarazione per ogni Comune",
        paras: [
          "Il sistema identifica la dichiarazione con anno d'imposta, codice fiscale del gestore e codice catastale del Comune. Tutte le strutture che gestisci nello stesso Comune vanno nella stessa dichiarazione, una dopo l'altra; per strutture in Comuni diversi si presentano dichiarazioni separate.",
        ],
      },
      {
        h2: "Cosa indicare per ogni trimestre",
        list: [
          "Imposta applicata a notte (fino a tre tariffe diverse, separate da punto e virgola).",
          "Imposta ridotta applicata a notte, se il Comune prevede riduzioni.",
          "Numero di presenze a tariffa ordinaria, divise per tariffa.",
          "Numero di presenze esenti e di presenze con riduzione, se previste dal regolamento comunale.",
          "Nelle Annotazioni puoi indicare le categorie di esenzione applicate (per esempio minori) e altre informazioni.",
        ],
        paras: ["I trimestri in cui la struttura non ha operato o non ha riscosso l'imposta restano con i valori predefiniti. Una presenza corrisponde a un ospite per una notte."],
      },
      {
        h2: "Sanzioni",
        paras: [
          "Per l'omessa o infedele dichiarazione, le istruzioni ministeriali indicano una sanzione dal 100 al 200% dell'importo dovuto. Per le violazioni commesse dal 1° gennaio 2027 il testo vigente dell'art. 4 prevede il 100% del tributo non versato in caso di omessa dichiarazione e il 40% in caso di dichiarazione infedele, in entrambi i casi non meno di 50 euro (D.Lgs. 147/2026).",
          "Il mancato, ritardato o parziale versamento al Comune è sanzionato a parte, ai sensi dell'art. 13 del D.Lgs. 471/1997.",
        ],
      },
      {
        h2: "Preparare i dati durante l'anno",
        paras: [
          "La dichiarazione riassume ciò che hai già versato al Comune, alle scadenze del regolamento comunale. Per compilarla servono, per ogni trimestre, le notti e gli ospiti di ogni soggiorno, distinguendo esenti e ridotti.",
          "Eco Tax Pay calcola l'imposta di ogni prenotazione con le tariffe e le esenzioni del Comune, la incassa dall'ospite con un link di pagamento nella sua lingua ed esporta in CSV, per qualsiasi periodo, notti, adulti, bambini, ospiti tassati e imposta di ogni soggiorno: i numeri da riportare nei trimestri.",
        ],
      },
    ],
    faq: [
      { q: "Entro quando va presentata la dichiarazione dell'imposta di soggiorno?", a: "Entro il 30 giugno dell'anno successivo. Per l'anno 2026 la scadenza è il 30 giugno 2027." },
      { q: "La dichiarazione si presenta all'Agenzia delle Entrate o al Comune?", a: "La dichiarazione si invia in via telematica con i servizi dell'Agenzia delle Entrate. L'imposta invece si versa al Comune, alle scadenze del suo regolamento." },
      { q: "Chi presenta la dichiarazione per le prenotazioni Airbnb?", a: "Airbnb, per i soggiorni su cui ha riscosso e versato l'imposta. L'host, per le prenotazioni dirette e quelle arrivate da altri canali." },
      { q: "Ho più appartamenti: quante dichiarazioni devo presentare?", a: "Una per Comune: gli appartamenti nello stesso Comune vanno nella stessa dichiarazione, quelli in Comuni diversi in dichiarazioni separate." },
      { q: "Posso correggere una dichiarazione già inviata?", a: "Sì, ritrasmettendola per intero come \"Dichiarazione sostitutiva\", anche dopo la scadenza del 30 giugno." },
      { q: "Cosa rischio se non presento la dichiarazione?", a: "Una sanzione amministrativa: dal 100 al 200% dell'importo dovuto secondo le istruzioni ministeriali; per le violazioni dal 2027, il 100% del tributo non versato e almeno 50 euro." },
    ],
    cta: { title: "Arriva al 30 giugno con i numeri già pronti.", body: "Eco Tax Pay incassa l'imposta di soggiorno da ogni ospite prima dell'arrivo e ti dà l'export di notti, ospiti ed esenti per compilare la dichiarazione." },
    sources: [
      { label: "Normattiva — D.Lgs. 14 marzo 2011, n. 23, art. 4 (testo vigente)", url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2011-03-14;23~art4" },
      { label: "Dipartimento Finanze — Imposta di soggiorno, disciplina del tributo", url: "https://www.finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/TARI-Imposta-di-soggiorno-e-altri-tributi-comunali/imposta-di-soggiorno/Disciplina-del-tributo/" },
      { label: "Dipartimento Finanze — Dichiarazione telematica imposta di soggiorno", url: "https://www.finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/TARI-Imposta-di-soggiorno-e-altri-tributi-comunali/imposta-di-soggiorno/dichiarazione-telematica-imposta-di-soggiorno/" },
      { label: "Istruzioni per la compilazione della dichiarazione (MEF, 31 marzo 2022)", url: "https://www.finanze.gov.it/export/sites/finanze/.galleries/Documenti/Fiscalita-locale/IMPOSTA_SOGGIORNO_ISTRUZIONI_DEFINITIVE_31.03.2022.pdf" },
      { label: "Airbnb — Riscossione e pagamento della tassa di soggiorno in Italia", url: "https://www.airbnb.it/help/article/2287" },
    ],
  },
  {
    locale: "it",
    slug: "tassa-di-soggiorno-affitti-brevi",
    checked: "2026-11-30",
    breadcrumb: "Affitti brevi e B&B",
    title: "Tassa di soggiorno affitti brevi e B&B: come funziona | Eco Tax Pay",
    desc: "Tassa di soggiorno negli affitti brevi e nei B&B: è obbligatoria, chi la riscuote (host, Airbnb, Booking), come incassarla dall'ospite, quando versarla al Comune e la dichiarazione annuale.",
    h1: "Tassa di soggiorno per affitti brevi e B&B: cosa deve fare l'host",
    lead: "Nei Comuni che l'hanno istituita, la tassa di soggiorno la paga l'ospite, ma la responsabilità è di chi gestisce l'alloggio: per gli affitti brevi, di chi incassa il canone o interviene nel pagamento. L'host la incassa dall'ospite, la versa al Comune alle scadenze del regolamento comunale e presenta la dichiarazione annuale entro il 30 giugno dell'anno successivo. Dove Airbnb la riscuote, per quelle prenotazioni se ne occupa Airbnb.",
    sections: [
      {
        h2: "La tassa di soggiorno è obbligatoria?",
        paras: [
          "Sì, nei Comuni che l'hanno istituita con delibera del consiglio comunale: possono farlo i capoluoghi di provincia, le unioni di comuni e i Comuni inclusi negli elenchi regionali delle località turistiche o città d'arte. La legge fissa un massimo di 5 euro a notte, fino a 10 euro in alcuni casi (per esempio Roma).",
          "Tariffe, esenzioni (spesso i minori fino a una certa età), riduzioni e numero massimo di notti tassate sono stabiliti dal regolamento di ogni Comune.",
        ],
      },
      {
        h2: "Chi è responsabile negli affitti brevi",
        paras: [
          "L'imposta è a carico dell'ospite. Il gestore della struttura, e per le locazioni brevi chi incassa il canone o interviene nel pagamento, è responsabile del pagamento al Comune, con diritto di rivalsa sull'ospite, e della dichiarazione (art. 4, comma 1-ter, D.Lgs. 23/2011; art. 4, comma 5-ter, D.L. 50/2017). In pratica: se l'ospite non paga, l'imposta la devi comunque versare tu.",
        ],
      },
      {
        h2: "Airbnb, Booking e prenotazioni dirette",
        list: [
          "Airbnb: dal 2024 riscuote l'imposta per le locazioni brevi nei Comuni registrati sul suo portale e la versa al Comune. Puoi verificarlo nell'annuncio, in Modifica preferenze > Tasse.",
          "Booking.com e altri portali: controlla nell'area partner se riscuotono l'imposta per il tuo Comune. Se non lo fanno, resta a te.",
          "Prenotazioni dirette: la riscossione, il versamento e la dichiarazione sono sempre a carico tuo.",
        ],
      },
      {
        h2: "Come incassarla dall'ospite",
        list: [
          "Calcola l'importo con le tariffe del Comune: notti tassabili × ospiti non esenti × tariffa, rispettando l'eventuale tetto di notti.",
          "Incassala all'arrivo oppure prima, con un link di pagamento: eviti i contanti al check-in e gli ospiti che se ne dimenticano.",
          "Rilascia una ricevuta e conserva i dati degli ospiti esenti: molti regolamenti comunali lo chiedono, e servono per i controlli e per la dichiarazione.",
        ],
      },
      {
        h2: "Quando e come versarla al Comune",
        paras: [
          "Le scadenze e le modalità del versamento (mensile, trimestrale o altro, e il portale da usare) le stabilisce il regolamento di ogni Comune: controlla il sito del tuo Comune o il suo portale dell'imposta di soggiorno. Il mancato o ritardato versamento è sanzionato ai sensi dell'art. 13 del D.Lgs. 471/1997.",
          "Entro il 30 giugno dell'anno successivo presenti poi la dichiarazione annuale, con le presenze trimestre per trimestre e il totale versato.",
        ],
      },
      {
        h2: "Come ti aiuta Eco Tax Pay",
        paras: [
          "Eco Tax Pay calcola l'imposta di ogni prenotazione con le tariffe e le esenzioni del Comune (Roma, Milano, Firenze, Napoli e altre città già pronte, oppure la tariffa del tuo Comune), invia all'ospite un link di pagamento nella sua lingua prima dell'arrivo, emette una ricevuta di pagamento numerata e accredita il denaro direttamente a te. Per versamenti e dichiarazione esporti in CSV notti, ospiti, esenti e imposta di ogni soggiorno.",
        ],
      },
    ],
    faq: [
      { q: "La tassa di soggiorno è obbligatoria per gli affitti brevi?", a: "Sì, se il Comune l'ha istituita: si applica anche alle locazioni brevi e ai B&B, con le tariffe e le esenzioni del regolamento comunale." },
      { q: "Chi paga la tassa di soggiorno, l'host o l'ospite?", a: "La paga l'ospite. L'host la incassa e la versa al Comune ed è responsabile del pagamento: se non la incassa, deve versarla comunque." },
      { q: "Su Airbnb la tassa di soggiorno è inclusa?", a: "Nei Comuni registrati sul portale di Airbnb sì: Airbnb la aggiunge alla prenotazione e la versa al Comune. Negli altri Comuni resta all'host." },
      { q: "Booking riscuote la tassa di soggiorno?", a: "Dipende dal Comune e dagli accordi della piattaforma: verifica nell'area partner. Se Booking non la riscuote, la incassi tu dall'ospite." },
      { q: "Quando va versata la tassa di soggiorno al Comune?", a: "Alle scadenze fissate dal regolamento del tuo Comune. La dichiarazione annuale si presenta poi entro il 30 giugno dell'anno successivo." },
      { q: "Serve una ricevuta per la tassa di soggiorno?", a: "Molti regolamenti comunali chiedono di rilasciare all'ospite una ricevuta o quietanza: controlla quello del tuo Comune." },
    ],
    cta: { title: "Incassa la tassa di soggiorno prima che l'ospite arrivi.", body: "Link di pagamento nella lingua dell'ospite, tariffe ed esenzioni del tuo Comune, ricevuta numerata e soldi direttamente a te." },
    sources: [
      { label: "Normattiva — D.Lgs. 14 marzo 2011, n. 23, art. 4 (testo vigente)", url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2011-03-14;23~art4" },
      { label: "Dipartimento Finanze — Imposta di soggiorno, disciplina del tributo", url: "https://www.finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/TARI-Imposta-di-soggiorno-e-altri-tributi-comunali/imposta-di-soggiorno/Disciplina-del-tributo/" },
      { label: "Istruzioni per la compilazione della dichiarazione (MEF, 31 marzo 2022)", url: "https://www.finanze.gov.it/export/sites/finanze/.galleries/Documenti/Fiscalita-locale/IMPOSTA_SOGGIORNO_ISTRUZIONI_DEFINITIVE_31.03.2022.pdf" },
      { label: "Airbnb — Riscossione e pagamento della tassa di soggiorno in Italia", url: "https://www.airbnb.it/help/article/2287" },
    ],
  },
  // Spanish host guide for Catalonia (Ahrefs ES, 30 Nov 2026: "modelo 950" 80/mo). Facts: Agència Tributària de
  // Catalunya IEET pages (obligats tributaris, tràmit, període de presentació), read 30 Nov 2026.
  {
    locale: "es",
    slug: "modelo-950-impuesto-estancias-turisticas",
    checked: "2026-11-30",
    breadcrumb: "Modelo 950",
    title: "Modelo 950: impuesto turístico de Cataluña | Eco Tax Pay",
    desc: "Modelo 950 del impuesto sobre estancias en establecimientos turísticos: quién lo presenta (también viviendas de uso turístico), plazos de abril y octubre, cómo se presenta y paga en la ATC y qué poner en la factura.",
    h1: "Modelo 950: cómo declarar y pagar el impuesto turístico en Cataluña",
    lead: "En Cataluña el impuesto sobre las estancias en establecimientos turísticos lo paga el huésped, pero lo cobra y lo declara el titular del alojamiento, también de una vivienda de uso turístico. Se presenta y se paga con el modelo 950, por internet en la sede electrónica de la Agència Tributària de Catalunya (ATC), dos veces al año: del 1 al 20 de octubre (estancias de abril a septiembre) y del 1 al 20 de abril (estancias de octubre a marzo).",
    sections: [
      {
        h2: "Quién presenta el modelo 950",
        paras: [
          "El huésped es el contribuyente; el titular del establecimiento turístico es el sustituto del contribuyente: debe cobrar el impuesto al huésped y es quien está obligado a presentar la autoliquidación. El impuesto se aplica también a las viviendas de uso turístico (HUT).",
          "El modelo 950 es el caso general. Existen también el modelo 940 (cruceros) y el 920 (autoliquidación agregada).",
        ],
      },
      {
        h2: "Plazos: abril y octubre",
        list: [
          "Estancias del 1 de abril al 30 de septiembre: se presentan y pagan del 1 al 20 de octubre.",
          "Estancias del 1 de octubre al 31 de marzo: se presentan y pagan del 1 al 20 de abril.",
          "Si en un periodo no hay importe a ingresar no hay que presentar autoliquidación, pero hay que conservar la documentación hasta que prescriba.",
        ],
      },
      {
        h2: "Antes de empezar: número del Registro de Turismo de Cataluña",
        paras: [
          "La declaración pide el número del Registro de Turismo de Cataluña (RTC). Las viviendas de uso turístico tienen que estar habilitadas: el ayuntamiento lo comunica al RTC, que asigna el número al titular de forma automática. Para entrar en la sede de la ATC necesitas una identificación digital (certificado digital, idCAT Mòbil u otras).",
        ],
      },
      {
        h2: "Cómo se presenta, paso a paso",
        list: [
          "Entra en el trámite \"Modelos 950, 940 y 920\" de la sede electrónica de la ATC con tu identificación digital.",
          "En la pestaña \"Establecimientos/cruceros\" da de alta el alojamiento y el sujeto pasivo.",
          "En la pestaña \"Estancias\" indica, para el periodo, las estancias sujetas y las exentas.",
          "En \"Autoliquidaciones\" presenta y paga: en un solo paso con tarjeta o Bizum (hasta 100.000 €) o domiciliación, o bien presenta y paga después en una entidad colaboradora con la carta de pago en PDF.",
          "Para corregir una autoliquidación ya presentada se presenta una autoliquidación complementaria.",
        ],
      },
      {
        h2: "Qué debe ver el huésped en la factura",
        paras: [
          "En la factura de la estancia el importe del impuesto debe aparecer separado del precio del alojamiento, indicando el número de unidades de estancia y el tipo aplicado.",
        ],
      },
      {
        h2: "Exenciones y recargo municipal",
        list: [
          "Exentos, entre otros: los menores de 17 años, las estancias por motivos de salud y la Red Catalana de Instalaciones Juveniles. Para algunos casos la ATC tiene modelos de declaración responsable.",
          "Barcelona aplica un recargo municipal desde el 1 de junio de 2021; desde el 1 de octubre de 2026 también Castelldefels, Esplugues de Llobregat, L'Hospitalet de Llobregat, El Prat de Llobregat, Sabadell, Sant Cugat del Vallès y Sant Just Desvern. El recargo se declara en la misma autoliquidación.",
        ],
      },
      {
        h2: "¿Y Airbnb u otras plataformas?",
        paras: [
          "Las plataformas solo pueden cobrar el impuesto como \"asistentes en la recaudación\" con una habilitación expresa de la Administración y un convenio firmado. Comprueba en cada anuncio si la plataforma lo cobra; si no, y en las reservas directas, lo cobras tú. Las plataformas que contratan en nombre del huésped pueden ser responsables solidarias.",
        ],
      },
      {
        h2: "Llegar a abril y octubre con los números hechos",
        paras: [
          "Eco Tax Pay calcula el impuesto de cada reserva con la tarifa de Barcelona (impuesto más recargo, tope de noches y exención de menores) o la de tu municipio, lo cobra al huésped con un enlace de pago en su idioma antes de la llegada, emite un recibo de pago numerado y exporta en CSV las noches, huéspedes, exentos e importe de cada estancia para rellenar la pestaña de estancias.",
        ],
      },
    ],
    faq: [
      { q: "¿Qué es el modelo 950?", a: "La autoliquidación del impuesto sobre las estancias en establecimientos turísticos de Cataluña, caso general. La presenta el titular del alojamiento, también de viviendas de uso turístico." },
      { q: "¿Cuándo se presenta el modelo 950?", a: "Del 1 al 20 de octubre por las estancias de abril a septiembre, y del 1 al 20 de abril por las de octubre a marzo." },
      { q: "¿Dónde se presenta el modelo 950?", a: "Solo por internet, en la sede electrónica de la Agència Tributària de Catalunya, con identificación digital." },
      { q: "¿Hay que presentarlo si no he tenido huéspedes?", a: "No, si no hay importe a ingresar no se presenta, pero hay que conservar la documentación." },
      { q: "¿Quién paga la tasa turística en un piso turístico?", a: "El huésped. El titular del piso se la cobra, la indica aparte en la factura y la ingresa con el modelo 950." },
      { q: "¿Cómo corrijo un modelo 950 ya presentado?", a: "Presentando una autoliquidación complementaria." },
    ],
    cta: { title: "Cobra la tasa turística antes de que lleguen.", body: "Enlace de pago en el idioma del huésped, tarifa de Barcelona con recargo y exenciones, recibo numerado y exportación para el modelo 950." },
    sources: [
      { label: "ATC — Impuesto sobre las estancias en establecimientos turísticos", url: "https://atc.gencat.cat/es/tributs/ieet/" },
      { label: "ATC — Obligados tributarios", url: "https://atc.gencat.cat/es/tributs/ieet/obligats-tributaris/" },
      { label: "ATC — Trámite: modelos 950, 940 y 920", url: "https://atc.gencat.cat/es/tributs/ieet/tramit-ieet/" },
      { label: "ATC — Periodo de presentación", url: "https://atc.gencat.cat/es/tributs/ieet/periode-presentacio/" },
    ],
  },
];

export const LANG_GUIDE_PAGES = LANG_GUIDES.map((g) => ({ path: `/guides/${g.slug}`, locale: g.locale }));
export const getLangGuide = (slug: string) => LANG_GUIDES.find((g) => g.slug === slug) ?? null;
