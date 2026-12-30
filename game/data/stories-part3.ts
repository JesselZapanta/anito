import type { StorySeed } from "./types";

/**
 * ANITO — Story library, Part 3 (Act VII, stories s109–s119).
 *
 * "The Unwritten Names": after the dawn of s108 the keepers discover that
 * eleven old beings of the islands — bosses previously met only in Endless
 * Mode — were never given their own tale. Each story in this act visits one of
 * them, learns what the community remembers of it, and gives it a proper
 * ending instead of simply slaying it. The act closes the loop on every boss in
 * the bestiary.
 */
export const STORIES_3: StorySeed[] = [
  /* ================================================================== */
  /*  ACT VII — THE UNWRITTEN NAMES (s109–s119)                          */
  /* ================================================================== */
  {
    id: "s109",
    index: 109,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Ogre of the Isneg Hills", tl: "Ang Higante ng mga Burol ng Isneg" },
    regionId: "region2",
    culturalGroup: "Isneg",
    difficulty: 4,
    mapId: "gubat",
    bossId: "burikay",
    duration: 105,
    introL: {
      en: "After the last dawn, the lantern fleet returns home — but a strange report reaches the Cagayan Valley: campfires in the Isneg hills were scattered in the night, and river-amber beads left where a huge bare footprint pressed into the loam. It is Burikay, the old ogre of the upland forests, and no tale ever gave him an ending.",
      tl: "Matapos ang huling liwayway, pauwi na ang pulutong ng mga lampara — ngunit may kakaibang balitang dumarating sa Lambak ng Cagayan: nagkalat ang mga siga sa mga burol ng Isneg isang gabi, at may mga kuwintas na amber ng ilog na naiwan sa pinagpisil ng malaking yapak. Si Burikay iyon, ang matandang higante ng kagubatan, at kailanman ay walang kuwentong nagbigay sa kanya ng wakas.",
    },
    narrativeL: {
      en: "The Isneg families of the uplands between Abra and Apayao still warn their children about Burikay, the rough-skinned giant of the old clearings, and the songs remember him as a devourer of travellers. Yet the night before, the logging camp on the ridge was not eaten — it was scattered, its cooking fires kicked apart and a heavy trail of footprints circling the tents before heading back to the trees. The eldest hunter reads the sign: the ogre is not hunting. He is walking the same paths he has always walked, looking for the camp of people who used to sing his story around the fire. When nobody sang, he grew restless and began pulling the world apart to be noticed.",
    },
    threatL: {
      en: "If the ridge camps stay broken and frightened, the giants' restlessness will drive every creature of the forest down into the barrios before the week is out.",
    },
    charactersL: {
      en: "Mang Dalisay, the eldest Isneg hunter who still remembers the honor verse, and Lilay, his granddaughter, who keeps the camp's fire going.",
    },
    locationL: {
      en: "The old clearings and forest ridges of the Isneg uplands, Cagayan Valley / Abra–Apayao border.",
    },
    objectivesL: [
      { en: "Relight the three scattered camp fires along the ridge so travellers can find their way in the dark." },
      { en: "Follow the amber-bead trail and the huge tracks through the old clearings." },
      { en: "Face Burikay without fleeing, and sing the honor verse that gives him a name again." },
    ],
    encounters: [
      { enemyId: "annani", count: 4, kind: "pack" },
      { enemyId: "palasekan", count: 3, kind: "pack", labelL: { en: "Palasekan shadows slipping out of the ferns" } },
      { enemyId: "managbatu", count: 3, kind: "pack" },
      { enemyId: "lampong", count: 2, kind: "pack" },
    ],
    rewards: { gold: 440 },
    endingL: {
      en: "At the old tree line the hero stops running and answers the giant's roar with the honor verse of the Isneg hunters, singing his name and the name of every camp he once watched over. Burikay lowers his great fists, turns over a handful of river-amber beads, and lays them on the trail like an apology. The fires of the ridge burn steadily again and the barrio children take back the dusk. Behind them, a huge shape watches the camp from the shadows, and for the first time it looks like a guardian, not a monster.",
      tl: "Sa dating hangganan ng puno, tumigil ang bayani sa pagtakbo at sinagot ang ungol ng higante ng bulong-puri ng mga mangangaso ng Isneg, binibigkas ang kanyang pangalan at ang pangalan ng bawat kampong minsang binantayan niya. Ibinaba ni Burikay ang kanyang mga kamao, dinampot ang isang dakot ng amber ng ilog, at inilagay ang mga ito sa landas na parang paghingi ng tawad. Muling nagningas ang mga siga sa burol at nakuha ng mga bata ang dapit-hapon. Sa likod nila, isang malaking anino ang nagmamasid sa kampo, at sa unang pagkakataon ay parang tagapagbantay na ito, hindi halimaw.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s108",
    heroLineL: { en: "An ogre only stays a monster while nobody remembers his song.", tl: "Halimaw lang ang isang higante hangga't walang naaalalang awit para sa kanya." },
  },
  {
    id: "s110",
    index: 110,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Handsome Stranger of the Ifugao Woods", tl: "Ang Guwapong Estranyero sa Gubat ng Ifugao" },
    regionId: "car",
    culturalGroup: "Ifugao",
    difficulty: 4,
    mapId: "bundok",
    bossId: "inlablabbuut",
    duration: 110,
    introL: {
      en: "A charming young man has been helping the rice-terrace villages of Ifugao shoe their carabaos and mend their bolo handles — and one by one, children have followed his warm laugh up toward the farthest woods. An old weaver knows the name the stranger hides: Inlablabbuut, the ogre who becomes a handsome youth to win trust, then swells into his true size.",
      tl: "Isang kaakit-akit na binata ang tumutulong sa mga baryo ng hagdan-hagdang palayan ng Ifugao sa pagpapaheras ng kalabaw at pag-aayos ng puluhan ng itak — at isa-isa, sumusunod ang mga bata sa kanyang mainit na tawa paakyat sa kaloob-looban ng gubat. Alam ng matandang manghahabi ang itinatagong pangalan ng estranyero: si Inlablabbuut, ang higanteng nagiging guwapong binata upang makahakot ng tiwala, saka lumalakas at lumalaki hanggang sa tunay nitong anyo.",
    },
    narrativeL: {
      en: "Above the terraces, the mountain air smells of woodsmoke and cold iron. A forge has appeared where no forge stood a month ago, and its owner is everywhere at once: carrying a child on his shoulders in the morning, hauling a carabao out of the mud by noon. The laughter coming from the forge-pipe is too loud, as if something inside it is trying not to be heard. The children who went up the trail have not come home, and the young smith swears he saw none of them. The weaver says Inlablabbuut always keeps what he takes in the pipe of his forge until the village forgets to fear him. The only way to break his charm is to name him aloud — and to mean it.",
    },
    threatL: {
      en: "The longer Inlablabbuut is treated as a friendly stranger, the more children disappear into the bellows-pipe, and the forge-fires climb the terraces toward the rice.",
    },
    charactersL: {
      en: "Nanay Ubbeng, the weaver who remembers the old warnings, and the missing children whose voices drift from the forge smoke.",
    },
    locationL: {
      en: "The high terraces and farthest woods of Ifugao, Cordillera Administrative Region.",
    },
    objectivesL: [
      { en: "Spread word through the terraces and gather the villagers' old iron charms before dusk." },
      { en: "Follow the forge smoke past the last terrace without losing the path in the warm air." },
      { en: "Name Inlablabbuut for what he is and make him release the children from his forge-pipe." },
    ],
    encounters: [
      { enemyId: "anito", count: 3, kind: "pack" },
      { enemyId: "bulul_guardian", count: 3, kind: "pack" },
      { enemyId: "pinading", count: 2, kind: "pack" },
      { enemyId: "kalanget", count: 3, kind: "pack" },
    ],
    rewards: { gold: 450 },
    endingL: {
      en: "At the forge, the hero speaks his true name and the children, hidden in the dark pipe, shout it back together; a name spoken by many cannot be worn as a mask. Inlablabbuut shudders, shrinks back to the size of the kind young smith from the morning, and then fades into the heat of the coals. The children tumble out coughing and laughing, the forge door hangs empty in the trees, and the weavers add a new verse to the loom-song: look past a fair face, and ask what name stands behind it.",
      tl: "Sa harap ng pandayan, binigkas ng bayani ang tunay niyang pangalan at sabay-sabay itong isinisigaw ng mga batang nakakubli sa madilim na tubo; ang pangalang binibigkas ng marami ay hindi maitatago bilang maskara. Nayanig si Inlablabbuut, lumiit pabalik sa anyo ng mabait na binata mula sa umaga, at naglahong parang usok sa baga. Naglabasan ang mga batang umuubo at tumatawa, naiwang nakabitin ang pinto ng pandayan sa mga puno, at dinagdagan ng mga manghahabi ng bagong talata ang awit: tingnan ang loob ng magandang mukha, at itanong kung anong pangalan ang nakasilong dito.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s109",
    heroLineL: { en: "A fair face is only a doorway. Ask who is standing behind it.", tl: "Pinto lamang ang magandang mukha. Itanong kung sino ang nakatayo sa likod nito." },
  },
  {
    id: "s111",
    index: 111,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Sky-Serpent of Laguna de Bay", tl: "Ang Ahas ng Langit sa Lawa ng Bay" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    difficulty: 4,
    mapId: "dagat",
    bossId: "laho",
    duration: 115,
    introL: {
      en: "No eclipse is due for weeks, yet a shadow keeps sliding across Laguna de Bay in the middle of the afternoon — wide as a river, long as a storm. The lakeshore elders know the old Tagalog word for the moment the moon is swallowed: laho, the sky-dragon. One of them has woken, and it is drinking the daylight.",
      tl: "Wala pang inaasahang eklipse sa loob ng ilang linggo, ngunit may anino na dumadaan-daan sa Lawa ng Bay sa katirikan ng hapon — kasinglapad ng ilog, kasinghaba ng bagyo. Alam ng matatanda sa dalampasigan ang lumang salitang Tagalog para sa sandaling nilalamon ang buwan: laho, ang dragon ng langit. Isa nito ang nagising, at iniinom nito ang liwanag ng maghapon.",
    },
    narrativeL: {
      en: "Along the lakeshore, fisherfolk pull their boats up early because the water has turned the color of a violet bruise. In the old sayings, an eclipse was the moon being swallowed by the laho, a sky-dragon older than the church bells; some tellers even make it a rival of Bakunawa. The creature above the lake is not biting down on the sun — it is testing the daylight, curling and uncurling around it like a cat around a candle. Lamps and gongs make it wince; every lantern the villagers light drives its coil a little higher. The hero has until the sun touches the west mountains to teach the sky-serpent that daylight is not its to eat.",
    },
    threatL: {
      en: "If the laho closes its coils around the sun, the lake country will be plunged into an unpredicted night, and every creature that hunts in the dark will wake hungry.",
    },
    charactersL: {
      en: "Mang Tino, a lake fisherman who first saw the violet shadow on the water, and Aling Sela, a lamp-maker whose wicks burn with mountain herbs.",
    },
    locationL: {
      en: "The shore and open water of Laguna de Bay, CALABARZON.",
    },
    objectivesL: [
      { en: "Keep the lakeshore lamps and gongs sounding as the sky darkens." },
      { en: "Cross the bruised water and drive the shade from the fishing fleets." },
      { en: "Face the laho in its own sky and make it release the daylight without wounding the old dragon." },
    ],
    encounters: [
      { enemyId: "lambana", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "impakto", count: 3, kind: "pack" },
      { enemyId: "anggitay", count: 3, kind: "pack" },
    ],
    rewards: { gold: 460 },
    endingL: {
      en: "The hero raises a lake-lamp in one hand and a gong in the other, and the shore answers with every bell, pot, and bamboo clapper it owns. The laho's coils tighten — then pause. It is not a devil, only an old name for the fear of a dark noon; and fear, answered with light and noise, lets go. Its jaws open, the sun slips free in a single gold stroke across the lake, and the sky-dragon thins into an evening cloud. Mang Tino rows out at sunset and finds a violet scale floating on the water, darkening when he holds it to the moon.",
      tl: "Itinaas ng bayani ang lampara ng lawa sa isang kamay at ang agung sa kabila, at sumagot ang dalampasigan ng lahat ng kampana, palayok, at kawayang pantimbre. Kumabog ang mga likaw ng laho — saka tumigil. Hindi siya demonyo, lumang pangalan lamang siya ng takot sa madilim na tanghali; at ang takot, kapag sinagot ng liwanag at ingay, ay bumabitag. Bumukas ang panga nito, nakawala ang araw sa isang gintong hagod sa lawa, at naging ulap ng dapit-hapon ang ahas ng langit. Sumagwan si Mang Tino pagsapit ng takipsilim at may nakita siyang kulay-ubeng isda na lumulutang; dumidilim ito kapag itinaas sa buwan.",
    },
    references: [
      "Blumentritt, F. (1895). Diccionario Mitológico de Filipinas (Aswang Project trans., 2021).",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s110",
    heroLineL: { en: "A shadow is only a question the light has not answered yet.", tl: "Tanong lamang ang anino na hindi pa nasasagot ng liwanag." },
  },
  {
    id: "s112",
    index: 112,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Giant Octopus of the Calamianes", tl: "Ang Higanteng Pugita ng Calamianes" },
    regionId: "mimaropa",
    culturalGroup: "Tagbanwa",
    difficulty: 4,
    mapId: "dagat",
    bossId: "tekbeken",
    duration: 115,
    introL: {
      en: "In the Calamian Islands, the Tagbanwa watch the sea for more than weather. Three fishing boats came home with empty nets and a story none of them tells the same way: ink clouds as wide as a cove, and eight arms long enough to pull a banca under. The tekbeken has surfaced, the old people say — a sign that something in the community is broken.",
      tl: "Sa mga Pulo ng Calamian, hindi lang panahon ang binabantayan ng mga Tagbanwa sa dagat. Tatlong bangkang pangisda ang umuwing walang huli at may kuwentong hindi pareho ang pagkakasalaysay: ulap ng tinta na kasinlaki ng silungan, at walong galamay na kayang hilahin ang banca pailalim. Umehag ang tekbeken, sabi ng matatanda — tanda na may sirang dapat ayusin sa pamayanan.",
    },
    narrativeL: {
      en: "The sheltered coves of the Calamianes are normally the color of pale jade, but this morning one cove has gone black from edge to edge. In Tagbanwa accounts the tekbeken is a giant octopus that shows itself when a grave taboo has been broken or someone lies under a spell; its coming is a call to mend the community, not simply a beast to be killed. The day before, a boat crew cut through a protected coral sanctuary after a bet, and one of the elders has not slept since. The hero must find out whose promise was broken, carry the offering to the water properly, and only then meet the eight arms in the dark.",
    },
    threatL: {
      en: "The ink is spreading cove by cove, and the longer the broken taboo goes unconfessed the more little boats will be dragged under.",
    },
    charactersL: {
      en: "Kuya Maldito, the boatman who knows what his crew did in the sanctuary, and Aling Tanang, the Tagbanwa elder who keeps the list of offerings owed to the sea.",
    },
    locationL: {
      en: "The coves and coral shallows of the Calamian Islands, northern Palawan, MIMAROPA.",
    },
    objectivesL: [
      { en: "Learn from the elder what taboo was broken and gather the right offering." },
      { en: "Steer the reef-side channels through the ink clouds without losing the shallows." },
      { en: "Face the tekbeken at the sanctuary's edge so the debt can be settled and the cove cleared." },
    ],
    encounters: [
      { enemyId: "biangonan", count: 4, kind: "pack" },
      { enemyId: "ragit_ragit", count: 4, kind: "pack" },
      { enemyId: "kagkag", count: 3, kind: "pack" },
      { enemyId: "bulaw", count: 3, kind: "pack" },
      { enemyId: "labang", count: 2, kind: "pack" },
    ],
    rewards: { gold: 470 },
    endingL: {
      en: "At the edge of the coral sanctuary the hero holds up the offering while Kuya Maldito, standing in the bow of his banca, confesses what the crew did and promises to guard the reef for a season. The ink thins like breath leaving a bellows. Two enormous eyes rise from the black water, consider the boat, and then the tekbeken lets go of the cove; one polished beak drifts up beside the banca as a token that the debt is closed. By noon the water is jade again, and the elder adds a new line to the list: some debts are paid by telling the truth out loud.",
      tl: "Sa gilid ng pinag-iingatan na bahura, itinaas ng bayani ang handog habang si Kuya Maldito, nakatayo sa dulong-babâ ng banca, ay inamin ang ginawa ng tripulante at nangakong babantayan ang bahura sa loob ng isang panahon. Pumayat ang tinta na parang hininga ng pandayan. Umahon ang dalawang higanteng mata mula sa itim na tubig, tiningnan ang banca, at saka binitiwan ng tekbeken ang silungan; isang kinis na tuka ang lumutang sa tabi ng banca bilang tandang bayad na ang utang. Pagsapit ng tanghali ay berde-jade na muli ang tubig, at dinagdagan ng matanda ang listahan: may mga utang na binabayaran sa pagsasabi ng totoo nang malakas.",
    },
    references: [
      "Fox, R. B. (1982). Religion and Society Among the Tagbanuas of Palawan Island. National Museum.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s111",
    heroLineL: { en: "The sea does not ask who to blame. It asks what will be mended.", tl: "Hindi nagtatanong ang dagat kung sino ang sisisihin. Nagtatanong ito kung ano ang aayusin." },
  },
  {
    id: "s113",
    index: 113,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Great Serpent of the Negros Sea", tl: "Ang Dakilang Ahas ng Dagat ng Negros" },
    regionId: "region6",
    culturalGroup: "Negrense / Hiligaynon",
    difficulty: 5,
    mapId: "dagat",
    bossId: "mameleu",
    duration: 135,
    introL: {
      en: "Off the coast of Negros the sea has gone flat as a mirror — no wave, no wind, no bird. The old fishers say that is the sign of the mameleu, the great sea serpent said to be as large as a carabao with a length beyond any sounding line. Its eyes and teeth are feared, but it rises only far from shore, and only when the sea has been forgotten.",
      tl: "Sa baybayin ng Negros, naging kasing-kinis ng salamin ang dagat — walang alon, walang hangin, walang ibon. Sabi ng matatandang mangingisda, iyon ang tanda ng mameleu, ang dakilang ahas-dagat na kasinlaki ng kalabaw at hindi kayang sukatín ng pabentâ. Kinatatakutan ang mga mata at ngipin nito, ngunit sa malayong laot lang ito lumilitaw, at kapag nakalimutan na ang dagat.",
    },
    narrativeL: {
      en: "The bancas rock gently in the slack water as if the whole Visayan Sea were holding its breath. Negrense storytelling remembers the mameleu as an enormous serpent of the deep, counted among the great sea-beasts of the islands. The fishers know why it has come: for three seasons the boats have kept the first catch for the market instead of returning a share to the water, and the old courtesy has been quietly dropped. Out past the reef, a ridge of dark back breaks the mirror of the surface, longer than any boat, and a whirlpool wake begins to turn. The hero must sail out with the banca crews, give back what was owed, and face the serpent long enough to show the sea that the people still remember it.",
    },
    threatL: {
      en: "If the mameleu's whirlpool reaches the fleets, the bancas will be dragged down one by one — and the creatures that ride its wake are already circling.",
    },
    charactersL: {
      en: "Tatay Ambo, the oldest banca captain on the coast, and Nene Pacing, who sells the morning catch and knows which boats kept the old custom.",
    },
    locationL: {
      en: "The calm waters far off the coast of Negros, Western Visayas.",
    },
    objectivesL: [
      { en: "Gather the banca crews and prepare the first-catch offering that was neglected." },
      { en: "Sail through the reef passages, keeping the boats steady as the wake starts to turn." },
      { en: "Face the mameleu beyond the reef and return the offering to the deep." },
    ],
    encounters: [
      { enemyId: "siyokoy", count: 3, kind: "pack" },
      { enemyId: "maranhig", count: 2, kind: "pack" },
      { enemyId: "aswang_ibon", count: 3, kind: "pack" },
      { enemyId: "manggagaway", count: 2, kind: "pack" },
      { enemyId: "bentohangin", count: 3, kind: "pack" },
    ],
    rewards: { gold: 560 },
    endingL: {
      en: "Beyond the reef the hero lifts the first-catch basket high and pours it into the dark water as the old crews once did every morning. The whirlpool slows. A mountain of coils rises beside the fleet, and the mameleu's great eye studies the offering for a long, still moment; then the serpent inclines its head, as if greeting an old neighbour, and slides beneath the surface. The mirror breaks into ordinary waves and the wind returns. A single fathom-deep scale floats up beside the flagship banca — the old people say it calms storm water for whoever keeps it.",
      tl: "Sa kabila ng bahura, itinaas ng bayani ang buslo ng unang huli at ibinuhos ito sa madilim na tubig na parang ginagawa ng matatandang tripulante tuwing umaga. Bumagal ang puyo. Umahon ang isang bundok ng likaw sa tabi ng pulutong, at pinagmasdan ng malaking mata ng mameleu ang handog sa mahabang tahimik na sandali; saka iniyuko ng ahas ang ulo, parang bumabati sa dating kapitbahay, at bumulusok sa ilalim. Nabasag ang salamin sa ordinaryong alon at bumalik ang hangin. Isang kasinlalim na kaliskis ang lumutang sa tabi ng punong banca — sabi ng matatanda, pinapatahimik nito ang alon ng bagyo para sa sinumang mag-iingat nito.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
    ],
    requires: "s112",
    heroLineL: { en: "The sea keeps every courtesy you give it — and every one you forget.", tl: "Tumatandaan ng dagat ang bawat paggalang na ibinibigay mo — at bawat nakalimutan mo." },
  },
  {
    id: "s114",
    index: 114,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Whistling Giant of Iloilo", tl: "Ang Sumisipol na Higante ng Iloilo" },
    regionId: "region6",
    culturalGroup: "Hiligaynon",
    difficulty: 4,
    mapId: "baryo",
    bossId: "mantiw",
    duration: 105,
    introL: {
      en: "At dusk in the Iloilo fields, a clear sweet whistle drifts down from the buri palms. The farmhands pretend not to hear it and leave a little tuba at the foot of the tallest tree. Then a child answers the whistle — and follows it out past the last fence.",
      tl: "Sa dapit-hapon sa mga bukid ng Iloilo, may malinaw at matamis na sipol na bumababa mula sa mga puno ng buri. Nagkukunwari ang mga magsasaka na hindi nila ito naririnig at nag-iiwan ng kaunting tuba sa paanan ng pinakamataas na puno. Saka sumagot ang isang bata sa sipol — at sumunod ito hanggang sa kabila ng huling bakod.",
    },
    narrativeL: {
      en: "The mantiw of Iloilo and the nearby provinces are giants said to stand more than thirty feet tall, roaming the fields or leaning against coconut and buri palms while whistling a tune so clear it seems to come from the sky itself. Whether they mean harm is debated: those who answer respectfully are said to pass unharmed, though a whistle that goes unanswered or is mocked can lead a walker far from home. Tonight the whistle is low and patient, like someone waiting to be greeted. The hero must walk out through the fields, learn the proper reply, and meet the towering figure by the palms without showing fear — or contempt.",
    },
    threatL: {
      en: "A child alone in the fields at dusk, a giant with nothing better to do than whistle, and the aswang that always follow the smell of an answered call.",
    },
    charactersL: {
      en: "Tatay Gusting, who has left tuba at the palm for thirty years, and Botoy, the child who answered the whistle.",
    },
    locationL: {
      en: "The farm fields and buri palms outside a barrio in Iloilo, Western Visayas.",
    },
    objectivesL: [
      { en: "Prepare the respectful offering — tuba, rice, and a song — instead of a weapon." },
      { en: "Cross the dusk fields, following the whistle without letting it pull you off your feet." },
      { en: "Meet the mantiw by the buri palms and answer its tune properly." },
    ],
    encounters: [
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "ungo", count: 3, kind: "pack" },
      { enemyId: "aswang_aso", count: 3, kind: "pack" },
      { enemyId: "siyam_siyam", count: 3, kind: "pack" },
    ],
    rewards: { gold: 445 },
    endingL: {
      en: "Under the tallest buri palm the mantiw is exactly as the stories say: a figure so tall its head is lost among the fronds, whistling one long note and holding out a hand to a small figure who is not afraid. The hero answers with the song of the fields and the offering of tuba and rice. The giant takes the cup with two fingers, whistles once more in thanks, and sets Botoy gently back on the path. When the hero turns around, only the palm is there, swaying; a whistle-shaped seedpod lies at its roots, warm to the touch.",
      tl: "Sa ilalim ng pinakamataas na puno ng buri, ang mantiw ay eksaktong tulad ng sabi ng kuwento: isang pigurang napakataas na nawawala ang ulo sa mga dahon, sumisipol ng isang mahabang nota, at nakalahad ang kamay sa isang maliit na pigurang walang takot. Sinagot ito ng bayani ng awit ng bukirin at ng handog na tuba at bigas. Kinuha ng higante ang kopa sa dalawang daliri, muling sumipol bilang pasasalamat, at marahang ibinaba si Botoy sa landas. Nang lumingon ang bayani, puno na lamang ng buri ang naroon, humihiwang; may hugis-sipol na buto na nakalatag sa paanan nito, mainit-init sa kamay.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Serag, S. S. C. The Remnants of the Great Ilonggo Nation. Rex Book Store.",
    ],
    requires: "s113",
    heroLineL: { en: "Some giants only want to know that the fields still remember them.", tl: "May mga higanteng nais lamang malaman na naaalala pa sila ng bukirin." },
  },
  {
    id: "s115",
    index: 115,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Laughing Giant of Zamboanga", tl: "Ang Tumatawang Higante ng Zamboanga" },
    regionId: "region9",
    culturalGroup: "Zamboangueño / Subanen",
    difficulty: 4,
    mapId: "gubat",
    bossId: "talahiang",
    duration: 110,
    introL: {
      en: "Three timber crews have walked the same Zamboanga jungle trail this week and ended up back where they started, laughing nervously at the sound of deep laughter somewhere above the leaves. The talahiang — the twelve-foot giant of the tall trees — has decided that nobody passes until they learn to say hello.",
      tl: "Tatlong pangkat ng namumutol ng kahoy ang dumaan sa iisang landas sa gubat ng Zamboanga ngayong linggo at nauwi sa pinanggalingan, kinikilig sa kaba sa naririnig na malalim na tawa sa itaas ng mga dahon. Nagpasya ang talahiang — ang labindalawang talampakang higante ng matataas na puno — na walang makaaalis hangga't hindi natututong bumati.",
    },
    narrativeL: {
      en: "The Zamboanga jungle swallows sound. Compass needles drift, the sun hides behind a green ceiling, and every time the crew thinks they have found the main trail a fresh peal of laughter rolls down from the canopy. In the stories the talahiang lives in the great trees and makes travellers lose their way for the pleasure of watching them stumble; it is told in Chavacano and in Visayan-influenced versions along the peninsula. But the laughter never sounds cruel — it sounds like a gatekeeper who has been alone too long. The old trail-finders carried a knotted vine as a calling card, and they always greeted the trees before stepping under them. The hero has to keep a steady heading, find the laughing giant, and become the first visitor in years to pass the test politely.",
    },
    threatL: {
      en: "Lost travellers wander deeper each night, and the creatures that live in the untracked parts of the jungle grow bolder around them.",
    },
    charactersL: {
      en: "Aling Nena, a Subanen herb-gatherer who still ties trail knots, and Dodong, the youngest crew member who has not stopped laughing since he came back.",
    },
    locationL: {
      en: "The tall-tree jungle of the Zamboanga Peninsula, Zamboanga Peninsula region.",
    },
    objectivesL: [
      { en: "Tie vine markers at the trailhead so the way back stays visible." },
      { en: "Follow the laughter through the shifting paths without losing your bearing." },
      { en: "Face the talahiang in the canopy and ask, politely, for the path home." },
    ],
    encounters: [
      { enemyId: "gimokud", count: 4, kind: "pack" },
      { enemyId: "balbal", count: 4, kind: "pack", labelL: { en: "Balbal circling on the canopy wind" } },
      { enemyId: "lutao", count: 3, kind: "pack" },
      { enemyId: "thallon", count: 2, kind: "pack" },
    ],
    rewards: { gold: 455 },
    endingL: {
      en: "High in the canopy the laughter stops, and a giant with bark-brown skin peers down from the branches. The hero greets it by name and explains, politely, that the timber crews are only trying to get home before dark. The talahiang studies the vine markers, then ties a knot of its own on a low branch — a signpost the whole jungle will obey. The paths straighten, the sun finds the trail again, and the crew walks out whistling. The giant's laughter follows them to the tree line, and for once it sounds like a goodbye instead of a trick.",
      tl: "Sa tuktok ng mga puno, tumigil ang tawa, at isang higanteng balat-puno ang nanungkit mula sa mga sanga. Binati ito ng bayani sa pangalan at mahinahong ipinaliwanag na pauwi lamang ang mga tripulante bago dumilim. Tiningnan ng talahiang ang mga buhol sa baging, saka nagbuhol rin ito sa mababang sanga — pangpalatandaan na susundin ng buong gubat. Tumaid ang mga landas, natagpuan muli ng araw ang daan, at lumabas ang tripulanteng sumisipol. Sumunod ang tawa ng higante hanggang sa hangganan ng puno, at sa unang pagkakataon ay parang paalam ito, hindi patibong.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s114",
    heroLineL: { en: "Laugh back, but greet first. The forest keeps score of manners.", tl: "Tumawa ka man, magbati muna. Tinitimbang ng gubat ang ugali." },
  },
  {
    id: "s116",
    index: 116,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Seven-Headed Bird of Mount Gurayu", tl: "Ang Pitong-Ulong Ibon ng Gurayu" },
    regionId: "region12",
    culturalGroup: "Maguindanaon",
    difficulty: 5,
    mapId: "bundok",
    bossId: "gurayu_bird",
    duration: 140,
    introL: {
      en: "The Maguindanaon epic of Indarapatra and Sulayman names four monsters that wasted Mindanao: Kurita, Tarabusaw, Pah — and the seven-headed bird of Mount Gurayu. Sulayman overcame the bird, the epic says, but it never tells how the last head was laid to rest. This morning, smoke is rising from Mount Gurayu again.",
      tl: "Sinasabi ng epikong Maguindanaon na Indarapatra at Sulayman ang apat na halimaw na nanalanta sa Mindanao: si Kurita, si Tarabusaw, si Pah — at ang pitong-ulong ibon ng Bundok Gurayu. Natalo raw ni Sulayman ang ibon, ngunit hindi sinasabi ng epiko kung paano ipinahinga ang huling ulo. Ngayong umaga, may usok na namumula muli mula sa Bundok Gurayu.",
    },
    narrativeL: {
      en: "Mount Gurayu stands above the southern plains with its crest wrapped in a smoke that is too straight, too steady, to be a farmer's clearing burn. The epic says the seven-headed bird lived there and wasted the surrounding country before Sulayman set out against it after the others; some retellings do not even give it a name. What the epic leaves out is that a creature with seven heads can lose six and still be six times angry. The hero climbs through ash-colored grass where every flame has a small mouth-shaped glow in it, finds the bird wheeling overhead with its heads moving in patterns — some breathing fire, some watching, some calling — and remembers the old chant that names each head in turn, so that the last one can finally close its eyes.",
    },
    threatL: {
      en: "With every head that falls the others grow more frantic, and the fire it scatters is spreading down Gurayu's slopes toward the villages.",
    },
    charactersL: {
      en: "Bai Intan, a Maguindanaon chant-keeper who knows the epic's verse, and Datu Mantil, who lit a fire on the forbidden slope to prove the old story wrong.",
    },
    locationL: {
      en: "The slopes and crest of Mount Gurayu, SOCCSKSARGEN.",
    },
    objectivesL: [
      { en: "Contain the slope fires and climb through the ash grass toward the crest." },
      { en: "Read the bird's shifting seven-head attack pattern and silence each head in turn." },
      { en: "Recite the epic verse for the last head so the bird can finally be given its rest." },
    ],
    encounters: [
      { enemyId: "muhen", count: 5, kind: "pack" },
      { enemyId: "saitan", count: 4, kind: "pack" },
      { enemyId: "arimaonga", count: 2, kind: "pack" },
      { enemyId: "garuda", count: 2, kind: "pack" },
    ],
    rewards: { gold: 590 },
    endingL: {
      en: "At the top of Gurayu the hero recites the Indarapatra and Sulayman verse, naming each head as it comes down — the first, the second, the third — until the seven-fold cry thins to a single voice. The last head does not lunge. It bows, as if it had been waiting a very long time to hear its part of the story, and then the bird is gone in a rush of wings that puts out the last fire on the slope. On the black stone where it perched lies one fire-blackened feather. The water in the next valley tastes clean again, and Bai Intan adds the missing ending to the chant.",
      tl: "Sa tuktok ng Gurayu, binibigkas ng bayani ang talata nina Indarapatra at Sulayman, pinapangalanan ang bawat ulong bumababa — ang una, ang ikalawa, ang ikatlo — hanggang sa mapayat ang pitong-ulong sigaw tungo sa iisang tinig. Hindi sumugod ang huling ulo. Yumuko ito, na para bang matagal na itong naghihintay na marinig ang sarili nitong bahagi ng kuwento, saka naglaho ang ibon sa isang dagundong ng pakpak na pumawi sa huling apoy sa libis. Sa itim na batong pinagtayuan nito ay may isang ibong itim sa uling na balahibo. Malinis na muli ang tubig sa susunod na lambak, at idinugtong ni Bai Intan ang nawawalang wakas sa awit.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2001). Philippine Folk Literature: The Epics. University of the Philippines Press.",
    ],
    requires: "s115",
    heroLineL: { en: "Every monster in the old epics was waiting for someone to finish the verse.", tl: "Bawat halimaw sa lumang epiko ay naghihintay lamang ng magtatapos ng talata." },
  },
  {
    id: "s117",
    index: 117,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Spirit of the Untravelled Jungle", tl: "Ang Espiritu ng Hindi Tinatahak na Gubat" },
    regionId: "caraga",
    culturalGroup: "Agusan Manobo",
    difficulty: 4,
    mapId: "gubat",
    bossId: "tame",
    duration: 110,
    introL: {
      en: "In the Agusan backwoods, a Manobo boy chased a hornbill off the trail for one heartbeat too long. When he looked up, the path was gone and the mist had closed behind him like a door. The old people say the tame — the gigantic spirit of the untravelled jungle — is the one who closes it.",
      tl: "Sa kasukalan ng Agusan, hinabol ng isang batang Manobo ang isang kalaw nang isang tibok lang ang sobra. Nang tumingala ito, wala na ang landas at parang pinto na bumukod ang hamog sa likod niya. Sabi ng matatanda, ang tame — ang higanteng espiritu ng hindi tinatahak na gubat — ang nagsasara nito.",
    },
    narrativeL: {
      en: "Garvan's old account calls the tame a gigantic spirit of the untravelled Agusan jungle who leads wanderers astray, and Manobo families treat it as one of the most dangerous beings of the deep forest — not because it hunts, but because it keeps what leaves the path. The boy's mother has not stopped calling his name since dawn, and her voice comes back from the trees from the wrong direction every time. The jungle here has no landmarks the hero recognizes: the same fern, the same fallen trunk, the same pale mist. The way through is not to fight the mist, the elders say, but to leave the little familiar things along the trail — beads, a pinch of rice, a whispered greeting — until the tame is curious enough to show itself.",
    },
    threatL: {
      en: "Night is coming to a jungle that hides every road, and the boy's trail of footprint and torn cloth will not survive the dark.",
    },
    charactersL: {
      en: "Ina Lita, the boy's mother, and Datu Ansig, who still leaves a pinch of rice and tobacco at the trailhead before any hunt.",
    },
    locationL: {
      en: "The deep Agusan jungle beyond the last trailhead, Caraga.",
    },
    objectivesL: [
      { en: "Leave familiar offerings along the trailhead so the forest knows the visitor comes respectfully." },
      { en: "Follow the boy's torn cloth markers through the mist-covered, repeating trees." },
      { en: "Face the tame in the clearing and ask it to open the way it closed." },
    ],
    encounters: [
      { enemyId: "dagau", count: 4, kind: "pack" },
      { enemyId: "dayamdam", count: 4, kind: "pack" },
      { enemyId: "bangkurugan", count: 3, kind: "pack" },
      { enemyId: "yumud", count: 3, kind: "pack" },
    ],
    rewards: { gold: 465 },
    endingL: {
      en: "In a clearing where the mist stands like a wall, the tame unfolds from the trees: tall as three houses, wrapped in vines that move with its breath. The hero does not raise a weapon. Instead they place the pinch of rice and tobacco at its feet and say the boy's name. The giant's eyes shift from the offering to the trailhead to the small shape hiding behind a fern — and then it simply steps aside. The mist rolls back like a curtain and the path is suddenly, impossibly short. The boy runs into his mother's arms, and the tame is nowhere to be seen; only the beads they left on the trail have been rearranged into an arrow pointing home.",
      tl: "Sa isang baklad na parang pader ang hamog, bumukadkad ang tame mula sa mga puno: kasintaas ng tatlong bahay, nababalot ng mga baging na gumagalaw sa kanyang hininga. Hindi nagtaas ng sandata ang bayani. Sa halip, inilapag niya ang dakot ng bigas at tabako sa paanan nito at binanggit ang pangalan ng bata. Ilipat-lipat ng higante ang tingin mula sa handog patungong simula ng landas at sa maliit na aninong nakakubli sa likod ng pako — saka basta na lamang tumabi. Umatras ang hamog na parang kurtina at biglang naging napakamaikli ng daan. Tumakbo ang bata patungo sa kanyang ina, at wala nang makita ang tame; tanging ang mga butil na iniwan sa landas ang inayos nito na naging palaso pauwi.",
    },
    references: [
      "Garvan, J. M. (1931). The Manobos of Mindanao. National Academy of Sciences.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s116",
    heroLineL: { en: "Carry something to give, or don't walk into the mist at all.", tl: "May dalang ibibigay, o huwag tumuloy sa hamog." },
  },
  {
    id: "s118",
    index: 118,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Bag-Bearer of Agusan", tl: "Ang Manggagay ng Agusan" },
    regionId: "caraga",
    culturalGroup: "Agusan Manobo",
    difficulty: 4,
    mapId: "gubat",
    bossId: "amakay",
    duration: 105,
    introL: {
      en: "At the edge of an Agusan clearing, three children walked ten steps past the last house to pick fallen mangoes. They did not come back. On the trail lie two brass clasps, and the brush is pressed flat where something enormous knelt to gather them up.",
      tl: "Sa gilid ng isang baklad sa Agusan, lumakad ang tatlong bata ng sampung hakbang mula sa huling bahay para mamulot ng nalaglag na mangga. Hindi na sila nakabalik. Sa landas ay may dalawang tansong clasp, at may mga halamang nadaganan sa pagluhod ng isang napakalaking bagay upang damputin sila.",
    },
    narrativeL: {
      en: "Agusanon Manobo families still tell of Amakay, the giant who picks people up and drops them into his bag, and who carries them off before anyone notices they are missing. The story keeps children close to the clearing and gives a shape to the dread of a child who simply vanishes between one breath and the next. The hero follows the trail of flattened grass and dropped brass — a clasp here, a sandal there, a faint fretful thumping from inside something oiled and leathery up ahead. The children are not hurt; they are cross, hungry, and extremely loud, which is the best thing that could have happened to them. The task is to catch the bag-bearer before he reaches the far side of the clearing, make him open the bag, and teach the village a way to keep its edge safe without living in fear of the trees.",
    },
    threatL: {
      en: "Amakay's route is heading for the deep Agusan forest where even the village elders would lose the trail, and every thump of his foot shakes the clearing.",
    },
    charactersL: {
      en: "Tatay Inggo, father of one of the missing children, and the three stubborn, noisy children inside the bag.",
    },
    locationL: {
      en: "The edge of an Agusan Manobo clearing and the adjacent forest, Caraga.",
    },
    objectivesL: [
      { en: "Keep the children still at home and track the trail of brass clasps and flattened brush." },
      { en: "Catch up to the bag-bearer before he crosses the clearing and reaches the deep forest." },
      { en: "Strike the giant's grip loose and free the children from the bag." },
    ],
    encounters: [
      { enemyId: "dagau", count: 3, kind: "pack" },
      { enemyId: "dayamdam", count: 3, kind: "pack" },
      { enemyId: "bangkurugan", count: 3, kind: "pack" },
      { enemyId: "yumud", count: 3, kind: "pack" },
    ],
    rewards: { gold: 470 },
    endingL: {
      en: "At the far edge of the clearing the hero catches the strap of the giant's bag and hauls it open in one motion. Three children tumble out in a heap of complaints — one lost a sandal, one is holding a mango, and all three are perfectly fine. Amakay blinks down at them, looks at the hero's steady stance, and decides that this particular bag is more trouble than it is worth. He lumbers back into the trees, leaving a brass clasp glinting in the grass. That evening the families hang a small brass bell at the edge of the clearing; from then on, children can hear where home is even when they stray a little too far.",
      tl: "Sa kabila ng baklad, nahablot ng bayani ang sintas ng supot ng higante at nabuksan ito sa isang galaw. Nagsilabasan ang tatlong bata na magkakasungkal na reklamo — isa ay nawalan ng sandalyas, isa ay may hawak na mangga, at lahat ay maayos naman. Kinurap ng Amakay ang mga bata, tiningnan ang matatag na tindig ng bayani, at napagpasyahang masyadong mahirap ang partikular na supot na ito. Naglakad-lakad pabalik ito sa kakahuyan, nag-iiwan ng tansong clasp na kumikislap sa damo. Nang gabing iyon ay nagsabit ang mga pamilya ng maliit na tansong kampanilya sa gilid ng baklad; mula noon, naririnig ng mga bata kung saan ang uwi kahit lumayo nang kaunti.",
    },
    references: [
      "Diaz, N. L. (2013). Notes on the Cosmology of Contemporary Agusanon Manobo in San Andres, Bunawan, Agusan del Sur. AghamTao, 22.",
    ],
    requires: "s117",
    heroLineL: { en: "Some bags are heavy with fear. Open them and it spills out laughing.", tl: "May mga supot na mabigat sa takot. Buksan mo at lalabas itong tumatawa." },
  },
  {
    id: "s119",
    index: 119,
    act: 7,
    actTitleL: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
    titleL: { en: "The Thunder-Step of the Maranao Woods", tl: "Ang Kulog na Yapak ng Gubat ng Maranao" },
    regionId: "barmm",
    culturalGroup: "Maranao",
    difficulty: 5,
    mapId: "gubat",
    bossId: "ta_awi",
    duration: 145,
    introL: {
      en: "The sky over the Maranao woods is clear, but a low drumming rolls out of the trees at dusk — steady as thunder walking on the earth. The old people do not wait to see it. In one story the ta-awi vowed to return for those who escaped it, and the ta-awi never forgets a vow.",
      tl: "Maaliwalas ang langit sa gubat ng Maranao, ngunit may mababang dagundong na umaalingawngaw mula sa mga puno sa dapit-hapon — parang kulog na naglalakad sa lupa. Hindi na naghintay ang matatanda na makita ito. Sa isang kuwento, nangako ang ta-awi na babalik siya para sa mga nakaligtas, at hindi nakakalimot ng pangako ang ta-awi.",
    },
    narrativeL: {
      en: "The Maranao tale warns that the ta-awi is heard long before it is seen: its approach sounds like thunder rolling out of the forest, and in the old story it vows to return and devour those who escaped it. Tonight the thunder-roll is following the road that runs along the trees, and the houses nearest the tree line are emptying into the village hall. The hero has seen how the other old beings were laid to rest — each with a tale, a name, and a promise kept. So the hero goes out to meet it, plants a bamboo boundary marker where the forest meets the road, and waits for the thunder-step to show itself in the lantern light. When it does, the hero answers its vow with a vow of their own: the edge of the woods will be guarded, respected, and remembered.",
    },
    threatL: {
      en: "The thunder-roll is speeding up as it nears the roadside houses, and the forest's own creatures scatter ahead of it through the village lanes.",
    },
    charactersL: {
      en: "Bai Noor, the village matriarch who remembers the ta-awi's story, and the families sheltering in the hall by lamplight.",
    },
    locationL: {
      en: "The forest edge and roadside houses near the Maranao woods, BARMM.",
    },
    objectivesL: [
      { en: "Help the roadside families move to the hall and keep the lanterns lit." },
      { en: "Plant the bamboo boundary marker where the trees meet the road." },
      { en: "Face the ta-awi at the boundary and answer its old vow with a new one." },
    ],
    encounters: [
      { enemyId: "sarimanok_shade", count: 4, kind: "pack" },
      { enemyId: "lagtaw", count: 3, kind: "pack" },
      { enemyId: "garuda", count: 2, kind: "pack" },
      { enemyId: "arimaonga", count: 2, kind: "pack" },
    ],
    rewards: { gold: 1300, gearRarity: 6 },
    endingL: {
      en: "The ta-awi comes out of the trees like a storm learning to walk, and the drumming stops the moment it sees the bamboo marker and the figure standing beside it. The hero does not flinch. They speak the old story aloud — the vow to return, the people who escaped, the fear that taught children to stay close to home — and then make a new vow on the community's behalf: that this edge will be guarded, the trees will be left their own hours, and its name will be told to every child. The ta-awi stands very still. Then it lifts one huge hand, sets it flat against the ground in something almost like a bow, and turns back into the dark. Above the road the clouds finally break into real rain, washing the dust off the bamboo. At sunrise the villagers find pale petals scattered along the boundary line — the last of the unwritten names has been given its tale, and the archipelago's long night is truly over.",
      tl: "Lumabas ang ta-awi mula sa mga puno na parang bagyong natutong maglakad, at tumigil ang dagundong nang makita nito ang kawayang palatandaan at ang pigurang nakatayo sa tabi nito. Hindi umurong ang bayani. Binanggit nito nang malakas ang lumang kuwento — ang pangakong babalik, ang mga taong nakaligtas, ang takot na nagturo sa mga bata na manatiling malapit sa tahanan — at saka gumawa ng bagong pangako sa ngalan ng pamayanan: babantayan ang gilid na ito, bibigyan ng sariling oras ang mga puno, at ipapasa ang pangalan nito sa bawat bata. Tumayo nang matagal ang ta-awi. Saka itinaas ang isang malaking kamay, inilapag ito nang patag sa lupa na parang yumuyuko, at bumaling pabalik sa dilim. Sa itaas ng kalsada ay pumutok din ang mga ulap sa tunay na ulan, na naghugas ng alikabok sa kawayan. Pagsapit ng pagsikat ng araw, may mapupusyaw na talulot na nakakalat sa linya ng hangganan — naibigay na ang kuwento sa huling pangalang hindi naisulat, at tunay nang natapos ang mahabang gabi ng kapuluan.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s118",
    heroLineL: { en: "A promise can close a door, or a promise can keep a boundary. Choose the kind that lasts.", tl: "May pangakong nagsasara ng pinto, may pangakong nagbabantay ng hangganan. Piliin mo ang pangakong tumatagal." },
  },
];
