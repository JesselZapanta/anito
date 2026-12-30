import type { StorySeed } from "./types";

/**
 * ANITO — Story library, Part 2 (Acts IV–VI, stories s055–s108).
 *
 * Story arcs threaded through these 54 stories:
 *  - The golden-collared Sarangay of Arayat gathers old agimats and harvest charms
 *    as the sky begins to fail (Act IV), returns them at Sinukuan's feast (Act VI),
 *    and lays its collar on the Visayan Sea at the last dawn (s108).
 *  - Bakunawa, the moon-eater, rises coil by coil in Act V during the long eclipse;
 *    the "Gabi ng Aswang" prophecy says the night creatures rule until dawn if the
 *    moon is swallowed. Act VI is the race of the keepers of light toward sunrise.
 *  - Guardians (Makiling, Sinukuan, Bernardo's echo, the Diwata of Kitanglad,
 *    Apo Sandawa, the Naga, the Tigbalang kings) are calmed and honored through
 *    trials, never truly slain.
 */
export const STORIES_2: StorySeed[] = [
  /* ================================================================== */
  /*  ACT IV — FIRE AND TIDE (s055–s072)                                 */
  /* ================================================================== */
  {
    id: "s055",
    index: 55,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Headless Reaper of Mount Arayat", tl: "Ang Pugot sa Paanan ng Arayat" },
    regionId: "region3",
    culturalGroup: "Kapampangan",
    difficulty: 3,
    mapId: "bundok",
    bossId: "pugot",
    duration: 95,
    introL: {
      en: "A headless shadow has been stalking the coconut groves below Mount Arayat, and the harvest charms of three barrios have vanished with it. The trail begins where a golden-collared sarangay was seen slipping into the cane.",
      tl: "Isang aninong walang ulo ang gumagala sa mga niyugan sa paanan ng Bundok Arayat, at kasama nitong nawala ang mga pang-ani ng tatlong baryo. Nagsisimula ang bakas sa kinitaang sarangay na may ginintuang kuwintas na pumasok sa tubuhan.",
    },
    narrativeL: {
      en: "In the Kapampangan foothills of Arayat, the last rice sheaves are tied to bamboo poles and blessed with salt and tuba before the harvest. Travelers coming down from Kitanglad bring word of a keeper's blessing and an eclipse omen in the sky, but here the night already feels too long. The carabaos of Barangay San Juan bellow at nothing, the coconut fronds smell of burnt sugar, and the sticky rice cakes left at the field chapel have been trampled by hooves too heavy for any carabao. Old women whisper that a Pugot — the headless one of Kapampangan storytelling — has come down from the mountain's groves, and that the golden collar of a great Sarangay was seen glinting on the trail just before each sighting.",
    },
    threatL: {
      en: "The Pugot's rampage is scattering the harvest and drawing night creatures to the smell of fear; if the groves are not quieted before cockcrow, the barrio will lose the year's rice and its nerve.",
    },
    charactersL: {
      en: "Aling Puring, a rice farmer who has worked Arayat's foothills since she was a girl, and Berto, a twelve-year-old carabao herder who saw the headless figure in the mango trees.",
    },
    locationL: {
      en: "Coconut groves and rice fields on the lower slopes of Mount Arayat, Arayat, Pampanga.",
    },
    objectivesL: [
      { en: "Gather the trampled harvest charms from the field chapel and the three barrio shrines." },
      { en: "Follow the Sarangay's hoofprints and the cold ash-trail into the mango grove." },
      { en: "Confront the Pugot without harming the grove, and calm it before the roosters crow." },
    ],
    encounters: [
      { enemyId: "sarangay", count: 3, kind: "pack", labelL: { en: "Sarangay outriders of the cane field" } },
      { enemyId: "bungisngis", count: 3, kind: "pack" },
      { enemyId: "tigmamanukan", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 2, kind: "pack" },
    ],
    rewards: { gold: 210 },
    endingL: {
      en: "At the first cockcrow the Pugot sinks to its knees among the mango roots and is gone with the morning mist, leaving the stolen sheaves stacked neatly at the chapel door. The barrio leaves a bowl of tuba and a plate of rice cakes at the grove's edge, and the people sleep easy for the first time in a week. On the ridge above, a great bull with a golden collar watches the sun rise, then turns north toward Abra.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Henson, M. A. (1950s–60s). Kapampangan folklore collections.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s037",
    heroLineL: { en: "Even the headless remember where the harvest bell was hung." },
  },
  {
    id: "s056",
    index: 56,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Ape in the Abra Cane Slopes", tl: "Ang Amomongo ng Abra" },
    regionId: "region1",
    culturalGroup: "Itneg / Tingguian",
    difficulty: 3,
    mapId: "bundok",
    bossId: "amomongo",
    duration: 90,
    introL: {
      en: "Goats and a carabao calf have been found clawed in the cane slopes of Abra, and the older weavers say the Amomongo has come down from the ridge. A trail of broken cane and a glint of gold leads toward its nest.",
      tl: "May mga kambing at isang bisirong kalabaw na nasugatan sa tubuhan ng Abra, at sabi ng matatandang manghahabi ay bumaba na ang Amomongo mula sa gulod. May bakas ng sirang tubo at kislap ng ginto na patungo sa pugad nito.",
    },
    narrativeL: {
      en: "High in the Abra highlands, Itneg weavers stretch their backstrap looms beside the trail, and the afternoon smells of tobacco, woodsmoke, and crushed cane. The goats that graze under Nanay Iska's loom have been nervous since the moon went strange, and this morning a calf was found trembling with long, curved claw-marks across its flank. Children report a tall, shaggy ape-shape moving through the canes, and near its tracks lies a scrap of golden cord that no village loom ever wove.",
    },
    threatL: {
      en: "The Amomongo is bold enough to raid the animal pens by dusk; left alone, it will drive the herders off the slopes and carry every charm it can find deeper into the forest.",
    },
    charactersL: {
      en: "Nanay Iska, an Itneg weaver whose loom stands beside the highland trail, and Lito, a boy herding goats who saw the ape-shape's nest of stolen charms.",
    },
    locationL: {
      en: "Cane fields and forest edge of the Abra highlands, upland Abra.",
    },
    objectivesL: [
      { en: "Recover the injured calf and the goats before nightfall." },
      { en: "Follow the broken cane and claw-marks to the old banyan at the forest edge." },
      { en: "Face the Amomongo at its nest and take back the stolen harvest charms." },
    ],
    encounters: [
      { enemyId: "kaibaan", count: 5, kind: "pack" },
      { enemyId: "alalia", count: 4, kind: "pack" },
      { enemyId: "kikik", count: 4, kind: "pack" },
      { enemyId: "batibat", count: 2, kind: "pack" },
    ],
    rewards: { gold: 200 },
    endingL: {
      en: "Driven from its nest of bright rags and stolen charms, the Amomongo retreats into the canopy with a long, offended howl. Lito and Nanay Iska set out bananas, salt, and a bundle of cane tops at the edge of the trees, the old courtesy for a disturbed forest neighbor. Among the recovered charms they find a golden collar-thread, and the broken cane points south — the Sarangay has already passed through.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s055",
    heroLineL: { en: "An offering at the forest's edge costs less than a night of fear." },
  },
  {
    id: "s057",
    index: 57,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Spring That Drank the Rice Terraces", tl: "Ang Bukal na Sumipsip sa Palayan" },
    regionId: "region1",
    culturalGroup: "Ilocano",
    difficulty: 4,
    mapId: "bundok",
    bossId: "berberoka",
    duration: 105,
    introL: {
      en: "The irrigation spring above the village has gone dry overnight, and a golden collar lies on its cracked stones. The old people say only a Berberoka drinks a river whole.",
      tl: "Natuyo sa isang gabi ang bukal na nagpapatubig sa nayon, at may ginintuang kuwintas sa bitak na bato nito. Sabi ng matatanda, Berberoka lamang ang kayang lumamon ng buong batis.",
    },
    narrativeL: {
      en: "The village spring below the foothills of Vigan has fed rice paddies for as long as anyone can remember, and its water is carried in bamboo pipes to terraces cut into the slope. This morning the ditches are dry, the mud smells of old coins, and silver fish flap helplessly in the last puddles along the creek bed. Tatay Iloy's sugar-cane fields are already wilting under the strange noon light, and Nena the laundrywoman found a golden collar resting on the dry rocks where the spring used to sing.",
    },
    threatL: {
      en: "A Berberoka has dammed the spring and hoarded its water — and the village's stolen offerings — inside its riverbank belly; without the spring, the terraces will not survive the week.",
    },
    charactersL: {
      en: "Tatay Iloy, a sugar-cane farmer whose fields depend on the spring, and Nena, the village laundrywoman who first found the dry creek bed and the golden collar.",
    },
    locationL: {
      en: "The old irrigation spring and creek terraces below Vigan, Ilocos Sur.",
    },
    objectivesL: [
      { en: "Trace the dry creek bed to the dammed pool where the water disappears." },
      { en: "Save the trapped fish and free the bamboo irrigation gates." },
      { en: "Outwit the Berberoka and make it release the spring without harming the village." },
    ],
    encounters: [
      { enemyId: "kaibaan", count: 4, kind: "pack" },
      { enemyId: "alalia", count: 3, kind: "pack" },
      { enemyId: "kikik", count: 3, kind: "pack" },
      { enemyId: "batibat", count: 2, kind: "pack" },
    ],
    rewards: { gold: 300 },
    endingL: {
      en: "Outwitted by the river folk's oldest trick, the Berberoka lets go of its hoard and the spring rushes back down the creek with a sound like a crowd cheering. The terraces drink, the fish slip back into the current, and the village leaves a plate of fried fish and a jar of basi at the pool's edge. The golden collar is hung on the chapel gate as a sign of thanks, while fresh hoofprints lead south toward the mountains of Rizal.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Yabes, L. Y. (1930s). Ilocano epic studies on Lam-Ang.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s056",
    heroLineL: { en: "Water remembers the way home when the hoarder is shown its own smallness." },
  },
  {
    id: "s058",
    index: 58,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Ash on the Sugar Fields", tl: "Ang Abo sa Tubuhan" },
    regionId: "region6",
    culturalGroup: "Hiligaynon",
    difficulty: 4,
    mapId: "baryo",
    bossId: "kanlaon",
    duration: 115,
    introL: {
      en: "Mount Kanlaon has coughed ash over the cane fields at midnight, and the old dragon-serpent beneath it will not settle. Lead the families out of the smoke while the mountain tests the barangay's nerve.",
      tl: "Nagbuga ng abo ang Bundok Kanlaon sa tubuhan ng hatinggabi, at ayaw tumahimik ng matandang dragon-serpent sa ilalim nito. Ilabas ang mga pamilya sa usok habang sinusubok ng bundok ang loob ng barangay.",
    },
    narrativeL: {
      en: "On the slopes of Mount Kanlaon, the sugar cane stands in dark green walls and the air normally smells of muscovado and carabao dung. Tonight, grey ash sifts onto the roofs of the barangay like flour through a sieve, the church bell clangs by itself once, and the ground shivers in long, slow waves. In Capiz and Negros storytelling the mountain is tied to a dragon-serpent guardian, and the old women say it wakes when the land is out of balance — as if it too has felt the sun falter.",
    },
    threatL: {
      en: "Falling ash and tremors are driving panicked families onto the road just as fireballs, wakwak, and shape-shifting aswang gather in the cane smoke.",
    },
    charactersL: {
      en: "Ka Dodo, a sugarcane cutter who knows every path between the fields, and Aling Bebang, the barangay's midwife, who refuses to leave while a mother in labor remains in the village.",
    },
    locationL: {
      en: "A sugarcane barangay on the lower slopes of Mount Kanlaon, La Castellana, Negros Occidental.",
    },
    objectivesL: [
      { en: "Evacuate the families from the ash-covered streets to the chapel on higher ground." },
      { en: "Carry Aling Bebang's birthing kit and escort the mother through the cane smoke." },
      { en: "Climb to the boundary stone on Kanlaon's slope and calm the mountain's guardian with the people's offering." },
    ],
    encounters: [
      { enemyId: "santelmo", count: 3, kind: "pack" },
      { enemyId: "wakwak", count: 3, kind: "pack" },
      { enemyId: "aswang_aso", count: 4, kind: "pack" },
      { enemyId: "aswang_ibon", count: 3, kind: "pack" },
      { enemyId: "aswang_pusa", count: 3, kind: "pack" },
      { enemyId: "manggagaway", count: 2, kind: "pack" },
    ],
    rewards: { gold: 360 },
    endingL: {
      en: "At the boundary stone, the hero pours out the people's offering of rice, tuba, and tobacco and speaks the barangay's promise to care for the mountain. The tremors soften into a long, low breath, the ash thins to a grey drizzle, and Kanlaon settles back into sleep. At the chapel, a child is born just as the bell falls silent, and the old women nod: the mountain only wanted to be remembered.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Jocano, F. L. (1969). Outline of Philippine Mythology. Centro Escolar University.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s057",
    heroLineL: { en: "A mountain is not an enemy; it is a neighbor with a very loud voice." },
  },
  {
    id: "s059",
    index: 59,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Oryol Above the Mayon Cloud Line", tl: "Si Oryol sa Balabal ng Mayon" },
    regionId: "region5",
    culturalGroup: "Bikolano (Albayano)",
    difficulty: 4,
    mapId: "bundok",
    bossId: "oryol",
    duration: 110,
    introL: {
      en: "Porters on the Mayon trail have begun walking uphill in a trance, humming a song none of them knows. The old Ibalong chant names the singer: Oryol, the serpent whose voice coils the mind.",
      tl: "Ang mga porter sa daan ng Mayon ay tila tuliro nang paakyat, humihimig ng awit na hindi nila alam. Pinapangalanan ng lumang Ibalong ang mangaawit: si Oryol, ang ahas na ang tinig ay pumupulupot sa isip.",
    },
    narrativeL: {
      en: "Mayon's perfect cone floats above Albay's coconut groves and abaca fields, its upper slopes wrapped in cloud even on clear days. This afternoon the cloud line hangs too low and too still, and the porters carrying pinangat and water up to the rest house at the lahar notch have started walking in a slow, humming trance. In the Ibalong epic of Bicol, Oryol was one of the fearsome foes Handyong faced, and storytellers say the serpent's power was in its swaying song as much as its coils.",
    },
    threatL: {
      en: "Oryol's hypnotic hum is pulling villagers up the volcano's unstable slopes, and the night creatures that follow in its wake are picking off the spellbound stragglers.",
    },
    charactersL: {
      en: "Mang Badong, a Donsol boatman who once guided butanding-watchers and now guides climbers, and Cita, a young abaca farmer whose brother is among the entranced porters.",
    },
    locationL: {
      en: "The lower and middle slopes of Mayon Volcano above Legazpi, Albay.",
    },
    objectivesL: [
      { en: "Wake the entranced porters and lead them down below the cloud line." },
      { en: "Climb past the lahar notch to the ridge where Oryol's humming is loudest." },
      { en: "Answer Oryol's song with the old gong rhythm and drive the serpent back beneath the crater cloud." },
    ],
    encounters: [
      { enemyId: "magindara", count: 3, kind: "pack" },
      { enemyId: "ungo", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
      { enemyId: "manananggal", count: 2, kind: "pack" },
    ],
    rewards: { gold: 340 },
    endingL: {
      en: "The steady beat of the village gong breaks Oryol's hum like a stone dropped into still water, and the serpent's coils slide back into the old lava tube below the cloud. The entranced porters stumble awake among the coconut trees, tasting ash and wondering at the stars. Albay's people leave a woven basket of pinangat and a bundle of abaca cord at the trailhead, and the mountain's cloud settles back into its familiar shape.",
    },
    references: [
      "Aguilar, C. (trans./ed.). Ibalong: The Bikol Folk Epic.",
      "Realubit, M. L. (1983). Bikols of the Philippines.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s058",
    heroLineL: { en: "The song that coils the mind breaks on a steady drum." },
  },
  {
    id: "s060",
    index: 60,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Rabut at the Edge of Isarog", tl: "Si Rabut sa Paanan ng Isarog" },
    regionId: "region5",
    culturalGroup: "Bikolano (Camarines Sur)",
    difficulty: 4,
    mapId: "bundok",
    bossId: "rabut",
    duration: 115,
    introL: {
      en: "A great shadow has been passing over the pili groves of Mount Isarog, stripping branches and tipping boats at the waterfall pool. Bikol's Ibalong remembers its name: Rabut, the winged terror.",
      tl: "Isang malaking anino ang dumaraan sa mga puno ng pili sa Bundok Isarog, nagbabalat ng sanga at nagpapataob ng bangka sa batis. Naaalala ng Ibalong ng Bikol ang pangalan nito: Rabut, ang pakpak na sindak.",
    },
    narrativeL: {
      en: "The rainforest of Mount Isarog is thick with orchids, rattan, and the calls of birds found nowhere else, and its lower slopes feed the pili-nut groves of Camarines Sur. This week a whirlwind has walked through the groves at dusk, snapping pili branches heavy with nuts and scattering the drying mats where the kernels are hulled. In the Ibalong epic, Rabut is remembered as one of the winged monsters Handyong overcame; retellings differ on its exact shape, but the old folks of Partido say it is a storm with wings.",
    },
    threatL: {
      en: "Rabut is circling lower each evening, and the night creatures of the forest are following the wind it drags behind it.",
    },
    charactersL: {
      en: "Lola Seling, a pili-nut gatherer who knows every tree on the ridge, and her grandson Toto, who can imitate the calls of Isarog's birds well enough to lead the family to safety.",
    },
    locationL: {
      en: "The pili groves and waterfall ridge on the lower slopes of Mount Isarog, Camarines Sur.",
    },
    objectivesL: [
      { en: "Guide the pili gatherers and their families down from the ridge before the next whirlwind." },
      { en: "Secure the drying mats and scattered harvest under the stone overhang." },
      { en: "Climb to the waterfall ridge and break Rabut's hold on the grove." },
    ],
    encounters: [
      { enemyId: "ungo", count: 5, kind: "pack" },
      { enemyId: "magindara", count: 3, kind: "pack" },
      { enemyId: "aswang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 350 },
    endingL: {
      en: "Struck at the height of its dive above the waterfall, Rabut screams like a typhoon through bamboo and beats away eastward over the Sierra Madre. The pili groves stand ragged but rooted, and the gatherers return at dawn to find the drying mats undisturbed beneath the stone. Lola Seling hangs woven palm-leaf wind charms along the grove's edge, and Toto whistles the birds back to the ridge.",
    },
    references: [
      "Aguilar, C. (trans./ed.). Ibalong: The Bikol Folk Epic.",
      "Realubit, M. L. (1983). Bikols of the Philippines.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s059",
    heroLineL: { en: "A storm with wings still fears a ridge it cannot land on." },
  },
  {
    id: "s061",
    index: 61,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Kugtong of the Mactan Reefs", tl: "Ang Kugtong sa Bahura ng Mactan" },
    regionId: "region7",
    culturalGroup: "Cebuano",
    difficulty: 3,
    mapId: "dagat",
    bossId: "kugtong",
    duration: 100,
    introL: {
      en: "Three fishing boats have gone out from Mactan and only torn nets have come back. The reef fishers whisper of a grouper as big as a banca — a kugtong — with a mouth like a cave.",
      tl: "Tatlong bangkang pangisda ang lumabas mula sa Mactan ngunit punit na lambat lamang ang bumalik. Bulong-bulong ng mga mangingisda sa bahura ang isdang kasinglaki ng bangka — isang kugtong — na ang bibig ay tulad ng yungib.",
    },
    narrativeL: {
      en: "On Mactan's shore, dried fish hangs in golden rows beside rows of colorful parols, and outrigger boats wait for the tide in the channel beyond the reef wall. The sea here has always been generous, but this week it has been strangely still at the reef's edge, as if something enormous were holding its breath below. Old Cebuano fishers speak of the kugtong, a giant grouper of lower mythology that swallows boats and divers whole; one old man remembers the tale of a kugtong that lived in a well and grew great on the village's fear.",
    },
    threatL: {
      en: "The Kugtong has claimed the reef wall as its den and is dragging down any boat that crosses the channel at dusk.",
    },
    charactersL: {
      en: "Mang Tito, a Mactan fisherman whose cousin's boat was lost at the reef, and his daughter Lani, who mends nets and can read the tide by the curl of the waves.",
    },
    locationL: {
      en: "The reef wall and fishing channel off Mactan Island, Cebu.",
    },
    objectivesL: [
      { en: "Mark the kugtong's den and guide the remaining fishing boats back inside the reef." },
      { en: "Dive to the reef cave where the lost fisher is trapped and bring him up before the tide turns." },
      { en: "Drive Kugtong out of the shallow reef wall and back into the deep water." },
    ],
    encounters: [
      { enemyId: "kataw", count: 5, kind: "pack" },
      { enemyId: "ekek", count: 4, kind: "pack" },
      { enemyId: "mangalok", count: 3, kind: "pack" },
      { enemyId: "hukloban", count: 3, kind: "pack" },
    ],
    rewards: { gold: 240 },
    endingL: {
      en: "With the reef channel cleared, Kugtong backs off the reef wall and sinks into the blue dark where the shelf drops away. The trapped fisher climbs gasping into Lani's banca, and Mactan's fleet rows home through a sea that has suddenly remembered how to breathe. The fishers leave a share of their first catch and a bundle of banana leaves at the reef's edge, the old courtesy to the sea's lord.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
      "Jocano, F. L. (1968). Sulod Society (Visayan comparative notes).",
    ],
    requires: "s060",
    heroLineL: { en: "The sea keeps what we leave at the reef's edge." },
  },
  {
    id: "s062",
    index: 62,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Bernardo's Echo in the Montalban Gorge", tl: "Ang Bulong ni Bernardo sa Bangin ng Montalban" },
    regionId: "region4a",
    culturalGroup: "Tagalog (Rizaleño)",
    difficulty: 4,
    mapId: "gubat",
    bossId: "bernardo_echo",
    duration: 112,
    introL: {
      en: "The mountains above Wawa Gorge are grinding against each other again, and an echo rolls through the caves repeating every name it hears. The stolen charms of Arayat end at the mouth of that cave.",
      tl: "Nagkikiskisan muli ang mga bundok sa Bangin ng Wawa, at may bulong na umiikot sa mga yungib na inuulit ang bawat pangalang maririnig. Sa bibig ng yungib na iyon nagtatapos ang mga nawawalang anting-anting ng Arayat.",
    },
    narrativeL: {
      en: "At Montalban in Rizal, the Wawa River cuts between limestone cliffs where the old legend places Bernardo Carpio, the giant strongman trapped between two mountains. The gorge is loud tonight: rocks click and grind like molars, and every shout returns doubled and tripled from the cave walls, as though the mountain itself were trying to remember its own name. Mira, an Aeta girl from the foothills, has found the trail of the golden-collared Sarangay winding up from the riverbank to a cave mouth dusted with gold.",
    },
    threatL: {
      en: "Bernardo's echo grows fiercer with every tremor, and the cave creatures drawn to the noise are closing the gorge's only safe path.",
    },
    charactersL: {
      en: "Ka Andres, a boatman who ferries pilgrims across the Wawa River, and Mira, an Aeta girl from the Rizal foothills who knows which caves answer back.",
    },
    locationL: {
      en: "Wawa Gorge and the limestone caves of Montalban (Rodriguez), Rizal.",
    },
    objectivesL: [
      { en: "Ferry the riverside families across the Wawa before the cliffs shed rock." },
      { en: "Follow the Sarangay's gold-dusted trail up to the echoing cave mouth." },
      { en: "Recover the stolen agimat from the rock shelf and calm Bernardo's echo without striking the trapped guardian." },
    ],
    encounters: [
      { enemyId: "sarangay", count: 3, kind: "pack", labelL: { en: "Golden-collared Sarangay herd" } },
      { enemyId: "tiktik", count: 5, kind: "pack" },
      { enemyId: "impakto", count: 4, kind: "pack" },
      { enemyId: "cafre", count: 3, kind: "pack" },
    ],
    rewards: { gold: 350 },
    endingL: {
      en: "In the cave, the hero lowers their weapon and answers Bernardo's echo with steady words instead of blows; the grinding slows, then stops, and the gorge falls quiet as a held breath. On a rock shelf sits the Sarangay's cache of charms, warm with old prayers, and the great bull itself bows its golden-collared head before trotting off toward Laguna. The Wawa runs clear, and Ka Andres swears the cliffs are smiling.",
    },
    references: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Fansler, D. S. (1922). Filipino Popular Tales. Stechert.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s061",
    heroLineL: { en: "Strike not the mountain that carries a hero's name." },
  },
  {
    id: "s063",
    index: 63,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Kugtong Beneath the Batanes Cliffs", tl: "Ang Kugtong sa Ilalim ng Bangin ng Batanes" },
    regionId: "region2",
    culturalGroup: "Ivatan",
    difficulty: 4,
    mapId: "dagat",
    bossId: "kugtong",
    duration: 108,
    introL: {
      en: "Two Ivatan fishing boats have vanished below the cliffs of Batanes, and the old women say the fish of the deep have grown too bold. In the channel, something vast is swallowing the tataya whole.",
      tl: "Dalawang bangkang Ivatan ang nawala sa ilalim ng mga bangin ng Batanes, at sabi ng matatanda ay naging masyadong matapang ang mga isda sa kalaliman. Sa kanal, may kung anong napakalaki ang lumululon ng buong tataya.",
    },
    narrativeL: {
      en: "Batanes is a land of stone houses, hedgerows stacked against the wind, and green hills that fall straight into the Pacific. The Ivatan boatmen launch their tataya from the cove at dawn, and the vakul weavers sing while they work strips of palm fiber into rain-capes. This morning the sea below the cliffs churned white with no wind at all, and a golden bead — the kind that belongs on a Sarangay's collar — washed up in the nets, still warm.",
    },
    threatL: {
      en: "A kugtong has taken up residence in the channel beneath the cliffs and is pulling boats down before they can reach the fishing grounds.",
    },
    charactersL: {
      en: "Lolo Gorio, an Ivatan tataya boatman from Sabtang who has fished these waters for fifty years, and Manang Fe, a vakul weaver whose son crewed one of the lost boats.",
    },
    locationL: {
      en: "The fishing cove and sea channel beneath the cliffs of Batan Island, Batanes.",
    },
    objectivesL: [
      { en: "Repair the storm-battered tataya and gather the Ivatan fleet at the cove." },
      { en: "Trace the missing boats to the sea cave below the cliffs." },
      { en: "Face Kugtong in the channel and make it release the cove." },
    ],
    encounters: [
      { enemyId: "sirena", count: 3, kind: "pack" },
      { enemyId: "anitu", count: 4, kind: "pack" },
      { enemyId: "siyokoy", count: 2, kind: "pack" },
      { enemyId: "kataw", count: 3, kind: "pack" },
      { enemyId: "aswang", count: 2, kind: "pack" },
    ],
    rewards: { gold: 380, gearRarity: 4 },
    endingL: {
      en: "From the prow of Lolo Gorio's tataya, the hero strikes Kugtong at the narrow mouth of its cave until the giant grouper turns and melts into the deep blue. The current carries the two lost boats free, their crews shaken but alive, and the Ivatan sing a ragged, grateful song all the way home. The golden bead is placed on the family altar of the oldest stone house, and Manang Fe weaves a new vakul border in the shape of a rising wave.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Hornedo, F. H. (1997). Landmarks of Ivatan culture (as cited in regional ethnographies).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s062",
    heroLineL: { en: "The wind tests the stone house; the deep tests the boatman." },
  },
  {
    id: "s064",
    index: 64,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Kapre of Sohoton's Hanging Roots", tl: "Ang Kapre sa Mga Ugat ng Sohoton" },
    regionId: "region8",
    culturalGroup: "Waray",
    difficulty: 4,
    mapId: "gubat",
    bossId: "kapre",
    duration: 105,
    introL: {
      en: "The cave river of Sohoton has risen without rain, and the boatmen say a giant in a smoke-cloud is sitting in the balete above the natural bridge. Someone took the offering from the cave mouth.",
      tl: "Umakyat ang ilog sa yungib ng Sohoton kahit walang ulan, at sabi ng mga bangkero ay may higanteng nakapulupot sa usok ang nakaupo sa balete sa itaas ng tulay. May kumuha sa handog sa bibig ng yungib.",
    },
    narrativeL: {
      en: "At Sohoton in Basey, Samar, the river slips into a cathedral of limestone, and long roots hang from the ceiling like the ropes of an old bell tower. The people of Basey weave banig mats so fine they are traded across the Visayas, and their cave guides know the etiquette of the underworld: speak softly, take nothing, leave the offering at the mouth. Tonight the river is high and brown, a red ember glows high in the balete on the cliff, and the offering shelf at the cave mouth is bare.",
    },
    threatL: {
      en: "The Kapre's smoke and the rising cave river are trapping pilgrims inside Sohoton, while amalanhig and aswang stir in the forest around the caves.",
    },
    charactersL: {
      en: "Nanay Ludy, a Basey banig weaver whose husband is one of the cave guides missing inside, and Jun-Jun, a guide's son who knows the stepping-stones across the river.",
    },
    locationL: {
      en: "Sohoton Caves and Natural Bridge, Basey, Samar.",
    },
    objectivesL: [
      { en: "Cross the flooded stepping-stones with Nanay Ludy and Jun-Jun to reach the cave mouth." },
      { en: "Bring a fresh offering of tuba, rice, and a newly woven banig to the cave's shelf." },
      { en: "Climb to the balete above the bridge and calm the Kapre so the river can fall." },
    ],
    encounters: [
      { enemyId: "amalanhig", count: 4, kind: "pack" },
      { enemyId: "mambabarang", count: 3, kind: "pack" },
      { enemyId: "aswang_baboy", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 3, kind: "pack" },
      { enemyId: "manananggal", count: 2, kind: "pack" },
    ],
    rewards: { gold: 300 },
    endingL: {
      en: "The Kapre takes the jar of tuba in one huge hand, grunts something that might be thanks, and knocks its cigar ash into the river; at once the water begins to fall. The missing guides stumble out of the cave, blinking in the moonlight, and Nanay Ludy wraps one in the new banig. The old pact of Sohoton is mended, and the ember in the balete glows like a watch-lantern until morning.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Hart, D. V. & Hart, H. C. (1966). Maka-andog: A Reconstruction (Waray folklore).",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
    ],
    requires: "s063",
    heroLineL: { en: "In the old places, courtesy is the only key that fits." },
  },
  {
    id: "s065",
    index: 65,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Horned Tide of Sulu", tl: "Ang Naga sa Alon ng Sulu" },
    regionId: "region9",
    culturalGroup: "Sama / Badjao",
    difficulty: 4,
    mapId: "dagat",
    bossId: "naga",
    duration: 112,
    introL: {
      en: "The morning tide has turned against the vinta fleet of the Sulu Sea, dragging nets and outriggers under. Something horned is moving in the pearl beds, and the divers will not go down.",
      tl: "Tumalikod ang agos ng umaga sa mga vinta ng Dagat Sulu, hinihila pailalim ang mga lambat at katig. May may-sungay na gumagalaw sa mga perlasan, at ayaw nang bumaba ng mga maninisid.",
    },
    narrativeL: {
      en: "From Zamboanga City's flowering shore to the stilt villages of the Sama and Badjao, life moves with the tide and the colors of the vinta sails. The divers know the pearl beds by heart, and the boat-builders carve lepa hulls by ear, listening for the wood's answer. This morning the tide came in late and heavy, the water over the pearl beds boiled once, and a long horned crest broke the surface before the nets were dragged under.",
    },
    threatL: {
      en: "A naga has claimed the pearl bed as its own, and the trading fleet waiting to cross the Sulu Sea cannot sail while it coils beneath the channel.",
    },
    charactersL: {
      en: "Tuan Malik, a Sama boat-builder who knows the lepa's every joint, and Dayang Sitti, a young diver who can free-dive deeper than any of the village's boys.",
    },
    locationL: {
      en: "The pearl beds and sea lanes off Zamboanga City, Sulu Sea.",
    },
    objectivesL: [
      { en: "Free the trapped nets and tow the smaller lepa boats back to the shallows." },
      { en: "Guide the trading vinta fleet around the boiling water over the pearl beds." },
      { en: "Dive to the pearl bed and drive the Naga out of the channel." },
    ],
    encounters: [
      { enemyId: "siyokoy", count: 5, kind: "pack" },
      { enemyId: "berbalang", count: 4, kind: "pack" },
      { enemyId: "gimokud", count: 5, kind: "pack" },
      { enemyId: "balbal", count: 3, kind: "pack" },
      { enemyId: "sirena", count: 3, kind: "pack" },
    ],
    rewards: { gold: 340 },
    endingL: {
      en: "Below the pearl bed, the hero strikes the Naga's horned crest until the serpent uncoils and slips away toward the deep Sulu Sea. The tide swings back to its old rhythm, the trading fleet's vinta sails bloom red and blue and yellow, and Tuan Malik laughs aloud from his lepa. Dayang Sitti leaves a string of white shells at the reef as thanks, and the divers go down again.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Saleeby, N. M. (1908). The History of Sulu (folklore notes).",
      "Writers of the Subanon oral tradition (as documented in Mindanao ethnographies).",
    ],
    requires: "s064",
    heroLineL: { en: "The vinta does not fight the tide; it learns its name." },
  },
  {
    id: "s066",
    index: 66,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Tarabusaw in the Liguasan Reeds", tl: "Ang Tarabusaw sa Latian ng Liguasan" },
    regionId: "region12",
    culturalGroup: "Maguindanaon",
    difficulty: 4,
    mapId: "latian",
    bossId: "tarabusaw",
    duration: 115,
    introL: {
      en: "Fish corrals in the Liguasan Marsh have been smashed flat and a carabao dragged off into the reeds. The old Maguindanaon epic names the beast: Tarabusaw, one of the monsters of Indarapatra and Sulayman.",
      tl: "Durog ang mga baklad sa Latian ng Liguasan at may kalabaw na nahila palalim sa mga tambo. Pinapangalanan ng lumang epikong Maguindanaon ang halimaw: si Tarabusaw, isa sa mga dambuhalang hinarap nina Indarapatra at Sulayman.",
    },
    narrativeL: {
      en: "The Liguasan Marsh spreads across Maguindanao like a green sea broken by channels, and the Pulangi River feeds it with slow brown water. Fishers pole dugout boats between the reeds, and Farida's reed mats dry on the stilt-house porches beside trays of pastil wrapped in banana leaf. Today the marsh is too quiet: the herons have gone, the fish corrals lie smashed like broken ribs, and a trail of flattened reeds as wide as a boat leads toward the Pulangi bend.",
    },
    threatL: {
      en: "Tarabusaw is trampling the marsh's floating houses and fish corrals, and every crash draws busaw and night creatures out of the reeds.",
    },
    charactersL: {
      en: "Mang Omar, a Maguindanaon marsh fisherman who knows every channel by the taste of its water, and Farida, a reed-mat weaver whose family's stilt house stands nearest the smashed corrals.",
    },
    locationL: {
      en: "The floating houses and fish corrals of Liguasan Marsh along the Pulangi River, Maguindanao.",
    },
    objectivesL: [
      { en: "Move the fisher families and their boats to the high bank above the marsh." },
      { en: "Follow the flattened reeds to the Pulangi bend where Tarabusaw feeds." },
      { en: "Drive Tarabusaw back into the deepest reeds before it reaches the floating village." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 3, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
    ],
    rewards: { gold: 360 },
    endingL: {
      en: "At the Pulangi bend the hero turns Tarabusaw with fire and noise, and the great beast crashes away into the far reeds, leaving a wake like a boat's. The marsh settles, the herons come back to the fish corrals, and Mang Omar shares out a dawn meal of pastil while the elders retell how Sulayman once cleared the land of monsters. Farida weaves a new mat with a border of broken reeds mended whole.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s065",
    heroLineL: { en: "The marsh remembers every hero who kept its channels open." },
  },
  {
    id: "s067",
    index: 67,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Naga at the Headwaters of Kitanglad", tl: "Ang Naga sa Bukal ng Kitanglad" },
    regionId: "region10",
    culturalGroup: "Talaandig / Bukidnon",
    difficulty: 4,
    mapId: "gubat",
    bossId: "naga",
    duration: 108,
    introL: {
      en: "The sacred spring on Mount Kitanglad has turned bitter and the river below it is shrinking. Elder Duro says a naga has coiled around the roots of the spring's guardian tree.",
      tl: "Umapak at mapait ang tubig sa sagradong bukal ng Bundok Kitanglad at lumiliit ang ilog sa ibaba nito. Sabi ni Ka Duro, may nagpulupot na naga sa mga ugat ng punong tagapagbantay ng bukal.",
    },
    narrativeL: {
      en: "On Mount Kitanglad's forested slopes, the Talaandig and Higaonon keep clearings of pineapple and sweet potato around springs they have protected for generations. The headwater spring is so cold it makes the teeth ache, and its water is carried down to farms and to the river that feeds the lowlands. Today the spring smells of iron and old leaves, the moss on the guardian tree is brown, and a long groove has been pressed into the mud around its roots.",
    },
    threatL: {
      en: "The Naga is squeezing the spring shut, and busaw and tahamaling are prowling the darkened clearings where the water has stopped.",
    },
    charactersL: {
      en: "Ka Duro, a Talaandig elder who keeps the story of the spring, and Lilet, a Higaonon girl who gathers wild fern along its banks.",
    },
    locationL: {
      en: "The headwater spring on the slopes of Mount Kitanglad, Bukidnon.",
    },
    objectivesL: [
      { en: "Bring the elder's offering of betel quid and unhusked rice to the spring." },
      { en: "Clear the river channel of fallen branches so the water can run again." },
      { en: "Face the Naga at the guardian tree and make it uncoil from the spring." },
    ],
    encounters: [
      { enemyId: "busaw", count: 4, kind: "pack" },
      { enemyId: "tahamaling", count: 3, kind: "pack" },
      { enemyId: "sarimanok_shade", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 3, kind: "pack" },
    ],
    rewards: { gold: 330 },
    endingL: {
      en: "With the guardian tree freed, the Naga slides down the river toward the lake, its scales flashing once between the trees. The spring coughs, then runs clear and cold, and the Talaandig and Higaonon families share a harvest meal beside it. Ka Duro drives a bamboo marker into the bank, declaring the spring a place of no cutting, and Lilet fills her bamboo tube with the first clean water.",
    },
    references: [
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s066",
    heroLineL: { en: "A spring is a promise the mountain makes to the plain." },
  },
  {
    id: "s068",
    index: 68,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Pine-Smoke Kapre of Sagada", tl: "Ang Kapre sa Sagada" },
    regionId: "car",
    culturalGroup: "Kankanaey",
    difficulty: 4,
    mapId: "bundok",
    bossId: "kapre",
    duration: 105,
    introL: {
      en: "A column of cigar smoke has been rising from a giant pine above the Sagada terraces, and the rice is yellowing in patches. The elders say the tall one of the pines has returned — the lowlanders call it a kapre.",
      tl: "May haliging usok ng tabako mula sa isang higanteng pino sa itaas ng mga palayan ng Sagada, at naninilaw ang palay sa ilang bahagi. Sabi ng matatanda, bumalik na ang matayog ng mga pino — tinatawag itong kapre ng mga taga-kapatagan.",
    },
    narrativeL: {
      en: "In Sagada, the rice terraces climb the mountainside in green steps and the hanging coffins of the ancestors watch from the limestone cliffs. Pine resin scents the cold air, and the elders still leave rice wine and salt at the roots of the oldest trees. This week a great pine above the terraces has begun to smolder from within, raining brown needles on the rice, and a deep laugh rolls down the ridge whenever the farmers approach.",
    },
    threatL: {
      en: "The Kapre's smoke is choking the terraces, and the night creatures of the pine forest are using the haze to raid the granaries.",
    },
    charactersL: {
      en: "Apo Gawad, a Kankanaey elder who tends the upper rice terraces, and Bantay, a boy who guides visitors to the hanging coffins and knows the ridge's old paths.",
    },
    locationL: {
      en: "The pine ridges and rice terraces above Sagada, Mountain Province.",
    },
    objectivesL: [
      { en: "Bring the elders' offering of rice wine, salt, and cooked rice to the smoldering pine." },
      { en: "Clear the trail of falling branches and guide the farmers below the ridge to shelter." },
      { en: "Climb to the great pine and calm the Kapre without cutting the sacred tree." },
    ],
    encounters: [
      { enemyId: "bulul_guardian", count: 3, kind: "pack" },
      { enemyId: "anito", count: 4, kind: "pack" },
      { enemyId: "tigmamanukan", count: 3, kind: "pack" },
      { enemyId: "kikik", count: 3, kind: "pack" },
    ],
    rewards: { gold: 310 },
    endingL: {
      en: "From the ridge the hero sings the terraces' planting song, and the Kapre's smoke thins as it listens. It accepts the jar of rice wine and the plate of salt, knocks its embers out into a curl of cloud, and moves deeper along the ridge, away from the rice. The yellowed patches green again within the week, and Apo Gawad ties a strip of white cloth around the great pine's trunk in thanks.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Barton, R. F. (1946). The Religion of the Ifugaos.",
      "Beyer, H. O. (1917). The Ifugao Rice Terraces (as described in ethnographies).",
    ],
    requires: "s067",
    heroLineL: { en: "The tallest tree on the ridge is never cut alone." },
  },
  {
    id: "s069",
    index: 69,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Kugtong at the Mouth of the Underground River", tl: "Ang Kugtong sa Bibig ng Ilog sa Ilalim ng Lupa" },
    regionId: "mimaropa",
    culturalGroup: "Tagbanwa",
    difficulty: 3,
    mapId: "dagat",
    bossId: "kugtong",
    duration: 100,
    introL: {
      en: "A giant grouper has taken over the cave mouth of the Underground River, tipping the bangkas of visitors and frightening the Tagbanwa's river spirits. The cave has rules, and someone has not been keeping them.",
      tl: "May higanteng lapu-lapu na sumakop sa bibig ng Ilog sa Ilalim ng Lupa, tinatagilid ang mga bangka ng bisita at ginugulat ang mga diwata ng ilog ng Tagbanwa. May patakaran ang yungib, at may hindi sumusunod.",
    },
    narrativeL: {
      en: "The Underground River near Puerto Princesa opens its cathedral mouth into a bay of jade water, with the peaks of Mount Mantalingajan hazy on the southern horizon. Tagbanwa families have long asked the spirits of the cave for leave before anyone enters, and their elders keep the rules simple: no shouting, no taking, no disrespect. Today a kugtong as long as a bangka has wedged itself in the cave mouth, and each capsized boat leaves another batch of visitors stranded on the limestone ledge.",
    },
    threatL: {
      en: "The Kugtong's thrashing blocks the river mouth and whips sirenas and sea creatures into the shallows, while the stranded visitors are running out of daylight and fresh water.",
    },
    charactersL: {
      en: "Mang Pido, a Palawan bangka boatman who has poled the cave mouth for twenty years, and Amay Nita, a Tagbanwa elder who teaches visitors the cave's courtesy rules.",
    },
    locationL: {
      en: "The cave mouth and bay of the Puerto Princesa Underground River, Palawan.",
    },
    objectivesL: [
      { en: "Ferry the stranded visitors from the limestone ledge to the mangrove landing." },
      { en: "Make the old leaf-wrapped offering of rice and tobacco at the cave mouth with Amay Nita." },
      { en: "Guide Kugtong out of the cave mouth and back into the open bay." },
    ],
    encounters: [
      { enemyId: "sirena", count: 4, kind: "pack" },
      { enemyId: "kataw", count: 5, kind: "pack" },
      { enemyId: "siyokoy", count: 3, kind: "pack" },
      { enemyId: "manananggal", count: 2, kind: "pack" },
    ],
    rewards: { gold: 250 },
    endingL: {
      en: "Amay Nita's quiet chant and the leaf-wrapped offering calm the water; with the hero's help guiding its tail, the Kugtong slides backward out of the cave mouth and vanishes into the blue bay. The stranded visitors climb into Mang Pido's bangka, sheepish and sunburned, and the Tagbanwa elder makes them promise to return the cave's silence. The river runs clear and cold again, and the spirits of the cave seem to breathe easier.",
    },
    references: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "National Commission for Culture and the Arts (NCCA) cultural profiles.",
    ],
    requires: "s068",
    heroLineL: { en: "Enter the cave quietly; it was someone's home before it was a wonder." },
  },
  {
    id: "s070",
    index: 70,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Serpent Under the Blue Spring", tl: "Ang Naga sa Ilalim ng Asul na Bukal" },
    regionId: "caraga",
    culturalGroup: "Agusan Manobo / Surigaonon",
    difficulty: 4,
    mapId: "latian",
    bossId: "naga",
    duration: 110,
    introL: {
      en: "The Hinatuan Enchanted River has turned ink-dark, and its famous blue is fading like a bruise. The old folks say a naga has risen from a bottom no diver has ever touched.",
      tl: "Itim na parang tinta ang tubig ng Mahiwagang Ilog ng Hinatuan, at unti-unting nawawala ang asul nitong kulay. Sabi ng matatanda, may naga na ang umahon mula sa kailalimang hindi pa nararating ng sinumang maninisid.",
    },
    narrativeL: {
      en: "The Hinatuan Enchanted River in Surigao del Sur springs from the earth impossibly blue, and the fish that hide in its depths are said to appear when the old river call is sung. Wooden walkways run along the mangrove banks, and the surrounding hills of Agusan and Surigao hold the stories of the Manobo and the Surigaonon. This afternoon the spring is dark to its bed, a cold wind blows up from the water, and the swimmers huddle on the steps, afraid to go in.",
    },
    threatL: {
      en: "The Naga beneath the spring is rising, and busaw and river spirits are slipping onto the banks as the water darkens.",
    },
    charactersL: {
      en: "Tatay Kulas, a Surigaonon river guide who knows every step of the walkway, and Inday Mayang, an Agusan Manobo girl whose grandmother kept the river's taboos.",
    },
    locationL: {
      en: "The Hinatuan Enchanted River, Hinatuan, Surigao del Sur.",
    },
    objectivesL: [
      { en: "Keep the swimmers and visitors back from the darkening water." },
      { en: "Sing the community's riverside chant and set a rice offering on the spring ledge." },
      { en: "Dive into the blue-dark spring and drive the Naga back into its depths." },
    ],
    encounters: [
      { enemyId: "busaw", count: 4, kind: "pack" },
      { enemyId: "tahamaling", count: 3, kind: "pack" },
      { enemyId: "kataw", count: 5, kind: "pack" },
      { enemyId: "sirena", count: 4, kind: "pack" },
    ],
    rewards: { gold: 330 },
    endingL: {
      en: "Deep in the spring the Naga coils and turns, and the hero's blows send it sinking back into the unsounded dark. The water clears from black to deep blue to bright turquoise, and at midday the fish rise to the surface as if nothing had happened. Inday Mayang leaves a woven palm offering on the bank, and Tatay Kulas swears the river sings its own name as it flows.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Local Hinatuan oral tradition (as documented in regional tourism and heritage literature).",
      "NCCA cultural profiles: Agusan Manobo and Mamanwa.",
    ],
    requires: "s069",
    heroLineL: { en: "The river has no bottom; it only has rules." },
  },
  {
    id: "s071",
    index: 71,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "The Last Fare on Balete Drive", tl: "Ang Huling Sakay sa Balete Drive" },
    regionId: "ncr",
    culturalGroup: "Tagalog / Manileño",
    difficulty: 3,
    mapId: "lungsod",
    bossId: "white_lady",
    duration: 95,
    introL: {
      en: "On a rain-soaked night in Quezon City, a taxi driver picks up a woman in white who asks for Balete Drive and then vanishes before the meter stops. Her fare is an old dance ticket from a theater that burned decades ago.",
      tl: "Sa gabing umuulan sa Quezon City, may tsuper ng taxi na sumakay ng babaeng nakaputi na nagpahatid sa Balete Drive at naglaho bago pa tumigil ang metro. Ang bayad ay lumang ticket sa sayawan mula sa teatrong nasunog dekada na ang nakalipas.",
    },
    narrativeL: {
      en: "Balete Drive in New Manila is lined with old acacia and balete trees, and its mansions keep their lights low behind high walls. On rainy nights the city's most famous urban legend says a woman in white appears on the back seat of passing cars; the old-timers of the barangay also whisper about three knockers at doors and a baby's cry in the alley behind the shuttered cinema. Tonight a brownout dims the streetlamps, and everything that lives in the city's shadows seems a little closer to the curb.",
    },
    threatL: {
      en: "The White Lady's loop is drawing the capital's night terrors into the open: three knockers stalk the apartment doors, and a tiyanak cries from the alley.",
    },
    charactersL: {
      en: "Tomas, a night-shift taxi driver who has driven Balete Drive for years, and Nena, a convenience-store clerk who keeps a jar of coins and an old theater program behind the counter.",
    },
    locationL: {
      en: "Balete Drive and the old cinema district of New Manila, Quezon City, Metro Manila.",
    },
    objectivesL: [
      { en: "Drive the rainy route past the old cinema and find the woman in white's forgotten home." },
      { en: "Warn the apartment residents along the block not to answer the three knocks." },
      { en: "Return the dance ticket to its owner and help the White Lady finish her last ride." },
    ],
    encounters: [
      { enemyId: "kumakatok", count: 3, kind: "pack" },
      { enemyId: "tiyanak", count: 4, kind: "pack" },
      { enemyId: "nuno", count: 4, kind: "pack" },
      { enemyId: "duwende", count: 4, kind: "pack" },
    ],
    rewards: { gold: 220 },
    endingL: {
      en: "At the shell of the old New Manila theater, the White Lady takes the dance ticket from Tomas's hand and holds it to her chest like a pressed flower. She bows once, the streetlamp above her blooms warm and steady, and the rain eases to a soft drizzle. Nena places a small lamp on the curb, and for the rest of the night no one on the block answers a knock.",
    },
    references: [
      "De las Alas, A. & others. Urban legends of Metro Manila (as collected in popular folkloristics).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Plasencia, J. de (1589). Customs of the Tagalogs.",
    ],
    requires: "s070",
    heroLineL: { en: "Every city street keeps an older name under its asphalt." },
  },
  {
    id: "s072",
    index: 72,
    act: 4,
    actTitleL: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
    titleL: { en: "Minokawa Over the Shoulder of Apo", tl: "Ang Minokawa sa Balikat ng Apo" },
    regionId: "region11",
    culturalGroup: "Bagobo",
    difficulty: 4,
    mapId: "bundok",
    bossId: "minokawa",
    duration: 120,
    introL: {
      en: "At midday the sun should be high over Mount Apo, but the light is failing and a vast wing beats above the clouds. In Bagobo tradition, Minokawa is the great bird that tries to swallow the moon and the sun.",
      tl: "Sa katanghaliang ito ay dapat mataas ang araw sa Bundok Apo, ngunit kumukupas ang liwanag at may napakalawak na pakpak ang pumapagaspas sa ulap. Sa tradisyon ng mga Bagobo, si Minokawa ang malaking ibong sumusubok na lamunin ang buwan at araw.",
    },
    narrativeL: {
      en: "On the mossy shoulders of Mount Apo, orchids cling to the bark of giant trees, wild boar root in the black soil, and the clearings of the Bagobo farmers smell of woodsmoke and ripening coffee. Today the mountain feels wrong: the birds have stopped calling, the air tastes of sulfur and lightning, and a shadow moves across the sun like a lid sliding over a bowl. On the trail below the summit lies a golden collar, freshly polished, pointing the way upward.",
    },
    threatL: {
      en: "Minokawa is descending on Mount Apo to seize the sun, and busaw and night creatures are rising from the mossy forest in its shadow.",
    },
    charactersL: {
      en: "Tatay Mandi, a Bagobo farmer who tends a hillside clearing, and Sari, a young weaver of abaca cloth who knows where the old boundary stone stands.",
    },
    locationL: {
      en: "The mossy slopes and boundary stone of Mount Apo, Davao Region.",
    },
    objectivesL: [
      { en: "Gather the farmers' families and carabaos into the stone house below the clearing." },
      { en: "Carry the elders' offering of rice and betel to the boundary stone." },
      { en: "Reach the ridge above the clouds and turn Minokawa back before it reaches the sun." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 5, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
    ],
    rewards: { gold: 420, gearRarity: 4 },
    endingL: {
      en: "On the ridge, the hero's blows and the boom of the Bagobo story-gong turn Minokawa's flight; the great bird veers off with a cry like tearing canvas. The sun survives as a thin bright crescent behind the darkness, and the mountain's birds begin, tentatively, to call again. Tatay Mandi leaves rice and betel at the boundary stone, and Sari notices that the golden collar has vanished from the trail — the Sarangay has gone on ahead, gathering the old charms before the long night.",
    },
    references: [
      "Benedict, L. W. (1913). \"Bagobo Myths\". Journal of American Folklore.",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Manuel, E. A. (1958). The Maiden of Many Nations (Tuwaang comparative study).",
    ],
    requires: "s071",
    heroLineL: { en: "When the sky grows dark at noon, even the birds remember the old story." },
  },
  /* ================================================================== */
  /*  ACT V — THE MIDNIGHT HOUR (s073–s090)                              */
  /* ================================================================== */
  {
    id: "s073",
    index: 73,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Moon-Eater Stirs in the Sulu Sea", tl: "Ang Bakunawang Gumising sa Dagat Sulu" },
    regionId: "barmm",
    culturalGroup: "Tausug / Sama",
    difficulty: 4,
    mapId: "dagat",
    bossId: "bakunawa",
    duration: 112,
    introL: {
      en: "The full moon dims over the Sulu Sea, and the lepa boats feel something enormous turn beneath their hulls. In the old telling, Bakunawa rises at eclipse to swallow the moon; the prophecy of the Gabi ng Aswang has begun.",
      tl: "Kumukupas ang kabilugan ng buwan sa Dagat Sulu, at may napakalaking gumagalaw sa ilalim ng mga lepa. Ayon sa lumang salaysay, umaahon si Bakunawa sa eklipse upang lamunin ang buwan; nagsimula na ang hula ng Gabi ng Aswang.",
    },
    narrativeL: {
      en: "Out on the Sulu Sea, the Tausug and Sama read the night by the stars and by the color of the water, and their lepa boats ride the swell like leaves. Tonight the horizon has swallowed the dusk too early, the wind smells of rust and salt, and a dark crescent has bitten into the edge of the moon. The old people aboard whisper the name Bakunawa, the great serpent who swallows the moon in eclipse, and warn that if the moon is eaten whole, the dead and the night creatures will walk freely until dawn — the Gabi ng Aswang.",
    },
    threatL: {
      en: "Bakunawa's first coil is rising beneath the fleet, and its shadow is calling siyokoy, berbalang, and omen-birds out of the dark water.",
    },
    charactersL: {
      en: "Tuan Kadir, a Tausug boatman who reads the stars to steer by, and Dayang Sitti, a young Sama diver who keeps the lepa's storm lamp burning.",
    },
    locationL: {
      en: "The open Sulu Sea between Tawi-Tawi and the Sulu archipelago, BARMM.",
    },
    objectivesL: [
      { en: "Keep the scattered lepa boats together in the dark by lighting their storm lamps." },
      { en: "Steer the fleet away from the whirlpool forming over Bakunawa's rising coil." },
      { en: "Strike Bakunawa's first coil and drive it back under the Sulu Sea." },
    ],
    encounters: [
      { enemyId: "sarimanok_shade", count: 4, kind: "pack" },
      { enemyId: "siyokoy", count: 4, kind: "pack" },
      { enemyId: "kataw", count: 4, kind: "pack" },
      { enemyId: "berbalang", count: 3, kind: "pack" },
      { enemyId: "sirena", count: 3, kind: "pack" },
    ],
    rewards: { gold: 360 },
    endingL: {
      en: "The hero's strikes drive off the first coil, and Bakunawa slips beneath the Sulu Sea with a sound like a hundred anchors dragging. The moon floats free in the sky, pale and whole for a moment, and the lepa lamps burn steady across the water. Tuan Kadir looks at the sky and shakes his head: the crescent bite will return, and the fleet must send word north to every island.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Saleeby, N. M. (1908). The History of Sulu (folklore notes).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s055",
    heroLineL: { en: "The sea is old, and it remembers when the moon was almost eaten." },
  },
  {
    id: "s074",
    index: 74,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Naga of Lake Lanao's Mirror", tl: "Ang Naga sa Salamin ng Lawa ng Lanao" },
    regionId: "barmm",
    culturalGroup: "Maranao",
    difficulty: 4,
    mapId: "dagat",
    bossId: "naga",
    duration: 110,
    introL: {
      en: "Lake Lanao has turned dark as a mirror left in a shuttered room, and fishing boats drift without wind. The old stories say a naga lives beneath the lake, and tonight it is turning over in its sleep.",
      tl: "Itim na parang salaming tinakpan ang Lawa ng Lanao, at walang ihip ng hangin ngunit lumulutang ang mga bangka. Sabi ng lumang kuwento, may naga sa ilalim ng lawa, at ngayong gabi ay gumagalaw ito sa pagkakatulog.",
    },
    narrativeL: {
      en: "Lake Lanao spreads like hammered silver below the hills, ringed by Maranao communities famous for their brass and their weaving, and for the Darangen epic chanted through the long nights. The lake's fish feed the market at Marawi, and the carved okir patterns on the boats echo the coils of the naga of Maranao art and story. Tonight the lake has no reflection at all — only a dark glass that shivers when the moon dims — and a low song seems to rise from the water.",
    },
    threatL: {
      en: "The Naga's turning is dragging at the fishing boats, and omen-bird shades and sea creatures are gliding across the mirror-dark lake.",
    },
    charactersL: {
      en: "Tatay Omar, a Maranao brass-smith who casts betel boxes in the old patterns, and Bai Fatima, a weaver of malong cloth who knows the Darangen chants.",
    },
    locationL: {
      en: "The shore and fishing grounds of Lake Lanao, Lanao del Sur, BARMM.",
    },
    objectivesL: [
      { en: "Pull the drifting fishing boats back to the landing before the lake's dark glass breaks." },
      { en: "Carry the brass offering to the lake's old landing and recite the Darangen's blessing." },
      { en: "Face the Naga in the shallows and make the lake's mirror whole again." },
    ],
    encounters: [
      { enemyId: "sarimanok_shade", count: 5, kind: "pack" },
      { enemyId: "siyokoy", count: 4, kind: "pack" },
      { enemyId: "berbalang", count: 4, kind: "pack" },
      { enemyId: "gimokud", count: 4, kind: "pack" },
      { enemyId: "balbal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 350 },
    endingL: {
      en: "At the old landing, the hero and Bai Fatima set the brass offering on the stones, and the hero wades out to meet the Naga's dark coils. When the serpent sinks back into the deep, Lake Lanao's mirror clears at once: the moon, the hills, and the lamps of the lakeside houses return to the water. Tatay Omar says the Naga was never the lake's enemy, only its oldest keeper, and the Maranao leave their lamps lit along the shore.",
    },
    references: [
      "Coronel, M. D. (ed.). Darangen (Maranao epic, published ed.).",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s073",
    heroLineL: { en: "A lake is a mirror; what you bring to its edge is what you see." },
  },
  {
    id: "s075",
    index: 75,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Marsh-Lord of Agusan", tl: "Ang Panginoon ng Latian ng Agusan" },
    regionId: "caraga",
    culturalGroup: "Agusan Manobo / Cebuano (Agusan)",
    difficulty: 4,
    mapId: "latian",
    bossId: "kugtong",
    duration: 105,
    introL: {
      en: "Something in the Agusan Marsh has been biting fishing boats clean in half, and the egrets have fled the floating houses. The marsh folk say a kugtong has woken in the deep channel.",
      tl: "May kung anong nasa Latian ng Agusan ang dumudurog ng mga bangkang pangisda, at lumipat na ang mga tagak mula sa mga lumulutang na bahay. Sabi ng mga taga-latian, may kugtong na nagising sa malalim na lagusan.",
    },
    narrativeL: {
      en: "The Agusan Marsh is a maze of violet water lilies, sago palms, and floating houses where families live on wooden platforms and pole their boats along hand-cut channels. Egrets normally white the reed beds like scattered paper, and the mountain called Diwatahan watches from the west. Tonight the egrets are gone, a torn prow bobs beside the main channel, and the water in the deep holes has begun to swirl against the current.",
    },
    threatL: {
      en: "Kugtong is emptying the marsh's fish corrals and threatening the floating houses, while busaw and water beings grow bold in the dark.",
    },
    charactersL: {
      en: "Mang Tisoy, a marsh fisherman who poles his wooden boat through the lilies, and Inday Lorna, an Agusan Manobo schoolteacher who keeps the children calm in the floating schoolhouse.",
    },
    locationL: {
      en: "The floating houses and channels of the Agusan Marsh, Agusan del Sur, Caraga.",
    },
    objectivesL: [
      { en: "Move the children and families from the floating schoolhouse to the solid bank." },
      { en: "Set fish traps and a basket of rice at the marsh's edge as an offering." },
      { en: "Pole out to the deep channel and drive Kugtong back into the marsh's deepest hole." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "kataw", count: 5, kind: "pack" },
      { enemyId: "sirena", count: 4, kind: "pack" },
      { enemyId: "siyokoy", count: 3, kind: "pack" },
    ],
    rewards: { gold: 320 },
    endingL: {
      en: "In the deep channel, the hero's boat dances over Kugtong's back until the giant fish dives and does not surface again. The marsh exhales: lily pads drift back into place, the egrets return in a white cloud at dusk, and the floating houses pole back to their moorings. Inday Lorna's pupils sing their morning song a little louder than usual, and Mang Tisoy leaves a basket of dried fish at the edge of the reeds.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "NCCA cultural profiles: Agusan Manobo and Mamanwa.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s074",
    heroLineL: { en: "The marsh gives a boat its path; ask nicely, and it keeps the path open." },
  },
  {
    id: "s076",
    index: 76,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Bakunawa at the Bottom of the Blue Spring", tl: "Ang Bakunawa sa Ilalim ng Asul na Bukal" },
    regionId: "caraga",
    culturalGroup: "Surigaonon",
    difficulty: 5,
    mapId: "latian",
    bossId: "bakunawa",
    duration: 120,
    introL: {
      en: "The moon's reflection has slipped beneath the Hinatuan Enchanted River, and the water is rising though no rain has fallen. The moon-eater's coil has found the spring that has no bottom.",
      tl: "Nalaglag ang repleksyon ng buwan sa Mahiwagang Ilog ng Hinatuan, at tumataas ang tubig kahit walang ulan. Natagpuan ng Bakunawa ang bukal na walang kailaliman.",
    },
    narrativeL: {
      en: "By day the Hinatuan Enchanted River is a postcard of impossible blue, but tonight it has become a black well under a blacker sky. The moon hangs low and dim, and its reflection has vanished from the surface as if swallowed by a drain. Tatay Kulas and Inday Mayang have rung the riverside with coconut-oil torches, and the old Surigaonon and Manobo families stand on the wooden walkways murmuring the Gabi ng Aswang prophecy — the night the moon is eaten and the creatures of the dark walk free.",
    },
    threatL: {
      en: "Bakunawa's coil is pulling the moon's light down through the spring, and its shadow is calling river and sea creatures onto the banks.",
    },
    charactersL: {
      en: "Tatay Kulas, the Surigaonon river guide who has kept the walkway lamps lit all night, and Inday Mayang, the Agusan Manobo girl who knows the river's midday chant.",
    },
    locationL: {
      en: "The Hinatuan Enchanted River at night, Hinatuan, Surigao del Sur, Caraga.",
    },
    objectivesL: [
      { en: "Keep the riverside ringed with torches so the shadows cannot climb the banks." },
      { en: "Hold back the crowd as the spring water rises and the walkways groan." },
      { en: "Strike Bakunawa's coil in the black water and drive it off the moon's reflection." },
    ],
    encounters: [
      { enemyId: "kataw", count: 5, kind: "pack" },
      { enemyId: "sirena", count: 4, kind: "pack" },
      { enemyId: "busaw", count: 4, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "ekek", count: 3, kind: "pack" },
      { enemyId: "siyokoy", count: 3, kind: "pack" },
    ],
    rewards: { gold: 420 },
    endingL: {
      en: "The hero drives Bakunawa's coil back down into the blue-dark, and the moon's reflection floats up to the surface like a silver leaf. Tatay Kulas leads the families in the river's midday chant under the midnight stars, and the water settles below the walkways. But the moon above is still dim and bitten; the true eclipse is only beginning, and Mayang whispers that the river only borrowed the moon for a little while.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Local Hinatuan oral tradition (as documented in regional tourism and heritage literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s075",
    heroLineL: { en: "The river has no bottom, so the moon thought it would be safe there." },
  },
  {
    id: "s077",
    index: 77,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Tigbalang King of the Pulag Pass", tl: "Ang Haring Tigbalang sa Daan ng Pulag" },
    regionId: "car",
    culturalGroup: "Ibaloi / Kankanaey",
    difficulty: 4,
    mapId: "bundok",
    bossId: "haring_tikbalang",
    duration: 115,
    introL: {
      en: "The sun has vanished at midday and the clouds on Mount Pulag have turned the color of ash. A horse-headed king stands in the pass, and he will not let anyone climb toward the dawn.",
      tl: "Nawala ang araw sa katanghaliang tapat at naging kulay abo ang mga ulap sa Bundok Pulag. May haring may ulo ng kabayo na nakatayo sa daan, at ayaw nitong magpaakyat ninuman patungo sa liwayway.",
    },
    narrativeL: {
      en: "Mount Pulag is called the playground of the gods, where a sea of clouds rolls below the highest mossy ridge in Luzon and dwarf bamboo glitters with frost at dawn. The Ibaloi and Kankanaey people of the highlands still leave rice wine and salt at the old trees and read the cloud signs before planting. Today the clouds have risen up the slopes like smoke, the sun is a dull coin behind the dark, and a great horse-headed figure with a tangled mane stands across the narrow trail, laughing.",
    },
    threatL: {
      en: "The Haring Tikbalang has closed the high pass, and the old guardian spirits of the terraces and springs are restless in the dark below.",
    },
    charactersL: {
      en: "Apo Dalisay, an Ibaloi elder who reads the cloud signs, and Kiko, a young vegetable farmer from Buguias who carries the village's offering up the pass.",
    },
    locationL: {
      en: "The high mossy pass below the summit of Mount Pulag, Benguet.",
    },
    objectivesL: [
      { en: "Carry the elders' offering of rice wine and a rooster's feather to the pass." },
      { en: "Find the golden grass the king demands and turn your shirt inside out when his tricks begin." },
      { en: "Answer the king's riddle and calm him without striking a guardian of the mountain." },
    ],
    encounters: [
      { enemyId: "bulul_guardian", count: 4, kind: "pack" },
      { enemyId: "anito", count: 4, kind: "pack" },
      { enemyId: "tigmamanukan", count: 3, kind: "pack" },
      { enemyId: "tikbalang", count: 3, kind: "pack" },
    ],
    rewards: { gold: 380 },
    endingL: {
      en: "The hero turns their shirt inside out, answers the king's riddle about the cloud that carries the dawn, and sets the offering at his hooves. The Haring Tikbalang laughs like wind in the pine tops, rears, and parts the clouds with one hoof so that a thin bright blade of light falls on the terraces below. He tells the hero that his kindred king in Samar holds the eastern gate, and that the road to the dawn lies east.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Jocano, F. L. (1969). Outline of Philippine Mythology. Centro Escolar University.",
    ],
    requires: "s076",
    heroLineL: { en: "Wear your shirt inside out, and even a king's jokes lose their teeth." },
  },
  {
    id: "s078",
    index: 78,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Three Knocks at Balete Towers", tl: "Ang Tatlong Katok sa Balete Towers" },
    regionId: "ncr",
    culturalGroup: "Tagalog / Manileño",
    difficulty: 4,
    mapId: "lungsod",
    bossId: "white_lady",
    duration: 105,
    introL: {
      en: "The eclipse has thrown Metro Manila into a brownout, and along Balete Drive three knockers are walking from door to door. Open, and the night takes you; stay shut and listen, and the White Lady may be your only guide.",
      tl: "Nadilim ang Metro Manila dahil sa eklipse, at sa Balete Drive ay may tatlong kumakatok sa bawat pintuan. Pagbinuksan mo, kukunin ka ng gabi; manatiling sarado at makinig, at baka ang Puting Babae pa ang maging gabay mo.",
    },
    narrativeL: {
      en: "The brownout turns Quezon City's streets into rivers of shadow, lit only by jeepney headlights and candles in sari-sari store windows. On Balete Drive the old mansions loom behind their gates, and at every third door come three slow knocks — the kumakatok of Manila's oldest urban legend, who bring fever to those who answer. In a call-center tower nearby, Jessa and her officemates are stranded on the ninth floor, and the Pasig River wind carries the smell of rain and something older.",
    },
    threatL: {
      en: "The kumakatok are working their way down the block while tiyanak cry in the alleys and the nuno of a construction site growl beneath the scaffolding.",
    },
    charactersL: {
      en: "Tomas, the night-shift taxi driver who has seen too much on Balete Drive, and Jessa, a call-center agent trying to get her team home through the blackout.",
    },
    locationL: {
      en: "Balete Drive and the nearby high-rises along the Pasig River, Quezon City and Manila, Metro Manila.",
    },
    objectivesL: [
      { en: "Warn the residents along Balete Drive not to answer the three knocks." },
      { en: "Lead Jessa and her officemates out of the call-center tower to the lit barangay hall." },
      { en: "Help the White Lady lead the living through the dark and finish her unfinished business." },
    ],
    encounters: [
      { enemyId: "kumakatok", count: 4, kind: "pack" },
      { enemyId: "tiyanak", count: 5, kind: "pack" },
      { enemyId: "nuno", count: 3, kind: "pack" },
      { enemyId: "duwende", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 2, kind: "pack" },
      { enemyId: "mangkukulam", count: 2, kind: "pack" },
    ],
    rewards: { gold: 330 },
    endingL: {
      en: "The White Lady's pale lamp glows at the corner of Balete Drive, and where she walks, the three knockers fall silent. The hero leads Jessa's team down the stairwell and along the river path while the residents keep their doors shut and their candles lit. At the barangay hall, the old ledger is opened and the woman's name is finally read aloud; she bows, smiles, and dissolves into the warm light of a working streetlamp.",
    },
    references: [
      "De las Alas, A. & others. Urban legends of Metro Manila (as collected in popular folkloristics).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Plasencia, J. de (1589). Customs of the Tagalogs.",
    ],
    requires: "s077",
    heroLineL: { en: "Do not open the door to the night; open it only to the neighbor who needs you." },
  },
  {
    id: "s079",
    index: 79,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "When the Moon Fell into Honda Bay", tl: "Nang Mahulog ang Buwan sa Honda Bay" },
    regionId: "mimaropa",
    culturalGroup: "Tagbanwa / Palaw'an",
    difficulty: 4,
    mapId: "dagat",
    bossId: "bakunawa",
    duration: 110,
    introL: {
      en: "At noon the islets of Honda Bay have gone dark, and the tide has stopped dead. The Tagbanwa elders say Bakunawa's shadow is pulling the moon down into the bay.",
      tl: "Sa katanghaliang tapat ay nagdilim ang mga isla ng Honda Bay, at tumigil ang pag-agos ng taog. Sabi ng matatandang Tagbanwa, hinihila ng anino ni Bakunawa ang buwan pababa sa look.",
    },
    narrativeL: {
      en: "Honda Bay's islets float on water that shifts from turquoise to jade over coral gardens, and on clear days the mountains of Palawan rise blue behind them. Tagbanwa and Palaw'an families still ask leave from the diwata of sea, land, and sky before fishing or gathering, leaving leaf-wrapped rice at the water's edge. Today there is no jade, no turquoise: the bay is a flat grey skin, the moored bangkas hang slack on their anchors, and the moon seems to be sinking into the sea.",
    },
    threatL: {
      en: "Bakunawa's coil is drawing the moon into the deep channel while sirena, siyokoy, and ekek swarm the becalmed boats.",
    },
    charactersL: {
      en: "Amay Nita, the Tagbanwa elder who keeps the bay's courtesies, and Mang Pido, the Palawan bangka boatman who knows the deep channel by its color.",
    },
    locationL: {
      en: "Honda Bay and its islets, Puerto Princesa, Palawan, MIMAROPA.",
    },
    objectivesL: [
      { en: "Light signal fires on the islets so the fishing families can find their way to the community hall." },
      { en: "Move the families from the low islets to the limestone rise above the bay." },
      { en: "Row out to the deep channel and drive Bakunawa's coil away from the moon's reflection." },
    ],
    encounters: [
      { enemyId: "sirena", count: 5, kind: "pack" },
      { enemyId: "siyokoy", count: 4, kind: "pack" },
      { enemyId: "kataw", count: 4, kind: "pack" },
      { enemyId: "ekek", count: 3, kind: "pack" },
    ],
    rewards: { gold: 350 },
    endingL: {
      en: "On the deep channel, the hero's bangka meets Bakunawa's rising coil, and the water booms like a drum as the serpent is driven back toward the open Sulu Sea. The moon lifts out of the bay and hangs pale in the darkened noon, and the tide remembers how to move. Amay Nita leaves a leaf-wrapped offering on the reef, saying the sea spirits have closed the bay's door for now.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "National Commission for Culture and the Arts (NCCA) cultural profiles.",
    ],
    requires: "s078",
    heroLineL: { en: "Ask the sea's leave before you dip your paddle; the sea remembers." },
  },
  {
    id: "s080",
    index: 80,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Makiling's Trial of the Borrowed Seed", tl: "Ang Pagsubok ni Makiling sa Nahihiram na Butil" },
    regionId: "region4a",
    culturalGroup: "Tagalog (Lagunense)",
    difficulty: 5,
    mapId: "gubat",
    bossId: "makiling",
    duration: 122,
    introL: {
      en: "The sun has been swallowed and Mount Makiling has closed its forest like a fist. Maria Makiling, the guardian of the mountain, will not give her light to anyone who fails her trial of the borrowed seed.",
      tl: "Nilamon na ang araw at tila isinara ng Bundok Makiling ang gubat nito. Si Maria Makiling, ang tagapagbantay ng bundok, ay hindi magbibigay ng liwanag sa sinumang mabibigo sa pagsubok ng nahiram na butil.",
    },
    narrativeL: {
      en: "Mount Makiling rises green and misty above Los Baños, its bamboo groves and mud springs alive with the legend of Maria Makiling, who rewards the respectful and punishes the greedy. The old people say each tree on the mountain is counted by her, and that borrowed things must always be returned with thanks. Tonight the eclipse has taken the sun, the forest paths fold into one another, and at the edge of the bamboo grove stands a woman whose skirt is woven of orchids and whose eyes are older than the mountain.",
    },
    threatL: {
      en: "Makiling's trial has stirred the forest's engkanto, lambana, and cafre, and the night creatures press in on the farms at the mountain's foot while the guardian waits.",
    },
    charactersL: {
      en: "Aling Miding, a Los Baños herb gatherer who leaves a pinch of salt at the forest edge, and Nilo, a farmer from Bay who still brings back the carabao he borrows from his neighbor.",
    },
    locationL: {
      en: "The bamboo groves and lower trails of Mount Makiling, Laguna, CALABARZON.",
    },
    objectivesL: [
      { en: "Return the village's borrowed carabao and rice seed before entering the grove." },
      { en: "Refuse the enchanted gold that Makiling sets on the trail and carry water to the wilting seedling." },
      { en: "Endure Makiling's trial without striking her, and ask for the seed of dawn." },
    ],
    encounters: [
      { enemyId: "tiktik", count: 6, kind: "pack" },
      { enemyId: "lambana", count: 4, kind: "pack" },
      { enemyId: "engkanto", count: 3, kind: "pack" },
      { enemyId: "anggitay", count: 3, kind: "pack" },
      { enemyId: "cafre", count: 2, kind: "pack" },
    ],
    rewards: { gold: 460 },
    endingL: {
      en: "When the hero returns the borrowed seed, refuses the glittering gold, and pours water into the dry soil of a wilting seedling, Makiling's grave face softens. She opens her hand and gives the hero a single seed glowing like a drop of sunrise, saying it must be carried to the darkest hour and planted where the dawn is meant to break. The forest exhales; the engkanto bow, the paths unfold, and Makiling is gone between one bamboo stalk and the next.",
    },
    references: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Fansler, D. S. (1922). Filipino Popular Tales. Stechert.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s079",
    heroLineL: { en: "Take only what the mountain lends, and return it with your name." },
  },
  {
    id: "s081",
    index: 81,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Sinukuan's Table on Mount Arayat", tl: "Ang Hapag ni Sinukuan sa Bundok Arayat" },
    regionId: "region3",
    culturalGroup: "Kapampangan",
    difficulty: 5,
    mapId: "bundok",
    bossId: "sinukuan",
    duration: 125,
    introL: {
      en: "In the endless noon-dark, the paths of Mount Arayat fold into one another and a long banquet table appears under the trees. Sinukuan, guardian of Arayat, is testing who will sit to take and who will stand to serve.",
      tl: "Sa walang-hanggang dilim ng tanghali, nagkakalapit ang mga daan ng Bundok Arayat at may mahabang hapag ng pagkain sa ilalim ng mga puno. Sinusubok ni Sinukuan, tagapagbantay ng Arayat, kung sino ang uupo upang kumuha at kung sino ang tatayo upang maglingkod.",
    },
    narrativeL: {
      en: "Mount Arayat stands alone on the Central Luzon plain like a green sleeping giant, and Kapampangan tradition says Apung Sinukuan — called Maria Sinukuan in later tellings — keeps a court there where lost travelers are fed enchanted meals. Tonight, with the sun swallowed, the mountain's paths twist, the lanterns under the trees burn without oil, and a table laden with bringhe, tidtad, and tuba stretches beside the trail. At the head of the table, a figure of smoke and gold watches every hand that reaches for the food.",
    },
    threatL: {
      en: "Sinukuan's feast draws greedy hearts and night creatures alike; bungisngis and duwende guard the table while mangkukulam circle the feast's edges.",
    },
    charactersL: {
      en: "Aling Puring, the Arayat rice farmer who first met the headless Pugot, and Mang Disong, a tuba gatherer who once wandered Arayat's paths for three days and came back with a story he never finished telling.",
    },
    locationL: {
      en: "The forested upper trails of Mount Arayat, Pampanga, Central Luzon.",
    },
    objectivesL: [
      { en: "Follow Mang Disong's remembered markers through the folding forest paths." },
      { en: "Set places at Sinukuan's table for the poorest families of the barrio before taking any food." },
      { en: "Pass Sinukuan's trial of sharing and ask for a coal from the hearth of dawn." },
    ],
    encounters: [
      { enemyId: "bungisngis", count: 4, kind: "pack" },
      { enemyId: "sarangay", count: 4, kind: "pack", labelL: { en: "Sarangay bearers of the gathered charms" } },
      { enemyId: "tigmamanukan", count: 3, kind: "pack" },
      { enemyId: "duwende", count: 4, kind: "pack" },
      { enemyId: "mangkukulam", count: 2, kind: "pack" },
    ],
    rewards: { gold: 480, gearRarity: 4 },
    endingL: {
      en: "The hero fills plates for the poor before touching a single bite, and Sinukuan laughs like a crackling hearth-fire. The guardian presses a coal into the hero's palm — the Arayat ember, a piece of dawn that will not die — and the great table vanishes like mist. At the foot of the tree, the golden-collared Sarangay kneels beside a heap of stolen village charms, returning every one, and Sinukuan names it the Keeper of the Charms.",
    },
    references: [
      "Henson, M. A. (1950s–60s). Kapampangan folklore collections.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s080",
    heroLineL: { en: "The mountain feeds those who set a place for others." },
  },
  {
    id: "s082",
    index: 82,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Minokawa's Wing Across the Davao Gulf", tl: "Ang Pakpak ng Minokawa sa Golpo ng Davao" },
    regionId: "region11",
    culturalGroup: "Bagobo / Blaan",
    difficulty: 5,
    mapId: "bundok",
    bossId: "minokawa",
    duration: 125,
    introL: {
      en: "The moon has been swallowed whole and the noon sky over Davao is black as a cave. Minokawa comes again, not for the moon this time, but for the last sliver of the sun.",
      tl: "Nilamon na nang buo ang buwan at itim na parang yungib ang kalangitan sa Davao. Bumalik si Minokawa, hindi para sa buwan kundi para sa huling gilid ng araw.",
    },
    narrativeL: {
      en: "From the eastern slopes of Mount Apo down to the Davao Gulf, the land lies under a darkness that feels like the inside of a closed hand. The Bagobo and Blaan families have climbed to the old meeting place above the mossy forest, where the story-gong of Tuwaang is kept and only struck on the nights when stories must be remembered. Far below, the gulf is a sheet of hammered lead, and a vast wing-beat is rising toward the last bright thread on the horizon.",
    },
    threatL: {
      en: "Minokawa is descending to take the final sliver of the sun, and with every wing-beat busaw and night birds multiply in the dark forest.",
    },
    charactersL: {
      en: "Tatay Mandi and Sari, who survived the first shadow over Apo, and Bai Menang, a Blaan elder who keeps the story of the great bird and the offering that turns it.",
    },
    locationL: {
      en: "The eastern slopes of Mount Apo above the Davao Gulf, Davao Region.",
    },
    objectivesL: [
      { en: "Escort the Bagobo and Blaan families to the old meeting place above the forest." },
      { en: "Strike the Tuwaang story-gong with the elders' leave and light the signal fires along the ridge." },
      { en: "Hold the ridge against Minokawa and drive it away from the sun's last sliver." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tiktik", count: 6, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
      { enemyId: "tahamaling", count: 3, kind: "pack" },
    ],
    rewards: { gold: 470 },
    endingL: {
      en: "When the Tuwaang gong booms across the ridge, Minokawa falters, and the hero's blows drive it back into the dark sky above the gulf. The sun's rim flickers like a coal breathed on, then holds. Bai Menang says Minokawa is not dead — no one kills the great bird — only driven back to sleep, and she tells the hero that the dawn cannot be freed until Apo Sandawa's mountain blesses the light.",
    },
    references: [
      "Benedict, L. W. (1913). \"Bagobo Myths\". Journal of American Folklore.",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Manuel, E. A. (1958). The Maiden of Many Nations (Tuwaang comparative study).",
    ],
    requires: "s081",
    heroLineL: { en: "Strike the gong, and even the dark sky remembers it has an edge." },
  },
  {
    id: "s083",
    index: 83,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Bernardo Carpio Between Two Midnights", tl: "Si Bernardo Carpio sa Pagitan ng Dalawang Hatinggabi" },
    regionId: "region4a",
    culturalGroup: "Tagalog (Rizaleño)",
    difficulty: 4,
    mapId: "gubat",
    bossId: "bernardo_echo",
    duration: 110,
    introL: {
      en: "The mountains of Montalban are grinding so hard that stones roll down the Wawa like hail. Bernardo Carpio is straining against his prison in the dark, and his echo is shaking the whole gorge apart.",
      tl: "Nagkikiskisan nang napakalakas ang mga bundok ng Montalban kaya gumugulong ang mga bato sa Wawa na parang ulan. Nagpupumiglas si Bernardo Carpio sa kanyang kulungan sa dilim, at niyayanig ng kanyang bulong ang buong bangin.",
    },
    narrativeL: {
      en: "The two mountains of Montalban press together above the Wawa River, and in Rizal's oldest legend the strongman Bernardo Carpio is trapped between them, shifting his shoulders whenever the land needs reminding that he is still there. Tonight the legend feels very close: the ground trembles every few minutes, the caves boom with a sound like a giant's sigh, and dust falls from the cliffs into the green river. Ka Andres's ferry rocks at its mooring, and Mira says the echo is calling out for someone to tell it that the lowlands are safe.",
    },
    threatL: {
      en: "Bernardo's echo is cracking the gorge's bridges, and impakto and engkanto are pouring out of the shaken caves.",
    },
    charactersL: {
      en: "Ka Andres, the Wawa River boatman who has ferried pilgrims to the gorge for years, and Mira, the Aeta girl who can tell which echo comes from which cave.",
    },
    locationL: {
      en: "Wawa Gorge and the caves below the mountains of Montalban (Rodriguez), Rizal, CALABARZON.",
    },
    objectivesL: [
      { en: "Help the riverside families cross the Wawa before the old footbridge gives way." },
      { en: "Enter the echo-cave and answer Bernardo's call with the people's promise." },
      { en: "Endure Bernardo's trial of strength and calm the mountains back to rest." },
    ],
    encounters: [
      { enemyId: "impakto", count: 5, kind: "pack" },
      { enemyId: "cafre", count: 3, kind: "pack" },
      { enemyId: "anggitay", count: 3, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "engkanto", count: 3, kind: "pack" },
    ],
    rewards: { gold: 350 },
    endingL: {
      en: "Inside the echo-cave, the hero braces against the grinding stone and tells Bernardo that the lowlands will carry their own weight tonight. The echo repeats the words back, softer each time, until it is only a murmur like a sleeping carabao; the mountains settle with a long groan. On a ledge, the mark of a giant hand glows faintly in the dust, and Mira bows to it before the two walk back down to the river.",
    },
    references: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Fansler, D. S. (1922). Filipino Popular Tales. Stechert.",
      "Plasencia, J. de (1589). Customs of the Tagalogs.",
    ],
    requires: "s082",
    heroLineL: { en: "Tell the mountain the truth, and it will carry its own weight." },
  },
  {
    id: "s084",
    index: 84,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Diwata's Lamp on Kitanglad", tl: "Ang Ilaw ng Diwata sa Kitanglad" },
    regionId: "region10",
    culturalGroup: "Bukidnon / Higaonon / Talaandig",
    difficulty: 5,
    mapId: "gubat",
    bossId: "diwata",
    duration: 120,
    introL: {
      en: "A single warm lamp glows at the spring on Mount Kitanglad, the only light for miles in the endless noon-dark. The diwata who keeps it will not give the dawn water to anyone who lets her lamp go out.",
      tl: "Isang mainit na ilaw ang nagliliwanag sa bukal ng Bundok Kitanglad, ang tanging liwanag sa loob ng napakalawak na dilim. Hindi ibibigay ng diwatang nag-iingat nito ang tubig-liwayway sa sinumang hahayaang mamatay ang kanyang ilaw.",
    },
    narrativeL: {
      en: "High on Mount Kitanglad's mossy slopes, a spring runs ice-cold beneath a giant tree, and the Talaandig, Higaonon, and Bukidnon peoples have long regarded such places as the homes of diwata — guardians of spring, forest, and harvest. Tonight the whole mountain lies under the eclipse, and yet one small lamp burns steadily at the spring's edge, casting a golden circle on the moss. Beyond that circle, the dark presses in with rustling wings and dragging footsteps.",
    },
    threatL: {
      en: "The diwata's lamp is drawing every night creature on the mountain, and busaw, tahamaling, and omen-bird shades are circling its golden ring.",
    },
    charactersL: {
      en: "Ka Duro, the Talaandig elder who first showed the way to the spring, and Lilet, the Higaonon girl who knows how to shield a flame from the wind with her hands.",
    },
    locationL: {
      en: "The sacred spring on the mossy slopes of Mount Kitanglad, Bukidnon, Northern Mindanao.",
    },
    objectivesL: [
      { en: "Reach the spring's golden circle and ask the diwata's leave to help." },
      { en: "Carry the lamp along the spring trail and keep it lit against the dark winds." },
      { en: "Return the lamp to the diwata and receive the jar of dawn water." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "sarimanok_shade", count: 3, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 3, kind: "pack" },
    ],
    rewards: { gold: 440 },
    endingL: {
      en: "The hero cups the lamp through the darkest stretch of the spring trail, and when the last night creature flees, the diwata smiles and pours spring water into a small clay jar. She tells the hero to carry the dawn water to the sea, where the light and the water must meet. The lamp returns to its stone at the spring's edge, and its golden circle grows a little wider before the guardian fades into the tree's shadow.",
    },
    references: [
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s083",
    heroLineL: { en: "A lamp is only a promise that someone is still awake." },
  },
  {
    id: "s085",
    index: 85,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Bakunawa Swallows the Bohol Moon", tl: "Ang Bakunawa at ang Buwan sa Bohol" },
    regionId: "region7",
    culturalGroup: "Boholano / Siquijodnon",
    difficulty: 5,
    mapId: "dagat",
    bossId: "bakunawa",
    duration: 125,
    introL: {
      en: "The whole moon is gone from the sky over the Bohol Sea, and the dark noon has become one long midnight. In Cebuano and Boholano telling, this is the hour Bakunawa swallows the moon — and the hour the people make noise until the moon comes home.",
      tl: "Nawala na ang buong buwan sa kalangitan sa Dagat ng Bohol, at ang madilim na tanghali ay naging isang mahabang hatinggabi. Sa salaysay ng mga Cebuano at Boholano, ito ang oras na nilalamon ni Bakunawa ang buwan — at ang oras na naggagawa ng ingay ang mga tao hanggang bumalik ang buwan.",
    },
    narrativeL: {
      en: "From Panglao's white reef to the cone-shaped hills of Bohol, the islands stand under a moonless noon, lit only by coconut-oil lamps in windows and the red glow of Siquijor's Mount Bandilaan on the horizon. In a coastal barrio, Aling Maring, a Siquijodnon mananambal respected for her herbs and prayers, sets out basins of oil and bundles of healing leaves for the frightened. Out in the Bohol Strait, the water is climbing the reef in long, deliberate swells, and the fishers say the moon-eater is rising.",
    },
    threatL: {
      en: "Bakunawa is rising through the strait, and with the moon swallowed, ekek, mangalok, hukloban, dalaketnon, and sigbin are loose in the dark.",
    },
    charactersL: {
      en: "Aling Maring, a Siquijodnon mananambal who tends the frightened with herbs and quiet prayers, and Teban, a Boholano fisherman who knows the reef's channels by the taste of the sea.",
    },
    locationL: {
      en: "The reef and strait between Panglao Island and the Bohol Sea, Bohol, Central Visayas.",
    },
    objectivesL: [
      { en: "Light a ring of coconut-oil lamps along the shore so the barrio can see the night creatures coming." },
      { en: "Gather the townsfolk's gongs, pots, and drums and raise a din loud enough to frighten the moon-eater." },
      { en: "Strike Bakunawa's coil in the strait and make it return the moon." },
    ],
    encounters: [
      { enemyId: "ekek", count: 5, kind: "pack" },
      { enemyId: "mangalok", count: 4, kind: "pack" },
      { enemyId: "hukloban", count: 4, kind: "pack" },
      { enemyId: "dalaketnon", count: 3, kind: "pack" },
      { enemyId: "kataw", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 3, kind: "pack" },
    ],
    rewards: { gold: 460 },
    endingL: {
      en: "The shore erupts in gongs and pots and shouting, and the hero's blows meet Bakunawa's coil where it rises off the reef. The serpent thrashes, arches its neck to the sky, and coughs the moon free; it rolls up over Bohol like a silver coin and pours cool light onto the strait. Bakunawa sinks away, and Aling Maring presses a small herb charm into the hero's hand for the road ahead.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
      "Jocano, F. L. (1968). Sulod Society (Visayan comparative notes).",
    ],
    requires: "s084",
    heroLineL: { en: "Make noise, keep the lamps lit, and the moon remembers its way home." },
  },
  {
    id: "s086",
    index: 86,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Pah Descends on Lake Sebu", tl: "Ang Pah sa Lawa ng Sebu" },
    regionId: "region12",
    culturalGroup: "T'boli",
    difficulty: 4,
    mapId: "latian",
    bossId: "pah",
    duration: 115,
    introL: {
      en: "A great bird has been circling Lake Sebu since noon, though noon is now as dark as night. The T'boli weavers say the dark pattern in the t'nalak foretold it: Pah, the winged monster of the old Maguindanaon epic.",
      tl: "Isang malaking ibon ang paikot-ikot sa Lawa ng Sebu mula pa tanghali, kahit itim na parang gabi ang tanghali. Sabi ng mga manghahabing T'boli, hinulaan ito ng madilim na disenyo sa t'nalak: si Pah, ang halimaw na may pakpak sa lumang epikong Maguindanaon.",
    },
    narrativeL: {
      en: "Lake Sebu sits in the South Cotabato highlands like a blue mirror ringed by lotus pads and tilapia pens, and the seven waterfalls below it sing through the night. T'boli weavers work their backstrap looms in the weaving houses, coaxing dream-given patterns into t'nalak cloth. Today the lake is black under the eclipse, the lotus flowers have folded shut, and a shadow with wings broad as a vinta sail has been wheeling lower and lower over the fish pens.",
    },
    threatL: {
      en: "Pah's wingbeats are scattering the fish pens and tipping the weaving-house roofs, and night creatures are creeping into the village in its shadow.",
    },
    charactersL: {
      en: "Lola Kenud, a T'boli t'nalak weaver whose loom holds an unfinished dawn pattern, and Mando, a tilapia-pen caretaker who knows every channel of the lake.",
    },
    locationL: {
      en: "The lakeshore and weaving houses of Lake Sebu, South Cotabato, SOCCSKSARGEN.",
    },
    objectivesL: [
      { en: "Secure the tilapia pens and move the weaving house's looms under the stone-walled shelter." },
      { en: "Climb the ridge above the seven waterfalls with Lola Kenud's unfinished t'nalak." },
      { en: "Drive Pah from the lake basin before its wings tear the village roofs apart." },
    ],
    encounters: [
      { enemyId: "busaw", count: 4, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 3, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
    ],
    rewards: { gold: 380 },
    endingL: {
      en: "On the ridge above the seven falls, the hero meets Pah's dive with fire and the beat of a brass gong from the weaving house, and the great bird wheels away toward the far marsh. Lake Sebu grows still, the lotus opens, and Lola Kenud finishes the dawn strip on her loom before the week is out — a golden sun rising over blue water. The village shares tilapia and rice beside the lake, and Mando mends the pens by lamplight.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Cole, M. C. (1916). Philippine Folk Tales. A.C. McClurg.",
    ],
    requires: "s085",
    heroLineL: { en: "What the loom remembers, the wing cannot undo." },
  },
  {
    id: "s087",
    index: 87,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Kurita Rises from the Liguasan Deep", tl: "Ang Kurita sa Kalaliman ng Liguasan" },
    regionId: "region12",
    culturalGroup: "Maguindanaon / Dulangan Manobo",
    difficulty: 5,
    mapId: "latian",
    bossId: "kurita",
    duration: 122,
    introL: {
      en: "The Liguasan Marsh is draining into a whirlpool, and a giant many-armed shape is rising from the deepest hole in the Pulangi. The epic of Indarapatra and Sulayman warned of Kurita; tonight the warning is alive.",
      tl: "Natutuyo ang Latian ng Liguasan dahil sa isang alimpuyo, at may higanteng maraming braso na umaahon mula sa pinakamalalim na hukay ng Pulangi. Nagbabala ang epiko nina Indarapatra at Sulayman tungkol kay Kurita; ngayong gabi, buhay ang babalang iyon.",
    },
    narrativeL: {
      en: "In the Liguasan Marsh, families live on stilt houses above brown water and pole their boats between walls of reed taller than a man. Farida's reed mats dry on the porches, and the evening air smells of woodsmoke, dried fish, and the wet green breath of the marsh. Tonight the water has begun to slide sideways, pulling at the stilts of the floating houses, and out in the deepest pool a huge shape with too many arms is rising, trailing ropes of weed and stolen fish traps.",
    },
    threatL: {
      en: "Kurita is dragging the floating houses toward the whirlpool, and busaw and manananggal are circling the stranded families in the dark.",
    },
    charactersL: {
      en: "Mang Omar, the Maguindanaon fisherman who has poled these channels all his life, and Farida, the reed-mat weaver whose stilt house stands closest to the whirlpool.",
    },
    locationL: {
      en: "The deepest pool of Liguasan Marsh along the Pulangi River, Maguindanao, SOCCSKSARGEN.",
    },
    objectivesL: [
      { en: "Cut the drag-ropes and mooring lines that are pulling the floating houses toward the whirlpool." },
      { en: "Evacuate the families to the high bank and calm the children with Farida's mat-weaving songs." },
      { en: "Row into the pool's edge and drive Kurita back down into its deep hole." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 3, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 450 },
    endingL: {
      en: "From the rim of Mang Omar's boat, the hero cuts at Kurita's reaching arms until the giant sinks backward into the deepest pool with a gulp that sends the marsh water spinning the other way. The Pulangi refills the drained channels, the stilt houses settle onto an even keel, and Farida finishes the mat she was weaving by torchlight. The elders say the old victory of Sulayman has been sung again, and the marsh keeps its own.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s086",
    heroLineL: { en: "The old songs are not dead; they are instructions." },
  },
  {
    id: "s088",
    index: 88,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "The Berberoka's Hoard at Midnight", tl: "Ang Kayamanan ng Berberoka sa Hatinggabi" },
    regionId: "region1",
    culturalGroup: "Ilocano / Itneg",
    difficulty: 4,
    mapId: "bundok",
    bossId: "berberoka",
    duration: 110,
    introL: {
      en: "The spring above the terraces has gone dry again in the black noon, and the old river giant has come back for the village's offerings. This time the Berberoka has something the Sarangay left behind.",
      tl: "Natuyo na naman ang bukal sa itaas ng mga palayan sa itim na tanghali, at bumalik ang matandang higante ng ilog para sa mga handog ng nayon. Sa pagkakataong ito, may iniwan ang Sarangay na tinatago ng Berberoka.",
    },
    narrativeL: {
      en: "The terraced hills and cane slopes of the Ilocos foothills are dry and silent under the eclipse, and the bamboo irrigation pipes that normally sing with water hang empty. Nanay Iska's loom stands idle, Tatay Iloy's fields are cracking, and the village shrine where the Sarangay's golden cache was placed for safekeeping has been broken open. On the dry creek bed, huge webbed footprints lead up to a pool that has no business existing in a drought.",
    },
    threatL: {
      en: "The Berberoka has swallowed the spring and the village's talismans again, and the night creatures drawn to the dry riverbed are closing in on the farms.",
    },
    charactersL: {
      en: "Nanay Iska, the Itneg weaver who kept watch over the village shrine, and Tatay Iloy, the Ilocano farmer whose terraces depend on the spring.",
    },
    locationL: {
      en: "The dried irrigation spring and terraced slopes above Vigan, Ilocos Sur.",
    },
    objectivesL: [
      { en: "Track the webbed footprints up the dry creek bed to the Berberoka's hidden pool." },
      { en: "Find the Sarangay's cache of talismans in the hollow stone before the giant swallows it." },
      { en: "Outwit the Berberoka again and make it release the spring." },
    ],
    encounters: [
      { enemyId: "batibat", count: 3, kind: "pack" },
      { enemyId: "kaibaan", count: 6, kind: "pack" },
      { enemyId: "kikik", count: 4, kind: "pack" },
      { enemyId: "alalia", count: 4, kind: "pack" },
      { enemyId: "tikbalang", count: 2, kind: "pack" },
    ],
    rewards: { gold: 350 },
    endingL: {
      en: "Fooled by the river folk's oldest trick once more, the Berberoka spits out the water and the stolen charms with a roar of disgust, and the spring rushes down the terraces like a flock of white birds. The Sarangay's cache is recovered safe from the hollow stone, every charm unbroken, and the village carries it to Vigan's old chapel for guarding. Nanay Iska weaves a cloth to wrap the cache, and the farmers light their lamps along the ditch.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Yabes, L. Y. (1930s). Ilocano epic studies on Lam-Ang.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s087",
    heroLineL: { en: "A hoarder's greed is easily tricked by a little cleverness." },
  },
  {
    id: "s089",
    index: 89,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Oryol Coils Around Mayon's Dark Crown", tl: "Ang Oryol sa Korona ng Mayon" },
    regionId: "region5",
    culturalGroup: "Bikolano (Albayano)",
    difficulty: 5,
    mapId: "bundok",
    bossId: "oryol",
    duration: 120,
    introL: {
      en: "In the sunless noon, Oryol has climbed back to the rim of Mayon and wound its coils around the crater. Its hum is pulling the whole barrio up the slope like a tide.",
      tl: "Sa walang-araw na tanghali, umakyat muli si Oryol sa labi ng Mayon at pumulupot sa bunganga nito. Hinihila ng kanyang huni ang buong baryo paakyat ng dalisdis na parang taog.",
    },
    narrativeL: {
      en: "Mayon's cone is a black silhouette against a purple-black noon, its crater glowing faintly like a banked coal. The coconut groves below are silent, the sili patches smell of rain that never falls, and the road up the volcano is lined with neighbors walking in their sleep, humming a tune that makes the teeth ache. In the Ibalong epic, Oryol was the serpent whose song Handyong had to answer; tonight the serpent has come back to the place where Bicol's fire is born.",
    },
    threatL: {
      en: "Oryol's song is dragging the spellbound villagers toward the crater's edge, and magindara, ungo, and manananggal prowl the slope in its wake.",
    },
    charactersL: {
      en: "Mang Badong, the Donsol boatman who guided climbers up Mayon before the dark, and Cita, the abaca farmer who refuses to lose her neighbors to the hum.",
    },
    locationL: {
      en: "The crater rim and upper slopes of Mayon Volcano, Albay, Bicol Region.",
    },
    objectivesL: [
      { en: "Wake the humming villagers below the cloud line with drums and cold water." },
      { en: "Climb the lahar gully to the rim where Oryol's coils are tightening." },
      { en: "Break Oryol's song and drive the serpent back beneath the crater before Mayon wakes." },
    ],
    encounters: [
      { enemyId: "magindara", count: 4, kind: "pack" },
      { enemyId: "ungo", count: 5, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 440 },
    endingL: {
      en: "At the rim, the hero beats the old gong rhythm until Oryol's song cracks, then drives the serpent down into the old lava tube as the crater shudders once and steadies. Below, the spellbound villagers wake on the road with ash in their hair and gongs still ringing in their ears. Mayon's glow softens, the first hint of grey touches the eastern horizon, and Albay's people know the night is not yet over.",
    },
    references: [
      "Aguilar, C. (trans./ed.). Ibalong: The Bikol Folk Epic.",
      "Realubit, M. L. (1983). Bikols of the Philippines.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s088",
    heroLineL: { en: "Sing back to the serpent with your own beat, and its spell breaks." },
  },
  {
    id: "s090",
    index: 90,
    act: 5,
    actTitleL: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
    titleL: { en: "Kanlaon at the Midnight Hour", tl: "Ang Kanlaon sa Hatinggabi" },
    regionId: "region6",
    culturalGroup: "Hiligaynon / Negrense",
    difficulty: 5,
    mapId: "baryo",
    bossId: "kanlaon",
    duration: 135,
    introL: {
      en: "The eclipse has reached its deepest point, and Mount Kanlaon answers with fire. Lead the barangay through the ash to higher ground, ring the old bell, and calm the mountain before midnight swallows the last hope of dawn.",
      tl: "Naabot na ng eklipse ang pinakamalalim nitong bahagi, at sumagot ang Bundok Kanlaon ng apoy. Ihatid ang barangay sa mataas na lupain sa gitna ng abo, patunugin ang lumang kampana, at patahimikin ang bundok bago lamunin ng hatinggabi ang huling pag-asa ng liwayway.",
    },
    narrativeL: {
      en: "At the foot of Mount Kanlaon, the sugar fields are lit from above by a red glow that is not the sun, and ash falls like warm grey snow on the roofs of the barangay. The chapel bell has begun to toll by itself in the wind, the evacuation trucks are stuck in the cane road, and Aling Bebang is carrying a newborn wrapped in a banana-leaf mat because there was no time for anything else. The mountain's guardian, the old dragon-serpent of Negros storytelling, is not cruel tonight — it is frightened, and it is shaking.",
    },
    threatL: {
      en: "Kanlaon's eruption is driving the whole barangay onto the ash-choked road while wakwak, santelmo, and all the aswang shapes of Capiz and Negros gather in the smoke.",
    },
    charactersL: {
      en: "Ka Dodo, the sugarcane cutter who knows every path between the burning fields, and Aling Bebang, the midwife who delivered the barangay's newest child as the ash began to fall.",
    },
    locationL: {
      en: "A sugarcane barangay and old chapel on the lower slopes of Mount Kanlaon, Negros Occidental, Western Visayas.",
    },
    objectivesL: [
      { en: "Escort the families and Aling Bebang's newborn along the cane road to the chapel on higher ground." },
      { en: "Ring the old chapel bell to guide the stragglers through the ash and hold back the night." },
      { en: "Climb to the boundary stone on Kanlaon's slope and calm the mountain with the people's promise." },
    ],
    encounters: [
      { enemyId: "wakwak", count: 4, kind: "pack" },
      { enemyId: "aswang_ibon", count: 4, kind: "pack" },
      { enemyId: "aswang_pusa", count: 4, kind: "pack" },
      { enemyId: "aswang_aso", count: 4, kind: "pack" },
      { enemyId: "santelmo", count: 4, kind: "pack" },
      { enemyId: "manggagaway", count: 3, kind: "pack" },
    ],
    rewards: { gold: 560, gearRarity: 5 },
    endingL: {
      en: "At the boundary stone, the hero plants the people's promise in the ash — rice, tuba, and a strip of abaca cloth — and the mountain's fire sinks bank to bank like a tired animal lying down. The old bell rings out across the barangay, steady and clear, and every family answers with a lamp in the window. As the newborn cries in Aling Bebang's arms, a thin silver crack opens at the moon's edge: the midnight is breaking, and the race for the dawn begins.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Jocano, F. L. (1969). Outline of Philippine Mythology. Centro Escolar University.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s089",
    heroLineL: { en: "Ring the bell louder than the mountain's anger." },
  },
  /* ================================================================== */
  /*  ACT VI — THE BREAKING DAWN (s091–s108)                             */
  /* ================================================================== */
  {
    id: "s091",
    index: 91,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Ape-Lord of the Dawn Ember", tl: "Ang Amomongo at ang Unang Bagang" },
    regionId: "region1",
    culturalGroup: "Ilocano / Itneg",
    difficulty: 4,
    mapId: "bundok",
    bossId: "amomongo",
    duration: 108,
    introL: {
      en: "After the midnight eruption, a single ember of dawn burns in the Abra cane slopes, guarded by the Amomongo. The Sarangay's golden collar lies at the mouth of its grove, asking the hero to go in with an open hand.",
      tl: "Matapos ang pagputok sa hatinggabi, may isang bagang ng liwayway na nagliliwanag sa tubuhan ng Abra, binabantayan ng Amomongo. Nakalatag ang ginintuang kuwintas ng Sarangay sa bibig ng kanyang gubat, nag-aanyaya sa bayaning pumasok nang bukas ang palad.",
    },
    narrativeL: {
      en: "In the Abra highlands the night has lasted too long, and the tobacco barns and cane slopes are grey with ash that drifted all the way from Kanlaon's cloud. Nanay Iska's loom stands wrapped against the cold, and Lito's goats crowd close to the cooking fire. Yet high in the old banyan at the forest edge, a small orange light glows like a coal that refuses to die — the ember the Sarangay carried north, guarded now by the shaggy ape-lord who once raided the cane.",
    },
    threatL: {
      en: "The Amomongo is fiercely protective of the ember, and the night's creatures — kaibaan, alalia, kikik, and batibat — are drawn to its glow.",
    },
    charactersL: {
      en: "Nanay Iska, the Itneg weaver who has kept her loom and her lamp ready through the long night, and Lito, the goat-herd boy who once showed the hero the way to the banyan.",
    },
    locationL: {
      en: "The cane slopes and old banyan at the forest edge of the Abra highlands, Cordillera borderlands.",
    },
    objectivesL: [
      { en: "Pick up the Sarangay's golden collar at the grove's mouth and carry it as a token of peace." },
      { en: "Calm the Amomongo with offerings of bananas and salt without cutting the banyan." },
      { en: "Take the dawn ember from the banyan hollow and wrap it in Nanay Iska's woven cloth." },
    ],
    encounters: [
      { enemyId: "kaibaan", count: 6, kind: "pack" },
      { enemyId: "alalia", count: 5, kind: "pack" },
      { enemyId: "kikik", count: 4, kind: "pack" },
      { enemyId: "batibat", count: 3, kind: "pack" },
    ],
    rewards: { gold: 330 },
    endingL: {
      en: "With the golden collar set at the banyan's roots and the offerings laid beside it, the Amomongo's hackles slowly smooth; it hoots once, almost politely, and pushes the glowing ember toward the hero with one long finger. Nanay Iska wraps the ember in a strip of Abel Iloco cloth, and the dark sky over the cane slopes shows its first thin grey thread. Lito cheers, and the little company turns east toward the Cagayan River.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s073",
    heroLineL: { en: "The first ember is never taken; it is accepted." },
  },
  {
    id: "s092",
    index: 92,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Kapre Who Held the River's Mouth", tl: "Ang Kapre sa Bibig ng Ilog" },
    regionId: "region2",
    culturalGroup: "Ibanag / Itawes",
    difficulty: 4,
    mapId: "dagat",
    bossId: "kapre",
    duration: 105,
    introL: {
      en: "The Cagayan River's mouth is blocked by a giant balete and a Kapre who refuses to let any light pass to the sea. An old ferryman says the Kapre only wants its tribute — and its peace.",
      tl: "Nakaharang sa bibig ng Ilog Cagayan ang isang higanteng balete at isang Kapre na ayaw magpadaan ng liwanag patungong dagat. Sabi ng matandang bangkero, handog lamang — at kapayapaan — ang hinihingi ng Kapre.",
    },
    narrativeL: {
      en: "Where the Cagayan River finally meets the sea at Aparri, nipa palms bow over the banks and the ferry has crossed from bank to bank for more generations than anyone can count. Ibanag and Itawes fishermen know the river's moods, and they still speak softly when passing the giant balete on the northern point. Tonight the balete has grown across the channel like a gate, a red cigar-glow pulses in its branches, and the river water smells of nipa vinegar and old smoke.",
    },
    threatL: {
      en: "The Kapre's gate is holding back the dawn light gathered in the north, and anitu and sea creatures are pressing on the trapped ferry and its passengers.",
    },
    charactersL: {
      en: "Mang Tomas, an Ibanag ferryman who has poled the river mouth since he was a boy, and Rosing, a vendor of nipa vinegar and rice cakes who feeds the stranded passengers on the bank.",
    },
    locationL: {
      en: "The mouth of the Cagayan River at Aparri, Cagayan Valley.",
    },
    objectivesL: [
      { en: "Bring the ferry's passengers safely to the southern bank under the balete's shadow." },
      { en: "Prepare the ferryman's offering of rice cake, vinegar, and tuba and set it on the balete's roots." },
      { en: "Calm the Kapre and make it lift its branches so the ember can pass to the sea-lanes." },
    ],
    encounters: [
      { enemyId: "anitu", count: 5, kind: "pack" },
      { enemyId: "sirena", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 3, kind: "pack" },
    ],
    rewards: { gold: 310 },
    endingL: {
      en: "The Kapre accepts the rice cakes and the jar of tuba with a rumble like distant thunder, then stretches one long arm down to the river and gently poles the ferry across the bar. Its branches lift from the channel like a curtain, and the first grey light of dawn slips through the gap and out to the sea. Mang Tomas spits over the side for luck, Rosing offers the hero a rice cake for the voyage, and the ember sails east.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Jocano, F. L. (1969). Outline of Philippine Mythology. Centro Escolar University.",
    ],
    requires: "s091",
    heroLineL: { en: "A river's mouth is a door; pay the toll with courtesy." },
  },
  {
    id: "s093",
    index: 93,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Tigbalang King's Golden Bridle", tl: "Ang Ginintuang Rendahan ng Haring Tikbalang" },
    regionId: "car",
    culturalGroup: "Ibaloi / Kankanaey",
    difficulty: 5,
    mapId: "bundok",
    bossId: "haring_tikbalang",
    duration: 125,
    introL: {
      en: "The Tigbalang King of Pulag has lost his golden bridle, and without it he cannot part the clouds to let the dawn cross the Cordillera. Find the bridle in the thunder-cave and return it to the pass.",
      tl: "Nawala ang ginintuang rendahan ng Haring Tigbalang ng Pulag, at kung wala ito ay hindi niya mabubuka ang mga ulap upang makatawid ang liwayway sa Kordilyera. Hanapin ang rendahan sa yungib ng kulog at ibalik sa daan.",
    },
    narrativeL: {
      en: "Above the pine ridges and the terraced valleys of the Cordillera, Mount Pulag's clouds have turned iron-grey and refuse to lift, holding the whole mountain range in a cold half-dark. Kiko's vegetable plots are rimed with frost, and Apo Dalisay's cloud signs all point to a locked sky. At the narrow pass, the Haring Tikbalang paws the ground and snorts with worry: his golden bridle, the old token of the pact between the mountain people and the spirit of the pass, was carried off by a trickster wind into the thunder-cave below the ridge.",
    },
    threatL: {
      en: "Without the bridle the pass stays shut, and the tikbalang's restless herd and the cave's guardian spirits make the ridges dangerous to cross.",
    },
    charactersL: {
      en: "Apo Dalisay, the Ibaloi elder who reads the cloud signs, and Kiko, the vegetable farmer from Buguias who knows the cave paths below the pass.",
    },
    locationL: {
      en: "The high pass and thunder-cave below Mount Pulag, Benguet, Cordillera Administrative Region.",
    },
    objectivesL: [
      { en: "Follow the trickster wind's trail of turned-around footprints to the thunder-cave." },
      { en: "Find the golden bridle among the cave's glittering hoards without being fooled by illusions." },
      { en: "Return the bridle to the Haring Tikbalang and ask him to part the clouds over the Cordillera." },
    ],
    encounters: [
      { enemyId: "bulul_guardian", count: 4, kind: "pack" },
      { enemyId: "anito", count: 5, kind: "pack" },
      { enemyId: "tigmamanukan", count: 3, kind: "pack" },
      { enemyId: "tikbalang", count: 4, kind: "pack" },
    ],
    rewards: { gold: 470 },
    endingL: {
      en: "The hero walks out of the thunder-cave with the golden bridle over one arm, shirt inside out and laughing at the trickster wind's last joke. The Haring Tikbalang lowers his head to receive the bridle, then rears and strikes the clouds apart with his hooves, opening a long corridor of pale gold across the Cordillera. He tells the hero that his kindred king in Samar holds the eastern gate, and the road to the sea lies east.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Barton, R. F. (1946). The Religion of the Ifugaos.",
    ],
    requires: "s092",
    heroLineL: { en: "A king is only as tall as the promise he keeps." },
  },
  {
    id: "s094",
    index: 94,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Sinukuan's Feast of the Last Ember", tl: "Ang Piging ni Sinukuan sa Huling Bagang" },
    regionId: "region3",
    culturalGroup: "Kapampangan",
    difficulty: 5,
    mapId: "bundok",
    bossId: "sinukuan",
    duration: 130,
    introL: {
      en: "Sinukuan calls the barrios of Arayat to a feast at the mountain's gate, where every stolen charm must be returned and every lamp shared. The guardian will bless the dawn ember only after seeing who the hero remembers at the table.",
      tl: "Tinatawag ni Sinukuan ang mga baryo ng Arayat sa isang piging sa pintuan ng bundok, kung saan dapat ibalik ang bawat nakuhang anting-anting at ibahagi ang bawat ilaw. Pagpapalain lamang ng tagapagbantay ang bagang ng liwayway matapos nitong makita kung sino ang naaalala ng bayani sa hapag.",
    },
    narrativeL: {
      en: "The slopes of Mount Arayat are crowded tonight — not with monsters, but with people. Farmers from Arayat, tuba gatherers from the cane towns, and children carrying paper lanterns climb the winding trail toward the guardian's table. At the head of the table Sinukuan waits in robes of forest-green and gold, and beside the path stands the golden-collared Sarangay with a great bundle of harvest charms and old agimats slung across its back, returning to each family what it borrowed.",
    },
    threatL: {
      en: "The Sarangay's herd is skittish after its long journey, and night creatures still circle the lantern-lit trail hoping to snatch the returned charms.",
    },
    charactersL: {
      en: "Aling Puring, the Arayat rice farmer who has kept a place at her table for travelers since the first night of the dark, and Mang Disong, the tuba gatherer who pours for the feast.",
    },
    locationL: {
      en: "The forested upper slopes and gate of Mount Arayat, Pampanga, Central Luzon.",
    },
    objectivesL: [
      { en: "Set places at Sinukuan's table for the poorest families and the travelers before anyone eats." },
      { en: "Help the Sarangay return the gathered charms and talismans to their rightful owners." },
      { en: "Present the ember from Abra to Sinukuan and receive the guardian's blessing on the road to dawn." },
    ],
    encounters: [
      { enemyId: "bungisngis", count: 4, kind: "pack" },
      { enemyId: "sarangay", count: 5, kind: "pack", labelL: { en: "Sarangay bearers returning the charms" } },
      { enemyId: "tigmamanukan", count: 3, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
      { enemyId: "duwende", count: 4, kind: "pack" },
    ],
    rewards: { gold: 500 },
    endingL: {
      en: "When every charm is back in its owner's hands and the last bowl is filled for a stranger, Sinukuan rises and blesses the Arayat ember and the bundled charms alike. The Sarangay lowers its head, and Sinukuan names it Tagapag-ingat ng Agimat, Keeper of the Charms, and bids it walk with the hero to the eastern sea. Dawn-light spills from the mountain's eastern shoulder as the feast breaks up into singing.",
    },
    references: [
      "Henson, M. A. (1950s–60s). Kapampangan folklore collections.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s093",
    heroLineL: { en: "The feast is not what is on the table, but who is seated there." },
  },
  {
    id: "s095",
    index: 95,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Pugot Who Rang the Dawn Bell", tl: "Ang Pugot na Nagpatunog ng Kampana" },
    regionId: "region3",
    culturalGroup: "Ayta / Aeta (Pinatubo)",
    difficulty: 5,
    mapId: "bundok",
    bossId: "pugot",
    duration: 125,
    introL: {
      en: "The old church bell has vanished from the lowland town, carried into the lahar ravines of Pinatubo by a headless giant. Without its ring, the people have no alarm to call the dawn.",
      tl: "Nawala ang lumang kampana ng simbahan sa bayan, dinala ng isang walang ulong higante sa mga bangin ng lahar ng Pinatubo. Kung walang tunog nito, walang hudyat ang mga tao upang tawagin ang liwayway.",
    },
    narrativeL: {
      en: "The lahar valleys below Mount Pinatubo are pale grey ribbons carved through green hills, and the Ayta communities who returned to the mountain after the great eruption still know its old paths and its old courtesies. Tonight, in the long dark, the church bell of the lowland town has gone missing, and the banana groves at the foot of the ravine echo with a muffled, confused clanging. Aeta trail-markers woven from cogon grass have been knocked down along the path where something very heavy walked.",
    },
    threatL: {
      en: "The Pugot is panicked by the dark and the bell's clanging is drawing night creatures down the lahar ravine.",
    },
    charactersL: {
      en: "Ka Berto, an Aeta elder who remembers the mountain before the eruption, and Nita, the daughter of the lowland town's bell-ringer.",
    },
    locationL: {
      en: "The lahar-cut ravines and foothills of Mount Pinatubo, Zambales–Pampanga border, Central Luzon.",
    },
    objectivesL: [
      { en: "Rebuild the Aeta trail markers along the lahar path so the way back stays clear." },
      { en: "Follow the muffled clanging to the bamboo ravine where the Pugot hides with the bell." },
      { en: "Calm the Pugot, help it carry the bell home, and ring the dawn alarm as the sky pales." },
    ],
    encounters: [
      { enemyId: "bungisngis", count: 4, kind: "pack" },
      { enemyId: "sarangay", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "tigmamanukan", count: 3, kind: "pack" },
    ],
    rewards: { gold: 470 },
    endingL: {
      en: "In the bamboo ravine, the hero does not raise a blade at the trembling headless giant; instead they knock a slow, steady rhythm on the bell's rim until the Pugot remembers its shape. The Pugot lifts the bell onto its broad shoulders and carries it back to the town as gently as a child, and at the first cockcrow it sets it down in the belfry and is gone into the banana grove. Nita pulls the rope; the bell's note rolls out over the ash and toward the brightening east.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Henson, M. A. (1950s–60s). Kapampangan folklore collections.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s094",
    heroLineL: { en: "Help the frightened giant carry what it stole, and you may get a bell-ringer." },
  },
  {
    id: "s096",
    index: 96,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Makiling's Dew-Lanterns Before Daybreak", tl: "Ang Mga Lampara-dew ni Makiling Bago Sumikat" },
    regionId: "region4a",
    culturalGroup: "Tagalog (Lagunense)",
    difficulty: 5,
    mapId: "gubat",
    bossId: "makiling",
    duration: 128,
    introL: {
      en: "The seed of dawn has sprouted into a thread of light, but the path down Mount Makiling is still black. Makiling asks for dew-lanterns on every tree along the trail — not one tree may be left dark.",
      tl: "Sumibol na ang butil ng liwayway bilang hibla ng liwanag, ngunit itim pa rin ang daan pababa ng Bundok Makiling. Hinihiling ni Makiling ang mga lampara-dew sa bawat puno sa daan — walang punong maiiwang madilim.",
    },
    narrativeL: {
      en: "Mount Makiling's bamboo groves drip with cold dew even in the endless dark, and the mountain's guardian has told the hero that the road to the eastern sea can only be seen from the peak of Pulag if every tree on Makiling's trail carries a light. The forest is alive with quiet noises: lambana flit between the ferns, an engkanto's laugh rings from a narra tree, and the cafre of the lower slopes rattle their bamboo horns. At the trailhead, Aling Miding and Nilo carry baskets of hollow bamboo tubes for the lanterns.",
    },
    threatL: {
      en: "The night creatures of Makiling would rather keep the forest dark, and they are stealing the dew and snuffing out every lantern they can reach.",
    },
    charactersL: {
      en: "Aling Miding, the Los Baños herb gatherer who knows where the coldest dew collects, and Nilo, the farmer from Bay who carries the basket of bamboo lantern-tubes.",
    },
    locationL: {
      en: "The bamboo groves and forest trails of Mount Makiling, Laguna, CALABARZON.",
    },
    objectivesL: [
      { en: "Fill the bamboo lantern-tubes with cold dew from Makiling's ferns and springs." },
      { en: "Hang a dew-lantern on every tree along the trail without skipping a single one." },
      { en: "Protect the dew-lanterns from the night creatures and present the lit trail to Makiling." },
    ],
    encounters: [
      { enemyId: "lambana", count: 5, kind: "pack" },
      { enemyId: "engkanto", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 5, kind: "pack" },
      { enemyId: "anggitay", count: 3, kind: "pack" },
      { enemyId: "cafre", count: 3, kind: "pack" },
    ],
    rewards: { gold: 490 },
    endingL: {
      en: "When the last lantern is hung on the last tree, the whole mountainside glows with cool silver-gold dew-light, and Makiling appears between two giant bamboo stalks with a rare, warm smile. She gives the hero a walking staff of Makiling bamboo with a single leaf that never wilts, and tells them it will find water in the dark. The forest gate swings open, and the path east toward the sea is lit.",
    },
    references: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Fansler, D. S. (1922). Filipino Popular Tales. Stechert.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s095",
    heroLineL: { en: "Count every tree, and the mountain will count you as its friend." },
  },
  {
    id: "s097",
    index: 97,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Tigbalang King of Samar's Dawn Gate", tl: "Ang Haring Tigbalang sa Pintuan ng Liwayway sa Samar" },
    regionId: "region8",
    culturalGroup: "Waray",
    difficulty: 5,
    mapId: "gubat",
    bossId: "haring_tikbalang",
    duration: 125,
    introL: {
      en: "The eastern gate of the dawn is guarded by the Tigbalang King of Samar, and the amalanhig walk the limestone paths between his forest and the San Juanico Strait. The king will open the gate only for someone who can outwit the dead.",
      tl: "Ang pintuan ng liwayway sa silangan ay binabantayan ng Haring Tigbalang ng Samar, at naglalakad ang mga amalanhig sa mga daang batong-apog sa pagitan ng kanyang gubat at ng Kipot ng San Juanico. Bubuksan lamang ng hari ang pintuan para sa sinumang makalulusutan sa mga patay.",
    },
    narrativeL: {
      en: "In Samar's limestone country, the forest above Sohoton crouches on cliffs above narrow rivers, and the San Juanico Strait glitters darkly between Samar and Leyte. Waray storytelling warns travelers about the amalanhig, the dead who rise stiff as bamboo with arms outstretched and chase the living — and mothers still tell children to climb a low branch or lie in the bottom of a boat to escape them. Tonight the old dead are walking the limestone paths in the endless dark, and at the forest's eastern edge a horse-headed king stands barring the way to the strait.",
    },
    threatL: {
      en: "The amalanhig horde is closing in on the Basey folk, and the Tigbalang King's night creatures are testing every soul who tries to pass the eastern gate.",
    },
    charactersL: {
      en: "Nanay Ludy, the Basey banig weaver who carries a lantern woven into a mat-frame, and Jun-Jun, the cave guide's son who knows the low branches and hidden limestone hollows.",
    },
    locationL: {
      en: "The limestone forest above Sohoton and the shore of the San Juanico Strait, Samar, Eastern Visayas.",
    },
    objectivesL: [
      { en: "Guide the Basey families through the amalanhig-haunted paths using low branches and river hollows." },
      { en: "Reach the eastern edge of the forest and face the Tigbalang King's challenge." },
      { en: "Calm the king, open the dawn gate, and send the signal fire across the San Juanico Strait." },
    ],
    encounters: [
      { enemyId: "amalanhig", count: 8, kind: "ring", labelL: { en: "Amalanhig ring of the limestone path" } },
      { enemyId: "mambabarang", count: 4, kind: "pack" },
      { enemyId: "aswang_baboy", count: 5, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 480 },
    endingL: {
      en: "The hero outwits the amalanhig with Jun-Jun's low branches and a borrowed boat's hollow, then stands before the Tigbalang King without flinching. The king stamps once, laughs like wind through bamboo, and steps aside; the forest gate opens onto the dark strait, where the first grey light is already gathering. Nanay Ludy lights the signal fire, and its flame leaps from headland to headland across the San Juanico toward the Visayas.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Hart, D. V. & Hart, H. C. (1966). Maka-andog: A Reconstruction (Waray folklore).",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
    ],
    requires: "s096",
    heroLineL: { en: "Duck under the branch, lie low in the boat, and the dead will pass you by." },
  },
  {
    id: "s098",
    index: 98,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Kugtong at the Turning of the Sulu Tide", tl: "Ang Kugtong sa Pagbabago ng Taog sa Sulu" },
    regionId: "region9",
    culturalGroup: "Sama / Badjao / Zamboangueño",
    difficulty: 5,
    mapId: "dagat",
    bossId: "kugtong",
    duration: 120,
    introL: {
      en: "The dawn light must cross the Sulu Sea, but the tide has stopped turning and an old giant grouper blocks the deep channel. Guide it out to its spawning ground before the wind dies completely.",
      tl: "Kailangang tawirin ng liwayway ang Dagat Sulu, ngunit tumigil ang pagbabago ng taog at may matandang higanteng lapu-lapu na humaharang sa malalim na lagusan. Itaboy ito patungo sa kanyang pamumugaran bago tuluyang mamatay ang hangin.",
    },
    narrativeL: {
      en: "Off Zamboanga's flower-scented shore, the Sulu Sea lies flat and dark under the endless noon-dark, and the vinta sails hang slack against their masts. Tuan Malik's boatyard has worked through the night patching sails, and Dayang Sitti has kept a lantern burning at the end of the pier so the boats can find their way back. The old tide tables in Tuan Malik's head say the water should have turned an hour ago; instead, a huge shadow has settled in the deep channel, and the reef fish have vanished.",
    },
    threatL: {
      en: "Kugtong has claimed the deep channel, and siyokoy, gimokud, balbal, and berbalang are swarming the becalmed vinta fleet.",
    },
    charactersL: {
      en: "Tuan Malik, the Sama boat-builder who has sailed these waters since boyhood, and Dayang Sitti, the young diver who knows the pearl beds and the channels between them.",
    },
    locationL: {
      en: "The deep channel and vinta lanes of the Sulu Sea off Zamboanga City, Zamboanga Peninsula.",
    },
    objectivesL: [
      { en: "Finish patching the vinta sails and gather the fleet at the pier before the last wind dies." },
      { en: "String glowing lure-lanterns across the channel to draw Kugtong out of the shipping lane." },
      { en: "Guide Kugtong to its spawning ground in the deep water and carry the light across the Sulu Sea." },
    ],
    encounters: [
      { enemyId: "siyokoy", count: 5, kind: "pack" },
      { enemyId: "gimokud", count: 6, kind: "pack" },
      { enemyId: "balbal", count: 4, kind: "pack" },
      { enemyId: "berbalang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
      { enemyId: "sirena", count: 4, kind: "pack" },
    ],
    rewards: { gold: 440 },
    endingL: {
      en: "Trailing a string of glowing lure-lanterns, the hero and Dayang Sitti lead the old Kugtong out of the channel toward the deep reef where its kind gather. The great fish turns away, the tide shudders and begins to move, and Tuan Malik's vinta catches the first breath of the dawn wind. The fleet sails east toward the Visayas, Dayang Sitti's lantern at the masthead, and Tuan Malik ties a woven sail-charm to the hero's wrist.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Saleeby, N. M. (1908). The History of Sulu (folklore notes).",
      "Writers of the Subanon oral tradition (as documented in Mindanao ethnographies).",
    ],
    requires: "s097",
    heroLineL: { en: "The tide turns for those who wait, watch, and light a lamp for the wind." },
  },
  {
    id: "s099",
    index: 99,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Tarabusaw at the Ford of the Pulangi", tl: "Ang Tarabusaw sa Tawiran ng Pulangi" },
    regionId: "region12",
    culturalGroup: "Maguindanaon",
    difficulty: 5,
    mapId: "latian",
    bossId: "tarabusaw",
    duration: 135,
    introL: {
      en: "The first true light is touching Mindanao, but Tarabusaw has returned to block the Pulangi ford, wounded and raging. Open the water road so the dawn can reach the sea.",
      tl: "Nasasabitan na ng tunay na liwanag ang Mindanao, ngunit bumalik si Tarabusaw upang harangin ang tawiran ng Pulangi, sugatan at galit. Buksan ang daan sa tubig upang makarating ang liwayway sa dagat.",
    },
    narrativeL: {
      en: "Dawn reaches the Liguasan Marsh from the east like a slow tide of amber, turning the reed tops to copper and the water to hammered bronze. The floating houses of the Maguindanaon have begun to stir, and Mang Omar is boiling rice for the first morning meal in what feels like a year. But at the Pulangi ford — the only water road wide enough for the dawn light to reach the sea — Tarabusaw has dragged itself out of the reeds, scarred and bellowing, too angry and hurt to let anything pass.",
    },
    threatL: {
      en: "Tarabusaw's rage is blocking the ford, and busaw and night creatures are feeding on the fear of the families trapped on the floating houses.",
    },
    charactersL: {
      en: "Mang Omar, the Maguindanaon fisherman who has poled the marsh since boyhood, and Farida, the reed-mat weaver who refuses to abandon her loom by the water.",
    },
    locationL: {
      en: "The Pulangi ford at the heart of Liguasan Marsh, Maguindanao, SOCCSKSARGEN.",
    },
    objectivesL: [
      { en: "Distract Tarabusaw away from the floating houses and the fish corrals." },
      { en: "Clear the ford's wooden stakes and fish traps so the water road opens." },
      { en: "Turn Tarabusaw back into the deep reeds without killing it, and let the golden light reach the sea." },
    ],
    encounters: [
      { enemyId: "busaw", count: 6, kind: "pack" },
      { enemyId: "sigbin", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 560, gearRarity: 5 },
    endingL: {
      en: "The hero meets Tarabusaw at the ford with fire and noise, then steps aside at the last moment and lets the beast charge past into the deep reeds beyond the channel. The Pulangi runs clear and gold, carrying the morning light toward the sea, and the families on the floating houses cup their hands and call the dawn by name. Farida hangs her finished reed mat on the porch, and Mang Omar serves rice to everyone who passes.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Cole, M. C. (1916). Philippine Folk Tales. A.C. McClurg.",
    ],
    requires: "s098",
    heroLineL: { en: "The dawn does not ask permission from the marsh; it only needs a channel." },
  },
  {
    id: "s100",
    index: 100,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Diwata's Dawn Water", tl: "Ang Tubig-liwayway ng Diwata" },
    regionId: "region10",
    culturalGroup: "Bukidnon / Higaonon / Talaandig",
    difficulty: 5,
    mapId: "gubat",
    bossId: "diwata",
    duration: 128,
    introL: {
      en: "The clay jar of dawn water must be carried down Kitanglad without spilling a drop. The diwata's light is already thinning the dark above the trees, and every night creature on the mountain wants to tip the jar.",
      tl: "Dapat dalhin pababa ng Kitanglad ang banga ng tubig-liwayway nang walang tumapon kahit isang patak. Pinapaliit na ng liwanag ng diwata ang dilim sa itaas ng mga puno, at bawat nilalang ng gabi sa bundok ay nais tumagilid sa banga.",
    },
    narrativeL: {
      en: "At the sacred spring on Mount Kitanglad, the diwata's lamp has become a soft sunrise of its own, gilding the moss and the ferns around the water. Ka Duro fills the clay jar to the brim with the dawn water, and Lilet tucks a spare leaf-cup into her sash in case of spills. The trail down the mountain is beautiful and treacherous: roots like steps, clouds pooling in the hollows, and the last of the night's busaw, tahamaling, and omen-bird shades gathering wherever the light has not yet reached.",
    },
    threatL: {
      en: "The jar is heavy and the path is long; busaw, tahamaling, sarimanok_shade, and tiktik are massing along the shadowed stretches of the trail.",
    },
    charactersL: {
      en: "Ka Duro, the Talaandig elder who carries the blessing of the spring, and Lilet, the Higaonon girl who walks ahead with the spare leaf-cup and a steady hand.",
    },
    locationL: {
      en: "The spring trail descending Mount Kitanglad toward the Bukidnon lowlands, Northern Mindanao.",
    },
    objectivesL: [
      { en: "Carry the clay jar of dawn water down the mossy spring trail without spilling a drop." },
      { en: "Keep the night creatures from tipping the jar or blocking the shadowed stretches of the path." },
      { en: "Bring the dawn water to the lowland landing, where it must meet the light from the east." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "sarimanok_shade", count: 5, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 4, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
    ],
    rewards: { gold: 490 },
    endingL: {
      en: "The jar reaches the lowland landing full to the brim, its water glowing faintly gold in the dim light. Lilet dips the spare leaf-cup and pours a few drops onto the dry earth, and where they fall, tiny green shoots uncurl as if remembering the sun. Ka Duro raises the jar toward the eastern horizon, where a thin gold line is beginning to burn through the dark, and the diwata's blessing goes with the hero toward Davao and the sea.",
    },
    references: [
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University.",
    ],
    requires: "s099",
    heroLineL: { en: "Carry the water carefully; the dawn is heavy enough without your hurry." },
  },
  {
    id: "s101",
    index: 101,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The First Trial of Apo Sandawa", tl: "Ang Unang Pagsubok ni Apo Sandawa" },
    regionId: "region11",
    culturalGroup: "Bagobo / Blaan",
    difficulty: 5,
    mapId: "bundok",
    bossId: "apo_sandawa",
    duration: 130,
    introL: {
      en: "The ember and the dawn water have reached Mount Apo, and the mountain's guardian bars the upper trail with mist and stone. Apo Sandawa asks a single question of every climber: why do you climb?",
      tl: "Narating na ng bagang at tubig-liwayway ang Bundok Apo, at hinaharangan ng tagapagbantay ng bundok ang daan paitaas ng hamog at bato. Isang tanong lamang ang itinatanong ni Apo Sandawa sa bawat umaakyat: bakit ka umaakyat?",
    },
    narrativeL: {
      en: "Mount Apo's upper ridges are a world of moss, sulfur-smelling steam, and boulders the size of houses, and the Bagobo and Blaan peoples have always treated the mountain as a sacred elder rather than a prize to conquer. The hero climbs with the ember from Abra and the jar of dawn water from Kitanglad, while below the clouds the first true grey light is spreading over Davao. But the seven ridges of Apo seem to multiply as the hero climbs, and each false summit shows a false dawn that fades when approached.",
    },
    threatL: {
      en: "Apo Sandawa's trial of the seven ridges is testing the hero's honesty, and the night creatures of the mountain are gathering on the shadowed slopes.",
    },
    charactersL: {
      en: "Tatay Mandi, the Bagobo farmer who has climbed Apo's ridges since he was a boy, and Bai Menang, the Blaan elder who knows the guardian's old courtesies.",
    },
    locationL: {
      en: "The seven ridges and upper slopes of Mount Apo, Davao Region.",
    },
    objectivesL: [
      { en: "Climb the seven ridges of Apo through the mist without losing the ember or the dawn water." },
      { en: "Protect the jar and ember from busaw and other night creatures on the shadowed slopes." },
      { en: "Stand before Apo Sandawa and answer the guardian's question truthfully." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 510 },
    endingL: {
      en: "At the seventh ridge the mist gathers into the shape of a tall elder with moss in his hair and sunrise in the folds of his cloak. The hero answers that they climb not to conquer the mountain but so that everyone below may see the morning, and Apo Sandawa nods slowly. He gives the hero a single feather of the banog eagle as a pledge, and the eastern sky above his shoulder turns from charcoal to violet-gold.",
    },
    references: [
      "Benedict, L. W. (1913). \"Bagobo Myths\". Journal of American Folklore.",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Manuel, E. A. (1958). The Maiden of Many Nations (Tuwaang comparative study).",
    ],
    requires: "s100",
    heroLineL: { en: "The highest peak asks not for strength, but for honesty." },
  },
  {
    id: "s102",
    index: 102,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Pah Over the Seven Falls of Sebu", tl: "Ang Pah sa Pitong Talon ng Sebu" },
    regionId: "region12",
    culturalGroup: "T'boli",
    difficulty: 5,
    mapId: "latian",
    bossId: "pah",
    duration: 125,
    introL: {
      en: "Pah has returned to Lake Sebu, and its wings are beating a storm of ash and dark rain over the seven falls. Raise the finished t'nalak of the rising sun at the top fall, and break the great bird's hold on the basin.",
      tl: "Bumalik si Pah sa Lawa ng Sebu, at ang kanyang mga pakpak ay nagpapabagsak ng unos ng abo at madilim na ulan sa pitong talon. Itaas ang natapos na t'nalak ng sumisikat na araw sa pinakamataas na talon, at basagin ang hawak ng malaking ibon sa palanggana.",
    },
    narrativeL: {
      en: "Lake Sebu's seven waterfalls pour down the South Cotabato highlands in white ropes, and above them the T'boli weaving houses stand on stilts with their looms facing the dawn. Lola Kenud has worked all night on the dawn strip of her t'nalak, fingers flying over the tie-dyed abaca threads, while Mando keeps the tilapia pens from being torn loose by the wind. Pah circles the lake below the clouds, its wings drawing a spiral of ash and cold rain that blots out the first light on the horizon.",
    },
    threatL: {
      en: "Pah's storm is tearing at the weaving houses and the tilapia pens, and the night creatures sheltering under its wings are raiding the village.",
    },
    charactersL: {
      en: "Lola Kenud, the T'boli t'nalak weaver finishing her dawn pattern, and Mando, the tilapia-pen caretaker who keeps the boats steady on the churning lake.",
    },
    locationL: {
      en: "The seven waterfalls and lakeshore of Lake Sebu, South Cotabato, SOCCSKSARGEN.",
    },
    objectivesL: [
      { en: "Help Mando secure the tilapia pens and pull the boats up onto the leeward shore." },
      { en: "Carry Lola Kenud's finished dawn t'nalak up the path beside the seven falls." },
      { en: "Raise the t'nalak above the top fall and drive Pah out of the lake basin." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 5, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "tiktik", count: 5, kind: "pack" },
      { enemyId: "aswang", count: 3, kind: "pack" },
    ],
    rewards: { gold: 470 },
    endingL: {
      en: "At the top of the seventh fall, the hero lifts the t'nalak high and the golden sun woven into it seems to catch fire in the first true light. Pah shrieks, wheels away over the ridge, and the storm breaks apart into ordinary mist; sunlight spills across Lake Sebu's lotus pads like a blessing. Lola Kenud's finished cloth hangs in the weaving house as the village's newest treasure, and Mando's tilapia leap silver in the sun.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Cole, M. C. (1916). Philippine Folk Tales. A.C. McClurg.",
    ],
    requires: "s101",
    heroLineL: { en: "Weave the morning into cloth, and the storm has nothing to hold." },
  },
  {
    id: "s103",
    index: 103,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Kurita's Last Haul at Matutum's Foot", tl: "Ang Huling Huli ni Kurita sa Paanan ng Matutum" },
    regionId: "region12",
    culturalGroup: "Blaan / Maguindanaon",
    difficulty: 5,
    mapId: "latian",
    bossId: "kurita",
    duration: 128,
    introL: {
      en: "Kurita has crawled from Liguasan to the rivers below Mount Matutum, dragging boats into a whirlpool. Send the giant back to the deep marsh before the sunrise is swallowed in its spray.",
      tl: "Gumapang si Kurita mula Liguasan patungo sa mga ilog sa paanan ng Bundok Matutum, hinihila ang mga bangka sa isang alimpuyo. Ibalik ang higante sa kalaliman ng latian bago lamunin ng tilamsik nito ang pagsikat ng araw.",
    },
    narrativeL: {
      en: "Below Mount Matutum's forested cone, rivers braid through orchards of durian and rambutan and rush toward the Liguasan wetlands. Blaan farmers on the slopes tend their trees with the mountain's blessing, while Maguindanaon fishers below pole boats along the river flats. This morning the river is boiling around a huge many-armed shape, and three fishing boats with their crews are being pulled slowly, helplessly toward the whirlpool at its center.",
    },
    threatL: {
      en: "Kurita's whirlpool is dragging the fishing boats under, and busaw and night creatures are closing on the families gathered along the riverbank.",
    },
    charactersL: {
      en: "Mang Omar, the Maguindanaon fisherman who knows the river's currents, and Dalisay, a Blaan farmer from Matutum's slopes who brings her mountain songs and a carabao rope.",
    },
    locationL: {
      en: "The river flats and orchards below Mount Matutum, South Cotabato, SOCCSKSARGEN.",
    },
    objectivesL: [
      { en: "Throw the carabao ropes to the trapped boats and pull the crews to the bank." },
      { en: "Lure Kurita toward the shallows below the orchard with floating lamps and Dalisay's mountain song." },
      { en: "Send Kurita back down the river toward the deep pools of Liguasan Marsh." },
    ],
    encounters: [
      { enemyId: "busaw", count: 6, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 5, kind: "pack" },
      { enemyId: "aswang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 4, kind: "pack" },
    ],
    rewards: { gold: 480 },
    endingL: {
      en: "Drawn into the shallows by the floating lamps and startled by Dalisay's mountain song, Kurita loses its footing in the current; the hero's blows and the river's pull carry it roaring downstream toward Liguasan. The crews scramble safe onto the bank, and the first full sunlight of the morning pours gold over Matutum's cone. Dalisay shares durian and rice with the fishers, and Mang Omar swears the river is singing.",
    },
    references: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s102",
    heroLineL: { en: "The river knows the way to the marsh; remind the giant of it." },
  },
  {
    id: "s104",
    index: 104,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Rabut at the Rim of Mayon", tl: "Ang Rabut sa Labi ng Mayon" },
    regionId: "region5",
    culturalGroup: "Bikolano (Albayano / Sorsogueño)",
    difficulty: 5,
    mapId: "bundok",
    bossId: "rabut",
    duration: 130,
    introL: {
      en: "At dawn, Rabut returns to the smoking rim of Mayon and beats its wings to raise a curtain of ash that hides the sunrise from the whole Bicol coast. Climb to the rim and drive the winged beast out over the sea.",
      tl: "Sa pagsikat ng araw, bumabalik si Rabut sa umuusok na labi ng Mayon at ipinapagaspas ang mga pakpak upang magtaas ng kurtina ng abo na nagtatakip sa sikat ng araw sa buong baybayin ng Bikol. Umakyat sa labi at itaboy ang halimaw na may pakpak paluwas sa dagat.",
    },
    narrativeL: {
      en: "Mayon's cone catches the first pale light like a blade, but a column of ash and smoke rises from the crater and spreads eastward, threatening to hide the sunrise from Legazpi, Albay, and the butanding waters of Donsol. On the rim, a winged shape settles and beats its wings with slow, deliberate force, fanning the crater's smoke into a grey curtain. Mang Badong and Cita stand on the lower ridge with the villagers' drums and abaca ropes, and above them Rabut screams like a storm learning to fly.",
    },
    threatL: {
      en: "Rabut's wingbeats are spreading an ash curtain across the Bicol sky, and ungo, magindara, and manananggal are using the smoky dark to raid the coastal barrios.",
    },
    charactersL: {
      en: "Mang Badong, the Donsol boatman who has guided climbers up Mayon for years, and Cita, the abaca farmer whose village waits below for the sun.",
    },
    locationL: {
      en: "The crater rim and upper slopes of Mayon Volcano above Legazpi, Albay, Bicol Region.",
    },
    objectivesL: [
      { en: "Climb the rim trail through the drifting ash and keep the drums beating below to guide the way." },
      { en: "Overturn the stone fire-pans along the rim that feed the smoke curtain." },
      { en: "Face Rabut on the rim and drive it eastward out over the Pacific." },
    ],
    encounters: [
      { enemyId: "magindara", count: 4, kind: "pack" },
      { enemyId: "ungo", count: 5, kind: "pack" },
      { enemyId: "aswang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 500 },
    endingL: {
      en: "On the rim, the hero kicks over the smoking fire-pans and meets Rabut's dive with spear and flame until the beast screeches and tumbles eastward out over the Pacific. The smoke curtain tears open, and sunlight pours down Mayon's perfect cone and across the bay to Donsol, where the butanding rise to breathe at the surface. Cita raises her arms, and the drums below break into a joyful, uneven rhythm.",
    },
    references: [
      "Aguilar, C. (trans./ed.). Ibalong: The Bikol Folk Epic.",
      "Realubit, M. L. (1983). Bikols of the Philippines.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
    ],
    requires: "s103",
    heroLineL: { en: "The sun needs no permission from a storm with wings." },
  },
  {
    id: "s105",
    index: 105,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Minokawa's Last Lunge at the Sun", tl: "Ang Huling Sumpong ng Minokawa sa Araw" },
    regionId: "region11",
    culturalGroup: "Bagobo",
    difficulty: 5,
    mapId: "bundok",
    bossId: "minokawa",
    duration: 138,
    introL: {
      en: "The sun's first rim has broken over the Davao Gulf, and Minokawa makes its final lunge to swallow it. Hold the signal ridge above the gulf until the sun has fully cleared the horizon.",
      tl: "Sumilip na ang unang gilid ng araw sa Golpo ng Davao, at gagawin ni Minokawa ang kanyang huling paglamon dito. Ipagtanggol ang gulod sa itaas ng golpo hanggang tuluyang makalabas ang araw sa abot-tanaw.",
    },
    narrativeL: {
      en: "From the ridge above the Davao Gulf, the whole eastern sky is streaked violet, rose, and molten gold as the sun pushes its way up out of the sea. On Samal Island the banog eagle is already circling, and the Bagobo families on Apo's shoulder are singing the Tuwaang refrain that the elders say the great bird hates to hear. Minokawa gathers itself against the sunrise, wings spread from cloud to cloud, and drops toward the newborn light.",
    },
    threatL: {
      en: "Minokawa's final dive could swallow the newborn sun before it clears the horizon, and a ring of night birds is rising with it.",
    },
    charactersL: {
      en: "Tatay Mandi and Sari, who have climbed Apo through the long night, and Bai Menang, the Blaan elder who leads the singing from the signal ridge.",
    },
    locationL: {
      en: "The signal ridge above the Davao Gulf on the eastern shoulder of Mount Apo, Davao Region.",
    },
    objectivesL: [
      { en: "Keep the signal fires burning along the ridge so the gulf boats can see the sun's progress." },
      { en: "Strike the Tuwaang gong in rhythm with Bai Menang's singing as Minokawa dives." },
      { en: "Hold Minokawa off until the sun is fully clear of the horizon, then drive it away." },
    ],
    encounters: [
      { enemyId: "busaw", count: 6, kind: "pack" },
      { enemyId: "tiktik", count: 8, kind: "ring", labelL: { en: "Tiktik ring wheeling around the signal fire" } },
      { enemyId: "sigbin", count: 5, kind: "pack" },
      { enemyId: "aswang", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 4, kind: "pack" },
      { enemyId: "tahamaling", count: 4, kind: "pack" },
    ],
    rewards: { gold: 560 },
    endingL: {
      en: "The gong booms, the singing rises, and the hero holds the signal ridge through three terrible dives. On the fourth, Minokawa's wing catches the full blaze of the risen sun; the great bird screams, folds its wings, and drops away toward the southern sea. The sun climbs whole and golden over the Davao Gulf, the banog circles Apo's white shoulder, and the Bagobo say Minokawa will sleep for another age.",
    },
    references: [
      "Benedict, L. W. (1913). \"Bagobo Myths\". Journal of American Folklore.",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Manuel, E. A. (1958). The Maiden of Many Nations (Tuwaang comparative study).",
    ],
    requires: "s104",
    heroLineL: { en: "Hold the ridge one breath longer than the shadow." },
  },
  {
    id: "s106",
    index: 106,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Naga's Bargain at Bud Bongao", tl: "Ang Kasunduan ng Naga sa Bud Bongao" },
    regionId: "barmm",
    culturalGroup: "Tausug / Sama / Maranao",
    difficulty: 5,
    mapId: "dagat",
    bossId: "naga",
    duration: 130,
    introL: {
      en: "The Naga of the Sulu Sea rises one last time at the foot of Bud Bongao, refusing to let Bakunawa's shadow pass toward the Visayas. It asks the hero to prove that the people still keep the sea's old covenant.",
      tl: "Umaahon muli ang Naga ng Dagat Sulu sa paanan ng Bud Bongao, ayaw padaanin ang anino ni Bakunawa patungong Kabisayaan. Hinihiling nitong patunayan ng bayani na tinutupad pa rin ng mga tao ang lumang tipan sa dagat.",
    },
    narrativeL: {
      en: "Bud Bongao rises steeply above Tawi-Tawi's coast, its forested slopes and summit shrine wrapped in cloud, and the Sama and Tausug say it is a place where the sea and the mountain keep counsel together. The dawn is spreading over the Sulu Sea in long gold ribbons, and Tuan Kadir's lepa dances at anchor while Dayang Sitti watches the water. At the mountain's foot, the Naga lifts its horned head from the shallows, its coils blocking the strait where Bakunawa's last shadow is trying to slip through toward the Visayas.",
    },
    threatL: {
      en: "The Naga's trial is underway, and the strait is boiling with sarimanok shades, berbalang, gimokud, and other creatures drawn to the clash of old powers.",
    },
    charactersL: {
      en: "Tuan Kadir, the Tausug boatman who first steered the lepa through the eclipse, and Dayang Sitti, the Sama diver who knows the Naga's old landing on the reef.",
    },
    locationL: {
      en: "The strait and reef at the foot of Bud Bongao, Tawi-Tawi, BARMM.",
    },
    objectivesL: [
      { en: "Climb the old steps of Bud Bongao and bring down the mountain's offering of rice and betel." },
      { en: "Meet the Naga's coils at the reef's edge and withstand its trial of strength." },
      { en: "Speak the people's promise to keep the sea's covenant and receive the pearl of safe passage." },
    ],
    encounters: [
      { enemyId: "sarimanok_shade", count: 5, kind: "pack" },
      { enemyId: "berbalang", count: 4, kind: "pack" },
      { enemyId: "gimokud", count: 5, kind: "pack" },
      { enemyId: "balbal", count: 4, kind: "pack" },
      { enemyId: "siyokoy", count: 4, kind: "pack" },
      { enemyId: "kataw", count: 4, kind: "pack" },
    ],
    rewards: { gold: 510 },
    endingL: {
      en: "After the hero weathers three thunderous coils and swears to keep the sea's peace, the Naga lowers its horned head and lets the shadow of Bakunawa slip harmlessly past, trapped between sea and mountain. From its mouth it drops a single pearl of safe passage into Sitti's palm, and its crest glows like a lighthouse along the strait. Tuan Kadir's lepa catches the dawn wind toward the Visayas, and the Sarangay's golden collar gleams on the prow.",
    },
    references: [
      "Coronel, M. D. (ed.). Darangen (Maranao epic, published ed.).",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Saleeby, N. M. (1908). The History of Sulu (folklore notes).",
    ],
    requires: "s105",
    heroLineL: { en: "Keep the sea's covenant, and the sea will keep your passage." },
  },
  {
    id: "s107",
    index: 107,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "Apo Sandawa's Covenant of Dawn", tl: "Ang Tipan ng Bukang-liwayway ni Apo Sandawa" },
    regionId: "region11",
    culturalGroup: "Bagobo / Blaan",
    difficulty: 5,
    mapId: "bundok",
    bossId: "apo_sandawa",
    duration: 140,
    introL: {
      en: "The second trial of Apo Sandawa waits at the crater lake: lay down every weapon, wake the sun-stone at the mountain's heart, and carry the guardian's covenant to the Visayan Sea.",
      tl: "Naghihintay ang ikalawang pagsubok ni Apo Sandawa sa lawa ng bunganga: ibaba ang lahat ng sandata, gisingin ang batong-araw sa puso ng bundok, at dalhin ang tipan ng tagapagbantay sa Dagat ng Kabisayaan.",
    },
    narrativeL: {
      en: "Above the clouds, Mount Apo's crater country is silent except for the hiss of sulfur vents and the wind combing the moss. The hero arrives at the edge of the crater lake as the first true gold of morning spreads across the island below, but the light is still fragile, thin as a thread. On the far shore stands a great dark stone that the Bagobo and Blaan call the sun-stone, cold and waiting, while the last of the night's creatures gather in the crags around the lake.",
    },
    threatL: {
      en: "The sun-stone must be woken before the night creatures overrun the crater, and Apo Sandawa will not allow any weapon to touch the summit fire.",
    },
    charactersL: {
      en: "Tatay Mandi, the Bagobo farmer, Bai Menang, the Blaan elder, and Sari, the young weaver who has carried the dawn thread up the mountain.",
    },
    locationL: {
      en: "The crater lake and summit ridge of Mount Apo, Davao Region.",
    },
    objectivesL: [
      { en: "Climb the final ridge to the crater lake while protecting the ember, the dawn water, and the pearl." },
      { en: "Lay down every weapon at Apo Sandawa's summit fire and accept the guardian's covenant." },
      { en: "Wake the sun-stone as the night creatures make their last assault, and receive the feather-cloak of dawn's herald." },
    ],
    encounters: [
      { enemyId: "busaw", count: 5, kind: "pack" },
      { enemyId: "tahamaling", count: 5, kind: "pack" },
      { enemyId: "tiktik", count: 5, kind: "pack" },
      { enemyId: "sigbin", count: 4, kind: "pack" },
      { enemyId: "manananggal", count: 3, kind: "pack" },
    ],
    rewards: { gold: 580 },
    endingL: {
      en: "The hero lays down sword and spear at the summit fire, and the last night creatures recoil as if from a wall of heat; Apo Sandawa's mist folds around the crater like a shield. At the lake's edge, the hero pours the dawn water onto the sun-stone and touches it with the Arayat ember, and the stone wakes in a blaze of gold that climbs the sky. Apo Sandawa drapes a cloak of banog feathers on the hero's shoulders and names them Herald of the Dawn; below, the Sarangay howls from the trail, and the road to the Visayan Sea is open.",
    },
    references: [
      "Benedict, L. W. (1913). \"Bagobo Myths\". Journal of American Folklore.",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao. Field Museum.",
      "Manuel, E. A. (1958). The Maiden of Many Nations (Tuwaang comparative study).",
    ],
    requires: "s106",
    heroLineL: { en: "Lay down the blade at the summit, and the light will pick you up." },
  },
  {
    id: "s108",
    index: 108,
    act: 6,
    actTitleL: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
    titleL: { en: "The Last Dawn", tl: "Ang Huling Liwayway" },
    regionId: "region7",
    culturalGroup: "Cebuano / Boholano / Siquijodnon",
    difficulty: 5,
    mapId: "dagat",
    bossId: "bakunawa",
    duration: 150,
    introL: {
      en: "The sun has risen over Mindanao, but its light has not yet reached the Visayan Sea, where Bakunawa rises in full coil for one final attempt to swallow the day. Every ember, lantern, pearl, and promise gathered across the islands now sails together on a fleet of bancas, vintas, lepas, and tatayas.",
      tl: "Sumikat na ang araw sa Mindanao, ngunit hindi pa nito naaabot ang Dagat ng Kabisayaan, kung saan buong-buong umaahon si Bakunawa para sa huling pagtatangkang lamunin ang maghapon. Bawat bagang, lampara, perlas, at pangako na nalikom sa buong kapuluan ay naglalayag na ngayon sa isang pulutong ng mga banca, vinta, lepa, at tataya.",
    },
    narrativeL: {
      en: "Between Cebu, Bohol, and Negros, the Visayan Sea is a sheet of hammered pewter under a sky the color of a healing bruise. Bakunawa rises from the deep in full coil — not a shadow this time, not a single loop, but the moon-eater itself, long as a river and older than the islands' names. On the water, a great lantern-fleet gathers: Lani of Mactan with her reef-lamp, Aling Maring of Siquijor with her herb-charm, Tuan Kadir's lepa from Sulu flying the Naga's pearl at its mast, Nanay Iska's Abel Iloco cloth wrapping the last coal from Arayat, Bai Menang's feather-cloak, the Sarangay's golden collar shining on the prow, and Tomas holding a Manila streetlamp's coal in both hands. Every bell, gong, drum, and pot from every barrio of the archipelago waits for one signal.",
    },
    threatL: {
      en: "Bakunawa's full coil is swallowing the last dark ribbon of sea between the fleet and the sunrise, and rings of ekek, kataw, dalaketnon, hukloban, and sigbin pour from its wake.",
    },
    charactersL: {
      en: "Lani of Mactan, Aling Maring of Siquijor, Tuan Kadir of the Sulu Sea, Nanay Iska of Abra, Bai Menang of Mount Apo, Tomas the Manila taxi driver, and the golden-collared Sarangay — every ordinary keeper of light the hero has met along the way.",
    },
    locationL: {
      en: "The Visayan Sea between Cebu, Bohol, and Negros, Central Visayas.",
    },
    objectivesL: [
      { en: "Hold the lantern-fleet together through Bakunawa's rings of night creatures and keep every lamp burning." },
      { en: "Raise every bell, gong, drum, and pot from the islands in one long, steady dawn-wave of sound." },
      { en: "Face Bakunawa at the moment of sunrise and make it release the day without killing the old sea." },
    ],
    encounters: [
      { enemyId: "ekek", count: 8, kind: "ring", labelL: { en: "Ekek ring diving on the lantern-fleet" } },
      { enemyId: "kataw", count: 8, kind: "ring", labelL: { en: "Kataw ring circling the lead vinta" } },
      { enemyId: "hukloban", count: 5, kind: "pack" },
      { enemyId: "dalaketnon", count: 4, kind: "pack" },
      { enemyId: "mangalok", count: 4, kind: "pack" },
      { enemyId: "sigbin", count: 5, kind: "pack" },
    ],
    rewards: { gold: 1000, gearRarity: 6 },
    endingL: {
      en: "On the flagship's prow, the hero lifts the gathered lights as the bells, gongs, and drums of a hundred islands break over the water in one endless wave of sound. Bakunawa's great head turns toward the noise and the light, and for a moment the moon-eater's eye is not hateful but weary, as if remembering a promise made when the sea was young. The hero lowers their weapon and speaks the dawn-covenant instead; Bakunawa blinks, bows its head, and slides beneath the Visayan Sea, and the sun rises whole and golden over the horizon with the pale moon beside it. The Sarangay lays its golden collar on the water as an offering, the guardians return to their mountain, forest, lake, and deep, and the Gabi ng Aswang prophecy ends the way all true dawns end — not with one hero's victory, but with a thousand lamps kept lit until morning.",
    },
    references: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology. University of the Philippines Press.",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends. University of the Philippines Press.",
    ],
    requires: "s107",
    heroLineL: { en: "The night was long; the light was longer.", tl: "Mahaba ang gabi; mas mahaba ang liwanag." },
  },
];
