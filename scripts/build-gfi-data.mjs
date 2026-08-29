import {readFileSync, writeFileSync} from 'node:fs';

const sourceReference = [{
  sourceId: 'gfi-key-2025',
  locator: 'S. 5–32, Abschnitte 3.1–3.2'
}];
const occurrenceReference = {
  sourceId: 'germany-red-list-2023',
  locator: 'S. 1–63, Gesamtartenliste'
};

const families = {
  Petromyzontidae: [['Eudontomyzon vladykovi', 'Donaubachneunauge'],
    ['Lampetra fluviatilis', 'Flussneunauge'],
    ['Lampetra planeri', 'Bachneunauge'],
    ['Petromyzon marinus', 'Meerneunauge']],
  Acipenseridae: [['Acipenser baerii', 'Sibirischer Stör'],
    ['Acipenser oxyrinchus', 'Atlantischer Stör'],
    ['Acipenser ruthenus', 'Sterlet'],
    ['Acipenser sturio', 'Europäischer Stör']],
  Anguillidae: [['Anguilla anguilla', 'Europäischer Aal']],
  Alosidae: [['Alosa alosa', 'Maifisch'], ['Alosa fallax', 'Finte']],
  Ictaluridae: [['Ameiurus melas', 'Schwarzer Zwergwels'],
    ['Ameiurus nebulosus', 'Brauner Zwergwels']],
  Bagridae: [['Tachysurus sinensis', 'Gelber Drachenwels']],
  Thymallidae: [['Thymallus thymallus', 'Äsche']],
  Osmeridae: [['Osmerus eperlanus', 'Stint']],
  Salmonidae: [['Hucho hucho', 'Huchen'],
    ['Oncorhynchus mykiss', 'Regenbogenforelle'],
    ['Salmo salar', 'Atlantischer Lachs'],
    ['Salmo trutta', 'Atlantische Forelle'],
    ['Salvelinus evasus', 'Ammersee-Saibling'],
    ['Salvelinus fontinalis', 'Bachsaibling'],
    ['Salvelinus profundus', 'Tiefsee-Saibling'],
    ['Salvelinus umbla', 'Seesaibling']],
  Coregonidae: [['Coregonus albula', 'Kleine Maräne'],
    ['Coregonus arenicolus', 'Sandfelchen'],
    ['Coregonus bavaricus', 'Ammersee-Kilch'],
    ['Coregonus fontanae', 'Stechlin-Maräne'],
    ['Coregonus hoferi', 'Schwebrenke'],
    ['Coregonus holsatus', 'Schaalsee-Maräne'],
    ['Coregonus lucinensis', 'Luzin-Maräne'],
    ['Coregonus macrophthalmus', 'Gangfisch'], ['Coregonus maraena', 'Maräne'],
    ['Coregonus maraenoides', 'Peipussee-Maräne'],
    ['Coregonus peled', 'Peledmaräne'], ['Coregonus wartmanni', 'Blaufelchen'],
    ['Coregonus widegreni', 'Dunkelmaräne']],
  Gasterosteidae: [['Gasterosteus aculeatus', 'Dreistachliger Stichling'],
    ['Pungitius pungitius', 'Neunstachliger Stichling']],
  Pleuronectidae: [['Platichthys flesus', 'Flunder']],
  Lotidae: [['Lota lota', 'Quappe']],
  Oxudercidae: [['Knipowitschia caucasica', 'Kaukasus-Grundel'],
    ['Pomatoschistus microps', 'Strandgrundel']],
  Gobiidae: [['Babka gymnotrachelus', 'Nackthalsgrundel'],
    ['Neogobius fluviatilis', 'Flussgrundel'],
    ['Neogobius melanostomus', 'Schwarzmundgrundel'],
    ['Ponticola kessleri', 'Kesslergrundel'],
    ['Proterorhinus semilunaris', 'Marmorgrundel']],
  Cottidae: [['Alpinocottus poecilopus', 'Sibirische Groppe'],
    ['Cottus gobio', 'Groppe'], ['Cottus microstomus', 'Baltische Groppe'],
    ['Cottus perifretum', 'Scheldegroppe'], ['Cottus rhenanus', 'Rheingroppe']],
  Odontobutidae: [['Perccottus glenii', 'Amur-Schläfergrundel']],
  Percidae: [['Gymnocephalus ambriaelacus', 'Ammersee-Kaulbarsch'],
    ['Gymnocephalus baloni', 'Donaukaulbarsch'],
    ['Gymnocephalus cernua', 'Kaulbarsch'],
    ['Gymnocephalus schraetser', 'Schrätzer'],
    ['Perca fluviatilis', 'Flussbarsch'], ['Sander lucioperca', 'Zander'],
    ['Sander volgensis', 'Wolgazander'], ['Zingel streber', 'Streber'],
    ['Zingel zingel', 'Zingel']],
  Centrarchidae: [['Lepomis gibbosus', 'Sonnenbarsch'],
    ['Micropterus salmoides', 'Forellenbarsch']],
  Siluridae: [['Silurus glanis', 'Europäischer Wels']],
  Esocidae: [['Esox lucius', 'Hecht']],
  Umbridae: [['Umbra pygmaea', 'Amerikanischer Hundsfisch']],
  Cobitidae: [['Cobitis bilineata', 'Italienischer Steinbeißer'],
    ['Cobitis elongatoides', 'Donau-Steinbeißer'],
    ['Cobitis taenia', 'Steinbeißer'],
    ['Misgurnus anguillicaudatus', 'Ostasiatischer Schlammpeitzger'],
    ['Misgurnus bipartitus', 'Nordchinesischer Schlammpeitzger'],
    ['Misgurnus fossilis', 'Europäischer Schlammpeitzger'],
    ['Paramisgurnus dabryanus', 'Chinesischer Schlammpeitzger'],
    ['Sabanejewia balcanica', 'Donau-Goldsteinbeißer'],
    ['Sabanejewia baltica', 'Baltischer Goldsteinbeißer']],
  Nemacheilidae: [['Barbatula barbatula', 'Bachschmerle']],
  Cyprinidae: [['Barbus barbus', 'Barbe'], ['Carassius auratus', 'Goldfisch'],
    ['Carassius carassius', 'Karausche'], ['Carassius gibelio', 'Giebel'],
    ['Carassius langsdorfii', 'Ginbuna'], ['Cyprinus carpio', 'Karpfen']],
  Tincidae: [['Tinca tinca', 'Schleie']],
  Gobionidae: [['Gobio gobio', 'Gründling'],
    ['Pseudorasbora parva', 'Blaubandbärbling'],
    ['Romanogobio belingi', 'Stromgründling'],
    ['Romanogobio uranoscopus', 'Steingreßling'],
    ['Romanogobio vladykovi', 'Donau-Stromgründling']],
  Acheilognathidae: [['Rhodeus amarus', 'Bitterling']],
  Xenocyprididae: [['Ctenopharyngodon idella', 'Graskarpfen'],
    ['Hypophthalmichthys molitrix', 'Silberkarpfen'],
    ['Hypophthalmichthys nobilis', 'Marmorkarpfen']],
  Leuciscidae: [['Abramis brama', 'Brachse'],
    ['Alburnoides bipunctatus', 'Schneider'], ['Alburnus alburnus', 'Ukelei'],
    ['Alburnus mento', 'Seelaube'], ['Ballerus ballerus', 'Zope'],
    ['Ballerus sapa', 'Zobel'], ['Blicca bjoerkna', 'Güster'],
    ['Chondrostoma nasus', 'Nase'], ['Leucaspius delineatus', 'Moderlieschen'],
    ['Leuciscus aspius', 'Rapfen'], ['Leuciscus idus', 'Aland'],
    ['Leuciscus leuciscus', 'Hasel'], ['Pelecus cultratus', 'Ziege'],
    ['Phoxinus csikii', 'Donau-Elritze'],
    ['Phoxinus marsilii', 'Baltische Elritze'],
    ['Phoxinus morella', 'Morella-Elritze'],
    ['Phoxinus phoxinus', 'Europäische Elritze'],
    ['Pimephales promelas', 'Amerikanische Dickkopfelritze'],
    ['Rutilus meidingeri', 'Perlfisch'], ['Rutilus rutilus', 'Rotauge'],
    ['Rutilus virgo', 'Frauennerfling'],
    ['Scardinius erythrophthalmus', 'Rotfeder'], ['Squalius cephalus', 'Döbel'],
    ['Telestes souffia', 'Strömer'], ['Vimba vimba', 'Zährte']],
};

