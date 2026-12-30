import type { RegionDef, RegionId } from "./types";

/**
 * The 17 regions of the Philippines with folklore notes, cultural communities,
 * legendary landmarks and source notes. Content is deliberately hedged where
 * oral traditions vary between towns and families; no invented "ancient"
 * texts are attributed to communities.
 */
export const REGION_ORDER: RegionId[] = [
  "region1",
  "region2",
  "car",
  "region3",
  "region4a",
  "mimaropa",
  "region5",
  "region6",
  "region7",
  "region8",
  "region9",
  "region10",
  "region11",
  "region12",
  "caraga",
  "barmm",
  "ncr",
];

export const REGIONS: Record<RegionId, RegionDef> = {
  region1: {
    id: "region1",
    nameL: { en: "Ilocos Region", tl: "Rehiyon ng Ilocos" },
    islandGroup: "Luzon",
    culturalGroups: ["Ilocano", "Itneg / Tingguian", "Pangasinan (parts of La Union)", "Isneg (Abra)"],
    blurbL: {
      en: "Sun-baked coast, sand dunes and old churches; inland, the foothills of the Cordillera.",
    },
    folkloreL: {
      en: "Ilocano oral tradition is rich in awe-inspiring beings: the batibat that suffocates sleepers, the water-draining Berberoka of rivers and springs, and the ape-like Amomongo of the forested foothills. The epic cycle of Lam-Ang, the invulnerable hero of the Ilocos, celebrates courage, family and the magic of the rooster and the dog.",
    },
    theme: "bundok",
    color: "#f2a65a",
    label: "Ilocos",
    landmarks: [
      { nameL: { en: "La Paz Sand Dunes", tl: "Buhanginan ng La Paz" }, descL: { en: "Wind-carved dunes where travelers tell of unseen footsteps at dusk." }, x: 345, y: 470 },
      { nameL: { en: "Abra Highlands", tl: "Bulubundukin ng Abra" }, descL: { en: "Home of Itneg weavers and stories of the Amomongo." }, x: 380, y: 420 },
      { nameL: { en: "Vigan", tl: "Vigan" }, descL: { en: "A Spanish-era street plan layered over older Ilocano settlements." }, x: 338, y: 520 },
    ],
    sources: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Yabes, L. Y. (1930s). Ilocano epic studies on Lam-Ang.",
    ],
  },
  region2: {
    id: "region2",
    nameL: { en: "Cagayan Valley", tl: "Lambak ng Cagayan" },
    islandGroup: "Luzon",
    culturalGroups: ["Ibanag", "Itawes", "Ivatan", "Isneg", "Gaddang", "Bugkalot / Ilongot", "Agta"],
    blurbL: {
      en: "The great river valley of the north, from the Sierra Madre to the Batanes and Babuyan seas.",
    },
    folkloreL: {
      en: "Ibanag and Itawes communities along the Cagayan River venerate ancestral and place spirits (anitu), while the Ivatan of Batanes keep a distinct seafaring folklore of ancestral spirits, stone houses and ocean omens. The Bugkalot and Agta forest peoples tell of spirit owners of the hunt; coastal towns share aswang and sirena tales with the rest of Luzon.",
    },
    theme: "dagat",
    color: "#7ec8e3",
    label: "Cagayan Valley",
    landmarks: [
      { nameL: { en: "Batanes", tl: "Batanes" }, descL: { en: "Wind-battered islands with intact Ivatan oral tradition." }, x: 505, y: 68 },
      { nameL: { en: "Cagayan River", tl: "Ilog Cagayan" }, descL: { en: "The longest river in the Philippines, fed by Sierra Madre streams." }, x: 485, y: 230 },
      { nameL: { en: "Sierra Madre", tl: "Sierra Madre" }, descL: { en: "Rainforest range where Agta and Bugkalot hunting lore lives on." }, x: 530, y: 320 },
    ],
    sources: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Hornedo, F. H. (1997). Landmarks of Ivatan culture (as cited in regional ethnographies).",
      "Jocano, F. L. (1969). Outline of Philippine Mythology.",
    ],
  },
  car: {
    id: "car",
    nameL: { en: "Cordillera Administrative Region", tl: "Rehiyong Administratibo ng Kordilyera" },
    islandGroup: "Luzon",
    culturalGroups: ["Ifugao", "Kalinga", "Bontoc", "Ibaloi", "Kankanaey", "Isnag", "Applai"],
    blurbL: {
      en: "Rice terraces carved into cloud mountains, governed by elders and ritual specialists.",
    },
    folkloreL: {
      en: "Cordillera communities revere Kabunian (in Ifugao tradition) and Lumawig (in Bontoc tradition), the sky-world beings who taught agriculture and ritual. The Ifugao rice terraces are guarded by bulul figures animated by ritual; the epic of Bugan and Wigan, and the mumbaki ritual priests, bind land, ancestor and blessing together. Nature is not 'superstition' here but a living covenant.",
    },
    theme: "bundok",
    color: "#9fd67a",
    label: "Cordillera",
    landmarks: [
      { nameL: { en: "Banaue Rice Terraces", tl: "Palayan ng Banaue" }, descL: { en: "Terraces said to be shaped by the hands of ancestors under Kabunian's sky." }, x: 430, y: 330 },
      { nameL: { en: "Mount Pulag", tl: "Bundok Pulag" }, descL: { en: "The 'playground of the gods', where clouds meet the peaks." }, x: 410, y: 300 },
      { nameL: { en: "Sagada", tl: "Sagada" }, descL: { en: "Hanging coffins and caves of the ancestors." }, x: 435, y: 310 },
    ],
    sources: [
      "Barton, R. F. (1946). The Religion of the Ifugaos.",
      "Beyer, H. O. (1917). The Ifugao Rice Terraces (as described in ethnographies).",
      "Jocano, F. L. (1969). Outline of Philippine Mythology.",
    ],
  },
  region3: {
    id: "region3",
    nameL: { en: "Central Luzon", tl: "Gitnang Luzon" },
    islandGroup: "Luzon",
    culturalGroups: ["Kapampangan", "Tagalog", "Ayta / Aeta", "Sambal", "Pangasinan (northern towns)"],
    blurbL: {
      en: "Rice plains, a lone sacred mountain, and the Aeta foothills of Pinatubo and Zambales.",
    },
    folkloreL: {
      en: "Mount Arayat is the seat of the Kapampangan guardian deity Apung/Aring Sinukuan (also called Maria Sinukuan in later retellings), surrounded by tales of enchanted feasts and vanished travelers. The Kapampangan story of the headless Pugot, the Ayta elders' memories of Mount Pinatubo's spirits, and Tagalog omen beliefs in Zambales show the region's layered heritage.",
    },
    theme: "bundok",
    color: "#e3b36a",
    label: "Central Luzon",
    landmarks: [
      { nameL: { en: "Mount Arayat", tl: "Bundok Arayat" }, descL: { en: "Home of Sinukuan; locals still leave portions of the forest untouched." }, x: 440, y: 520 },
      { nameL: { en: "Mount Pinatubo", tl: "Bundok Pinatubo" }, descL: { en: "Sacred to Aeta communities whose ancestors lived on its slopes." }, x: 425, y: 560 },
      { nameL: { en: "Baler", tl: "Baler" }, descL: { en: "Pacific surf on the eastern edge of the region." }, x: 545, y: 560 },
    ],
    sources: [
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Henson, M. A. (1950s–60s). Kapampangan folklore collections.",
    ],
  },
  region4a: {
    id: "region4a",
    nameL: { en: "CALABARZON", tl: "CALABARZON" },
    islandGroup: "Luzon",
    culturalGroups: ["Tagalog", "Batangueño", "Caviteño", "Lagunense", "Quezonin", "Aeta (Rizal/Quezon)"],
    blurbL: {
      en: "Lakes and volcanoes south of the capital, with Mount Makiling and Mount Banahaw at its heart.",
    },
    folkloreL: {
      en: "Mount Makiling is the home of Mariang Makiling, the guardian spirit who rewards respectful farmers and punishes the greedy. Mount Banahaw is treated as a holy mountain by folk Catholic and older animist traditions alike. The legends of Bernardo Carpio (a hero trapped beneath the mountains of Montalban) and the old Tagalog pantheon — Bathala, Mayari, Tala, Haliya, Amanikable and Lakapati — survive in early Spanish-era accounts.",
    },
    theme: "gubat",
    color: "#7fd6a4",
    label: "CALABARZON",
    landmarks: [
      { nameL: { en: "Mount Makiling", tl: "Bundok Makiling" }, descL: { en: "Each tree is said to be counted by Maria Makiling herself." }, x: 522, y: 688 },
      { nameL: { en: "Mount Banahaw", tl: "Bundok Banahaw" }, descL: { en: "A pilgrimage mountain wrapped in miracle tales." }, x: 556, y: 716 },
      { nameL: { en: "Taal Volcano", tl: "Bulkang Taal" }, descL: { en: "An island within a lake within an island." }, x: 500, y: 730 },
    ],
    sources: [
      "Plasencia, J. de (1589). Customs of the Tagalogs.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "Fansler, D. S. (1922). Filipino Popular Tales.",
    ],
  },
  mimaropa: {
    id: "mimaropa",
    nameL: { en: "MIMAROPA", tl: "MIMAROPA" },
    islandGroup: "Luzon",
    culturalGroups: ["Tagalog", "Mangyan (Hanunoo, Buhid, Tawbuid, Alangan)", "Tagbanwa", "Palaw'an", "Batak", "Cuyonon", "Romblomanon", "Bantoanon"],
    blurbL: {
      en: "Mindoro, Marinduque, Romblon and the long island of Palawan with its reefs and sacred peaks.",
    },
    folkloreL: {
      en: "Mindoro's Mangyan peoples preserve ambahan chanted verse and traditions of spirit owners of forest and river. Palawan's Tagbanwa and Batak communities honour diwata of the land, sea and sky; Mount Mantalingajan and the Underground River are treated as spirit-dwelling places in local telling. Romblon and Marinduque add sea omens and the colorful putong healing ritual.",
    },
    theme: "dagat",
    color: "#69d2c8",
    label: "MIMAROPA",
    landmarks: [
      { nameL: { en: "Mount Mantalingajan", tl: "Bundok Mantalingajan" }, descL: { en: "The 'Mountain of All Spirits' of southern Palawan." }, x: 160, y: 1210 },
      { nameL: { en: "Puerto Princesa Underground River", tl: "Ilog sa Ilalim ng Lupa" }, descL: { en: "A limestone cavern the Tagbanwa regard with awe." }, x: 170, y: 1150 },
      { nameL: { en: "Mount Halcon", tl: "Bundok Halcon" }, descL: { en: "Mindoro's rugged roof, home of sacred forests." }, x: 260, y: 870 },
    ],
    sources: [
      "Postma, A. (1977). Mangyan ambahan studies (as cited in literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "National Commission for Culture and the Arts (NCCA) cultural profiles.",
    ],
  },
  region5: {
    id: "region5",
    nameL: { en: "Bicol Region", tl: "Rehiyon ng Bikol" },
    islandGroup: "Luzon",
    culturalGroups: ["Bikolano", "Rinconada Bikol", "Albayanon", "Camarines", "Masbateño", "Sorsogueño"],
    blurbL: {
      en: "The land of Mayon's perfect cone, coconut coasts, and the epic Ibalong.",
    },
    folkloreL: {
      en: "The Bicol epic Ibalong recounts the hero Handyong's battles against monsters including the serpent Oryol and the fearsome Rabut, and the founding of the Bikol people. The legend of Daragang Magayon and Panganoron explains the birth of Mayon Volcano. Aswang and ungo beliefs are widespread in rural Bikol, and whale sharks (butanding) of Donsol are greeted as gentle neighbors.",
    },
    theme: "bundok",
    color: "#e97c6b",
    label: "Bicol",
    landmarks: [
      { nameL: { en: "Mayon Volcano", tl: "Bulkang Mayon" }, descL: { en: "Born, legend says, from the grave of Magayon and Panganoron." }, x: 660, y: 760 },
      { nameL: { en: "Donsol", tl: "Donsol" }, descL: { en: "Coastal town where the butanding return each season." }, x: 640, y: 800 },
      { nameL: { en: "Mount Isarog", tl: "Bundok Isarog" }, descL: { en: "Rainforest home of endemic birds and mountain spirits." }, x: 680, y: 730 },
    ],
    sources: [
      "Aguilar, C. (trans./ed.). Ibalong: The Bikol Folk Epic.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "Realubit, M. L. (1983). Bikols of the Philippines.",
    ],
  },
  region6: {
    id: "region6",
    nameL: { en: "Western Visayas", tl: "Kanlurang Visayas" },
    islandGroup: "Visayas",
    culturalGroups: ["Hiligaynon", "Kinaray-a", "Aklanon", "Capiznon", "Negrense"],
    blurbL: {
      en: "Panay and Negros: sugar coasts, the sacred mountain Kanlaon, and the epic Hinilawod.",
    },
    folkloreL: {
      en: "The Panay-Bisaya epic Hinilawod follows Labaw Donggon and his brothers through a world of gods such as Kaptan of the sky and Magwayen of the sea. Mount Kanlaon is linked to dragon-serpent legends. Capiz is famous for aswang and manananggal storytelling, and Aklanon and Hiligaynon towns share tales of sigbin, santelmo and overnight healers.",
    },
    theme: "baryo",
    color: "#f0a6ca",
    label: "W. Visayas",
    landmarks: [
      { nameL: { en: "Mount Kanlaon", tl: "Bundok Kanlaon" }, descL: { en: "An active volcano woven into dragon legends." }, x: 575, y: 1030 },
      { nameL: { en: "Miagao", tl: "Miagao" }, descL: { en: "Old town with a church whose carvings echo folk beliefs." }, x: 545, y: 990 },
      { nameL: { en: "Boracay", tl: "Boracay" }, descL: { en: "Island at the northwest tip of Panay." }, x: 560, y: 955 },
    ],
    sources: [
      "Jocano, F. L. (1975). Hinilawod: Adventures of Humadapnon.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
    ],
  },
  region7: {
    id: "region7",
    nameL: { en: "Central Visayas", tl: "Gitnang Kabisayaan" },
    islandGroup: "Visayas",
    culturalGroups: ["Cebuano", "Boholano", "Negrense (eastern Negros)", "Siquijodnon"],
    blurbL: {
      en: "Cebu, Bohol, Negros Oriental and Siquijor — islands of old crossings and living folk healing.",
    },
    folkloreL: {
      en: "Cebuano Bisaya traditions tell of the Bakunawa, the great serpent that swallows the moon and causes eclipses, and of Amalanhig, the dead who rise stiffly and chase the living. Sigbin legends are told across the islands, and Siquijor is widely known for its mananambal healers and their blend of prayer, herbs and ritual — a practice approached with respect rather than fear.",
    },
    theme: "gubat",
    color: "#b6a6f0",
    label: "C. Visayas",
    landmarks: [
      { nameL: { en: "Chocolate Hills", tl: "Mga Burol ng Tsokolate" }, descL: { en: "Bohol's cone-shaped karst hills, home to tarsiers." }, x: 738, y: 1118 },
      { nameL: { en: "Siquijor", tl: "Siquijor" }, descL: { en: "Island of folk healers and the tree said to guard Mount Bandilaan." }, x: 716, y: 1168 },
      { nameL: { en: "Mactan", tl: "Mactan" }, descL: { en: "Reef island beside Cebu, gateway of old trade routes." }, x: 690, y: 1080 },
    ],
    sources: [
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Jocano, F. L. (1968). Sulod Society (Visayan comparative notes).",
    ],
  },
  region8: {
    id: "region8",
    nameL: { en: "Eastern Visayas", tl: "Silangang Kabisayaan" },
    islandGroup: "Visayas",
    culturalGroups: ["Waray", "Cebuano (Southern Leyte)", "Abaknon (Capul)", "Baybayanon"],
    blurbL: {
      en: "Samar and Leyte: typhoon coasts, limestone caves, and some of the oldest Christian and animist layers in the Visayas.",
    },
    folkloreL: {
      en: "Waray and Bisaya storytelling keeps alive the Amalanhig, the dead who walk rigidly with outstretched arms and chase travelers; hide under a low branch or the bottom of a boat, elders say. Aswang, sigbin and sirena/siyokoy tales fill the coastal villages, and the spirits of the sea (Kaptan's domain) are remembered during fishing seasons.",
    },
    theme: "gubat",
    color: "#8fb6e8",
    label: "E. Visayas",
    landmarks: [
      { nameL: { en: "Sohoton Caves", tl: "Mga Yungib ng Sohoton" }, descL: { en: "Samar's labyrinth of cave rivers and stalactites." }, x: 860, y: 980 },
      { nameL: { en: "San Juanico Strait", tl: "Kipot ng San Juanico" }, descL: { en: "The narrow strait separating Samar and Leyte." }, x: 805, y: 1040 },
      { nameL: { en: "Kalanggaman", tl: "Kalanggaman" }, descL: { en: "Sandbar island on the Camotes Sea." }, x: 780, y: 1090 },
    ],
    sources: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Hart, D. V. & Hart, H. C. (1966). Maka-andog: A Reconstruction (Waray folklore).",
      "Alcina, F. I. (1668). Historia de las Islas e Indios de Bisayas.",
    ],
  },
  region9: {
    id: "region9",
    nameL: { en: "Zamboanga Peninsula", tl: "Tangway ng Zamboanga" },
    islandGroup: "Mindanao",
    culturalGroups: ["Subanen", "Zamboangueño (Chavacano)", "Sama / Badjao", "Tausug", "Yakan", "Kalibugan"],
    blurbL: {
      en: "A long western arm of Mindanao, meeting the Sulu Sea and the Moro Gulf.",
    },
    folkloreL: {
      en: "Subanen elders keep traditions of spirit owners of forest and river and of the great floods told in origin stories. In Zamboanga City, Chavacano-speaking communities blend Spanish, Visayan and Sama sea culture. Sama-Badjao and Tausug sea lore still speaks of Bakunawa and the dangers of the deep, while Yakan weaving carries motifs of plants and animals into cloth.",
    },
    theme: "dagat",
    color: "#5fc7a8",
    label: "Zamboanga",
    landmarks: [
      { nameL: { en: "Zamboanga City", tl: "Zamboanga City" }, descL: { en: "The 'City of Flowers' at the tip of the peninsula." }, x: 600, y: 1400 },
      { nameL: { en: "Dapitan", tl: "Dapitan" }, descL: { en: "Coastal town where rivers meet the Sulu Sea." }, x: 645, y: 1370 },
      { nameL: { en: "Sulu Sea", tl: "Dagat Sulu" }, descL: { en: "Open water crossed by traders, fishers and sea peoples for centuries." }, x: 520, y: 1490 },
    ],
    sources: [
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Writers of the Subanon oral tradition (as documented in Mindanao ethnographies).",
      "Jocano, F. L. (1969). Outline of Philippine Mythology.",
    ],
  },
  region10: {
    id: "region10",
    nameL: { en: "Northern Mindanao", tl: "Hilagang Mindanao" },
    islandGroup: "Mindanao",
    culturalGroups: ["Bukidnon", "Higaonon", "Talaandig", "Manobo", "Maranao", "Subanen", "Camiguin"],
    blurbL: {
      en: "Highlands of Kitanglad, the waters of Iligan, and the Maranao heartland around Lanao.",
    },
    folkloreL: {
      en: "The Manobo and Bukidnon peoples of the highlands tell of Busaw, corpse-stealing beings who can wear the shapes of animals, and of Minokawa, a gigantic bird said to seize the moon or sun. Around Lake Lanao, the Maranao epic Darangen sings of Prince Bantugan's exploits, and the Naga and the sarimanok live in art and story.",
    },
    theme: "gubat",
    color: "#e4c36a",
    label: "N. Mindanao",
    landmarks: [
      { nameL: { en: "Mount Kitanglad", tl: "Bundok Kitanglad" }, descL: { en: "Ancestral domain of the Talaandig and Bukidnon." }, x: 800, y: 1240 },
      { nameL: { en: "Lake Lanao", tl: "Lawa ng Lanao" }, descL: { en: "Cradle of Maranao culture and the Darangen epic." }, x: 760, y: 1300 },
      { nameL: { en: "Camiguin", tl: "Camiguin" }, descL: { en: "Volcanic island of springs and old legends." }, x: 825, y: 1205 },
    ],
    sources: [
      "Ma. Delia Coronel (ed.) (1980s). Darangen / Maranao epics (as published by UP NCCA).",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
    ],
  },
  region11: {
    id: "region11",
    nameL: { en: "Davao Region", tl: "Rehiyon ng Davao" },
    islandGroup: "Mindanao",
    culturalGroups: ["Bagobo", "Blaan", "Tagakaulo", "Mandaya", "Manobo", "Mansaka", "Sama"],
    blurbL: {
      en: "Mount Apo, the Gulf of Davao, and the ancestral lands of many Lumad nations.",
    },
    folkloreL: {
      en: "Bagobo tradition tells how the great bird Minokawa once tried to swallow the moon and sun, and how Manaam shaped the first people Tuglay and Tuglibung. The Tuwaang epic of the Bagobo celebrates a young hero with a magical gong. Mandaya and Blaan folklore honor the spirits of Mount Apo (Apo Sandawa) and the rivers that flow from it.",
    },
    theme: "bundok",
    color: "#d99a6c",
    label: "Davao",
    landmarks: [
      { nameL: { en: "Mount Apo", tl: "Bundok Apo" }, descL: { en: "The highest peak in the Philippines, sacred to many Lumad peoples." }, x: 925, y: 1405 },
      { nameL: { en: "Davao Gulf", tl: "Golpo ng Davao" }, descL: { en: "Home of the Philippine eagle, the banog." }, x: 975, y: 1470 },
      { nameL: { en: "Samal Island", tl: "Pulo ng Samal" }, descL: { en: "Island guarding the gulf's northern mouth." }, x: 968, y: 1440 },
    ],
    sources: [
      "Benedict, L. W. (1913). Bagobo Myths. Journal of American Folklore.",
      "Cole, F.-C. (1913). The Wild Tribes of Davao District, Mindanao.",
      "Manuel, E. A. (1958). The Maiden of Many Nations (Tuwaang comparative study).",
    ],
  },
  region12: {
    id: "region12",
    nameL: { en: "SOCCSKSARGEN", tl: "SOCCSKSARGEN" },
    islandGroup: "Mindanao",
    culturalGroups: ["Maguindanaon", "Hiligaynon", "Cebuano", "T'boli", "Blaan", "Teduray", "Manobo", "Dulangan Manobo"],
    blurbL: {
      en: "Central Mindanao: the wetlands of Liguasan, the mountains of South Cotabato, and Lake Sebu.",
    },
    folkloreL: {
      en: "The Maguindanaon epic of Indarapatra and Sulayman tells how the hero Sulayman vanquished monsters that ravaged the land — the bird Pah, the giant Kurita, the beast Tarabusaw and the many-headed monster — before falling in the last battle; his brother Indarapatra completes the victory. T'boli and Teduray communities weave spirit stories of Lake Sebu and the highlands.",
    },
    theme: "latian",
    color: "#9bd48a",
    label: "SOCCSKSARGEN",
    landmarks: [
      { nameL: { en: "Lake Sebu", tl: "Lawa ng Sebu" }, descL: { en: "Highland lake of the T'boli dreamweavers." }, x: 860, y: 1530 },
      { nameL: { en: "Liguasan Marsh", tl: "Latian ng Liguasan" }, descL: { en: "Vast marshland fed by the Pulangi River." }, x: 790, y: 1430 },
      { nameL: { en: "Mount Matutum", tl: "Bundok Matutum" }, descL: { en: "Volcanic peak of South Cotabato." }, x: 870, y: 1510 },
    ],
    sources: [
      "Indarapatra and Sulayman (Maguindanaon epic; trans. in Philippine Folk Literature).",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "Cole, M. C. (1916). Philippine Folk Tales.",
    ],
  },
  caraga: {
    id: "caraga",
    nameL: { en: "Caraga", tl: "Caraga" },
    islandGroup: "Mindanao",
    culturalGroups: ["Surigaonon", "Agusan Manobo", "Mamanwa", "Banwaon", "Higaonon", "Cebuano"],
    blurbL: {
      en: "Surigao, Agusan and Dinagat: rivers, marshes, and the famous Enchanted River.",
    },
    folkloreL: {
      en: "The people of Surigao del Sur say the Hinatuan Enchanted River is guarded by spirits, and that its blue waters have never been fully sounded by divers. Agusan Manobo traditions hold the marsh and the great river (Agusan) as kin, with tabang and spirit owners. Mamanwa elders keep the oldest remembered names of the forests of the northeast.",
    },
    theme: "latian",
    color: "#6fd0c0",
    label: "Caraga",
    landmarks: [
      { nameL: { en: "Hinatuan Enchanted River", tl: "Mahiwagang Ilog ng Hinatuan" }, descL: { en: "Spring-fed blue water said to be guarded by spirits." }, x: 950, y: 1310 },
      { nameL: { en: "Agusan Marsh", tl: "Latian ng Agusan" }, descL: { en: "One of the country's most intact freshwater wetlands." }, x: 900, y: 1235 },
      { nameL: { en: "Siargao", tl: "Siargao" }, descL: { en: "Pacific island of waves and mangrove spirits." }, x: 955, y: 1225 },
    ],
    sources: [
      "NCCA cultural profiles: Agusan Manobo and Mamanwa.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Local Hinatuan oral tradition (as documented in regional tourism and heritage literature).",
    ],
  },
  barmm: {
    id: "barmm",
    nameL: { en: "BARMM", tl: "BARMM" },
    islandGroup: "Mindanao",
    culturalGroups: ["Maranao", "Maguindanaon", "Tausug", "Sama", "Yakan", "Iranun"],
    blurbL: {
      en: "The Bangsamoro heartland: Lanao, Maguindanao, Sulu, Basilan and Tawi-Tawi.",
    },
    folkloreL: {
      en: "Maranao and Maguindanaon traditions carry the Darangen and Indarapatra epics, full of heroes, winged monsters and wise princesses. The Bakunawa sea serpent is known across Mindanao and the Visayas as the moon-eater of eclipses; the sarimanok bird is an emblem of good fortune. Tausug and Sama seafarers of Sulu and Tawi-Tawi read the winds and the stars as living companions.",
    },
    theme: "dagat",
    color: "#f2c14e",
    label: "BARMM",
    landmarks: [
      { nameL: { en: "Lake Lanao", tl: "Lawa ng Lanao" }, descL: { en: "Seat of the Darangen epic tradition." }, x: 755, y: 1360 },
      { nameL: { en: "Bud Bongao", tl: "Bud Bongao" }, descL: { en: "Sacred mountain of Tawi-Tawi." }, x: 310, y: 1620 },
      { nameL: { en: "Sulu Sea", tl: "Dagat Sulu" }, descL: { en: "Sea roads of the Tausug and Sama." }, x: 560, y: 1530 },
    ],
    sources: [
      "Coronel, M. D. (ed.). Darangen: Maranao epic.",
      "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
      "Saleeby, N. M. (1908). The History of Sulu (folklore notes).",
    ],
  },
  ncr: {
    id: "ncr",
    nameL: { en: "National Capital Region", tl: "Pambansang Punong Rehiyon" },
    islandGroup: "Luzon",
    culturalGroups: ["Tagalog", "Manileño", "Migrant communities from all regions"],
    blurbL: {
      en: "Manila and its sixteen cities: the old walled city, the bay, and a thousand streets of story.",
    },
    folkloreL: {
      en: "The capital carries urban legends like the White Lady of Balete Drive and the three knockers (Kumakatok), alongside much older Tagalog beliefs in kapre in balete trees, nuno in mounds, and tiyanak in dark alleys. The name Maynila is tied to the nilad plant and to the old settlements along the Pasig River; Intramuros guards tales from nearly four centuries of colonial rule.",
    },
    theme: "lungsod",
    color: "#f29e9e",
    label: "NCR",
    landmarks: [
      { nameL: { en: "Intramuros", tl: "Intramuros" }, descL: { en: "The walled city, rebuilt many times over old settlements." }, x: 428, y: 655 },
      { nameL: { en: "Balete Drive", tl: "Balete Drive" }, descL: { en: "Quezon City street at the center of the White Lady legend." }, x: 434, y: 652 },
      { nameL: { en: "Pasig River", tl: "Ilog Pasig" }, descL: { en: "Waterway along which pre-colonial Maynila grew." }, x: 433, y: 657 },
    ],
    sources: [
      "Plasencia, J. de (1589). Customs of the Tagalogs.",
      "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
      "De las Alas, A. & others. Urban legends of Metro Manila (as collected in popular folkloristics).",
    ],
  },
};

export function regionName(id: RegionId, lang: "en" | "tl"): string {
  const r = REGIONS[id];
  return (lang === "tl" ? r.nameL.tl : undefined) ?? r.nameL.en;
}
