import type { Content } from './types';

export const nl: Content = {
  lang: 'nl',
  langName: 'Nederlands',
  title: 'Slawomir Meczynski, onderzoeker in kunstmatige intelligentie',
  description:
    'Slawomir Meczynski werkt met kunstmatige intelligentie zoals anderen met inkt of klei werken. Onderzoek naar kennisgrafen, machinale waarneming, logica en de mensen die naast deze systemen leven.',
  jobTitle: 'Onderzoeker in kunstmatige intelligentie',
  role: 'Onderzoeker, kunstmatige intelligentie',
  statement: [
    'Ik werk met kunstmatige intelligentie zoals anderen met inkt of klei werken. Het materiaal bestaat uit modellen en data, de methode is wetenschap.',
    'Ik wil weten wat een machine werkelijk weet, wat ze alleen lijkt te weten, en wat dat betekent voor de mensen die naast haar leven.',
  ],
  now: [
    'MSc Artificial Intelligence, Universiteit van Amsterdam',
    'Onderzoeks- en onderwijsassistent, honoursprogramma, VU Amsterdam en UvA',
    'Founding R&D Lead, Genosen',
  ],
  brief: [
    {
      label: 'Studie',
      items: [
        'MSc Artificial Intelligence, Universiteit van Amsterdam, 2025 tot 2027',
        'Uitwisselingssemester, Seoul National University, 2024 tot 2025: onderzoeksproject van het Honours Programme uitgevoerd',
        'BSc Artificial Intelligence, Vrije Universiteit Amsterdam, 2022 tot 2025, afgestudeerd met honours',
        'Fruitport High School, Michigan, 2019 tot 2020, als FLEX-finalist van het Amerikaanse ministerie van Buitenlandse Zaken',
        'Technische school nr. 4, Boleslawiec, 2018 tot 2022, eerste van de lichting. Prijs van de Poolse premier, 2019 en 2021',
      ],
    },
    {
      label: 'Ervaring',
      items: [
        'Founding R&D Lead, Genosen, sinds 2026',
        'AI-onderzoeksstagiair, Infosys InStep, India, 2026: geheugen over sessies heen voor LLM-agents, opgeleverd als productiefunctie',
        'Onderzoeks- en onderwijsassistent, Vrije Universiteit Amsterdam, 2024 tot 2026',
        'Chief IT Architect bij twee startups, Gensy, 2022 tot 2025, en Beholst, 2025',
        'AI-stagiair, Ancora Health, 2024 tot 2025: een AI-voedingsapp',
        'Freelance webontwikkeling, sinds 2022',
      ],
    },
  ],
  contactNote: 'Open voor samenwerking, gesprekken over onderzoek en goede vragen. Schrijf me.',
  aside: {
    label: 'Naast het werk',
    text: 'Ik begon met schaken, jaren leren een stelling te lezen voor je een stuk aanraakt. Daarna kwam de trompet: de muziekschool, afgerond met onderscheiding, leerde me dat een methode niet iets is wat je weet, maar iets wat je oefent. Karate voegde geduld toe, band na band, tot bruin. Reizen voegde de rest toe: elk systeem ziet er anders uit vanaf de plek waar zijn mensen staan. Ik speel nog steeds, ik reis nog steeds, en tussendoor lees ik non-fictie, onder anderen Taleb en Harari.',
  },
  heroCaption:
    'Zelfportret als onvolledige kennisgraaf. Doorgetrokken lijnen zijn feiten. De gestippelde is nog niet getekend.',
  portraitAlt: 'Portret van Slawomir Meczynski',
  commercialNote: 'Een paar voorbeelden van werk voor opdrachtgevers sinds 2022, naast het onderzoek.',
  commercial: {
    infosys: {
      name: 'Infosys EdgeVerve',
      tag: 'InStep-stage, 2026',
      note: 'Langetermijngeheugen voor de agents die in Topaz AI Next worden gebouwd, de low-code agentbouwer van Infosys. Feiten worden op betekenis bewaard over sessies heen, blijven op de eigen servers van het bedrijf en gaan aan met één schakelaar. Op een benchmark met lange gesprekken haalde het geheugen ongeveer 71 procent van de nauwkeurigheid met volledige context, tegen ongeveer 2 procent van de tokenkosten.',
    },
    magnes: {
      name: 'Magnes',
      tag: 'Relatiebemiddelingsbureau, Polen, 2025 tot 2026',
      note: 'Een relatiebemiddelingsbureau in Polen, al ruim twintig jaar actief. Ik bouwde zijn vier sites: een visitekaartje, de zoeker voor het aanbod, een landingspagina met de pakketten en de pagina van de discrete dienst.',
      sites: {
        card: 'Visitekaartje op een eigen domein',
        search: 'Zoeker voor het aanbod van het bureau',
        landing: 'Landingspagina met diensten en pakketten',
        discreet: 'Discrete dienst, met een inschrijfformulier',
      },
    },
    arawashi: {
      name: 'Arawashi',
      tag: 'Karateclub, Polen, in voorbereiding',
      note: 'Een clubsite die de club zelf bijhoudt via een contentsysteem. Aanmeldingen gaan rechtstreeks naar de club en er wordt niets opgeslagen. Bij elke build gecontroleerd op toegankelijkheid.',
      linkLabels: { preview: 'voorbeeld' },
    },
    kraina: {
      name: 'Sportowa Kraina',
      tag: 'Openbare kleuterschool, Siechnice, Polen',
      note: 'Site van een sportieve openbare kleuterschool: groepen, team, openingstijden, inschrijfdocumenten en contact voor ouders.',
    },
    dbl: {
      name: 'DBL 59-700',
      tag: 'Rockband, Boleslawiec, Polen',
      note: 'Site van een rockband die sinds 2015 speelt: opnames, een fotogalerij, concertnieuws en contact.',
    },
  },
  ui: {
    works: 'Werk',
    worksNote:
      'Voorbeelden van recent werk.',
    earlier: 'Eerder',
    inBrief: 'In het kort',
    contact: 'Contact',
    email: 'E-mail',
    commercial: 'Werk in opdracht',
    now: 'Nu',
    abstract: 'Oorspronkelijke samenvatting',
    plotted: 'Getekend in je browser met twee pennen: zwart 0,3 mm, rood 0,5 mm.',
    seed: 'Seed',
    replot: 'Opnieuw tekenen',
    language: 'Taal',
    linkLabels: { Code: 'Code', Thesis: 'Scriptie', code: 'code', site: 'site', preview: 'voorbeeld' },
  },
  works: {
    distillation: {
      title: 'Speelruimte',
      text: 'Een model dat een sterkere leraar nadoet, wordt beter dan een identiek model dat op de kale antwoorden traint, hoewel beide dezelfde data zien en beide de betere oplossing zouden kunnen voorstellen. We vroegen ons af of het zachtere signaal de leerling flexibel houdt, gemeten als de effectieve rang van zijn gewichten. Gedistilleerde leerlingen houden er inderdaad meer van over, en hoe zachter de leraar, hoe meer. Toch helpt het niet om die flexibiliteit aan een gewone leerling op te leggen, terwijl het wegnemen ervan bij een gedistilleerde leerling zijn voorsprong uitwist. De flexibiliteit is het kanaal, niet de oorzaak.',
      short: 'Waarom een leerling die een leraar nadoet het wint van een die van kale antwoorden leert.',
      catalogue:
        'Kennisdistillatie. Gepaarde taal- en beeldleerlingen, effectieve rang van gewichten en gradiënten, spectrale regularisatie.',
      caption: 'Zelfde grootte, zelfde data. De gedistilleerde leerling houdt meer van zijn spectrum over.',
    },
    symmetry: {
      title: 'Als de symmetrie er net niet is',
      text: 'Sommige netwerken zijn gebouwd om een symmetrie exact te respecteren, zoals een sneeuwvlok dat doet. Dat is een groot voordeel, totdat de data die symmetrie maar ongeveer heeft, of de eindige set referentiekaders in het netwerk er niet bij past. We vergeleken drie manieren om de beperking te versoepelen, op beelden, puntenwolken en moleculen. Het mengen van enkele exact symmetrische sjablonen hielp het meest consequent. De gewichten vrijgeven na een symmetrische start brak vooral de symmetrie zonder veel op te leveren. Versoepelen werkt als het gestructureerd is en bij de data past.',
      short: 'Drie manieren om een exact symmetrisch netwerk te versoepelen, en welke de moeite waard is.',
      catalogue:
        'Equivariante netwerken, Platonic Transformers. Sjabloonmenging, hulpresiduen, equivariante initialisatie.',
      caption: 'Kaders gebonden door symmetrie, in zwart. In rood dezelfde kaders, die mogen afdrijven.',
    },
    pretraining: {
      title: 'Wat een model leest voordat het spreekt',
      text: 'Taalmodellen leren van het open web, en het open web bevat schadelijke inhoud. We reproduceerden een recente methode die webtekst sorteert in veilig, gevoelig en toxisch en die filtert voor de training, toetsten haar aan twee veelgebruikte moderatietools en maten hoeveel schadelijke inhoud er in drie grote corpora overblijft, op kleinere schaal. Daarna zetten we de classificatiemodellen onder druk met opzettelijk verstoorde tekst, en telden we de energie en de CO2 die onze eigen experimenten kostten.',
      short: 'Reproductie van een methode die schadelijke tekst uit trainingsdata op webschaal filtert.',
      catalogue:
        'Reproductie en uitbreiding van Mendu et al. (2025). Webcorpora, moderatieclassificatie, robuustheid tegen verstoringen, CO2-boekhouding.',
      caption: 'Een webcorpus, gesorteerd. Rood is wat het filter verwijdert.',
    },
    thesis: {
      title: 'Een model vertellen wat het gevraagd zal worden',
      text: 'Een kennisgraaf is nooit af. Modellen die hem aanvullen, leren het ontbrekende uiteinde van een verbinding te raden. Ik vroeg me af of zo’n model sneller leert als het vooraf te horen krijgt naar welke soorten verbindingen het gevraagd zal worden. Dat doet het, vroeg in de training. Aan het einde haalt de ongeïnformeerde basislijn het in.',
      short: 'Leert een linkvoorspellingsmodel sneller als het weet wat het gevraagd zal worden?',
      catalogue: 'Bachelorscriptie, Vrije Universiteit Amsterdam. Begeleid door dr. Michael Cochez en dr. Daniel Daza.',
      caption: 'Gegeven een kop h en een relatie r, welke staart maakt de verbinding af?',
    },
    recommendation: {
      title: 'De items die een model nooit aanbeveelt',
      text: 'Een nieuwer soort aanbevelingssysteem rangschikt items niet op gelijkenis. Het schrijft het volgende item als een korte code, stukje voor stukje. We reproduceerden een recente studie die stelt dat zulke modellen sterke conventionele basislijnen kunnen verslaan, op de twee gebruikelijke benchmarks en op een veel grotere catalogus van ongeveer negentigduizend items. De claim hield alleen stand op grote schaal, en de marge was klein. Naast de nauwkeurigheid bereikte het generatieve model over alle gebruikers samen veel minder verschillende items, veertig procent van de catalogus tegenover negenenvijftig. We herleidden dat tot de rangschikking van het getrainde model zelf, niet tot zijn zoekprocedure of zijn tokenizer, en elke oplossing die we probeerden kocht bereik met nauwkeurigheid.',
      short: 'Reproductie van een generatief aanbevelingssysteem, en hoeveel van de catalogus het nooit laat zien.',
      catalogue:
        'Reproductie en uitbreiding van Lepage et al., COSETTE en MARIUS. Amazon Beauty, Sports, en Arts, Crafts and Sewing. Code en artefacten vrijgegeven.',
      caption: 'Eén catalogus. Zwart is wat de basislijn iemand laat zien, rood wat het generatieve model laat zien.',
    },
    sentence: {
      title: 'Eén zin, drie vragen',
      text: 'Wie wordt genoemd, waar gaat het over, en is de schrijver tevreden? We zetten geleerde modellen en handgeschreven regels naast elkaar op alle drie de vragen. Geleerde modellen doen het goed als de test lijkt op waar ze op trainden. Regels reizen beter, maar hebben moeite binnen gespecialiseerde domeinen.',
      short: 'Geleerde modellen tegenover handgeschreven regels voor entiteiten, onderwerp en sentiment.',
      catalogue: 'Analyse op zinsniveau van benoemde entiteiten, onderwerp en sentiment.',
      caption: 'Entiteiten omkaderd, sentiment in de marge.',
    },
    gesture: {
      title: 'Een trillende hand tot rust brengen',
      text: 'Een camera ziet een hand als eenentwintig trillende punten. Voordat een machine een gebaar kan lezen, moet iemand beslissen hoe die punten tot rust te brengen. We vergeleken drie gladmakende filters op een set van drie gebaren. Een gewogen voortschrijdend gemiddelde gaf de nauwkeurigste lezing, en elk filter had zijn eigen manier om het ene gebaar met het andere te verwarren.',
      short: 'Welk filter een machine een handgebaar het best laat lezen.',
      catalogue: 'Robot Vision, Seoul National University. Handpunten, drie filters, een support vector machine.',
      caption: 'Zwart is de ruwe vingertop. Rood is zijn gewogen voortschrijdend gemiddelde.',
    },
    logic: {
      title: 'Een agent die te veel weet',
      text: 'In de standaardlogica van overtuigingen gelooft een ideale agent elk gevolg van alles wat hij gelooft, in één keer. Geen echte geest werkt zo. Dit artikel vergelijkt twee reparaties: de agent zijn overtuigingen laten bereiken door onderzoek, en de logica dynamisch maken, zodat overtuiging stap voor stap verandert.',
      short: 'Twee reparaties voor het alwetendheidsprobleem in de logica van overtuigingen.',
      catalogue: 'Doxastische logica. Rationeel onderzoek en dynamisering.',
      caption: 'Vier mogelijke werelden. Het leren van p verwijdert er een.',
    },
    voice: {
      title: 'Is deze stem een mens?',
      text: 'We trainden convolutionele netwerken om spraak als een beeld te bekijken en te zeggen of een mens of een machine haar voortbracht. Op validatiedata had het model het in 98% van de gevallen goed. Op stemmen die het nooit had gehoord deed het het slechter, maar het generaliseerde nog steeds.',
      short: 'Netwerken die spraak als beeld bekijken en mens van synthetisch onderscheiden.',
      catalogue: 'Spectrogrammen, convolutionele netwerken, L1- en L2-regularisatie.',
      caption: 'Twee stemmen. Een ervan is nooit uitgesproken.',
    },
    tower: {
      title: 'Wie kijkt er naar de toren?',
      text: 'Een etnografische studie in de Lotte World Tower, het hoogste gebouw van Zuid-Korea, waar AI-systemen het gebouw helpen beheren en gezichten herkennen. Veldobservatie, een enquête en interviews lieten zien dat weinig bezoekers het wisten. Toen ze het wisten, waren ze bezorgd, en mensen uit verschillende landen reageerden verschillend.',
      short: 'Wat bezoekers van een wolkenkrabber in Seoul weten over de systemen die hen bekijken.',
      catalogue: 'Etnografie, Seoul National University. Begeleid door dr. Chamee Yang.',
      caption: 'Bezoekers, en wat het gebouw ziet.',
    },
  },
};