const familyNames = {
  Petromyzontidae: 'Neunaugen',
  Acipenseridae: 'Störe',
  Anguillidae: 'Aale',
  Alosidae: 'Heringe',
  Ictaluridae: 'Zwergwelse',
  Bagridae: 'Stachelwelse',
  Thymallidae: 'Äschen',
  Osmeridae: 'Stinte',
  Salmonidae: 'Lachsfische',
  Coregonidae: 'Renken',
  Gasterosteidae: 'Stichlinge',
  Pleuronectidae: 'Rechtsaugen-Flundern',
  Lotidae: 'Quappen',
  Oxudercidae: 'Grundeln',
  Gobiidae: 'Grundeln',
  Cottidae: 'Groppen',
  Odontobutidae: 'Zahn-Schläfergrundeln',
  Percidae: 'Echte Barsche',
  Centrarchidae: 'Sonnenbarsche',
  Siluridae: 'Echte Welse',
  Esocidae: 'Hechte',
  Umbridae: 'Hundsfische',
  Cobitidae: 'Steinbeißer',
  Nemacheilidae: 'Bachschmerlen',
  Cyprinidae: 'Karpfenfische',
  Tincidae: 'Schleien',
  Gobionidae: 'Gründlingsverwandte',
  Acheilognathidae: 'Bitterlinge',
  Xenocyprididae: 'ostasiatische Karpfenfische',
  Leuciscidae: 'Weißfische',
};

const legacyIds = {
  'Perca fluviatilis': 'perch',
  'Sander lucioperca': 'zander',
  'Esox lucius': 'pike',
  'Anguilla anguilla': 'eel',
  'Rutilus rutilus': 'roach',
  'Scardinius erythrophthalmus': 'rudd',
  'Abramis brama': 'bream',
  'Blicca bjoerkna': 'white-bream',
  'Leuciscus idus': 'ide',
  'Leuciscus aspius': 'asp',
  'Squalius cephalus': 'chub',
  'Gobio gobio': 'gudgeon',
  'Gymnocephalus cernua': 'ruffe',
  'Cyprinus carpio': 'carp',
  'Tinca tinca': 'tench',
  'Platichthys flesus': 'flounder',
  'Osmerus eperlanus': 'smelt',
  'Alosa fallax': 'twaite-shad',
  'Gasterosteus aculeatus': 'three-spined-stickleback',
  'Neogobius melanostomus': 'round-goby',
  'Pomatoschistus microps': 'common-goby',
  'Rhodeus amarus': 'bitterling',
  'Cobitis taenia': 'spined-loach',
  'Silurus glanis': 'wels-catfish',
  'Lota lota': 'burbot',
  'Carassius carassius': 'crucian-carp',
  'Carassius gibelio': 'prussian-carp',
  'Alburnus alburnus': 'bleak',
  'Leucaspius delineatus': 'sunbleak',
  'Salmo trutta': 'brown-trout',
};

const leaf = (...species) => ({species: species.flat()});
const q = (id, text, yesDescription, noDescription, yes, no,
    locator = 'S. 5–32, Abschnitte 3.1–3.2') => ({
  id,
  text,
  yesDescription,
  noDescription,
  yes,
  no,
  locator
});

const petromyzontidae = q('petromyz-mouth-disc',
    'Trägt die Mundscheibe viele Zähne in einer deutlichen Kreisformation?',
    'viele Zähne in Kreisformation auf der Mundscheibe',
    'Mundscheibe ohne viele kreisförmig angeordnete Zähne',
    leaf('Petromyzon marinus'), q('petromyz-exolateral-teeth',
        'Sind die exolateralen Zähne in mehreren Reihen angeordnet?',
        'mehrere Reihen exolateraler Zähne',
        'nur eine Reihe exolateraler Zähne', leaf('Eudontomyzon vladykovi'),
        q('petromyz-habitat-length',
            'Stammt das adulte Tier eher aus einem Fluss und kann es bis etwa 45 cm lang sein?',
            'adult eher in Flüssen und bis etwa 45 cm lang',
            'adult eher in Bächen oder kleinen Flüssen und bis etwa 19 cm lang',
            leaf('Lampetra fluviatilis'), leaf('Lampetra planeri'))));
const acipenseridae = q('sturgeon-fringed-barbels',
    'Sind die Barteln deutlich gefranst?', 'deutlich gefranste Barteln',
    'ungefranste Barteln', leaf('Acipenser ruthenus'),
    q('sturgeon-gill-rakers', 'Sind die Kiemenreusendornen fächerförmig?',
        'fächerförmige Kiemenreusendornen', 'stabförmige Kiemenreusendornen',
        leaf('Acipenser baerii'), q('sturgeon-fontanelle',
            'Ist am Schädeldach eine Fontanelle vorhanden?',
            'Fontanelle am Schädeldach vorhanden',
            'keine Fontanelle am Schädeldach', leaf('Acipenser oxyrinchus'),
            leaf('Acipenser sturio'))));
const oxudercidae = q('oxuderc-scales-habitat',
    'Hat der Fisch 39–52 mittellaterale Schuppen und stammt aus einem Flussunterlauf?',
    '39–52 mittellaterale Schuppen und Vorkommen im Flussunterlauf',
    'andere Schuppenzahl oder anderer Lebensraum',
    leaf('Pomatoschistus microps'), leaf('Knipowitschia caucasica'));
