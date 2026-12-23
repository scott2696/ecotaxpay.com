// The public rate changelog (/destinations/changes): every rate we change or re-check, dated,
// with the official source. Newest first. Text in each site language.
export type Lang = "en" | "es" | "it" | "fr" | "de" | "mt";
export type RateChange = { date: string; regionId: string | null; kind: "check" | "change" | "correction"; text: Record<Lang, string>; source?: string };

/** When every built-in rate was last re-checked against official sources. */
export const LAST_FULL_CHECK = "2026-11-28";

export const RATE_CHANGES: RateChange[] = [
  {
    date: "2026-12-23", regionId: "mt-all", kind: "change",
    text: {
      en: "New Malta rates from 1 January 2027, as published by the Malta Tourism Authority: €10 per adult per night for holiday rentals and other accommodation (capped at €80 per visit) and €8 for collective accommodation such as hotels, guest houses and hostels (capped at €64). The check-in date sets the rate for the whole stay, so stays checking in up to 31 December 2026 keep €1.50 (cap €22.50).",
      es: "Nuevas tarifas de Malta desde el 1 de enero de 2027, según la Malta Tourism Authority: 10 € por adulto y noche en alquileres vacacionales y otros alojamientos (máximo 80 € por visita) y 8 € en alojamientos colectivos como hoteles, casas de huéspedes y albergues (máximo 64 €). La fecha de entrada fija la tarifa de toda la estancia: las entradas hasta el 31 de diciembre de 2026 mantienen 1,50 € (máximo 22,50 €).",
      it: "Nuove tariffe di Malta dal 1° gennaio 2027, pubblicate dalla Malta Tourism Authority: 10 € per adulto a notte per affitti turistici e altri alloggi (massimo 80 € a visita) e 8 € per strutture collettive come hotel, guest house e ostelli (massimo 64 €). La data di check-in fissa la tariffa per tutto il soggiorno: i check-in fino al 31 dicembre 2026 restano a 1,50 € (massimo 22,50 €).",
      fr: "Nouveaux tarifs à Malte au 1er janvier 2027, publiés par la Malta Tourism Authority : 10 € par adulte et par nuit pour les locations de vacances et autres hébergements (plafond 80 € par visite) et 8 € pour les hébergements collectifs comme les hôtels, maisons d'hôtes et auberges (plafond 64 €). La date d'arrivée fixe le tarif de tout le séjour : les arrivées jusqu'au 31 décembre 2026 restent à 1,50 € (plafond 22,50 €).",
      de: "Neue Sätze in Malta ab 1. Januar 2027, veröffentlicht von der Malta Tourism Authority: 10 € pro Erwachsenem und Nacht für Ferienunterkünfte und andere Unterkünfte (max. 80 € pro Aufenthalt) und 8 € für Sammelunterkünfte wie Hotels, Pensionen und Hostels (max. 64 €). Das Anreisedatum bestimmt den Satz für den ganzen Aufenthalt: Bei Anreise bis 31. Dezember 2026 bleiben 1,50 € (max. 22,50 €).",
      mt: "Rati ġodda f'Malta mill-1 ta' Jannar 2027, kif ippubblikati mill-Awtorità tat-Turiżmu ta' Malta: €10 għal kull adult kull lejl għall-kiri għall-btajjel u akkomodazzjoni oħra (massimu €80 kull żjara) u €8 għal akkomodazzjoni kollettiva bħal lukandi, guest houses u hostels (massimu €64). Id-data tal-check-in tiddeċiedi r-rata għas-soġġorn kollu: check-ins sal-31 ta' Diċembru 2026 jibqgħu €1.50 (massimu €22.50).",
    },
    source: "https://mta.com.mt/services/environmental-contribution/",
  },
  {
    date: "2026-11-29", regionId: "es-balearic", kind: "correction",
    text: {
      en: "Checked against the Balearic Government's official tariff table: 10% VAT is now added on top of the tax, stays are charged half from the 9th day, 1–2★ hotels pay €2 (not €1) and 4★ superior hotels €4 (not €3). Holiday-rental rates are unchanged: €2 per person per day in high season, €0.50 in low season.",
      es: "Comprobado con la tabla oficial del Govern balear: ahora se añade un 10 % de IVA sobre el impuesto, las estancias pagan la mitad desde el 9.º día, los hoteles de 1–2★ pagan 2 € (no 1 €) y los de 4★ superior 4 € (no 3 €). Las viviendas turísticas no cambian: 2 € por persona y día en temporada alta y 0,50 € en baja.",
      it: "Verificato con la tabella ufficiale del Govern delle Baleari: ora si aggiunge l'IVA del 10% sull'imposta, i soggiorni pagano la metà dal 9° giorno, gli hotel 1–2★ pagano 2 € (non 1 €) e i 4★ superior 4 € (non 3 €). Invariate le case vacanze: 2 € a persona al giorno in alta stagione e 0,50 € in bassa.",
      fr: "Vérifié avec la grille officielle du gouvernement des Baléares : 10 % de TVA s'ajoutent désormais à la taxe, les séjours paient moitié prix à partir du 9e jour, les hôtels 1–2★ paient 2 € (et non 1 €) et les 4★ supérieur 4 € (et non 3 €). Locations de vacances inchangées : 2 € par personne et par jour en haute saison, 0,50 € en basse saison.",
      de: "Mit der offiziellen Tariftabelle der Balearenregierung abgeglichen: Auf die Steuer kommen jetzt 10 % MwSt., ab dem 9. Tag gilt der halbe Satz, 1–2★-Hotels zahlen 2 € (nicht 1 €) und 4★-Superior-Hotels 4 € (nicht 3 €). Ferienwohnungen unverändert: 2 € pro Person und Tag in der Hochsaison, 0,50 € in der Nebensaison.",
      mt: "Iċċekkjat mat-tabella uffiċjali tal-Gvern Baleariku: issa jiżdied 10% VAT fuq it-taxxa, is-soġġorni jħallsu nofs mid-9 jum, il-lukandi 1–2★ iħallsu €2 (mhux €1) u l-4★ superior €4 (mhux €3). Ir-rati tal-kiri għall-btajjel ma nbidlux: €2 għal kull persuna kull jum fl-istaġun għoli u €0.50 fil-baxx.",
    },
    source: "https://illessostenibles.travel/es/calculadora-its",
  },
  {
    date: "2026-11-29", regionId: "es-barcelona", kind: "change",
    text: {
      en: "Confirmed with the official Catalan law and Barcelona's surcharge ordinance: €9.50 per person per night for tourist apartments now (€4.50 + €5 surcharge), rising to €10.50 on 1 April 2027, €11.50 in 2028 and €12.50 in 2029. Guests aged 16 or under are exempt. The scheduled rises are now applied automatically.",
      es: "Confirmado con la ley catalana y la ordenanza del recargo de Barcelona: 9,50 € por persona y noche en viviendas turísticas (4,50 € + 5 € de recargo), que sube a 10,50 € el 1 de abril de 2027, 11,50 € en 2028 y 12,50 € en 2029. Exentos los menores de 16 años o menos. Las subidas ya se aplican automáticamente.",
      it: "Confermato con la legge catalana e l'ordinanza della maggiorazione di Barcellona: 9,50 € a persona per notte negli alloggi turistici (4,50 € + 5 € di maggiorazione), che sale a 10,50 € il 1° aprile 2027, 11,50 € nel 2028 e 12,50 € nel 2029. Esenti fino a 16 anni. Gli aumenti sono già applicati automaticamente.",
      fr: "Confirmé avec la loi catalane et l'ordonnance de la surtaxe de Barcelone : 9,50 € par personne et par nuit pour les logements touristiques (4,50 € + 5 € de surtaxe), puis 10,50 € au 1er avril 2027, 11,50 € en 2028 et 12,50 € en 2029. Exonérés : 16 ans ou moins. Les hausses sont désormais appliquées automatiquement.",
      de: "Mit dem katalanischen Gesetz und der Barceloner Zuschlagssatzung bestätigt: 9,50 € pro Person und Nacht für Ferienwohnungen (4,50 € + 5 € Zuschlag), ab 1. April 2027 10,50 €, 2028 11,50 € und 2029 12,50 €. Befreit bis einschließlich 16 Jahre. Die Erhöhungen werden jetzt automatisch angewendet.",
      mt: "Ikkonfermat bil-liġi Katalana u l-ordinanza tas-surcharge ta' Barċellona: €9.50 għal kull persuna kull lejl għal djar turistiċi (€4.50 + €5 surcharge), li titla' għal €10.50 fl-1 ta' April 2027, €11.50 fl-2028 u €12.50 fl-2029. Eżentati: 16-il sena jew inqas. Iż-żidiet issa jiġu applikati awtomatikament.",
    },
    source: "https://ajuntament.barcelona.cat/hisenda/sites/default/files/normativa/2026-02/2.2-ordenanca-recarrec-turistic.pdf",
  },
  {
    date: "2026-11-29", regionId: null, kind: "check",
    text: {
      en: "Greece, Lisbon, Porto and Amsterdam re-checked against official sources (Greek Law 5162/2024, Lisbon and Porto city councils, Gemeente Amsterdam): no rate changes. Amsterdam's 2027 rise to 16% is pending official publication.",
      es: "Grecia, Lisboa, Oporto y Ámsterdam revisados con fuentes oficiales (Ley griega 5162/2024, ayuntamientos de Lisboa y Oporto, Gemeente Amsterdam): sin cambios de tarifa. La subida de Ámsterdam al 16 % en 2027 está pendiente de publicación oficial.",
      it: "Grecia, Lisbona, Porto e Amsterdam ricontrollate su fonti ufficiali (Legge greca 5162/2024, comuni di Lisbona e Porto, Gemeente Amsterdam): nessuna variazione. L'aumento di Amsterdam al 16% nel 2027 è in attesa di pubblicazione ufficiale.",
      fr: "Grèce, Lisbonne, Porto et Amsterdam revérifiées auprès des sources officielles (loi grecque 5162/2024, mairies de Lisbonne et Porto, Gemeente Amsterdam) : aucun changement. La hausse d'Amsterdam à 16 % en 2027 attend sa publication officielle.",
      de: "Griechenland, Lissabon, Porto und Amsterdam an offiziellen Quellen neu geprüft (griechisches Gesetz 5162/2024, Städte Lissabon und Porto, Gemeente Amsterdam): keine Änderungen. Amsterdams Erhöhung auf 16 % für 2027 wartet auf die amtliche Veröffentlichung.",
      mt: "Il-Greċja, Lisbona, Porto u Amsterdam reġgħu ġew iċċekkjati ma' sorsi uffiċjali (Liġi Griega 5162/2024, il-kunsilli ta' Lisbona u Porto, Gemeente Amsterdam): l-ebda bidla. Iż-żieda ta' Amsterdam għal 16% fl-2027 għadha qed tistenna l-pubblikazzjoni uffiċjali.",
    },
    source: "https://stegasi.gov.gr/programs/epivoli-telous-anthektikotitas-stis-vrachychronies-misthoseis/",
  },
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
