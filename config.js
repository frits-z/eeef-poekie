/**
 * ============================================================================
 *  POEKIE — eeef.nl — CONFIGURATIE
 * ============================================================================
 *  Dit is de enige plek waar je teksten, het verjaardagscadeau, jouw
 *  tuin-highscore, de 5 schatkist-verhaaltjes en optionele foto's aanpast.
 *
 *  Handige URL-parameters voor testen:
 *    - ?reset=1   -> wist alle opgeslagen voortgang uit localStorage
 *    - ?debug=1   -> toont loopzones en klikbare hotspots als gekleurde kaders
 *    - ?evening=1 -> forceert direct de avondstand om te testen
 * ============================================================================
 */

window.POEKIE_CONFIG = {
  recipientName: 'Evi',
  catName: 'Poekie',

  // --- Datum-slot ("Werk in uitvoering" vóór verjaardag, welkomstkaart op verjaardag, direct spelen erna) ---
  // Handige test-URL's: ?date=2026-12-24 | ?date=2026-12-25 | ?date=2026-12-26
  launchGate: {
    enabled: true,
    birthdayDate: '2026-12-25',   // YYYY-MM-DD (lokale datum van het apparaat)
    password: 'frits is cool',    // Hoofdletter-ongevoelig wachtwoord om vóór 25 dec al te testen
    maintenanceTitle: 'Werk in uitvoering',
    maintenanceSubtitle: 'Er wordt op dit moment hard gewerkt aan eeef.nl. Kom binnenkort nog eens terug!',
  },

  // --- Startscherm ---
  welcome: {
    title: 'Gefeliciteerd schat!',
    subtitle: 'Een speciaal spelletje voor jou. Poekie zit al op je te wachten bij de houtkachel. Maak haar helemaal blij (100% hartjes) én voltooi de 9 quests door het hele huis om de geheime gouden sleutel te verdienen!',
    buttonText: 'Naar binnen',
  },

  // --- Het Verjaardagscadeau (opent via de brief in de houten keukenkast) ---
  gift: {
    title: 'Speciaal voor jou',
    songSrc: 'assets/audio/verjaardag.mp3',
    songTitle: 'Evi, dit is je verjaardag',
    // Vul hier jouw persoonlijke verjaardagsbericht & cadeau-onthulling in:
    paragraphs: [
      'Lieve schat,',
      'Het is je gelukt, een echte gamer!! Van harte gefeliciteerd met je verjaardag! ❤️ Poekie heeft haar best gedaan om deze envelop netjes droog te houden. Na al dat harde werk heb je je cadeautjes verdiend ;)',
    ],
    // Optioneel: zet hier een pad naar een echte foto, bijv. 'assets/img/cadeau-foto.jpg'
    image: '',
    imageCaption: '',
    signature: 'Liefs, Frits & een kopje van Poekie',
  },

  // --- Tuin-minigame (15s jacht & Droomvlucht) & Kerstboom-Toverij ---
  minigame: {
    durationSeconds: 15,
    droomvluchtDurationSeconds: 15,
    // Jouw vooraf ingevulde records die Evi kan proberen te verbreken:
    creatorRecord: {
      name: 'Frits',
      score: 12,
    },
    creatorDroomvluchtRecord: {
      name: 'Frits',
      score: 12,
    },
    // Hoeveel % de knuffelmeter stijgt per gevangen vlinder/stip in Fase A
    meterPerCatch: 5,
    // Minimale score in de tuin-jacht of Droomvlucht voor Quest 9 (Jacht-trofee)
    trophyMinScore: 10,
    // Droomvlucht-avondmodus bonuspunten voor een vallende ster
    shootingStarPoints: 3,
  },

  twinkelGame: {
    startLength: 2,             // Begint met 2 lichtjes in ronde 1
    maxRounds: 6,               // Compleet na 6 rondes -> feest + bonus-snoepje!
    unlockTreasureRound: 6,     // Uitspelen (ronde 6) speelt Quest 8 (De Toverster) vrij
    meterPerRound: 10,          // +10% op de Knuffelmeter per gehaalde ronde in Fase A
  },

  // --- Echte tijd van de dag (avondstand tussen 19:00 en 07:00) ---
  eveningHours: {
    start: 19,
    end: 7,
  },

  // --- Knuffelmeter & Gouden Sleutel voorwaarden ---
  meter: {
    requiredTreasuresForKey: 9, // Aantal quests/schatten dat naast 100% hartjes nodig is voor de sleutel
    bowlFillPercent: 12,        // +12% wanneer je Poekie's voerbakje in de keuken vult
    bowlCooldownSec: 8,         // 8s cooldown voordat het bakje opnieuw gevuld kan worden
    petStepPercent: 2,          // +2% per aai-beweging op kop/rug
    bellyScratchPercent: 1.5,   // +1.5% per korte buikkriebel (zittend, veilig tot 1,25s)
    bellyUpScratchPercent: 2,   // +2% per buikkriebel als Poekie op haar rug ligt
    bellyTrapMs: 1250,          // Zittend: na 1,25s op de buik klapt de buikval dicht
    bellyUpTrapMs: 2200,        // Op haar rug: geniet langer (~2,2s) voor ze speels uithaalt
    petSoftCap: 40,             // Zachte rem rond 40% zodat ze ook andere kamers verkent
    treatPercent: 20,           // +20% per snoepje in de keuken
    treatCooldownSec: 6,        // 6s cooldown op snoepjes
    yarnPercent: 8,             // +8% voor spelen met bolletje wol
    yarnCooldownSec: 5,
    easterEggFirstPercent: 5,   // Kleine bonus bij eerste keer een easter egg ontdekken
  },

  // --- Spraakwolkjes- & miauw-cooldown (voorkomt spam tijdens aaien/klikken) ---
  speechCooldown: {
    globalMs: 4800,             // Minimale tijd tussen normale spraakwolkjes
    petMs: 8000,                // Minimale tijd tussen aai-/buikkriebel-opmerkingen
  },
  audio: {
    meowCooldownMs: 4200,       // Minimale pauze tussen normale miauwen
  },

  // --- Spraakwolkjes per actie ---
  speech: {
    greet: [
      'Miauw! Daar ben je eindelijk, Evi!',
      'Prrr... kom je me aaien?',
    ],
    pet: [
      'Prrrrr... jaaa, precies achter mijn oortjes!',
      'Mrrr... nog eentje dan!',
      'Dit is het betere werk...',
      'Prrrr... jij bent de beste, Evi!',
    ],
    bellyScratch: [
      'Oeh... zachtjes op mijn buikje... prrr!',
      'Kriebel kriebel... maar niet te lang hè!',
      'Mmm... mijn zachte buikje...',
    ],
    bellyRoll: [
      'Brrrp! Ik lig op mijn rug... kriebel mijn buikje maar!',
      'Mrrp? Kijk eens naar mijn zachte buikje, Evi!',
      'Prrr... tijd voor buikkriebels!',
    ],
    petExploreHint: [
      'Prrr... zullen we ook eens in de keuken of de tuin gaan kijken?',
      'Miau! Ik ben benieuwd wat er in de andere kamers te beleven is!',
    ],
    bellyTrap: [
      'Hey! Niet op de buik!',
      'Ho! Dat was een valstrik!',
      'Mrr-ff! De buik is verboden terrein!',
    ],
    treatToss: [
      'Oeh! Een visje!!',
      'Snoepjeee!',
    ],
    treatEat: [
      'Nom nom nom... lekker!',
      'Krak krak! Meer graag!',
      'Mmm, mijn lievelings!',
    ],
    treatWrongRoom: [
      'Mijn snoepjes staan in de keuken! Ik loop vast mee!',
    ],
    treatCooldown: [
      'Even uitbuiken... nog heel eventjes!',
    ],
    yarn: [
      'Hebbes! Dat bolletje wol ontsnapt niet!',
      'Miauw! Gooi nog een keer!',
    ],
    stove: [
      'Ahhh... lekker warm bij de kachel...',
      'Zzz... nog vijf minuutjes...',
    ],
    tree: [
      'Ooh, al die twinkelende lichtjes! Tik op de gouden ster voor toverij ✨',
      'Niet in de kerstboom klimmen... maar de ster in de top gloeit magisch!',
    ],
    treeBauble: [
      'Oeps!! Die kerstbal bewoog helemaal zelf hoor! 🎄🐾',
      'Tik tik... even kijken of deze kerstbal wel goed vastzit!',
      'Hihi, wat een glimmend balletje in de boom!',
    ],
    mushroom: [
      'Hoor je dat?! Net het Sprookjesbos! 🍄🎶',
      'Een zingende paddenstoel in onze eigen tuin!',
    ],
    twinkelStart: [
      'Ooh! Kerstboom-Toverij! Onthoud de lichtjes! ✨',
    ],
    twinkelWinRound: [
      'Wauw, pure magie!! ✨',
      'Pardoes zou trots zijn!',
    ],
    droomvluchtStart: [
      'Net Droomvlucht! Vang de elfjes & vallende sterren! ✨',
    ],
    rail: [
      'Waar gaat dat balletje heen?!',
      'Ik krijg hem wel te pakken!',
    ],
    fridge: [
      'Miauw!! Gaat de koelkast open?! Etenstijd!',
      'Ik hoor een deurtje! Zit er wat in mijn bakje?',
    ],
    bowl: [
      'Jaaa, mijn bakje zit vol met knapperige brokjes!! 🥣',
      'Krak krak! Dankjewel, dat was heerlijk!',
    ],
    jarRattle: [
      'Ooh!! Hoor ik het brokjespotje rammelen?! Ik kom eraan!',
      'Miau!! Dat geluid herken ik uit duizenden!',
    ],
    bowlFull: [
      'Mijn buikje zit nog even lekker vol van net!',
    ],
    bush: [
      'Kijk! Een vlinder uit de bloemen!',
      'Ritsel ritsel... wat zat daar?!',
    ],
    butterflySwat: [
      'Bijna!! Die vlinder was net te snel!',
      'Mrrp! Volgende keer tik ik \'m uit de lucht!',
      'Hup! Ik had \'m bijna te pakken!',
    ],
    envelopeReady: [
      'Miauw!! Ik heb een geheime gouden sleutel voor je gevonden! Tik op de sleutel! 🗝️',
    ],
    keyPickedUp: [
      'Je hebt de gouden sleutel! Die past vast op de houten kast in de keuken! 🗝️',
    ],
    cabinetLocked: [
      'Oeh, de houten kast zit op slot! Volgens mij ligt er iets geheims in... waar zou de sleutel zijn? 🔒',
    ],
    cabinetOpened: [
      'Jaaa, hij is open!! Er ligt een verjaardagsbrief in de kast — tik op de brief! 💌',
    ],
    useKeyHint: [
      'Tik op de grote houten kast links om hem open te maken met je sleutel! 🗝️',
    ],
    minigameStart: [
      'Klaar voor de jacht! Tik op de vlinders & laserstippen!',
    ],
    eveningAutoNap: [
      'Gapen... tijd voor een avonddutje...',
    ],
    bigStretch: [
      'Ooooh... biiiig stretch!! 🐾',
      'Even helemaal uitrekken... ahhh!',
      'Gaaap... wat een lekker dutje was dat!',
    ],
    rugScratch: [
      'Krab krab... even mijn nageltjes op het kleed!',
      'Prrr... dit bloemenkleed krabt zo lekker!',
      'Hihi, sorry kleed... even rekken en krabben!',
    ],
    twinkelComplete: [
      'WAAUW!! Alle 6 betoveringen gehaald! Ik krijg een snoepje!! 🎉🐟',
    ],
  },

  // --- Poekie's Schatkist (9 quests — 3x3 trofeeënkast, allemaal op dag 1 haalbaar) ---
  // Vul voor elk item gerust een eigen inside joke, tegoedbonnetje of echte foto in!
  treasures: [
    {
      id: 'pleister',
      icon: '🩹',
      title: 'De Pleister',
      hint: 'Kriebel Poekie eens iets te lang over haar zachte buikje...',
      story: 'Klassieke Poekie-valstrik! Dat zachte witte buikje lijkt zo onschuldig, totdat ineens de berenklem dichtklapt. Gelukkig meent ze het altijd lief.',
      image: '',
    },
    {
      id: 'kachel',
      icon: '🔥',
      title: 'Kachel-medaille',
      hint: 'Pook de houtkachel in de woonkamer eens lekker op.',
      story: 'Poekie\'s favoriete plekje op aarde: languit als een pannenkoek op het bloemenkleed voor het knapperende vuur, pootjes helemaal uitgestrekt.',
      image: '',
    },
    {
      id: 'kerstbal',
      icon: '🎄',
      title: 'Kerstbal-boefje',
      hint: 'Tik een paar keer op de kerstboom in de woonkamer en kijk wat Poekie uitspookt!',
      story: 'Betrapt op heterdaad! Poekie zweert bij hoog en laag dat die rode kerstbal helemaal uit zichzelf begon te wiebelen.',
      image: '',
    },
    {
      id: 'bakje',
      icon: '🥣',
      title: 'Volle Buik',
      hint: 'Vul Poekie\'s witte etensbakje in de keuken (of tik op het brokjespotje op het aanrecht).',
      story: 'Eén rammel met het potje en Poekie staat in recordtijd naast haar bakje. Een gevulde bak brokjes is de kortste weg naar haar hart!',
      image: '',
    },
    {
      id: 'visje',
      icon: '🐟',
      title: 'Gouden Visje',
      hint: 'Verwen Poekie met drie lekkere snoepjes.',
      story: 'Officieel gecertificeerd snoepjes-uitdeler! Poekie hoort het zakje al ritselen vanaf twee kamers verderop. Tegoedbon: jouw favoriete taartje of koffie op mijn kosten!',
      image: '',
    },
    {
      id: 'wol',
      icon: '🧶',
      title: 'Speelkameraadje',
      hint: 'Speel binnen met het bolletje wol en laat Poekie hem drie keer terugtikken.',
      story: 'Niks gezelliger dan samen het bolletje wol door de kamer tikken! Poekie is stiekem ongeslagen wereldkampioen woonkamer-voetbal.',
      image: '',
    },
    {
      id: 'paddenstoel',
      icon: '🍄',
      title: 'Sprookjesbos-fan',
      hint: 'Zoek de verstopte paddenstoel in de tuin en laat hem zingen!',
      story: 'Een vleugje Sprookjesbos gewoon in de eigen achtertuin! Poekie luistert vol verbazing naar het dansende muziekdoosje.',
      image: '',
    },
    {
      id: 'toverster',
      icon: '✨',
      title: 'De Toverster',
      hint: 'Tik op de gouden ster in de kerstboom en speel alle 6 rondes van de Kerstboom-Toverij uit!',
      story: 'Pure Efteling-magie in eigen huis! Alle 6 betoveringen foutloos volbracht — Poekie benoemt je officieel tot ere-tovenaar van het Paleis der Fantasie.',
      image: '',
    },
    {
      id: 'trofee',
      icon: '🏆',
      title: 'Jacht-trofee',
      hint: 'Scoor minstens 10 punten tijdens de jacht of Droomvlucht in de tuin!',
      story: 'Razendsnelle jager van de achtertuin! Poekie is diep onder de indruk van je kattenreflexen.',
      image: '',
    },
  ],

  // --- Kamers, loopgrenzen & hotspots (in percentages van het 9:16 scherm) ---
  rooms: {
    woonkamer: {
      id: 'woonkamer',
      label: 'Woonkamer',
      bg: 'assets/img/bg-woonkamer.webp',
      walkBounds: { xMin: 16, xMax: 84, yMin: 64, yMax: 85 },
      startPos: { x: 46, y: 76 },
      stoveNapPos: { x: 63, y: 75 },
      railPlayPos: { x: 26, y: 70 },
      treeLookPos: { x: 35, y: 67 },
      hotspots: [
        {
          id: 'kerstboom',
          label: 'Kerstboom',
          left: 2,
          top: 13,
          width: 45,
          height: 44,
        },
        {
          id: 'houtkachel',
          label: 'Houtkachel',
          left: 50,
          top: 34,
          width: 47,
          height: 29,
        },
        {
          id: 'speelrail',
          label: 'Blauwe speelrail',
          left: 0,
          top: 59,
          width: 24,
          height: 10,
        },
      ],
    },
    keuken: {
      id: 'keuken',
      label: 'Keuken',
      bg: 'assets/img/bg-keuken.webp',
      walkBounds: { xMin: 16, xMax: 84, yMin: 64, yMax: 85 },
      startPos: { x: 48, y: 76 },
      bowlPos: { x: 72, y: 66 },
      cabinetPos: { x: 36, y: 71 },
      hotspots: [
        {
          id: 'brokjespot',
          label: 'Brokjespot op aanrecht',
          left: 33,
          top: 36,
          width: 11,
          height: 10,
        },
        {
          id: 'koelkast',
          label: 'Koelkast / kastdeur',
          left: 56,
          top: 16,
          width: 21,
          height: 42,
        },
        {
          id: 'etensbakje',
          label: 'Etensbakje vullen',
          left: 75,
          top: 55,
          width: 21,
          height: 12,
        },
      ],
    },
    tuin: {
      id: 'tuin',
      label: 'Tuin',
      bg: 'assets/img/bg-tuin.webp',
      walkBounds: { xMin: 15, xMax: 85, yMin: 61, yMax: 85 },
      startPos: { x: 50, y: 75 },
      mushroomLookPos: { x: 38, y: 65 },
      hotspots: [
        {
          id: 'struik-rechts',
          label: 'Struik & bloempot',
          left: 52,
          top: 42,
          width: 47,
          height: 21,
        },
        {
          id: 'bloempot-links',
          label: 'Lavendelpotten',
          left: 0,
          top: 45,
          width: 26,
          height: 18,
        },
      ],
    },
  },
};