const gobiidae = q('goby-tubular-nostrils',
    'Ragen röhrenförmige Nasenöffnungen über die Oberlippe hinaus?',
    'röhrenförmige Nasenöffnungen über der Oberlippe',
    'Nasenöffnungen ragen nicht über die Oberlippe',
    leaf('Proterorhinus semilunaris'), q('goby-dorsal-ray',
        'Ist der erste Strahl der zweiten Rückenflosse etwa doppelt so lang wie der vorletzte?',
        'erster Strahl der zweiten Rückenflosse etwa doppelt so lang wie der vorletzte',
        'erster und vorletzter Strahl der zweiten Rückenflosse ähnlich lang',
        leaf('Neogobius fluviatilis'), q('goby-neck-stripes',
            'Ist die Nackenmittellinie unbeschuppt und ein diagonales Seitenstreifenmuster vorhanden?',
            'unbeschuppte Nackenmittellinie mit diagonalen Seitenstreifen',
            'beschuppte Nackenmittellinie ohne diagonales Seitenstreifenmuster',
            leaf('Babka gymnotrachelus'), q('goby-suction-disc',
                'Ist das Frenum der Saugscheibe rundlich und die erste Rückenflosse meist schwarz gefleckt?',
                'rundliches Frenum, oft schwarzer Fleck in erster Rückenflosse und rundlicher Kopf',
                'eckiges Frenum, kein schwarzer Rückenflossenfleck und spitzerer Kopf',
                leaf('Neogobius melanostomus'), leaf('Ponticola kessleri')))));
const alosidae = q('shad-gill-rakers',
    'Hat der erste Kiemenbogen mehr als 90 dünne, lange Kiemenreusendornen?',
    'mehr als 90 dünne, die Kiemenfilamente überragende Reusendornen',
    'weniger als 60 dicke, höchstens filamentlange Reusendornen',
    leaf('Alosa alosa'), leaf('Alosa fallax'));
const ictaluridae = q('bullhead-catfish-spine-color',
    'Ist der Brustflossenstachel bei größeren Tieren stark gesägt und der Körper oft marmoriert?',
    'stark gesägter Brustflossenstachel und oft marmorierter Körper',
    'nicht stark gesägter Brustflossenstachel und oft einfarbig dunkler Körper',
    leaf('Ameiurus nebulosus'), leaf('Ameiurus melas'));
const salmonidae = q('salmon-scale-shape',
    'Sind die Seitenlinienschuppen elliptisch und kaum überlappend?',
    'elliptische, wenig überlappende Seitenlinienschuppen',
    'nahezu runde, überlappende Seitenlinienschuppen', q('salmon-hucho-shape',
        'Sind die Körperpunkte schwarz und fast rund und wirkt der Kopf abgeflacht?',
        'schwarze fast runde Punkte und abgeflachte Kopf- und Körperform',
        'Punkte überwiegend blass oder rot und Kopf nicht abgeflacht',
        leaf('Hucho hucho'), q('char-endemism-jaw',
            'Ist der Unterkiefer im Oberkiefer eingeschlossen und stammt der Fisch aus Ammer- oder Bodensee?',
            'Unterkiefer im Oberkiefer eingeschlossen; Endemit aus Ammer- oder Bodensee',
            'Unterkiefer nicht vollständig eingeschlossen; kein Ammer-/Bodensee-Endemit',
            q('char-ammer-bodensee',
                'Stammt der Fisch aus dem Ammersee und sind die Flossen hyalin-weiß gerandet?',
                'Ammersee-Endemit mit hyalin-weißen Flossenrändern',
                'Bodensee-Endemit mit bräunlichen bis rötlichen Flossen ohne weiße Ränder',
                leaf('Salvelinus evasus'), leaf('Salvelinus profundus')),
            q('char-jaw-length', 'Reicht der Kiefer weit hinter das Auge?',
                'Kiefer reicht weit hinter das Auge',
                'Kiefer reicht nur kurz hinter das Auge',
                leaf('Salvelinus fontinalis'), leaf('Salvelinus umbla')))),
    q('salmon-tail-spots', 'Trägt die Schwanzflosse viele schwarze Punkte?',
        'viele schwarze Punkte auf der Schwanzflosse',
        'keine oder nur wenige schwarze Punkte auf der Schwanzflosse',
        leaf('Oncorhynchus mykiss'), q('salmo-mouth-tail',
            'Reicht die Maulspalte höchstens bis unter die Augenmitte und ist die Schwanzflosse stärker eingebuchtet?',
            'kürzere Maulspalte, schlanker Schwanzstiel und stärker eingebuchtete Schwanzflosse',
            'längere Maulspalte, dickerer Schwanzstiel und fast gerade Schwanzflosse',
            leaf('Salmo salar'), leaf('Salmo trutta'))));
const coregonidae = q('coregon-mouth-upturned', 'Ist das Maul oberständig?',
    'oberständiges Maul', 'endständiges oder unterständiges Maul',
    q('coregon-albula-combination',
        'Laicht der Fisch im Herbst oder frühen Winter und hat 76–88 Seitenlinienschuppen?',
        'Herbst-/Frühwinterlaicher mit 76–88 Seitenlinienschuppen',
        'andere Kombination aus Laichzeit, Schuppen und Körpermaßen',
        leaf('Coregonus albula'), q('coregon-lakes-scales',
            'Hat der Fisch 72–82 Seitenlinienschuppen und eine Kopfweite von 7,1–8,3 % der Standardlänge?',
            '72–82 Seitenlinienschuppen und Kopfweite 7,1–8,3 % der Standardlänge',
            '69–77 Seitenlinienschuppen und Kopfweite 8,2–9,7 % der Standardlänge',
            leaf('Coregonus lucinensis'), leaf('Coregonus fontanae'))),
    q('coregon-bodensee', 'Ist die Art im Bodensee endemisch?',
        'endemisch im Bodensee', 'kein Bodensee-Endemit',
        q('coregon-sandfelchen-rakers',
            'Sind 18–27 Kiemenreusendornen vorhanden?',
            '18–27 Kiemenreusendornen', 'mehr als 29 Kiemenreusendornen',
            leaf('Coregonus arenicolus'), q('coregon-peled-rakers',
                'Sind normalerweise mehr als 49 Kiemenreusendornen vorhanden?',
                'normalerweise mehr als 49 Kiemenreusendornen',
                'normalerweise weniger als 49 Kiemenreusendornen',
                leaf('Coregonus peled'), q('coregon-bodensee-color',
                    'Sind es 29–46 Kiemenreusendornen, mit blauem Rücken und grauen bis schwarzen Flossen?',
                    '29–46 Kiemenreusendornen, blauer Rücken, graue bis schwarze Flossen',
                    '31–49 Kiemenreusendornen, brauner Rücken, helle bis rötliche Flossen',
                    leaf('Coregonus wartmanni'),
                    leaf('Coregonus macrophthalmus')))), q('coregon-ammersee',
            'Stammt die Art aus dem Ammersee und hat 21–24 Kiemenreusendornen?',
            'Ammersee-Endemit mit 21–24 Kiemenreusendornen',
            'andere Verbreitung oder Reusendornenzahl',
            leaf('Coregonus bavaricus'), q('coregon-chiemsee',
                'Stammt die Art aus dem Chiemsee und hat 26–28 Kiemenreusendornen?',
                'Chiemsee-Endemit mit 26–28 Kiemenreusendornen',
                'andere Verbreitung oder Reusendornenzahl',
                leaf('Coregonus hoferi'), q('coregon-holsatus',
                    'Stammt die Art aus dem Drewitzer See, hat 22–27 Kiemenreusendornen und keine verlängerte Schnauze?',
                    'Drewitzer See, 22–27 Kiemenreusendornen, Schnauze kaum verlängert',
                    'andere Kombination aus Vorkommen, Reusendornen und Schnauze',
                    leaf('Coregonus holsatus'), q('coregon-maraena-snout',
                        'Ist die Schnauze lang und nasenartig und das Maul unterständig?',
                        'lange nasenartige Schnauze und unterständiges Maul',
                        'Schnauze nicht nasenartig', leaf('Coregonus maraena'),
                        q('coregon-final-rakers',
                            'Sind 21–32 Kiemenreusendornen vorhanden?',
                            '21–32 Kiemenreusendornen',
                            '30–45 Kiemenreusendornen',
                            leaf('Coregonus widegreni'),
                            leaf('Coregonus maraenoides'))))))));
