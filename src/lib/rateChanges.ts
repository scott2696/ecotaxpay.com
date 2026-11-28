// The public rate changelog (/destinations/changes): every rate we change or re-check, dated,
// with the official source. Newest first. Text in each site language.
export type Lang = "en" | "es" | "it" | "fr" | "de" | "mt";
export type RateChange = { date: string; regionId: string | null; kind: "check" | "change" | "correction"; text: Record<Lang, string>; source?: string };

/** When every built-in rate was last re-checked against official sources. */
export const LAST_FULL_CHECK = "2026-11-28";

export const RATE_CHANGES: RateChange[] = [
  {
    date: "2026-11-28", regionId: "it-florence", kind: "change",
    text: {
      en: "New destination: Florence. €6.00 per person per night for holiday rentals, B&Bs, guest houses and holiday homes (since 1 February 2025), up to 7 nights; children are exempt until their 12th birthday.",
      es: "Nuevo destino: Florencia. 6,00 € por persona y noche en alquileres turísticos, B&B, casas de huéspedes y casas vacacionales (desde el 1 de febrero de 2025), hasta 7 noches; exentos los menores hasta cumplir 12 años.",
      it: "Nuova destinazione: Firenze. 6,00 € a persona per notte per locazioni turistiche, B&B, affittacamere e case vacanze (dal 1° febbraio 2025), fino a 7 notti; esenti i minori fino al compimento dei 12 anni.",
      fr: "Nouvelle destination : Florence. 6,00 € par personne et par nuit pour les locations touristiques, B&B, chambres d'hôtes et maisons de vacances (depuis le 1er février 2025), jusqu'à 7 nuits ; enfants exonérés jusqu'à leurs 12 ans.",
      de: "Neues Reiseziel: Florenz. 6,00 € pro Person und Nacht für Ferienvermietungen, B&Bs, Pensionen und Ferienwohnungen (seit 1. Februar 2025), bis zu 7 Nächte; Kinder bis zum 12. Geburtstag befreit.",
      mt: "Destinazzjoni ġdida: Firenze. €6.00 għal kull persuna kull lejl għal kiri turistiku, B&Bs, guest houses u djar tal-btajjel (mill-1 ta' Frar 2025), sa 7 iljieli; it-tfal eżentati sa ma jagħlqu 12-il sena.",
    },
    source: "https://www.comune.firenze.it/imposta-di-soggiorno-informati",
  },
  {
    date: "2026-11-28", regionId: "it-milan", kind: "change",
    text: {
      en: "New destination: Milan. €9.50 per person per night for B&Bs, guest houses, holiday homes and short-term rentals (since 1 April 2026), falling to €4.80 from 1 January 2027 under Giunta deliberation 1481/2026. Stays from 1 January are calculated at the new rate automatically.",
      es: "Nuevo destino: Milán. 9,50 € por persona y noche en B&B, casas de huéspedes, casas vacacionales y alquileres de corta estancia (desde el 1 de abril de 2026), que bajan a 4,80 € desde el 1 de enero de 2027 según el acuerdo 1481/2026. Las estancias desde el 1 de enero se calculan con la nueva tarifa automáticamente.",
      it: "Nuova destinazione: Milano. 9,50 € a persona per notte per B&B, affittacamere, case vacanze e locazioni brevi (dal 1° aprile 2026), ridotti a 4,80 € dal 1° gennaio 2027 con la delibera di Giunta 1481/2026. I soggiorni dal 1° gennaio sono calcolati automaticamente con la nuova tariffa.",
      fr: "Nouvelle destination : Milan. 9,50 € par personne et par nuit pour les B&B, chambres d'hôtes, maisons de vacances et locations de courte durée (depuis le 1er avril 2026), ramenés à 4,80 € à partir du 1er janvier 2027 (délibération 1481/2026). Les séjours à partir du 1er janvier sont calculés automatiquement au nouveau tarif.",
      de: "Neues Reiseziel: Mailand. 9,50 € pro Person und Nacht für B&Bs, Pensionen, Ferienwohnungen und Kurzzeitvermietungen (seit 1. April 2026), ab 1. Januar 2027 gesenkt auf 4,80 € (Beschluss 1481/2026). Aufenthalte ab 1. Januar werden automatisch mit dem neuen Satz berechnet.",
      mt: "Destinazzjoni ġdida: Milan. €9.50 għal kull persuna kull lejl għal B&Bs, guest houses, djar tal-btajjel u kiri għal żmien qasir (mill-1 ta' April 2026), li jinżlu għal €4.80 mill-1 ta' Jannar 2027 (deliberazzjoni 1481/2026). Is-soġġorni mill-1 ta' Jannar jiġu kkalkulati awtomatikament bir-rata l-ġdida.",
    },
    source: "https://milano.entrateonline.net/",
  },
  {
    date: "2026-11-28", regionId: "it-naples", kind: "change",
    text: {
      en: "New destination: Naples. Official rates since 1 May 2026: €6.00 per person per night for short-term rentals and €5.50 for B&Bs, guest houses and holiday homes, up to 14 nights; guests aged 14 and under are exempt.",
      es: "Nuevo destino: Nápoles. Tarifas oficiales desde el 1 de mayo de 2026: 6,00 € por persona y noche en alquileres de corta estancia y 5,50 € en B&B, casas de huéspedes y casas vacacionales, hasta 14 noches; exentos los menores de 15 años.",
      it: "Nuova destinazione: Napoli. Tariffe ufficiali dal 1° maggio 2026: 6,00 € a persona per notte per le locazioni brevi e 5,50 € per B&B, affittacamere e case vacanze, fino a 14 notti; esenti i minori fino a 14 anni.",
      fr: "Nouvelle destination : Naples. Tarifs officiels depuis le 1er mai 2026 : 6,00 € par personne et par nuit pour les locations de courte durée et 5,50 € pour les B&B, chambres d'hôtes et maisons de vacances, jusqu'à 14 nuits ; enfants de 14 ans et moins exonérés.",
      de: "Neues Reiseziel: Neapel. Offizielle Sätze seit 1. Mai 2026: 6,00 € pro Person und Nacht für Kurzzeitvermietungen und 5,50 € für B&Bs, Pensionen und Ferienhäuser, bis zu 14 Nächte; Kinder bis 14 Jahre sind befreit.",
      mt: "Destinazzjoni ġdida: Napli. Rati uffiċjali mill-1 ta' Mejju 2026: €6.00 għal kull persuna kull lejl għall-kiri għal żmien qasir u €5.50 għal B&Bs, guest houses u djar tal-btajjel, sa 14-il lejl; it-tfal ta' 14-il sena u inqas huma eżentati.",
    },
    source: "https://www.comune.napoli.it/articolo_tematico/tributi-locali/imposta-di-soggiorno/imposta-di-soggiorno-2026/",
  },
  {
    date: "2026-11-28", regionId: "mt-all", kind: "correction",
    text: {
      en: "Checked with the Malta Tourism Authority: €1.50 per adult per night, capped at €22.50 per stay, still applies. The Budget 2027 rise to €10 (holiday rentals) and €8 (hotels) is announced but not law, so we no longer apply it from 1 January 2027. We will add it as soon as a legal notice is published.",
      es: "Comprobado con la Malta Tourism Authority: sigue vigente 1,50 € por adulto y noche, con un máximo de 22,50 € por estancia. La subida del Presupuesto 2027 a 10 € (alquileres vacacionales) y 8 € (hoteles) está anunciada pero no es ley, así que ya no la aplicamos desde el 1 de enero de 2027. La añadiremos en cuanto se publique el aviso legal.",
      it: "Verificato con la Malta Tourism Authority: resta in vigore 1,50 € per adulto a notte, con un massimo di 22,50 € a soggiorno. L'aumento del Bilancio 2027 a 10 € (affitti turistici) e 8 € (hotel) è annunciato ma non è legge, quindi non lo applichiamo più dal 1° gennaio 2027. Lo aggiungeremo appena sarà pubblicato l'avviso legale.",
      fr: "Vérifié auprès de la Malta Tourism Authority : 1,50 € par adulte et par nuit, plafonné à 22,50 € par séjour, s'applique toujours. La hausse du budget 2027 à 10 € (locations de vacances) et 8 € (hôtels) est annoncée mais n'est pas une loi : nous ne l'appliquons plus à partir du 1er janvier 2027. Nous l'ajouterons dès la publication de l'avis légal.",
      de: "Bei der Malta Tourism Authority geprüft: Es gelten weiterhin 1,50 € pro Erwachsenem und Nacht, max. 22,50 € pro Aufenthalt. Die im Haushalt 2027 angekündigte Erhöhung auf 10 € (Ferienunterkünfte) und 8 € (Hotels) ist noch kein Gesetz; wir wenden sie ab 1. Januar 2027 daher nicht mehr an. Wir ergänzen sie, sobald die rechtliche Bekanntmachung erscheint.",
      mt: "Iċċekkjat mal-Awtorità tat-Turiżmu ta' Malta: għadu japplika €1.50 għal kull adult kull lejl, b'massimu ta' €22.50 kull soġġorn. Iż-żieda tal-Baġit 2027 għal €10 (kiri għall-btajjel) u €8 (lukandi) hija mħabbra iżda mhix liġi, għalhekk m'għadniex napplikawha mill-1 ta' Jannar 2027. Inżiduha hekk kif tiġi ppubblikata n-notifika legali.",
    },
    source: "https://mta.com.mt/services/environmental-contribution/",
  },
  {
    date: "2026-11-28", regionId: "it-rome", kind: "correction",
    text: {
      en: "Corrected agriturismi from €4 to €6, and added category 1 guest houses (€7), category 3 guest houses (€5) and category 2 holiday apartments (€5), as in Roma Capitale's official tariff table.",
      es: "Corregido el agroturismo de 4 € a 6 € y añadidas las casas de huéspedes de 1.ª categoría (7 €), de 3.ª categoría (5 €) y los apartamentos vacacionales de 2.ª categoría (5 €), según la tabla oficial de Roma Capitale.",
      it: "Corretto l'agriturismo da 4 € a 6 € e aggiunte le guest house di 1ª categoria (7 €), di 3ª categoria (5 €) e le case vacanze di 2ª categoria (5 €), come nella tabella ufficiale di Roma Capitale.",
      fr: "Agritourismes corrigés de 4 € à 6 €, et ajout des maisons d'hôtes de 1re catégorie (7 €), de 3e catégorie (5 €) et des appartements de vacances de 2e catégorie (5 €), selon le barème officiel de Roma Capitale.",
      de: "Agriturismi von 4 € auf 6 € korrigiert und Gästehäuser der 1. Kategorie (7 €), der 3. Kategorie (5 €) sowie Ferienwohnungen der 2. Kategorie (5 €) ergänzt, laut offizieller Tariftabelle von Roma Capitale.",
      mt: "Ikkoreġejna l-agriturismi minn €4 għal €6, u żidna l-guest houses tal-ewwel kategorija (€7), tat-tielet kategorija (€5) u l-appartamenti tal-btajjel tat-tieni kategorija (€5), skont it-tabella uffiċjali ta' Roma Capitale.",
    },
    source: "https://www.comune.roma.it/web-resources/cms/documents/Nuove_tariffe_contributo_di_soggiorno_dal_01.10.2023_logo.pdf",
  },
  {
    date: "2026-11-28", regionId: "nl-amsterdam", kind: "check",
    text: {
      en: "Confirmed: 16% from 1 January 2027, approved by Amsterdam's city council on 12 November 2026 (12.5% until then).",
      es: "Confirmado: 16 % desde el 1 de enero de 2027, aprobado por el ayuntamiento de Ámsterdam el 12 de noviembre de 2026 (12,5 % hasta entonces).",
      it: "Confermato: 16% dal 1° gennaio 2027, approvato dal consiglio comunale di Amsterdam il 12 novembre 2026 (12,5% fino ad allora).",
      fr: "Confirmé : 16 % à partir du 1er janvier 2027, adopté par le conseil municipal d'Amsterdam le 12 novembre 2026 (12,5 % d'ici là).",
      de: "Bestätigt: 16 % ab 1. Januar 2027, vom Amsterdamer Gemeinderat am 12. November 2026 beschlossen (bis dahin 12,5 %).",
      mt: "Ikkonfermat: 16% mill-1 ta' Jannar 2027, approvat mill-kunsill tal-belt ta' Amsterdam fit-12 ta' Novembru 2026 (12.5% sa dakinhar).",
    },
    source: "https://nltimes.nl/2026/11/12/amsterdam-approves-sharp-tourist-tax-increase-despite-objections-businesses",
  },
  {
    date: "2026-11-28", regionId: null, kind: "check",
    text: {
      en: "Re-check of every destination against official and published sources. No change for the Balearic Islands, Barcelona, Lisbon, Porto, Greece, Vienna, Prague, Edinburgh, Berlin or Oʻahu.",
      es: "Revisión completa de todos los destinos. Sin cambios en Baleares, Barcelona, Lisboa, Oporto, Grecia, Viena, Praga, Edimburgo, Berlín ni Oʻahu.",
      it: "Verifica completa di tutte le destinazioni. Nessuna variazione per Baleari, Barcellona, Lisbona, Porto, Grecia, Vienna, Praga, Edimburgo, Berlino e Oʻahu.",
      fr: "Revérification complète de toutes les destinations. Aucun changement pour les Baléares, Barcelone, Lisbonne, Porto, la Grèce, Vienne, Prague, Édimbourg, Berlin et Oʻahu.",
      de: "Vollständige Neuprüfung aller Reiseziele. Keine Änderung für die Balearen, Barcelona, Lissabon, Porto, Griechenland, Wien, Prag, Edinburgh, Berlin und Oʻahu.",
      mt: "Verifika sħiħa ta' kull destinazzjoni. L-ebda bidla għall-Gżejjer Baleariċi, Barċellona, Lisbona, Porto, il-Greċja, Vjenna, Praga, Edinburgu, Berlin jew Oʻahu.",
    },
  },
  {
    date: "2026-07-24", regionId: "gb-edinburgh", kind: "change",
    text: {
      en: "Edinburgh's visitor levy starts: 5% of the accommodation cost, first 5 nights.",
      es: "Entra en vigor la tasa de visitantes de Edimburgo: 5 % del alojamiento, las 5 primeras noches.",
      it: "Parte la tassa sui visitatori di Edimburgo: 5% del costo dell'alloggio, prime 5 notti.",
      fr: "Entrée en vigueur de la taxe de séjour d'Édimbourg : 5 % du prix de l'hébergement, 5 premières nuits.",
      de: "Edinburghs Besucherabgabe startet: 5 % der Unterkunftskosten, die ersten 5 Nächte.",
      mt: "Tibda t-taxxa tal-viżitaturi ta' Edinburgu: 5% tal-ispiża tal-akkomodazzjoni, l-ewwel 5 iljieli.",
    },
  },
  {
    date: "2026-07-01", regionId: "mt-all", kind: "change",
    text: {
      en: "Malta's eco-contribution rises from €0.50 to €1.50 per adult per night, capped at €22.50 per stay.",
      es: "La contribución ecológica de Malta sube de 0,50 € a 1,50 € por adulto y noche, con un máximo de 22,50 € por estancia.",
      it: "Il contributo ecologico di Malta sale da 0,50 € a 1,50 € per adulto a notte, con un massimo di 22,50 € a soggiorno.",
      fr: "La contribution écologique de Malte passe de 0,50 € à 1,50 € par adulte et par nuit, plafonnée à 22,50 € par séjour.",
      de: "Maltas Ökobeitrag steigt von 0,50 € auf 1,50 € pro Erwachsenem und Nacht, max. 22,50 € pro Aufenthalt.",
      mt: "Il-kontribuzzjoni ambjentali ta' Malta togħla minn €0.50 għal €1.50 għal kull adult kull lejl, b'massimu ta' €22.50 kull soġġorn.",
    },
  },
  {
    date: "2026-07-01", regionId: "at-vienna", kind: "change",
    text: {
      en: "Vienna's Ortstaxe rises from 3.2% to 5% of the room price; 8% is set for 1 July 2027.",
      es: "La Ortstaxe de Viena sube del 3,2 % al 5 % del precio de la habitación; el 8 % está previsto para el 1 de julio de 2027.",
      it: "La Ortstaxe di Vienna sale dal 3,2% al 5% del prezzo della camera; l'8% è previsto dal 1° luglio 2027.",
      fr: "L'Ortstaxe de Vienne passe de 3,2 % à 5 % du prix de la chambre ; 8 % est prévu au 1er juillet 2027.",
      de: "Die Wiener Ortstaxe steigt von 3,2 % auf 5 % des Zimmerpreises; 8 % sind ab 1. Juli 2027 vorgesehen.",
      mt: "L-Ortstaxe ta' Vjenna togħla minn 3.2% għal 5% tal-prezz tal-kamra; it-8% huwa ppjanat mill-1 ta' Lulju 2027.",
    },
  },
  {
    date: "2026-04-01", regionId: "es-barcelona", kind: "change",
    text: {
      en: "Barcelona's city surcharge doubles to €5, so tourist apartments pay €9.50 per person per night (up to 7 nights).",
      es: "El recargo municipal de Barcelona se duplica a 5 €: los pisos turísticos pagan 9,50 € por persona y noche (hasta 7 noches).",
      it: "La maggiorazione comunale di Barcellona raddoppia a 5 €: gli appartamenti turistici pagano 9,50 € a persona a notte (fino a 7 notti).",
      fr: "La surtaxe municipale de Barcelone double à 5 € : les appartements touristiques paient 9,50 € par personne et par nuit (jusqu'à 7 nuits).",
      de: "Barcelonas städtischer Zuschlag verdoppelt sich auf 5 €: Ferienwohnungen zahlen 9,50 € pro Person und Nacht (bis 7 Nächte).",
      mt: "Iż-żieda tal-belt ta' Barċellona tirdoppja għal €5: l-appartamenti turistiċi jħallsu €9.50 kull persuna kull lejl (sa 7 iljieli).",
    },
  },
  {
    date: "2026-01-01", regionId: "us-oahu", kind: "change",
    text: {
      en: "Hawaii's state transient accommodations tax rises from 10.25% to 11% (Act 96), plus Oʻahu's 3% county tax.",
      es: "El impuesto estatal de alojamientos temporales de Hawái sube del 10,25 % al 11 % (Ley 96), más el 3 % del condado de Oʻahu.",
      it: "L'imposta statale sugli alloggi temporanei delle Hawaii sale dal 10,25% all'11% (Act 96), più il 3% della contea di Oʻahu.",
      fr: "La taxe d'État d'Hawaï sur les hébergements temporaires passe de 10,25 % à 11 % (Act 96), plus 3 % pour le comté d'Oʻahu.",
      de: "Hawaiis staatliche Steuer auf Kurzzeitunterkünfte steigt von 10,25 % auf 11 % (Act 96), zzgl. 3 % County-Steuer auf Oʻahu.",
      mt: "It-taxxa tal-Istat tal-Hawaii fuq akkomodazzjoni temporanja togħla minn 10.25% għal 11% (Att 96), flimkien mat-3% tal-kontea ta' Oʻahu.",
    },
  },
];