const gasterosteidae = q('stickleback-spine-count',
    'Stehen sieben bis elf freie Stacheln vor der Rückenflosse?',
    'sieben bis elf freie Stacheln vor der Rückenflosse',
    'zwei bis drei freie Stacheln vor der Rückenflosse',
    leaf('Pungitius pungitius'), leaf('Gasterosteus aculeatus'));
const cottidae = q('sculpin-nasal-groove',
    'Ist zwischen den Nasenöffnungen eine Querfurche vorhanden?',
    'Querfurche zwischen den Nasenöffnungen',
    'keine Querfurche zwischen den Nasenöffnungen', leaf('Cottus microstomus'),
    q('sculpin-prickling',
        'Fühlt sich die Haut durch feine rückgebildete Schuppen rau an?',
        'raue Haut durch feines „Prickling“',
        'kein oder nur unter den Brustflossen vorhandenes „Prickling“',
        leaf('Cottus perifretum'),
        q('sculpin-lateral-line', 'Ist die Seitenlinie unvollständig?',
            'unvollständige Seitenlinie', 'vollständige Seitenlinie',
            leaf('Alpinocottus poecilopus'), q('sculpin-dorsal-shape',
                'Ist die erste Rückenflosse niedrig und ihr Rand gerade bis leicht abgerundet?',
                'niedrige erste Rückenflosse mit geradem bis leicht gerundetem Rand',
                'erhöhte erste Rückenflosse mit rundem Rand',
                leaf('Cottus rhenanus'), leaf('Cottus gobio')))));
/*
const percidae = q('percid-dorsal-layout', 'Sind zwei fast vollständig getrennte Rückenflossen vorhanden?', 'zwei fast vollständig getrennte Rückenflossen', 'eine zusammenhängende, zweiteilige Rückenflosse', q('percid-dorsal-black-spot', 'Hat die erste Rückenflosse einen schwarzen Fleck?', 'schwarzer Fleck in der ersten Rückenflosse', 'kein schwarzer Fleck in der ersten Rückenflosse', leaf('Perca fluviatilis'), q('percid-mouth-position', 'Ist das Maul endständig?', 'endständiges Maul', 'unterständiges Maul', q('sander-canines', 'Sind große Eckzähne vorhanden?', 'große Eckzähne im Maul', 'keine großen Eckzähne', leaf('Sander lucioperca'), leaf('Sander volgensis')), q('zingel-dorsal-spines', 'Hat die erste Rückenflosse weniger als elf Stachelstrahlen?', 'weniger als elf Stachelstrahlen in der ersten Rückenflosse', 'mehr als zwölf Stachelstrahlen in der ersten Rückenflosse', leaf('Zingel streber'), leaf('Zingel zingel'))))), q('ruffe-side-stripes', 'Trägt die Seite etwa drei unterbrochene dunkle Streifen?', 'etwa drei unterbrochene dunkle Seitenstreifen', 'keine solchen Seitenstreifen', leaf('Gymnocephalus schraetser'), q('ruffe-neck-spots', 'Ist der Nacken flacher und sind viele kleine unregelmäßige Flecken vorhanden?', 'flacher Nacken und viele kleine unregelmäßige Flecken', 'steiler Nacken und wenige große Flecken', leaf('Gymnocephalus cernua'), q('ruffe-distribution', 'Stammt der Fisch aus dem Donaueinzugsgebiet?', 'Vorkommen im Donaueinzugsgebiet', 'Vorkommen im Ammersee', leaf('Gymnocephalus baloni'), leaf('Gymnocephalus ambriaelacus')))));
*/
const sanderTree = q('sander-canines', 'Sind große Eckzähne vorhanden?',
    'große Eckzähne im Maul', 'keine großen Eckzähne',
    leaf('Sander lucioperca'), leaf('Sander volgensis'));
const zingelTree = q('zingel-dorsal-spines',
    'Hat die erste Rückenflosse weniger als elf Stachelstrahlen?',
    'weniger als elf Stachelstrahlen in der ersten Rückenflosse',
    'mehr als zwölf Stachelstrahlen in der ersten Rückenflosse',
    leaf('Zingel streber'), leaf('Zingel zingel'));
const sanderAndZingel = q('percid-mouth-position', 'Ist das Maul endständig?',
    'endständiges Maul', 'unterständiges Maul', sanderTree, zingelTree);
const separatedDorsals = q('percid-dorsal-black-spot',
    'Hat die erste Rückenflosse einen schwarzen Fleck?',
    'schwarzer Fleck in der ersten Rückenflosse',
    'kein schwarzer Fleck in der ersten Rückenflosse',
    leaf('Perca fluviatilis'), sanderAndZingel);
const otherRuffes = q('ruffe-distribution',
    'Stammt der Fisch aus dem Donaueinzugsgebiet?',
    'Vorkommen im Donaueinzugsgebiet', 'Vorkommen im Ammersee',
    leaf('Gymnocephalus baloni'), leaf('Gymnocephalus ambriaelacus'));
const spottedRuffes = q('ruffe-neck-spots',
    'Ist der Nacken flacher und sind viele kleine unregelmäßige Flecken vorhanden?',
    'flacher Nacken und viele kleine unregelmäßige Flecken',
    'steiler Nacken und wenige große Flecken', leaf('Gymnocephalus cernua'),
    otherRuffes);
const ruffes = q('ruffe-side-stripes',
    'Trägt die Seite etwa drei unterbrochene dunkle Streifen?',
    'etwa drei unterbrochene dunkle Seitenstreifen',
    'keine solchen Seitenstreifen', leaf('Gymnocephalus schraetser'),
    spottedRuffes);
const percidae = q('percid-dorsal-layout',
    'Sind zwei fast vollständig getrennte Rückenflossen vorhanden?',
    'zwei fast vollständig getrennte Rückenflossen',
    'eine zusammenhängende, zweiteilige Rückenflosse', separatedDorsals,
    ruffes);
const centrarchidae = q('sunfish-body-dorsal',
    'Ist die Rückenflosse fast zweigeteilt, der Kopf groß und der Körper mäßig gestreckt?',
    'fast zweigeteilte Rückenflosse, großer Kopf, gestreckter Körper',
    'ungeteilte Rückenflosse, kurzer Kopf und hochrückiger Körper',
    leaf('Micropterus salmoides'), leaf('Lepomis gibbosus'));
const loaches = q('loach-side-pattern',
    'Besteht das Seitenmuster aus Punkten, Längsbereichen oder Längsstreifen?',
    'Punkte, Längsbereiche oder Längsstreifen an der Seite',
    'andersartiges, marmoriertes Seitenmuster', q('loach-lower-lip-lobes',
        'Hat die Unterlippe vier lange bartelähnliche Auswüchse?',
        'vier lange bartelähnliche Auswüchse an der Unterlippe',
        'null bis zwei kurze bartelähnliche Auswüchse an der Unterlippe',
        q('mud-loach-stripes',
            'Verlaufen ein breiter Augen-Schwanz-Streifen und ein schmalerer Streifen ab dem Kiemendeckel?',
            'breiter Augen-Schwanz-Streifen plus schmaler unterer Streifen',
            'diese Streifenkombination fehlt', leaf('Misgurnus fossilis'),
            q('mud-loach-tail-spot',
                'Ist oben an der Schwanzflossenbasis normalerweise ein schwarzer Punkt vorhanden?',
                'schwarzer Punkt an oberer Schwanzflossenbasis; lamina circularis rund',
                'schwarzer Punkt normalerweise fehlend; lamina circularis zapfenförmig',
                q('mud-loach-proportions',
                    'Ist der Schwanzstiel 1,3–1,4-mal so lang wie der Abstand zwischen After- und Schwanzflossenansatz?',
                    'Schwanzstiel- und Flossenabstände entsprechend dem Ostasiatischen Schlammpeitzger',
                    'Schwanzstiel- und Flossenabstände entsprechend dem Nordchinesischen Schlammpeitzger',
                    leaf('Misgurnus anguillicaudatus'),
                    leaf('Misgurnus bipartitus')),
                leaf('Paramisgurnus dabryanus'))),
        q('spined-loach-pattern-groups',
            'Sind ein dorsaler und vier seitliche Längsbereiche ausgebildet?',
            'ein dorsaler und vier seitliche Längsbereiche',
            'andersartiges Seitenmuster', q('cobitis-tail-points',
                'Sind zwei schwarze Punkte an der Basis der Schwanzflosse vorhanden?',
                'zwei schwarze Punkte an der Schwanzflossenbasis',
                'keine zwei schwarzen Punkte an der Schwanzflossenbasis',
                leaf('Cobitis bilineata'), q('cobitis-tail-spot-size',
                    'Ist der schwarze Punkt an der Schwanzflosse meist mindestens so groß wie das Auge?',
                    'Schwanzflossenpunkt meist mindestens augengroß',
                    'Schwanzflossenpunkt mitunter kleiner als die Pupille',
                    leaf('Cobitis elongatoides'), leaf('Cobitis taenia'))),
            q('sabanejewia-pigment',
                'Fehlt schwarze Pigmentierung zwischen den seitlichen Flecken?',
                'keine schwarze Pigmentierung zwischen den Seitenflecken',
                'meist schwarze Pigmentierung zwischen den Seitenflecken',
                leaf('Sabanejewia balcanica'), leaf('Sabanejewia baltica')))),
    leaf('Barbatula barbatula'));
const cyprinidae = q('carp-two-barbel-pairs',
    'Sind zwei Bartelpaare vorhanden?', 'zwei Bartelpaare', 'keine Barteln',
    q('carp-dorsal-rays',
        'Hat die Rückenflosse 15–20 verzweigte Flossenstrahlen?',
        '15–20 verzweigte Rückenflossenstrahlen',
        'etwa 8½ verzweigte Rückenflossenstrahlen', leaf('Cyprinus carpio'),
        leaf('Barbus barbus')), q('carassius-crucian-shape',
        'Ist die Rückenflosse konvex und das Bauchfell weißlich?',
        'konvexe Rückenflosse, schwach gesägter letzter einfacher Strahl und weißliches Bauchfell',
        'gerade bis konkave Rückenflosse, kräftiger gesägter Strahl und schwärzliches Bauchfell',
        leaf('Carassius carassius'),
        leaf('Carassius auratus', 'Carassius gibelio',
            'Carassius langsdorfii')));
const gobionidae = q('gudgeon-barbel-mouth',
    'Ist ein Bartelpaar vorhanden und das Maul unterständig?',
    'ein Bartelpaar und unterständiges Maul',
    'keine Barteln und oberständiges Maul', q('gudgeon-tail-depth',
        'Beträgt die Tiefe des Schwanzstiels etwa das 2,6- bis 4,2-Fache seiner Länge?',
        'relativ tiefer Schwanzstiel', 'relativ schlanker Schwanzstiel',
        q('romanogobio-scale-ridges',
            'Sind Epithelkämme auf den dorsalen Schuppen vorhanden?',
            'Epithelkämme auf dorsalen Schuppen',
            'keine Epithelkämme auf dorsalen Schuppen',
            leaf('Romanogobio uranoscopus'), q('romanogobio-region',
                'Stammt der Fisch aus Rhein, Elbe oder Oder und liegt der After eher nahe der Bauchflossenbasis?',
                'Rhein-, Elbe- oder Odergebiet; After eher nahe der Bauchflossenbasis',
                'Donaueinzugsgebiet; After eher mittig',
                leaf('Romanogobio belingi'), leaf('Romanogobio vladykovi'))),
        leaf('Gobio gobio')), leaf('Pseudorasbora parva'));
const xenocyprididae = q('xenocyprid-scale-count',
    'Sind 40–45 Seitenlinienschuppen vorhanden?',
    '40–45 große Seitenlinienschuppen', '91–124 kleine Seitenlinienschuppen',
    leaf('Ctenopharyngodon idella'), q('xenocyprid-pectoral-keel',
        'Reichen die Brustflossen hinter den Bauchflossenansatz und ist die vordere Bauchkante abgerundet?',
        'lange Brustflossen und abgerundete vordere Bauchkante',
        'kürzere Brustflossen und kielförmige vordere Bauchkante',
        leaf('Hypophthalmichthys nobilis'),
        leaf('Hypophthalmichthys molitrix')));
const leuciscidae = q('leuciscid-wavy-line',
    'Ist die Seitenlinie vollständig und auffällig gewellt?',
    'vollständige, auffällig gewellte Seitenlinie',
    'gerade, leicht gebogene, unvollständige oder fehlende Seitenlinie',
    leaf('Pelecus cultratus'), q('leuciscid-nase-mouth',
        'Ist das Maul gerade, die Unterlippe scharfkantig verhornt und die Schnauze nasenartig verlängert?',
        'gerades Maul, scharfkantig verhornte Unterlippe und nasenartige Schnauze',
        'diese Maul- und Schnauzenkombination fehlt',
        leaf('Chondrostoma nasus'), q('leuciscid-belly-keel',
            'Ist die Bauchkante zwischen Bauch- und Afterflosse kielförmig und meist schuppenlos?',
            'kielförmige, meist schuppenlose hintere Bauchkante',
            'abgerundete oder vollständig beschuppte hintere Bauchkante',
            q('leuciscid-anal-rays-low',
                'Hat die Afterflosse 11–23½ verzweigte Flossenstrahlen?',
                '11–23½ verzweigte Afterflossenstrahlen',
                '23–48½ verzweigte Afterflossenstrahlen',
                q('leuciscid-lateral-line-incomplete',
                    'Ist die Seitenlinie unvollständig?',
                    'unvollständige Seitenlinie', 'vollständige Seitenlinie',
                    leaf('Leucaspius delineatus'), q('leuciscid-asp-jaw',
                        'Ist ein Höcker auf dem Unterkiefer vorhanden und reicht die Maulspalte bis unter das Auge?',
                        'Unterkieferhöcker und weit bis unter das Auge reichende Maulspalte',
                        'kein Unterkieferhöcker und kürzere Maulspalte',
                        leaf('Leuciscus aspius'), q('leuciscid-vimba-snout',
                            'Ist ein dunkler nasenartiger Fortsatz auf der Schnauze vorhanden?',
                            'dunkler nasenartiger Schnauzenfortsatz',
                            'kein dunkler nasenartiger Schnauzenfortsatz',
                            leaf('Vimba vimba'), q('leuciscid-schneider-color',
                                'Ist die Seitenlinie schwarz pigmentiert, ein dunkler Seitenstreifen vorhanden und sind Flossenansätze rötlich?',
                                'schwarz pigmentierte Seitenlinie, dunkler Seitenstreifen und rötliche Flossenansätze',
                                'diese Pigment- und Flossenkombination fehlt',
                                leaf('Alburnoides bipunctatus'),
                                q('leuciscid-blicca-shape',
                                    'Ist der Fisch hochrückig, mit orange-rötlichen Flossenansätzen und 19–23 Afterflossenstrahlen?',
                                    'hochrückig, orange-rötliche Flossenansätze, 19–23 Afterflossenstrahlen',
                                    'andere Kombination aus Körperform, Flossenfarbe und Strahlenzahl',
                                    leaf('Blicca bjoerkna'),
                                    q('leuciscid-alburnus-rays',
                                        'Hat die Afterflosse 17–20½ verzweigte Flossenstrahlen?',
                                        '17–20½ verzweigte Afterflossenstrahlen',
                                        '15–17½ verzweigte Afterflossenstrahlen',
                                        leaf('Alburnus alburnus'),
                                        leaf('Alburnus mento'))))))),
                q('leuciscid-long-anal',
                    'Hat die Afterflosse 23–30½ verzweigte Strahlen und ist das Maul vorstülpbar?',
                    '23–30½ verzweigte Afterflossenstrahlen und vorstülpbares Maul',
                    '33–48½ verzweigte Afterflossenstrahlen und nicht vorstülpbares Maul',
                    leaf('Abramis brama'), q('leuciscid-ballerus-mouth',
                        'Ist das Maul endständig bis leicht oberständig?',
                        'endständiges bis leicht oberständiges Maul',
                        'leicht unterständiges Maul', leaf('Ballerus ballerus'),
                        leaf('Ballerus sapa')))),
            q('leuciscid-upturned-mouth', 'Ist das Maul oberständig?',
                'oberständiges Maul', 'endständiges oder unterständiges Maul',
                leaf('Scardinius erythrophthalmus'), q('leuciscid-anal-shape',
                    'Ist der Rand der Afterflosse konvex bis gerade?',
                    'konvexer bis gerader Afterflossenrand',
                    'konkaver Afterflossenrand', q('leuciscid-dorsal-serration',
                        'Ist der letzte einfache Rückenflossenstrahl deutlich länger und gesägt?',
                        'verlängerter, gesägter letzter einfacher Rückenflossenstrahl',
                        'letzter einfacher Rückenflossenstrahl etwa so lang wie der erste gegabelte',
                        leaf('Pimephales promelas'),
                        q('leuciscid-small-scales-dorsal',
                            'Sind die Schuppen klein und beginnt die Rückenflosse weit hinter dem Bauchflossenursprung?',
                            'kleine Schuppen und weit hinten beginnende Rückenflosse',
                            'große Schuppen und Rückenflosse über oder knapp hinter den Bauchflossen',
                            leaf('Phoxinus csikii', 'Phoxinus marsilii',
                                'Phoxinus morella', 'Phoxinus phoxinus'),
                            leaf('Squalius cephalus'))),
                    q('leuciscid-orange-line',
                        'Enthält die Seitenlinie orange Pigmente und ist meist ein deutlicher Mittelstreifen vorhanden?',
                        'orange Pigmente an der Seitenlinie und meist deutlicher Mittelstreifen',
                        'keine orange Pigmentierung; Mittelstreifen fehlt oder ist blass',
                        leaf('Telestes souffia'), q('leuciscid-perlfisch-shape',
                            'Ist der Körper langgestreckt, fast rund im Querschnitt und trägt 62–67 Seitenlinienschuppen?',
                            'langgestreckter, fast runder Körper mit 62–67 Seitenlinienschuppen',
                            'meist hochrückiger, seitlich abgeflachter Körper mit 41–60 Seitenlinienschuppen',
                            leaf('Rutilus meidingeri'),
                            q('leuciscid-final-mouth',
                                'Ist das Maul endständig?', 'endständiges Maul',
                                'leicht unterständiges Maul',
                                q('leuciscid-roach-ide-scales',
                                    'Sind 41–46 Seitenlinienschuppen vorhanden?',
                                    '41–46 Seitenlinienschuppen',
                                    '55–62 Seitenlinienschuppen',
                                    leaf('Rutilus rutilus'),
                                    leaf('Leuciscus idus')),
                                q('leuciscid-dace-virgo-rays',
                                    'Hat die Afterflosse 8–10½ verzweigte Strahlen?',
                                    '8–10½ verzweigte Afterflossenstrahlen',
                                    '11–12½ verzweigte Afterflossenstrahlen',
                                    leaf('Leuciscus leuciscus'),
                                    leaf('Rutilus virgo'))))))))));

const speciesTrees = {
  Petromyzontidae: petromyzontidae,
  Acipenseridae: acipenseridae,
  Alosidae: alosidae,
  Ictaluridae: ictaluridae,
  Salmonidae: salmonidae,
  Coregonidae: coregonidae,
  Gasterosteidae: gasterosteidae,
  Oxudercidae: oxudercidae,
  Gobiidae: gobiidae,
  Cottidae: cottidae,
  Percidae: percidae,
  Centrarchidae: centrarchidae,
  Cyprinidae: cyprinidae,
  Gobionidae: gobionidae,
  Xenocyprididae: xenocyprididae,
  Leuciscidae: leuciscidae
};
const familyTree = (family) => speciesTrees[family] ?? leaf(
    families[family].map(([scientificName]) => scientificName));
const schmerlenTree = loaches;

const node28 = q('family-eye-position',
    'Liegen die Augen unterhalb oder in der Mitte des Kopfes und wirken sie relativ klein?',
    'tief oder mittig liegende, relativ kleine Augen',
    'mittig oder hoch liegende, relativ große Augen',
    familyTree('Xenocyprididae'), familyTree('Leuciscidae'));
const node27 = q('family-tail-band',
    'Ist ein bläulich-graues Längsband auf dem Schwanzstiel vorhanden?',
    'bläulich-graues Längsband auf dem Schwanzstiel',
    'kein bläulich-graues Längsband auf dem Schwanzstiel',
    familyTree('Acheilognathidae'), node28);
const node26 = q('family-tench-combination',
    'Hat der Fisch 96–115 Seitenlinienschuppen, eine goldgrüne Färbung und einen hochrückigen Körper?',
    '96–115 Seitenlinienschuppen, goldgrüne Färbung und hochrückiger Körper',
    '39–44 Seitenlinienschuppen, braungraue Färbung und langgestreckter Körper',
    familyTree('Tincidae'), familyTree('Gobionidae'));
const node25 = q('family-one-barbel-pair',
    'Ist genau ein Bartelpaar vorhanden?', 'genau ein Bartelpaar',
    'keine Barteln', node26, node27);
const node24 = q('family-cyprinid-barbels-rays',
    'Sind zwei Bartelpaare vorhanden oder passen die Flossenstrahlen zur Karpfenfisch-Kombination?',
    'zwei Bartelpaare oder charakteristische Karpfenfisch-Flossenstrahlen',
    'höchstens ein Bartelpaar und andere Flossenstrahlen',
    familyTree('Cyprinidae'), node25);
const node23 = q('family-six-barbels',
    'Sind sechs oder mehr Barteln vorhanden?', 'sechs oder mehr Barteln',
    'null bis vier Barteln', schmerlenTree, node24);
const node22 = q('family-umbra-fin-layout',
    'Stehen die Bauchflossen mittig, die Rückenflosse über der Afterflosse und ist die Schwanzflosse konvex?',
    'mittige Bauchflossen, Rückenflosse über Afterflosse, konvexe Schwanzflosse',
    'diese Flossenanordnung fehlt', familyTree('Umbridae'), node23);
const node21 = q('family-pike-mouth',
    'Ist das Maul lang und entenschnabelförmig?',
    'langes entenschnabelförmiges Maul', 'anders geformtes Maul',
    familyTree('Esocidae'), node22);
const node20 = q('family-long-barbels',
    'Reichen Barteln bis hinter den Brustflossenansatz?',
    'sehr lange, bis hinter den Brustflossenansatz reichende Barteln',
    'Barteln fehlen oder sind kürzer als der Kopf', familyTree('Siluridae'),
    node21);
const node19 = q('family-anal-spines',
    'Hat die Afterflosse ein bis zwei Stachelstrahlen?',
    'ein bis zwei Stachelstrahlen in der Afterflosse',
    'drei bis vier Stachelstrahlen in der Afterflosse', familyTree('Percidae'),
    familyTree('Centrarchidae'));
const node18 = q('family-first-dorsal-spines',
    'Fehlen der ersten Rückenflosse Stachelstrahlen?',
    'erste Rückenflosse ohne Stachelstrahlen',
    'erste Rückenflosse mit Stachelstrahlen', familyTree('Odontobutidae'),
    node19);
const node17 = q('family-scales-present', 'Sind deutlich Schuppen vorhanden?',
    'Schuppen vorhanden', 'Schuppen fehlen', node18, familyTree('Cottidae'));
const node16 = q('family-chin-barbel',
    'Ist eine einzelne kinnständige Bartel vorhanden?',
    'einzelne kinnständige Bartel', 'keine kinnständige Bartel',
    familyTree('Lotidae'), node17);
const node15 = q('family-two-dorsals',
    'Ist die Rückenflosse zweiteilig oder sind zwei vollständig getrennte Rückenflossen vorhanden?',
    'zweiteilige oder zwei getrennte Rückenflossen',
    'eine einzelne Rückenflosse', node16, node20);
const node14 = q('family-flatfish',
    'Ist der Körper asymmetrisch abgeflacht und liegen beide Augen auf einer Seite?',
    'asymmetrisch abgeflachter Körper mit beiden Augen auf einer Seite',
    'nicht asymmetrisch abgeflachter Körper', familyTree('Pleuronectidae'),
    node15);
const node13 = q('family-free-dorsal-spines',
    'Stehen einzelne freie Stacheln vor der Rückenflosse?',
    'freie Einzelstacheln vor der Rückenflosse',
    'keine freien Einzelstacheln vor der Rückenflosse',
    familyTree('Gasterosteidae'), node14);
const node12 = q('family-salmon-pattern',
    'Ist an den Seiten ein auffälliges Punkt-, Fleck- oder Streifenmuster vorhanden?',
    'auffälliges seitliches Punkt-, Fleck- oder Streifenmuster',
    'kein auffälliges seitliches Muster', familyTree('Salmonidae'),
    familyTree('Coregonidae'));
const node11 = q('family-lateral-line-complete',
    'Ist die Seitenlinie unvollständig?', 'unvollständige Seitenlinie',
    'vollständige Seitenlinie', familyTree('Osmeridae'), node12);
const node10 = q('family-large-dorsal',
    'Ist die Rückenflosse länger als der Kopf?',
    'sehr große, kopflange Rückenflosse',
    'Rückenflosse nicht länger als der Kopf', familyTree('Thymallidae'),
    node11);
const node9 = q('family-catfish-color',
    'Sind Rücken und Seiten dunkel gefärbt?',
    'dunkel gefärbter Rücken und dunkle Seiten',
    'hellbrauner Körper mit länglichen braunen Flecken',
    familyTree('Ictaluridae'), familyTree('Bagridae'));
const node8 = q('family-adipose-barbels', 'Sind Barteln vorhanden?',
    'Barteln vorhanden', 'keine Barteln', node9, node10);
const node7 = q('family-adipose-fin', 'Ist eine Fettflosse vorhanden?',
    'Fettflosse vorhanden', 'keine Fettflosse', node8, node13);
const node6 = q('family-goby-dorsal-rays',
    'Hat die zweite Rückenflosse 8–10½ verzweigte Strahlen und ragen die Nasenöffnungen nie hervor?',
    '8–10½ verzweigte Strahlen und nicht hervorstehende Nasenöffnungen',
    'mehr Rückenflossenstrahlen oder röhrenförmig hervorstehende Nasenöffnungen',
    familyTree('Oxudercidae'), familyTree('Gobiidae'));
const node5 = q('family-pelvic-suction',
    'Sind die Bauchflossen zu einem Saugorgan verwachsen?',
    'Bauchflossen zu einem Saugorgan verwachsen',
    'Bauchflossen voneinander getrennt', node6, familyTree('Alosidae'));
const node4 = q('family-line-pelvics',
    'Fehlt die Seitenlinie und sind die Bauchflossen entweder verwachsen oder getrennt?',
    'Seitenlinie fehlt; Bauchflossen können verwachsen oder getrennt sein',
    'Seitenlinie zumindest teilweise vorhanden; Bauchflossen immer getrennt',
    node5, node7);
const node3 = q('family-fins-fused',
    'Sind Rücken-, Schwanz- und Afterflosse zu einem Flossensaum verwachsen?',
    'Rücken-, Schwanz- und Afterflosse verwachsen',
    'Flossen nicht zu einem Saum verwachsen', familyTree('Anguillidae'), node4);
const node2 = q('family-heterocercal-tail',
    'Ist die Schwanzflosse heterocerk, also mit deutlich verlängertem oberen Lappen?',
    'heterocerke Schwanzflosse', 'homocerke oder protocerke Schwanzflosse',
    familyTree('Acipenseridae'), node3);
const root = q('family-gill-cover',
    'Ist ein geschlossener Kiemendeckel vorhanden?',
    'geschlossener Kiemendeckel vorhanden',
    'kein Kiemendeckel; mehrere einzelne Kiemenöffnungen', node2,
    familyTree('Petromyzontidae'));

const allSpecies = Object.entries(families).flatMap(
    ([family, entries]) => entries.map(
        ([scientificName, name]) => ({family, scientificName, name})));
const speciesByName = new Map(
    allSpecies.map((entry) => [entry.scientificName, entry]));
const speciesIn = (node) => node.species ?? [...speciesIn(node.yes),
  ...speciesIn(node.no)];
const treeSpecies = speciesIn(root);
if (allSpecies.length !== 119 || new Set(treeSpecies).size !== 119
    || treeSpecies.some((name) => !speciesByName.has(name))) {
  throw new Error(
      `GfI-Baum deckt nicht exakt 119 Arten ab (${allSpecies.length}/${new Set(
          treeSpecies).size}).`);
}

const questions = [];
const pathBySpecies = new Map(
    allSpecies.map((entry) => [entry.scientificName, []]));

function compile(node, path = []) {
  if (node.species) {
    for (const scientificName of node.species) {
      pathBySpecies.set(scientificName,
          path);
    }
    return;
  }
  const scope = speciesIn(node);
  const yesSpecies = speciesIn(node.yes);
  questions.push({
    id: `q-${node.id}`,
    text: node.text,
    feature: node.id,
    appliesToFishIds: scope,
    yesDescription: node.yesDescription,
    noDescription: node.noDescription,
    sourceRefs: [{sourceId: 'gfi-key-2025', locator: node.locator}]
  });
  compile(node.yes, [...path,
    {feature: node.id, value: true, description: node.yesDescription}]);
  compile(node.no, [...path,
    {feature: node.id, value: false, description: node.noDescription}]);
}

compile(root);

const oldDetails = new Map(JSON.parse(
    readFileSync(new URL('../src/data/fish-details.json', import.meta.url),
        'utf8')).map((entry) => [entry.fishId, entry]));
const idFor = (scientificName) => legacyIds[scientificName]
    ?? scientificName.toLowerCase().replaceAll(' ', '-').replace(/[^a-z0-9-]/g,
        '');
const fish = allSpecies.map((entry) => {
  const path = pathBySpecies.get(entry.scientificName);
  const values = new Map(path.map((step) => [step.feature, step.value]));
  return {
    id: idFor(entry.scientificName),
    name: entry.name,
    scientificName: entry.scientificName,
    features: Object.fromEntries(questions.map((question) => [question.feature,
      values.get(question.feature) ?? false])),
    sourceRefs: [occurrenceReference, {
      sourceId: 'gfi-key-2025',
      locator: 'S. 3, Tabelle 1; Artenschlüssel S. 11–32'
    }],
  };
});
const idByScientificName = new Map(
    fish.map((entry) => [entry.scientificName, entry.id]));
for (const question of
    questions) {
  question.appliesToFishIds = question.appliesToFishIds.map(
      (name) => idByScientificName.get(name));
}

const ambiguityNotes = new Map([
  ['Alosa alosa', 'Nach dem GfI-Schlüssel ist die Anzahl der Kiemenreusendornen das einzige sichere Merkmal zur Unterscheidung von Maifisch (Alosa alosa) und Finte (Alosa fallax). Gezählt werden die Kiemenreusendornen am ersten Kiemenbogen. Die Anzahl schwarzer Flecken auf der Körperseite ist dagegen variabel und eignet sich nicht zur sicheren Trennung (Taillebois et al. 2020).'],
  ['Alosa fallax', 'Nach dem GfI-Schlüssel ist die Anzahl der Kiemenreusendornen das einzige sichere Merkmal zur Unterscheidung von Maifisch (Alosa alosa) und Finte (Alosa fallax). Gezählt werden die Kiemenreusendornen am ersten Kiemenbogen. Die Anzahl schwarzer Flecken auf der Körperseite ist dagegen variabel und eignet sich nicht zur sicheren Trennung (Taillebois et al. 2020).'],
]);

const details = allSpecies.map((entry) => {
  const id = idFor(entry.scientificName);
  const existing = oldDetails.get(id);
  const path = pathBySpecies.get(entry.scientificName);
  let detail;
  if (entry.scientificName === 'Salmo trutta') {
    detail = {
      fishId: id,
      description: 'Die Atlantische Forelle umfasst wandernde Meer- und Seeforellen ebenso wie standorttreue Bachforellen. Färbung und Zeichnung sind entsprechend variabel; für den Schlüssel sind vor allem Maulspalte, Schwanzstiel und Schwanzflosse entscheidend.',
      characteristics: path.slice(-6).map((step) => step.description),
    };
  } else {
    detail = existing ?? {
      fishId: id,
      description: `${entry.name} (${entry.scientificName}) gehört zur Familie ${entry.family} (${familyNames[entry.family]}). Der GfI-Schlüssel grenzt die Art mit der folgenden Kombination diagnostischer Merkmale ein.`,
      characteristics: path.slice(-6).map((step) => step.description),
    };
  }

  const ambiguityNote = ambiguityNotes.get(entry.scientificName);
  return ambiguityNote ? {...detail, ambiguityNote} : detail;
});

writeFileSync(new URL('../src/data/fish.json', import.meta.url),
    `${JSON.stringify(fish, null, 2)}\n`);
writeFileSync(new URL('../src/data/questions.json', import.meta.url),
    `${JSON.stringify(questions, null, 2)}\n`);
writeFileSync(new URL('../src/data/fish-details.json', import.meta.url),
    `${JSON.stringify(details, null, 2)}\n`);
console.log(
    `${fish.length} GfI-Arten, ${questions.length} binäre Schlüsselmerkmale und ${details.length} Artbeschreibungen erzeugt.`);
