import type { ItemSeed, ItemSetDef } from "./types";

/**
 * 58 new relics (64 total with the 6 legacy relics in game/content.ts) and
 * 9 set bonuses. Items draw on real Philippine material culture — amulets,
 * blades, woven cloth, gongs, kitchen herbs — and hedge every folk belief
 * with "folk tradition says…" / "is said to…". Nothing here claims that a
 * charm or herb has supernatural power in real life.
 *
 * Slot spread: 16 talisman · 14 weapon · 15 charm · 13 herb
 * Rarity spread: 12 / 14 / 14 / 11 / 7 (r1 → r5)
 * Triggered items: 22 (including 2 revive items besides legacy "kandila")
 */
export const NEW_ITEMS: ItemSeed[] = [
  /* ------------------------------------------------------------------ */
  /*  TALISMAN (16) — anting-anting, agimat, mutya, medals, sewn charms  */
  /* ------------------------------------------------------------------ */

  // r1
  {
    id: "anting_bakal",
    nameL: { en: "Iron Anting-anting", tl: "Anting-anting na Bakal" },
    descL: { en: "+12 max HP, +3% damage resistance.", tl: "+12 max HP, +3% resistensya." },
    loreL: {
      en: "A palm-sized iron seal stamped with Latin prayers and sun-and-moon signs. In folk belief, anting-anting like this one were carried for protection, their power said to depend on the faith and courage of the one who wears it.",
      tl: "Selyong bakal na kasinlaki ng palad, may nakaukit na mga dasal sa Latin at tanda ng araw at buwan. Sa paniniwalang-bayan, ang ganitong anting-anting ay dinadala bilang proteksyon, at sinasabing nakasalalay ang bisa nito sa pananampalataya at tapang ng nagdadala.",
    },
    art: "/art/items/item-anting_bakal.svg",
    cost: 85,
    slot: "talisman",
    rarity: 1,
    effect: { hpFlat: 12, resistPct: 3 },
    passiveL: {
      en: "Iron Faith: +12 max HP and +3% damage resistance.",
      tl: "Pananampalatayang Bakal: +12 max HP at +3% resistensya.",
    },
    regionId: "region4a",
    sources: ["Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University."],
  },
  {
    id: "anting_lakbay",
    nameL: { en: "Wayfarer's Anting", tl: "Anting ng Manlalakbay" },
    descL: { en: "+3% move speed, +8% pickup range.", tl: "+3% bilis ng galaw, +8% sakop ng paghagip." },
    loreL: {
      en: "A tiny cloth-wrapped charm that travelers once pinned inside a hatband before a long walk. Folk say a wayfarer who carries one is less likely to lose the road — or the small blessings found along it.",
      tl: "Munting anting na nakabalot sa tela, dating ipinipit sa loob ng laso ng sombrero bago maglakbay. Ayon sa kaugalian, ang manlalakbay na may dalang ganito ay hindi madaling maligaw ng landas — o mawalan ng maliliit na biyayang nasusumpungan sa daan.",
    },
    art: "/art/items/item-anting_lakbay.svg",
    cost: 80,
    slot: "talisman",
    rarity: 1,
    effect: { speedPct: 3, pickupPct: 8 },
  },
  {
    id: "selyo_ng_ulan",
    nameL: { en: "Seal of the Rains", tl: "Selyo ng Ulan" },
    descL: { en: "+0.3 HP per second, +3% damage resistance.", tl: "+0.3 HP bawat segundo, +3% resistensya." },
    loreL: {
      en: "A small brass seal that farmers and fisherfolk once wore as a charm against fevers brought on by sudden rain. In folk tradition rain is a blessing, and the wearer is said to recover a little strength with every passing shower.",
      tl: "Maliit na selyong tanso na dating sinusuot ng mga magsasaka at mangingisda bilang pangontra sa lagnat dulot ng biglaang ulan. Sa paniniwalang-bayan, biyaya ang ulan, at sinasabing nakakabawi ng kaunting lakas ang may suot nito sa bawat patak ng ambon.",
    },
    art: "/art/items/item-selyo_ng_ulan.svg",
    cost: 95,
    slot: "talisman",
    rarity: 1,
    effect: { regenFlat: 0.3, resistPct: 3 },
  },

  // r2
  {
    id: "agimat_ng_buhay",
    nameL: { en: "Agimat of Life", tl: "Agimat ng Buhay" },
    descL: { en: "+26 max HP, +0.5 HP per second.", tl: "+26 max HP, +0.5 HP bawat segundo." },
    loreL: {
      en: "An agimat inscribed with the Lord's Prayer in Tagalog and wrapped in red cloth. Folk belief holds that a properly blessed agimat strengthens the body's own life force — though everyone agrees its maker must be a person of clean heart and patient hands.",
      tl: "Agimat na may nakasulat na Ama Namin sa Tagalog at nakabalot sa pulang tela. Sa paniniwalang-bayan, ang agimat na tamang nabasbasan ay nagpapalakas sa sariling lakas-buhay ng katawan — ngunit lahat ay umaayon na ang gumawa nito ay dapat taong malinis ang puso at matiyaga ang mga kamay.",
    },
    art: "/art/items/item-agimat_ng_buhay.svg",
    cost: 145,
    slot: "talisman",
    rarity: 2,
    effect: { hpFlat: 26, regenFlat: 0.5 },
    sources: ["Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University."],
  },
  {
    id: "medalya_ng_birhen",
    nameL: { en: "Medal of the Blessed Mother", tl: "Medalya ng Mahal na Birhen" },
    descL: { en: "+5% damage resistance, +18 max HP, +5% XP gain.", tl: "+5% resistensya, +18 max HP, +5% XP." },
    loreL: {
      en: "A small silver-toned medal of the Virgin Mary, of the kind pinned to a child's clothes or hung from a jeepney's dashboard for protection on the road. It is worn with simple trust rather than fear — a family's devotion and hope for a safe return home.",
      tl: "Maliit na pilak na medalya ng Mahal na Birhen, gaya ng ipinipit sa damit ng bata o isinasabit sa dashboard ng dyip bilang proteksyon sa biyahe. Sinusuot ito nang may simpleng tiwala kaysa takot — tanda ng debosyon ng pamilya at pag-asang makauwi nang ligtas.",
    },
    art: "/art/items/item-medalya_ng_birhen.svg",
    cost: 150,
    slot: "talisman",
    rarity: 2,
    effect: { resistPct: 5, hpFlat: 18, xpPct: 5 },
  },
  {
    id: "mutya_ng_tubig",
    nameL: { en: "Mutya of Fresh Water", tl: "Mutya ng Tubig" },
    descL: { en: "+0.5 HP per second, +10% pickup range.", tl: "+0.5 HP bawat segundo, +10% sakop ng paghagip." },
    loreL: {
      en: "A pearl-white stone said to be found in the cleanest springs and kept in a jar of water at home. In folk tradition a mutya is a living jewel that chooses its keeper; this one is said to keep the water sweet, the well from running dry, and its keeper close to what matters.",
      tl: "Batong kasimputi ng perlas na sinasabing matatagpuan sa pinakamalinis na bukal at inilalagay sa banga ng tubig sa bahay. Sa paniniwalang-bayan, ang mutya ay buhay na hiyas na pumipili ng mag-aalaga; sinasabing pinananatili nitong matamis ang tubig, hindi natutuyo ang balon, at malapit ang may hawak nito sa mahahalagang bagay.",
    },
    art: "/art/items/item-mutya_ng_tubig.svg",
    cost: 135,
    slot: "talisman",
    rarity: 2,
    effect: { regenFlat: 0.5, pickupPct: 10 },
  },
  {
    id: "estampa_ng_puso",
    nameL: { en: "Estampa of the Sacred Heart", tl: "Estampa ng Sagrado Corazon" },
    descL: { en: "+22 max HP, +4% cooldown reduction.", tl: "+22 max HP, +4% bawas sa cooldown." },
    loreL: {
      en: "A faded cloth estampa of the Sacred Heart, stitched onto the back of a work jacket or sewn into a pillowcase. Folk-Catholic families keep such images as a blessing on the home and on the hands that labor for it.",
      tl: "Lumang estampang tela ng Sagrado Corazon, tinatahi sa likod ng jacket sa trabaho o sa punda ng unan. Sa mga pamilyang Katoliko, ang ganitong larawan ay itinatago bilang basbas sa tahanan at sa mga kamay na nagtatrabaho para rito.",
    },
    art: "/art/items/item-estampa_ng_puso.svg",
    cost: 155,
    slot: "talisman",
    rarity: 2,
    effect: { hpFlat: 22, cdrPct: 4 },
  },

  // r3
  {
    id: "selyo_ng_apoy",
    nameL: { en: "Seal of Ember", tl: "Selyo ng Apoy" },
    descL: {
      en: "+9% damage, +11% thorns. When struck, bursts for 45% damage.",
      tl: "+9% pinsala, +11% balik-pinsala. Kapag tinamaan, sumasabog ng 45% pinsala.",
    },
    loreL: {
      en: "A brass seal etched with a flame and the letters of an old oracion, carried by smiths and warriors who worked near fire. It is said in folk tradition that the wearer's enemies feel the heat of their own blows turned back at them.",
      tl: "Selyong tanso na may nakaukit na apoy at mga titik ng lumang orasyon, dating dala ng mga panday at mandirigmang malapit sa apoy. Sa paniniwalang-bayan, nararamdaman ng mga kaaway ng may suot nito ang init ng sarili nilang suntok na bumabalik sa kanila.",
    },
    art: "/art/items/item-selyo_ng_apoy.svg",
    cost: 230,
    slot: "talisman",
    rarity: 3,
    effect: { damagePct: 9, thornsPct: 11 },
    activeL: {
      en: "When struck, the seal flares and scorches nearby enemies for 45% of your damage.",
      tl: "Kapag tinamaan, nag-aapoy ang selyo at nanununog ng kalapit na kaaway ng 45% ng pinsala mo.",
    },
    trigger: "novaOnHurt",
    triggerPower: 45,
    setId: "set_apoy_ng_panday",
    sources: ["Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University."],
  },
  {
    id: "anting_ng_panday",
    nameL: { en: "Anting of the Smith", tl: "Anting ng Panday" },
    descL: {
      en: "+9% damage, +4% crit chance, +8% area size.",
      tl: "+9% pinsala, +4% tsansang kritikal, +8% lawak ng epekto.",
    },
    loreL: {
      en: "In old barangay life the panday, the smith, forged blades and tools over charcoal fires and was said to whisper prayers into the metal while it was still red-hot. This anting was supposedly quenched in the same water as a master's finest blade, so that every strike of its wearer lands a little truer.",
      tl: "Sa buhay-barangay noon, ang panday ay gumagawa ng talim at kagamitan sa uling at sinasabing bumubulong ng dasal sa metal habang pula pa ito sa init. Ang anting na ito raw ay pinatigas sa tubig na pinagbuhusan ng pinakamagaling na talim ng isang maestro, kaya mas tumatama ang bawat dagok ng may suot nito.",
    },
    art: "/art/items/item-anting_ng_panday.svg",
    cost: 240,
    slot: "talisman",
    rarity: 3,
    effect: { damagePct: 9, critPct: 4, areaPct: 8 },
    setId: "set_apoy_ng_panday",
    regionId: "region3",
    sources: ["Scott, W. H. (1994). Barangay: Sixteenth-Century Philippine Culture and Society. Ateneo de Manila University Press."],
  },
  {
    id: "mutya_ng_hamog",
    nameL: { en: "Mutya of the Mist", tl: "Mutya ng Hamog" },
    descL: {
      en: "+5% cooldown reduction, +9% ultimate charge speed, +5% move speed.",
      tl: "+5% bawas sa cooldown, +9% bilis ng ultimate, +5% bilis ng galaw.",
    },
    loreL: {
      en: "A clear, dew-cold stone said to be gathered at dawn from the moss of mountain trees. In mountain folk telling the mist carries the breath of the forest spirits, and a mutya that keeps the mist's coolness is said to clear the mind as briskly as cold highland air.",
      tl: "Malinaw at malamig-na-malamig na bato na sinasabing nakukuha sa hamog ng mga puno sa bundok tuwing madaling-araw. Sa kuwentong-bayan sa kabundukan, ang hamog ay hininga ng mga diwata ng gubat, at ang mutyang nagtatago ng lamig ng hamog ay sinasabing nagpapalinaw ng isip tulad ng malamig na hanging bulubundukin.",
    },
    art: "/art/items/item-mutya_ng_hamog.svg",
    cost: 215,
    slot: "talisman",
    rarity: 3,
    effect: { cdrPct: 5, ultChargePct: 9, speedPct: 5 },
    regionId: "car",
  },
  {
    id: "tahing_agimat_ni_lola",
    nameL: { en: "Lola's Sewn Agimat", tl: "Tahing Agimat ni Lola" },
    descL: {
      en: "+34 max HP, +0.7 HP per second. Restores 4 HP per enemy defeated.",
      tl: "+34 max HP, +0.7 HP bawat segundo. Nagpapagaling ng 4 HP sa bawat kaaway na natalo.",
    },
    loreL: {
      en: "A tiny cloth pouch hand-stitched by a grandmother and pinned inside a grandchild's shirt before school or a long trip. Inside are a scrap of paper with a prayer, a grain of rice, and a few threads of red cotton — small things, blessed with love, that folk tradition says keep a child whole.",
      tl: "Munting supot na tela na tinahi ng lola at ipinipit sa loob ng damit ng apo bago pumasok sa eskuwela o bumiyahe nang malayo. Sa loob ay may pirasong papel na may dasal, butil ng bigas, at ilang hibla ng pulang sinulid — maliliit na bagay, binasbasan ng pagmamahal, na ayon sa kaugalian ay nag-iingat sa bata.",
    },
    art: "/art/items/item-tahing_agimat_ni_lola.svg",
    cost: 235,
    slot: "talisman",
    rarity: 3,
    effect: { hpFlat: 34, regenFlat: 0.7 },
    activeL: {
      en: "Each enemy you defeat restores 4 HP.",
      tl: "Bawat kaaway na matatalo mo ay nagpapagaling ng 4 HP.",
    },
    trigger: "healOnKill",
    triggerPower: 4,
    setId: "set_gamot_ng_lola",
    sources: ["Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University."],
  },

  // r4
  {
    id: "medalya_ng_san_miguel",
    nameL: { en: "Medal of Saint Michael", tl: "Medalya ni San Miguel" },
    descL: {
      en: "+8% damage resistance, +38 max HP. Begin each run with a 45-point shield.",
      tl: "+8% resistensya, +38 max HP. Nagsisimula sa bawat laro na may 45 na shield.",
    },
    loreL: {
      en: "A heavy old medal of Saint Michael the Archangel, captain of the heavenly host in Catholic devotion and often invoked by those who keep watch or travel dangerous roads. Folk practice pins it above doorways and on the breast of a jacket as a plea for protection.",
      tl: "Mabigat at lumang medalya ni San Miguel Arkanghel, pinuno ng mga anghel sa debosyong Katoliko at madalas tawagin ng mga nagbabantay o naglalakbay sa mapanganib na daan. Sa kaugalian, ipinipit ito sa itaas ng pinto at sa dibdib ng jacket bilang dalangin para sa proteksyon.",
    },
    art: "/art/items/item-medalya_ng_san_miguel.svg",
    cost: 325,
    slot: "talisman",
    rarity: 4,
    effect: { resistPct: 8, hpFlat: 38 },
    activeL: {
      en: "Begins each run with a 45-point shield.",
      tl: "Nagsisimula sa bawat laro na may 45 na shield.",
    },
    trigger: "shieldStart",
    triggerPower: 45,
  },
  {
    id: "anting_ng_katipunan",
    nameL: { en: "Anting of the Katipunan", tl: "Anting ng Katipunan" },
    descL: {
      en: "+12% damage, +6% crit chance, +7% damage resistance.",
      tl: "+12% pinsala, +6% tsansang kritikal, +7% resistensya.",
    },
    loreL: {
      en: "During the revolution of 1896, Katipunero fighters are said to have carried anting-anting inscribed with oraciones and the letters of the Katipunan, trusting them for courage and for a charmed life in battle. The most famous of these is the anting-anting remembered with Andres Bonifacio.",
      tl: "Noong himagsikan ng 1896, sinasabing may dalang anting-anting ang mga Katipunerong may nakasulat na mga orasyon at mga titik ng Katipunan, pinagkakatiwalaan nila ito para sa tapang at ligtas na buhay sa labanan. Ang pinakatanyag sa mga ito ay ang anting-anting na inaalaala kaugnay ni Andres Bonifacio.",
    },
    art: "/art/items/item-anting_ng_katipunan.svg",
    cost: 365,
    slot: "talisman",
    rarity: 4,
    effect: { damagePct: 12, critPct: 6, resistPct: 7 },
    regionId: "region4a",
    sources: ["Demetrio, F. R., S.J. (1991). Encyclopedia of Philippine Folk Beliefs and Customs. Xavier University."],
  },
  {
    id: "mutya_ng_karagatan",
    nameL: { en: "Mutya of the Ocean", tl: "Mutya ng Karagatan" },
    descL: {
      en: "+1.0 HP per second, +7% damage resistance, +18% pickup range. Nearby enemies are slowed by 25%.",
      tl: "+1.0 HP bawat segundo, +7% resistensya, +18% sakop ng paghagip. Bumagal ng 25% ang mga kaaway na malapit.",
    },
    loreL: {
      en: "Fisherfolk tell of the mutya ng dagat, a jewel the sea is said to give only to those who respect it. A diver who holds one, the story goes, can quiet rough water with a word and always find the way back to shore.",
      tl: "Kuwento ng mga mangingisda ang mutya ng dagat, hiyas na sinasabing ibinibigay lamang ng dagat sa mga marunong gumalang dito. Ang maninisid na may hawak nito, ayon sa kuwento, ay kayang pakalmahin ang alon sa isang salita at laging nakakauwi sa pampang.",
    },
    art: "/art/items/item-mutya_ng_karagatan.svg",
    cost: 340,
    slot: "talisman",
    rarity: 4,
    effect: { regenFlat: 1.0, resistPct: 7, pickupPct: 18 },
    activeL: {
      en: "The mutya hushes the air around you, slowing nearby enemies by 25%.",
      tl: "Pinapatahimik ng mutya ang hanging paligid mo, kaya bumagal ng 25% ang malapit na kaaway.",
    },
    trigger: "slowAura",
    triggerPower: 0.25,
    setId: "set_alon_at_hangin",
  },

  // r5
  {
    id: "mutya_ng_buwan",
    nameL: { en: "Mutya of the Moon", tl: "Mutya ng Buwan" },
    descL: {
      en: "+14% damage, +8% cooldown reduction, +16% ultimate charge speed. After your ultimate, regain 28% ultimate charge.",
      tl: "+14% pinsala, +8% bawas sa cooldown, +16% bilis ng ultimate. Pagkatapos ng ultimate, makakabawi ng 28% ultimate charge.",
    },
    loreL: {
      en: "A pale stone that glows brightest at full moon and is said to be a drop of moonlight caught in cooling lava. In folk telling the Bakunawa rises to swallow the moon during an eclipse, so a keeper of the mutya learns to borrow the moon's light before it can be taken.",
      tl: "Malamlam na batong pinakamaningning sa kabilugan ng buwan at sinasabing patak ng liwanag ng buwan na nanigas sa lumalamig na kumukulong bato. Sa kuwentong-bayan, umaahon ang Bakunawa upang lunukin ang buwan sa eklipse, kaya ang may hawak ng mutya ay natututong humiram ng liwanag nito bago pa ito makuha.",
    },
    art: "/art/items/item-mutya_ng_buwan.svg",
    cost: 565,
    slot: "talisman",
    rarity: 5,
    effect: { damagePct: 14, cdrPct: 8, ultChargePct: 16 },
    activeL: {
      en: "After you unleash your ultimate, the mutya's light restores 28% ultimate charge.",
      tl: "Pagkatapos mong gamitin ang ultimate, ibinabalik ng liwanag ng mutya ang 28% ultimate charge.",
    },
    trigger: "ultBurst",
    triggerPower: 28,
    setId: "set_hamon_ng_bakunawa",
  },
  {
    id: "agimat_ng_pagasa",
    nameL: { en: "Agimat of Hope", tl: "Agimat ng Pag-asa" },
    descL: {
      en: "+48 max HP, +10% damage resistance. Once per run, rise again with 50% HP when you fall.",
      tl: "+48 max HP, +10% resistensya. Isang beses sa bawat laro, babangon kang muli na may 50% HP kapag nadapa ka.",
    },
    loreL: {
      en: "An heirloom agimat said to have been blessed at a dawn Mass and handed from parent to child through the darkest years of a family's history. Its inscription is worn almost smooth, but folk belief says the words 'huwag mawalan ng pag-asa' — never lose hope — still hold.",
      tl: "Pamana raw na agimat na binasbasan sa misa de gallo at ipinasa mula sa magulang tungo sa anak sa pinakamadilim na taon ng kasaysayan ng pamilya. Halos makinis na ang nakasulat dito, ngunit ayon sa paniniwalang-bayan ay nananatiling totoo ang mga salitang 'huwag mawalan ng pag-asa.'",
    },
    art: "/art/items/item-agimat_ng_pagasa.svg",
    cost: 620,
    slot: "talisman",
    rarity: 5,
    effect: { hpFlat: 48, resistPct: 10, revive: true },
    activeL: {
      en: "Once per run, when you fall, you rise again with 50% HP.",
      tl: "Isang beses sa bawat laro, kapag nadapa ka, babangon kang muli na may 50% HP.",
    },
    trigger: "revive",
    triggerPower: 50,
    setId: "set_bukang_liwayway",
  },

  /* ------------------------------------------------------------------ */
  /*  WEAPON (14) — itak, sibat, pana, bolo, sundang, kris, kampilan…    */
  /* ------------------------------------------------------------------ */

  // r1
  {
    id: "itak_ng_ani",
    nameL: { en: "Itak of the Harvest", tl: "Itak ng Ani" },
    descL: { en: "+5% damage, +4% area size.", tl: "+5% pinsala, +4% lawak ng epekto." },
    loreL: {
      en: "The itak is the farmer's all-purpose blade — used to cut rice stalks, clear brush, and, when needed, defend the barrio. Old folks say a well-kept itak carries the patience of every harvest it has seen.",
      tl: "Ang itak ay sandatang panglahat ng magsasaka — pantabas ng palay, pantabas ng masukal, at kung kailangan, pananggalang sa baryo. Ayon sa matatanda, ang itak na inaalagaan nang mabuti ay may dalang tiyaga ng bawat anihang nasaksihan nito.",
    },
    art: "/art/items/item-itak_ng_ani.svg",
    cost: 90,
    slot: "weapon",
    rarity: 1,
    effect: { damagePct: 5, areaPct: 4 },
    regionId: "region3",
  },
  {
    id: "sibat_ng_gubat",
    nameL: { en: "Sibat of the Forest", tl: "Sibat ng Gubat" },
    descL: { en: "+4% damage, +2% crit chance.", tl: "+4% pinsala, +2% tsansang kritikal." },
    loreL: {
      en: "A hunting spear with a fire-hardened tip, the kind used by forest hunters to bring down wild pig from a safe distance. Hunters in folk tales are warned never to boast about their catch, lest the spirits of the forest take offense.",
      tl: "Sibat-pangaso na pinatigas sa apoy ang dulo, gaya ng gamit ng mga mangangaso sa gubat upang mapatumba ang baboy-damo mula sa malayo. Ang mga mangangaso sa kuwentong-bayan ay pinapaalalahanan na huwag ipagmalaki ang huli, baka masaktan ang mga espiritu ng gubat.",
    },
    art: "/art/items/item-sibat_ng_gubat.svg",
    cost: 85,
    slot: "weapon",
    rarity: 1,
    effect: { damagePct: 4, critPct: 2 },
  },
  {
    id: "pana_ng_mangangaso",
    nameL: { en: "Pana of the Hunter", tl: "Pana ng Mangangaso" },
    descL: { en: "+2% crit chance, +8% crit damage.", tl: "+2% tsansang kritikal, +8% pinsala ng kritikal." },
    loreL: {
      en: "A wooden bow strung with twisted abaca fiber, carved from a single narra branch by a hunter who knows the forest by heart. Folk tradition says the best hunters ask the forest's leave before a hunt and leave a small offering behind.",
      tl: "Pana na kahoy na may kuwerdas na pinilipit na hibla ng abaka, inukit mula sa iisang sanga ng narra ng mangangasong kabisado ang gubat. Ayon sa kaugalian, ang mahuhusay na mangangaso ay humihingi muna ng paalam sa gubat bago mangaso at nag-iiwan ng maliit na handog pagkatapos.",
    },
    art: "/art/items/item-pana_ng_mangangaso.svg",
    cost: 100,
    slot: "weapon",
    rarity: 1,
    effect: { critPct: 2, critDmgPct: 8 },
  },

  // r2
  {
    id: "bolo_ng_magsasaka",
    nameL: { en: "Bolo of the Farmer", tl: "Bolo ng Magsasaka" },
    descL: { en: "+8% damage, +2% lifesteal.", tl: "+8% pinsala, +2% pagsipsip ng buhay." },
    loreL: {
      en: "A heavy cane-knife tempered for cutting through thick stalks in the cane fields of Negros and Panay. The work is long and the sun is hot; folk say a farmer who keeps swinging grows stronger with every row, and so does the blade.",
      tl: "Mabigat na gulok na pinatigas para sa makakapal na tangkay ng tubo sa Negros at Panay. Mahaba ang trabaho at mainit ang araw; ayon sa kaugalian, lumalakas ang magsasakang hindi tumitigil sa pagtatabas sa bawat hanay, at gayundin ang kanyang talim.",
    },
    art: "/art/items/item-bolo_ng_magsasaka.svg",
    cost: 150,
    slot: "weapon",
    rarity: 2,
    effect: { damagePct: 8, lifestealPct: 2 },
    regionId: "region6",
  },
  {
    id: "sundang_ng_datu",
    nameL: { en: "Sundang of the Datu", tl: "Sundang ng Datu" },
    descL: { en: "+8% damage, +4% crit chance.", tl: "+8% pinsala, +4% tsansang kritikal." },
    loreL: {
      en: "A well-balanced sundang of the kind carried by datus and warriors in Visayan and Mindanao traditions. Its pommel and scabbard were often worked with okir scrollwork, and a fine blade was a mark of rank as much as a weapon.",
      tl: "Sundang na balanse at katulad ng dinadala ng mga datu at mandirigma sa Visayas at Mindanao. Ang puluhan at kaluban nito ay kadalasang inuukitan ng okir, at ang magandang talim ay tanda ng ranggo kasinghalaga ng pagiging sandata.",
    },
    art: "/art/items/item-sundang_ng_datu.svg",
    cost: 160,
    slot: "weapon",
    rarity: 2,
    effect: { damagePct: 8, critPct: 4 },
    setId: "set_pamana_ng_mandirigma",
    regionId: "barmm",
    sources: ["Scott, W. H. (1994). Barangay: Sixteenth-Century Philippine Culture and Society. Ateneo de Manila University Press."],
  },
  {
    id: "sumpit_ng_gubat",
    nameL: { en: "Sumpit of the Forest", tl: "Sumpit ng Gubat" },
    descL: {
      en: "+7% damage, +4% crit chance, +4% move speed.",
      tl: "+7% pinsala, +4% tsansang kritikal, +4% bilis ng galaw.",
    },
    loreL: {
      en: "A slender bamboo blowgun of the kind used for hunting in the highlands of Palawan, firing small darts with a silent puff of breath. Its makers are said to choose bamboo by listening for the right ring when the stalk is tapped.",
      tl: "Manipis na sumpit na kawayan gaya ng ginagamit sa pangangaso sa kabundukan ng Palawan, nagpapadala ng maliliit na pana sa tahimik na ihip ng hininga. Sinasabing pinipili ng gumagawa nito ang kawayan sa pamamagitan ng pakikinig sa tamang tunog kapag tinatapik ang tangkay.",
    },
    art: "/art/items/item-sumpit_ng_gubat.svg",
    cost: 155,
    slot: "weapon",
    rarity: 2,
    effect: { damagePct: 7, critPct: 4, speedPct: 4 },
    regionId: "mimaropa",
  },

  // r3
  {
    id: "kris_ng_dagat",
    nameL: { en: "Kris of the Sea", tl: "Kris ng Dagat" },
    descL: {
      en: "+10% damage, +5% crit chance, +3% lifesteal. Restores 3 HP per enemy defeated.",
      tl: "+10% pinsala, +5% tsansang kritikal, +3% pagsipsip ng buhay. Nagpapagaling ng 3 HP sa bawat kaaway na natalo.",
    },
    loreL: {
      en: "A wavy kris said to have belonged to a seafaring warrior of the southern seas, its blade cooled in seawater under a full moon. In Moro tradition the kris is both weapon and badge of honor, and its waves are read like the current of a river.",
      tl: "Kris na may alon-along talim, sinasabing pag-aari ng mandaragat na mandirigma sa mga dagat sa timog, at pinatigas sa tubig-dagat sa kabilugan ng buwan. Sa tradisyong Moro, ang kris ay sandata at tanda ng karangalan, at ang mga alon ng talim nito ay binabasa na parang agos ng ilog.",
    },
    art: "/art/items/item-kris_ng_dagat.svg",
    cost: 260,
    slot: "weapon",
    rarity: 3,
    effect: { damagePct: 10, critPct: 5, lifestealPct: 3 },
    activeL: {
      en: "Each enemy felled restores 3 HP to the wielder.",
      tl: "Bawat kaaway na mabubuwal ay nagpapagaling ng 3 HP sa may hawak.",
    },
    trigger: "healOnKill",
    triggerPower: 3,
    setId: "set_pamana_ng_mandirigma",
    regionId: "barmm",
    sources: ["Scott, W. H. (1994). Barangay: Sixteenth-Century Philippine Culture and Society. Ateneo de Manila University Press."],
  },
  {
    id: "panabas_ng_parang",
    nameL: { en: "Panabas of the Clearing", tl: "Panabas ng Parang" },
    descL: { en: "+11% damage, +8% area size.", tl: "+11% pinsala, +8% lawak ng epekto." },
    loreL: {
      en: "A long, heavy chopping blade of the Maguindanao and Iranun, as much a tool for clearing thick vegetation as a weapon of war. Its weight does the work, and a single wide swing can sweep a path through the tallest cogon grass.",
      tl: "Mahabang mabigat na talim-pangtabas ng mga Maguindanao at Iranun, kasinghalaga bilang kagamitan sa paglilinis ng masukal at bilang sandata sa digmaan. Bigat nito ang gumagawa, at sa isang malawak na hampas ay kayang magbukas ng landas sa pinakamataas na cogon.",
    },
    art: "/art/items/item-panabas_ng_parang.svg",
    cost: 240,
    slot: "weapon",
    rarity: 3,
    effect: { damagePct: 11, areaPct: 8 },
    regionId: "barmm",
  },
  {
    id: "budyak_ng_kidlat",
    nameL: { en: "Budyak of Lightning", tl: "Budyak ng Kidlat" },
    descL: {
      en: "+5% crit chance, +16% crit damage, +5% move speed.",
      tl: "+5% tsansang kritikal, +16% pinsala ng kritikal, +5% bilis ng galaw.",
    },
    loreL: {
      en: "A light Visayan spear whose shaft is shaved thin so it flies straight and fast. Coastal folk still tell of spearing fish by torchlight, striking once before the ripples can give the thrower away.",
      tl: "Magaan na sibat na Bisaya na manipis ang hawakan kaya tuwid at mabilis ang lipad. Sa mga baybaying komunidad, may kuwento pa rin ng pagsibat ng isda sa liwanag ng sulo — isang tira bago pa mahalata ang naghagis.",
    },
    art: "/art/items/item-budyak_ng_kidlat.svg",
    cost: 240,
    slot: "weapon",
    rarity: 3,
    effect: { critPct: 5, critDmgPct: 16, speedPct: 5 },
    regionId: "region6",
  },
  {
    id: "kalis_ng_amihan",
    nameL: { en: "Kalis of the Amihan", tl: "Kalis ng Amihan" },
    descL: {
      en: "+9% damage, +5% move speed, +10% ultimate charge speed.",
      tl: "+9% pinsala, +5% bilis ng galaw, +10% bilis ng ultimate.",
    },
    loreL: {
      en: "The amihan is the cool northeast wind that brings fair weather after the rains, and old smiths are said to have loved forging on amihan mornings when the air was crisp. A kalis born on such a morning is said to move with the breeze — never tiring, never still.",
      tl: "Ang amihan ay ang malamig na hanging hilagang-silangan na nagdadala ng magandang panahon pagkatapos ng ulan, at sinasabing kinagigiliwan ng matatandang panday ang pagpanday tuwing umaga ng amihan dahil sariwa ang hangin. Ang kalis na isinilang sa ganitong umaga ay sinasabing gumagalaw kasabay ng simoy — hindi napapagod, hindi tumitigil.",
    },
    art: "/art/items/item-kalis_ng_amihan.svg",
    cost: 240,
    slot: "weapon",
    rarity: 3,
    effect: { damagePct: 9, speedPct: 5, ultChargePct: 10 },
    setId: "set_alon_at_hangin",
  },

  // r4
  {
    id: "kampilan_ng_alipato",
    nameL: { en: "Kampilan of Embers", tl: "Kampilan ng Alipato" },
    descL: {
      en: "+13% damage, +10% area size, +15% thorns. When struck, bursts for 55% damage.",
      tl: "+13% pinsala, +10% lawak ng epekto, +15% balik-pinsala. Kapag tinamaan, sumasabog ng 55% pinsala.",
    },
    loreL: {
      en: "A long kampilan with a forked tip, its blade said to have been folded with charcoal from a dying village fire and quenched in coconut water. Alipato are the flying embers that leap from a blaze; folk tell says this sword scatters the same sparks whenever its bearer is struck.",
      tl: "Mahabang kampilan na may nakabiyak na dulo, sinasabing hinaluan ng uling mula sa namamatay na apoy ng nayon at pinatigas sa tubig ng niyog. Ang alipato ay ang lumilipad na ningas ng apoy; ayon sa kuwentong-bayan, ang ganitong mga alipato ang ikinakalat ng talim na ito tuwing sinasaktan ang may hawak.",
    },
    art: "/art/items/item-kampilan_ng_alipato.svg",
    cost: 365,
    slot: "weapon",
    rarity: 4,
    effect: { damagePct: 13, areaPct: 10, thornsPct: 15 },
    activeL: {
      en: "When struck, the blade bursts into flying embers, scorching nearby enemies for 55% of your damage.",
      tl: "Kapag tinamaan, sumasabog ang talim sa mga alipato at nanununog ng kalapit na kaaway ng 55% ng pinsala mo.",
    },
    trigger: "novaOnHurt",
    triggerPower: 55,
    setId: "set_apoy_ng_panday",
    sources: ["Scott, W. H. (1994). Barangay: Sixteenth-Century Philippine Culture and Society. Ateneo de Manila University Press."],
  },
  {
    id: "kris_ng_sultan",
    nameL: { en: "Kris of the Sultan", tl: "Kris ng Sultan" },
    descL: {
      en: "+12% damage, +14% gold gain, +6% crit chance. Defeating an elite or boss triggers a gold rush (+20% bonus gold).",
      tl: "+12% pinsala, +14% ginto, +6% tsansang kritikal. Ang pagpatay sa elite o boss ay may gold rush (+20% dagdag na ginto).",
    },
    loreL: {
      en: "A ceremonial kris of the kind kept in a sultan's household, its hilt wrapped in woven cord and its scabbard inlaid with brass. In Moro society the kris is a sign of authority and blessing; a blade that once hung in a royal hall is said to draw good fortune to whoever earns it.",
      tl: "Seremonyal na kris na katulad ng iniingatan sa bahay ng isang sultan, may nakabalot na hiblang lubid sa puluhan at tansong nakaukit sa kaluban. Sa lipunang Moro, ang kris ay tanda ng awtoridad at basbas; ang talim na dating nakasabit sa bulwagan ng sultan ay sinasabing humihila ng suwerte sa sinumang karapat-dapat dito.",
    },
    art: "/art/items/item-kris_ng_sultan.svg",
    cost: 370,
    slot: "weapon",
    rarity: 4,
    effect: { damagePct: 12, goldPct: 14, critPct: 6 },
    activeL: {
      en: "When an elite or boss falls, the kris rings out and triggers a gold rush worth +20% bonus gold.",
      tl: "Kapag bumagsak ang elite o boss, tumutunog ang kris at may gold rush na +20% dagdag na ginto.",
    },
    trigger: "goldRush",
    triggerPower: 0.2,
    regionId: "barmm",
    sources: ["Scott, W. H. (1994). Barangay: Sixteenth-Century Philippine Culture and Society. Ateneo de Manila University Press."],
  },

  // r5
  {
    id: "kampilan_ng_bayani",
    nameL: { en: "Kampilan of the Hero", tl: "Kampilan ng Bayani" },
    descL: {
      en: "+16% damage, +7% crit chance, +12% area size. After your ultimate, regain 30% ultimate charge.",
      tl: "+16% pinsala, +7% tsansang kritikal, +12% lawak ng epekto. Pagkatapos ng ultimate, makakabawi ng 30% ultimate charge.",
    },
    loreL: {
      en: "The kampilan is remembered as the great sword of Lapulapu, whose name is tied in Philippine memory to the battle of Mactan in 1521. Whether or not a blade like this ever touched that shore, the kampilan of the bayani stands for the moment a community finds its courage.",
      tl: "Ang kampilan ay naaalala bilang dakilang tabak ni Lapulapu, na ang pangalan ay kaugnay ng labanan sa Mactan noong 1521. Maging totoo man o hindi na may katulad na talim na tumama sa pampang na iyon, ang kampilan ng bayani ay sumasagisag sa sandaling natatagpuan ng isang pamayanan ang sarili nitong tapang.",
    },
    art: "/art/items/item-kampilan_ng_bayani.svg",
    cost: 640,
    slot: "weapon",
    rarity: 5,
    effect: { damagePct: 16, critPct: 7, areaPct: 12 },
    activeL: {
      en: "After you unleash your ultimate, the blade's remembered victories surge back, restoring 30% ultimate charge.",
      tl: "Pagkatapos mong gamitin ang ultimate, bumabalik ang alaala ng mga tagumpay ng talim at nakakabawi ng 30% ultimate charge.",
    },
    trigger: "ultBurst",
    triggerPower: 30,
    regionId: "region7",
    sources: ["Scott, W. H. (1994). Barangay: Sixteenth-Century Philippine Culture and Society. Ateneo de Manila University Press."],
  },
  {
    id: "kris_ng_bakunawa",
    nameL: { en: "Kris of the Bakunawa", tl: "Kris ng Bakunawa" },
    descL: {
      en: "+18% damage, +26% crit damage, +5% lifesteal. Restores 6 HP per enemy defeated.",
      tl: "+18% pinsala, +26% pinsala ng kritikal, +5% pagsipsip ng buhay. Nagpapagaling ng 6 HP sa bawat kaaway na natalo.",
    },
    loreL: {
      en: "Visayan folk tell of the Bakunawa, a great serpent who swallows the moon and causes eclipses, and is frightened away only by noise and light. This wavy kris is shaped in the serpent's likeness — a blade that, like the moon-eater, always seems to take back a little life with every bite.",
      tl: "May kuwentong-bayan sa Kabisayaan tungkol sa Bakunawa, malaking ahas na lumulunok sa buwan at nagdudulot ng eklipse, at natatakot lamang sa ingay at liwanag. Ang kris na ito na may alon-along talim ay ginaya ang anyo ng ahas — talim na, tulad ng lumulunok sa buwan, ay laging may natitikom na kaunting buhay sa bawat kagat.",
    },
    art: "/art/items/item-kris_ng_bakunawa.svg",
    cost: 650,
    slot: "weapon",
    rarity: 5,
    effect: { damagePct: 18, critDmgPct: 26, lifestealPct: 5 },
    activeL: {
      en: "Each enemy felled restores 6 HP as the blade feeds on the fall.",
      tl: "Bawat kaaway na mabubuwal ay nagpapagaling ng 6 HP habang kumakain ang talim sa pagbagsak.",
    },
    trigger: "healOnKill",
    triggerPower: 6,
    setId: "set_hamon_ng_bakunawa",
    regionId: "region7",
  },

  /* ------------------------------------------------------------------ */
  /*  CHARM (15) — salakot, bayong, habi, kapis, parol, gongs, bulul…    */
  /* ------------------------------------------------------------------ */

  // r1
  {
    id: "salakot_ng_ani",
    nameL: { en: "Harvest Salakot", tl: "Salakot ng Ani" },
    descL: { en: "+4% XP gain, +7% pickup range.", tl: "+4% XP, +7% sakop ng paghagip." },
    loreL: {
      en: "A wide-brimmed farmer's salakot woven from split bamboo and dried gourd, built to shed sun and sudden rain alike. Old folk say a salakot carried to the fields returns home heavier than it left — with grain, with stories, with a little more wisdom than yesterday.",
      tl: "Malapad na salakot ng magsasaka na hinabi mula sa biyak na kawayan at tuyong tabungaw, kayang sumalo ng araw at biglaang ulan. Ayon sa matatanda, ang salakot na dinadala sa bukid ay mas mabigat pa ang uwi kaysa sa dala — may butil, may kuwento, may kaunting karunungang dagdag sa kahapon.",
    },
    art: "/art/items/item-salakot_ng_ani.svg",
    cost: 80,
    slot: "charm",
    rarity: 1,
    effect: { xpPct: 4, pickupPct: 7 },
    regionId: "region3",
  },
  {
    id: "kubing_ng_baryo",
    nameL: { en: "Barrio Kubing", tl: "Kubing ng Baryo" },
    descL: { en: "+3% cooldown reduction, +5% ultimate charge speed.", tl: "+3% bawas sa cooldown, +5% bilis ng ultimate." },
    loreL: {
      en: "A small bamboo jaw harp, held to the lips and plucked so its thin tongue hums like a tiny gong. Among many Lumad and Moro communities the kubing is played for courting, for storytelling, and simply for fun; its plain twang is said to lighten the heaviest afternoon.",
      tl: "Maliit na kubing na kawayan, idinidikit sa labi at kinakalabit upang tumunog ang manipis na dila nito na parang munting gong. Sa maraming pamayanang Lumad at Moro, ang kubing ay tinutugtog sa panliligaw, sa pagkukuwento, at sa simpleng kasiyahan; sinasabing pinapagaan ng payak na tunog nito ang pinakamabigat na hapon.",
    },
    art: "/art/items/item-kubing_ng_baryo.svg",
    cost: 95,
    slot: "charm",
    rarity: 1,
    effect: { cdrPct: 3, ultChargePct: 5 },
    setId: "set_tinig_ng_kulintang",
    regionId: "region10",
  },
  {
    id: "banga_ng_tubig",
    nameL: { en: "Banga of Cool Water", tl: "Banga ng Tubig" },
    descL: { en: "+0.3 HP per second, +12 max HP.", tl: "+0.3 HP bawat segundo, +12 max HP." },
    loreL: {
      en: "A rounded earthen jar, the kind kept in the shade of a kitchen or porch so the water inside stays cool through the hottest noon. Potters say the clay breathes, and folk wisdom adds that a household with a full banga never truly runs dry.",
      tl: "Bilog na palayok na luwad, gaya ng inilalagay sa lilim ng kusina o balkon upang manatiling malamig ang tubig sa pinakainit na tanghali. Ayon sa mga magpapalayok, humihinga ang luwad, at dagdag ng karunungang-bayan, ang tahanang may pusong banga ay hindi tunay na mauubusan ng tubig.",
    },
    art: "/art/items/item-banga_ng_tubig.svg",
    cost: 85,
    slot: "charm",
    rarity: 1,
    effect: { regenFlat: 0.3, hpFlat: 12 },
  },

  // r2
  {
    id: "bayong_ng_tindera",
    nameL: { en: "Vendor's Bayong", tl: "Bayong ng Tindera" },
    descL: {
      en: "+8% gold gain, +10% pickup range. Defeating an elite or boss triggers a gold rush (+15% bonus gold).",
      tl: "+8% ginto, +10% sakop ng paghagip. Ang pagpatay sa elite o boss ay may gold rush (+15% dagdag na ginto).",
    },
    loreL: {
      en: "The market tindera's sturdy bayong, woven from buri or pandan leaves and mended many times over, always seems to hold one more bundle than it should. Folk say a good bayong pays for itself — and a lucky one pays for merienda too.",
      tl: "Matibay na bayong ng tindera sa palengke, hinabi mula sa buri o pandan at paulit-ulit nang tinagpian, tila laging may espasyo para sa isa pang tali. Ayon sa kaugalian, ang mabuting bayong ay bumabayad sa sarili — at ang mapalad ay nakakabili pa ng merienda.",
    },
    art: "/art/items/item-bayong_ng_tindera.svg",
    cost: 145,
    slot: "charm",
    rarity: 2,
    effect: { goldPct: 8, pickupPct: 10 },
    activeL: {
      en: "When an elite or boss falls, the bayong jingles with a gold rush worth +15% bonus gold.",
      tl: "Kapag bumagsak ang elite o boss, kumakalansing ang bayong ng gold rush na +15% dagdag na ginto.",
    },
    trigger: "goldRush",
    triggerPower: 0.15,
    regionId: "region4a",
  },
  {
    id: "kapis_ng_dagat",
    nameL: { en: "Kapis of the Sea", tl: "Kapis ng Dagat" },
    descL: { en: "+4% damage resistance, +18 max HP.", tl: "+4% resistensya, +18 max HP." },
    loreL: {
      en: "The windowpane oyster, called kapis, yields flat, pearly shells that have long been cut into discs and set in wooden frames to make the capiz windows of old churches and houses. Light passes through them like soft dawn, and the shell is said to lend its quiet toughness to the one who keeps it.",
      tl: "Ang kapis ay suso sa dagat na may makinis at mutyak na balat na ginagawang bilog na piraso at isinasalansan sa kahoy upang maging bintanang capiz ng matatandang simbahan at bahay. Dumadaan ang liwanag dito na parang banayad na madaling-araw, at sinasabing ipinapasa ng balat nito ang tahimik na tibay sa may hawak.",
    },
    art: "/art/items/item-kapis_ng_dagat.svg",
    cost: 130,
    slot: "charm",
    rarity: 2,
    effect: { resistPct: 4, hpFlat: 18 },
    regionId: "region6",
  },
  {
    id: "inabel_ng_ilokos",
    nameL: { en: "Inabel of the North", tl: "Inabel ng Ilokos" },
    descL: {
      en: "+16 max HP, +4% damage resistance, +4% move speed.",
      tl: "+16 max HP, +4% resistensya, +4% bilis ng galaw.",
    },
    loreL: {
      en: "Inabel is the hand-loomed cotton cloth of the Ilocos, woven on wooden pedal looms in patterns handed down through generations. Its colors are as steady as the northern weavers are patient, and a length of inabel is a practical heirloom — meant to be used, washed, and passed on.",
      tl: "Ang inabel ay hinabing bulak ng Ilokos, hinabi sa kahoy na habihan sa mga disenyong ipinamana sa mga henerasyon. Kasing-tatag ng kulay nito ang tiyaga ng mga manghahabi sa hilaga, at ang isang haba ng inabel ay pamana pang mapaggagamitan — ginagamit, nilalabhan, at ipinapasa.",
    },
    art: "/art/items/item-inabel_ng_ilokos.svg",
    cost: 145,
    slot: "charm",
    rarity: 2,
    effect: { hpFlat: 16, resistPct: 4, speedPct: 4 },
    passiveL: {
      en: "Loom-Wrought Endurance: +16 max HP, +4% damage resistance, +4% move speed.",
      tl: "Tibay ng Habi: +16 max HP, +4% resistensya, +4% bilis ng galaw.",
    },
    regionId: "region1",
  },
  {
    id: "pasiking_ng_gubat",
    nameL: { en: "Forest Pasiking", tl: "Pasiking ng Gubat" },
    descL: {
      en: "+11% pickup range, +16 max HP, +0.5 HP per second.",
      tl: "+11% sakop ng paghagip, +16 max HP, +0.5 HP bawat segundo.",
    },
    loreL: {
      en: "The pasiking is the woven back-basket of the Cordillera, carried with a head strap and filled with rice, camote, or firewood on the long walk home. A well-worn pasiking means the fields were kind that day — and there is always room for one more blessing.",
      tl: "Ang pasiking ay hinabing basket sa likod ng Kordilyera, dinadala sa pamamagitan ng laso sa noo at pinupuno ng bigas, kamote, o panggatong sa mahabang pag-uwi. Ang pasiking na sukat na sukat ay tanda na mapagbigay ang bukid sa araw na iyon — at laging may puwang para sa isa pang biyaya.",
    },
    art: "/art/items/item-pasiking_ng_gubat.svg",
    cost: 150,
    slot: "charm",
    rarity: 2,
    effect: { pickupPct: 11, hpFlat: 16, regenFlat: 0.5 },
    setId: "set_biyaya_ng_gubat",
    regionId: "car",
  },

  // r3
  {
    id: "kalasag_ng_mandirigma",
    nameL: { en: "Kalasag of the Warrior", tl: "Kalasag ng Mandirigma" },
    descL: {
      en: "+6% damage resistance, +28 max HP, +11% thorns. Begin each run with a 40-point shield.",
      tl: "+6% resistensya, +28 max HP, +11% balik-pinsala. Nagsisimula sa bawat laro na may 40 na shield.",
    },
    loreL: {
      en: "The kalasag is the tall wooden shield carved by Cordillera and other highland peoples, often shaped with sweeping curves and bands of dark and light wood. A warrior behind a kalasag could turn aside blade and spear alike — and make the attacker pay for every blow.",
      tl: "Ang kalasag ay matayog na kalasag na kahoy na inuukit ng mga taga-Kordilyera at iba pang mamamayan ng kabundukan, kadalasang may makinis na kurba at salit-salit na itim at mapusyaw na kahoy. Ang mandirigmang nasa likod ng kalasag ay kayang sumangga sa talim at sibat — at pinagbabayad ang bawat sumusugod.",
    },
    art: "/art/items/item-kalasag_ng_mandirigma.svg",
    cost: 245,
    slot: "charm",
    rarity: 3,
    effect: { resistPct: 6, hpFlat: 28, thornsPct: 11 },
    activeL: {
      en: "Begins each run with a 40-point shield.",
      tl: "Nagsisimula sa bawat laro na may 40 na shield.",
    },
    trigger: "shieldStart",
    triggerPower: 40,
    regionId: "car",
  },
  {
    id: "habing_pina",
    nameL: { en: "Piña Weave", tl: "Habing Piña" },
    descL: { en: "+10% gold gain, +8% XP gain.", tl: "+10% ginto, +8% XP." },
    loreL: {
      en: "Piña cloth is woven from fine fibers scraped from pineapple leaves, then knotted or embroidered into the sheer, stiff fabric of the barong Tagalog. It takes patience measured in months, and a finished piece is worn with pride at weddings, fiestas, and graduations.",
      tl: "Ang habing piña ay hinahabi mula sa pinong hibla ng dahon ng pinya, pagkatapos ay binubuhol o binobordahan upang maging maninipis at matigas na tela ng barong Tagalog. Buwan ang bilang ng tiyagang kailangan, at ang tapos na piraso ay ipinagmamalaki sa kasal, fiesta, at pagtatapos.",
    },
    art: "/art/items/item-habing_pina.svg",
    cost: 215,
    slot: "charm",
    rarity: 3,
    effect: { goldPct: 10, xpPct: 8 },
    setId: "set_habi_ng_ninuno",
    regionId: "region6",
  },
  {
    id: "kudyapi_ng_gabi",
    nameL: { en: "Kudyapi of the Night", tl: "Kudyapi ng Gabi" },
    descL: {
      en: "+5% cooldown reduction, +9% ultimate charge speed. Nearby enemies are slowed by 20%.",
      tl: "+5% bawas sa cooldown, +9% bilis ng ultimate. Bumagal ng 20% ang mga kaaway na malapit.",
    },
    loreL: {
      en: "The kudyapi is a two-stringed boat-lute played by Lumad and Moro communities across Mindanao, often carved with the curling forms of a naga or a bird. Its slow, humming melodies are played at night so that listeners — and, storytellers add, the unseen spirits of the forest — grow still to listen.",
      tl: "Ang kudyapi ay may dalawang kuwerdas na parang bangkang lira na tinutugtog ng mga pamayanang Lumad at Moro sa Mindanao, kadalasang inuukit ng paikid-ikid na anyo ng naga o ibon. Ang mabagal at umaawit na himig nito ay tinutugtog sa gabi upang makinig nang tahimik ang mga nakikinig — at, dagdag ng mga mananalaysay, maging ang di-nakikitang espiritu ng gubat.",
    },
    art: "/art/items/item-kudyapi_ng_gabi.svg",
    cost: 235,
    slot: "charm",
    rarity: 3,
    effect: { cdrPct: 5, ultChargePct: 9 },
    activeL: {
      en: "The kudyapi's slow melody fills the air, slowing nearby enemies by 20%.",
      tl: "Ang mabagal na himig ng kudyapi ay pumupuno sa hangin, kaya bumagal ng 20% ang malapit na kaaway.",
    },
    trigger: "slowAura",
    triggerPower: 0.2,
    setId: "set_tinig_ng_kulintang",
    regionId: "region10",
  },

  // r4
  {
    id: "tnalak_ng_panaginip",
    nameL: { en: "T'nalak of Dreamers", tl: "T'nalak ng Panaginip" },
    descL: {
      en: "+11% XP gain, +7% cooldown reduction, +12% ultimate charge speed.",
      tl: "+11% XP, +7% bawas sa cooldown, +12% bilis ng ultimate.",
    },
    loreL: {
      en: "T'nalak is the abaca cloth of the T'boli of Lake Sebu, woven in red, black, and natural tones from patterns said to be received in dreams by weavers whom elders call dream-weavers. The cloth is treated with care and respect, for its designs are understood as gifts rather than property.",
      tl: "Ang T'nalak ay hinabing abaka ng mga T'boli sa Lawa ng Sebu, hinahabi sa pula, itim, at likas na kulay mula sa mga disenyong sinasabing natatanggap sa panaginip ng mga manghahabing tinatawag ng matatanda na dream-weavers. Inaalagaan at iginagalang ang tela, sapagkat ang mga disenyo nito ay itinuturing na kaloob kaysa pag-aari.",
    },
    art: "/art/items/item-tnalak_ng_panaginip.svg",
    cost: 340,
    slot: "charm",
    rarity: 4,
    effect: { xpPct: 11, cdrPct: 7, ultChargePct: 12 },
    passiveL: {
      en: "Dream-Weave: +11% XP gain, +7% cooldown reduction, +12% ultimate charge speed.",
      tl: "Habi ng Panaginip: +11% XP, +7% bawas sa cooldown, +12% bilis ng ultimate.",
    },
    setId: "set_habi_ng_ninuno",
    regionId: "region12",
  },
  {
    id: "bulul_ng_ani",
    nameL: { en: "Bulul Guardian of the Granary", tl: "Bulul ng Bangan" },
    descL: {
      en: "+42 max HP, +1.0 HP per second, +7% damage resistance.",
      tl: "+42 max HP, +1.0 HP bawat segundo, +7% resistensya.",
    },
    loreL: {
      en: "Among the Ifugao, carved bulul figures are guardians of the rice granary, honored with offerings of rice and rice wine at planting and harvest. They are not toys or monsters but keepers of the harvest, and are treated with quiet respect.",
      tl: "Sa mga Ifugao, ang inukit na bulul ay tagapagbantay ng bangan ng palay, pinararangalan ng handog na bigas at tapuy sa pagtatanim at pag-aani. Hindi ito laruan o halimaw kundi tagapag-ingat ng ani, at tinatrato nang may tahimik na paggalang.",
    },
    art: "/art/items/item-bulul_ng_ani.svg",
    cost: 330,
    slot: "charm",
    rarity: 4,
    effect: { hpFlat: 42, regenFlat: 1.0, resistPct: 7 },
    passiveL: {
      en: "Granary Watch: +42 max HP, +1.0 HP per second, +7% damage resistance.",
      tl: "Tanod ng Bangan: +42 max HP, +1.0 HP bawat segundo, +7% resistensya.",
    },
    regionId: "car",
  },
  {
    id: "kulintang_ng_tinig",
    nameL: { en: "Kulintang of Voices", tl: "Kulintang ng Tinig" },
    descL: {
      en: "+7% cooldown reduction, +13% ultimate charge speed, +10% area size. After your ultimate, regain 26% ultimate charge.",
      tl: "+7% bawas sa cooldown, +13% bilis ng ultimate, +10% lawak ng epekto. Pagkatapos ng ultimate, makakabawi ng 26% ultimate charge.",
    },
    loreL: {
      en: "The kulintang is a row of small bronze gongs played in ensembles across Mindanao and the Sulu archipelago, its melody weaving over the steady pulse of the larger drums. In Maranao and Maguindanao society it is the heart of the ensemble, and a skilled player can make the gongs seem to speak.",
      tl: "Ang kulintang ay hanay ng maliliit na gong na tanso na tinutugtog sa mga ensemble sa Mindanao at Kapuluang Sulu, na ang himig ay humahabi sa tibok ng malalaking tambol. Sa lipunang Maranao at Maguindanao, ito ang puso ng ensemble, at kayang papagsalitain ng bihasang manlalaro ang mga gong.",
    },
    art: "/art/items/item-kulintang_ng_tinig.svg",
    cost: 350,
    slot: "charm",
    rarity: 4,
    effect: { cdrPct: 7, ultChargePct: 13, areaPct: 10 },
    activeL: {
      en: "After you unleash your ultimate, the gongs ring out and restore 26% ultimate charge.",
      tl: "Pagkatapos mong gamitin ang ultimate, tumutunog ang mga gong at nakakabawi ng 26% ultimate charge.",
    },
    trigger: "ultBurst",
    triggerPower: 26,
    setId: "set_tinig_ng_kulintang",
    regionId: "barmm",
    sources: ["Coronel, Ma. Delia (ed.). Darangen (Maranao epic, published edition)."],
  },

  // r5
  {
    id: "parol_ng_pasko",
    nameL: { en: "Parol of Christmas", tl: "Parol ng Pasko" },
    descL: {
      en: "+20% gold gain, +22% pickup range, +12% XP gain. Defeating an elite or boss triggers a gold rush (+30% bonus gold).",
      tl: "+20% ginto, +22% sakop ng paghagip, +12% XP. Ang pagpatay sa elite o boss ay may gold rush (+30% dagdag na ginto).",
    },
    loreL: {
      en: "The parol is the star-shaped lantern that lights Filipino homes and streets from December through the Simbang Gabi dawn Masses, a sign of hope and of the star that guided the Magi. In San Fernando, Pampanga, whole festivals are built around it, and carolers carry smaller ones from house to house in the old tradition of namamasko.",
      tl: "Ang parol ay bituing parol na nagliliwanag sa mga tahanan at kalye ng Pilipino mula Disyembre hanggang sa misa de gallo, tanda ng pag-asa at ng bituing gumabay sa mga Mago. Sa San Fernando, Pampanga, buong pista ang itinatayo para dito, at may dalang maliliit na parol ang mga namamasko sa bahay-bahay ayon sa lumang kaugalian.",
    },
    art: "/art/items/item-parol_ng_pasko.svg",
    cost: 555,
    slot: "charm",
    rarity: 5,
    effect: { goldPct: 20, pickupPct: 22, xpPct: 12 },
    activeL: {
      en: "When an elite or boss falls, the lantern blazes like a fiesta star and triggers a gold rush worth +30% bonus gold.",
      tl: "Kapag bumagsak ang elite o boss, luminiliwanag ang parol na parang bituin sa fiesta at may gold rush na +30% dagdag na ginto.",
    },
    trigger: "goldRush",
    triggerPower: 0.3,
    setId: "set_bukang_liwayway",
    regionId: "region3",
  },
  {
    id: "agung_ng_kapayapaan",
    nameL: { en: "Agung of Peace", tl: "Agung ng Kapayapaan" },
    descL: {
      en: "+11% cooldown reduction, +9% damage resistance, +12% area size. Nearby enemies are slowed by 32%.",
      tl: "+11% bawas sa cooldown, +9% resistensya, +12% lawak ng epekto. Bumagal ng 32% ang mga kaaway na malapit.",
    },
    loreL: {
      en: "The agung is the deep, hanging gong of Maguindanao and Maranao ensembles, sounded in slow, solemn strokes that anchor the whole kulintang. Folk say its lowest note can still a noisy crowd and hush a restless night.",
      tl: "Ang agung ay malalim at nakasabit na gong ng mga ensemble ng Maguindanao at Maranao, tinutugtog sa mabagal at seryosong hampas na nagpapatatag sa buong kulintang. Ayon sa kaugalian, kayang patahimikin ng pinakamababang tunog nito ang maingay na karamihan at ang hindi mapakaling gabi.",
    },
    art: "/art/items/item-agung_ng_kapayapaan.svg",
    cost: 540,
    slot: "charm",
    rarity: 5,
    effect: { cdrPct: 11, resistPct: 9, areaPct: 12 },
    activeL: {
      en: "The agung's deep, slow note rolls outward, slowing nearby enemies by 32%.",
      tl: "Ang malalim at mabagal na tunog ng agung ay umaabot sa paligid, kaya bumagal ng 32% ang malapit na kaaway.",
    },
    trigger: "slowAura",
    triggerPower: 0.32,
    regionId: "barmm",
    sources: ["Coronel, Ma. Delia (ed.). Darangen (Maranao epic, published edition)."],
  },

  /* ------------------------------------------------------------------ */
  /*  HERB (13) — Philippine medicinal plants & kitchen remedies        */
  /* ------------------------------------------------------------------ */

  // r1
  {
    id: "sambong",
    nameL: { en: "Sambong Leaf", tl: "Dahon ng Sambong" },
    descL: { en: "+0.3 HP per second, +10 max HP.", tl: "+0.3 HP bawat segundo, +10 max HP." },
    loreL: {
      en: "Sambong (Blumea balsamifera) is a rangy shrub whose fuzzy green leaves are brewed in folk practice for fever and aches, and it is one of the medicinal plants endorsed by the Philippine Department of Health. Lola's remedy: crush the leaves, boil them, and drink while warm.",
      tl: "Ang sambong (Blumea balsamifera) ay matangkad na palumpong na ang mabalahibong dahon ay pinapakulo sa kaugalian para sa lagnat at kirot, at isa ito sa mga halamang gamot na inendorso ng Kagawaran ng Kalusugan. Reseta ni Lola: durugin ang dahon, pakuluan, at inumin habang mainit.",
    },
    art: "/art/items/item-sambong.svg",
    cost: 75,
    slot: "herb",
    rarity: 1,
    effect: { regenFlat: 0.3, hpFlat: 10 },
    setId: "set_biyaya_ng_gubat",
  },
  {
    id: "lagundi",
    nameL: { en: "Lagundi Leaf", tl: "Dahon ng Lagundi" },
    descL: { en: "+12 max HP, +3% damage resistance.", tl: "+12 max HP, +3% resistensya." },
    loreL: {
      en: "Lagundi (Vitex negundo) is the five-fingered leaf that Filipino grandmothers boil into a bitter tea for coughs and colds. It is one of the herbal preparations endorsed by the Philippine Department of Health, and its faintly minty steam is as comforting as the brew itself.",
      tl: "Ang lagundi (Vitex negundo) ay dahong limang-daliri na pinapakuluan ng mga lola upang maging mapait na tsaa para sa ubo at sipon. Isa ito sa mga halamang gamot na inendorso ng Kagawaran ng Kalusugan, at ang bahagyang minty na singaw nito ay kaaliwan na ring tulad ng sabaw.",
    },
    art: "/art/items/item-lagundi.svg",
    cost: 80,
    slot: "herb",
    rarity: 1,
    effect: { hpFlat: 12, resistPct: 3 },
    setId: "set_biyaya_ng_gubat",
  },
  {
    id: "tanglad",
    nameL: { en: "Tanglad", tl: "Tanglad" },
    descL: { en: "+3% move speed, +2% cooldown reduction.", tl: "+3% bilis ng galaw, +2% bawas sa cooldown." },
    loreL: {
      en: "Tanglad, lemongrass, grows in thick clumps beside almost every rural kitchen and is steeped as a fragrant tea for digestion and for cooling fevers. Folk practice also bundles it to freshen a room — and, some say, to clear away heavy air and heavy thoughts.",
      tl: "Ang tanglad ay tumutubo nang makapal sa tabi ng halos bawat kusinang-bukid at pinapakulo bilang mabangong tsaa para sa panunaw at pagpapababa ng lagnat. Sa kaugalian, ito rin ay tinitimbol at inilalagay sa silid upang magpabango — at, ayon sa ilan, upang maalis ang mabigat na hangin at mabigat na pag-iisip.",
    },
    art: "/art/items/item-tanglad.svg",
    cost: 85,
    slot: "herb",
    rarity: 1,
    effect: { speedPct: 3, cdrPct: 2 },
  },

  // r2
  {
    id: "luya_ng_lola",
    nameL: { en: "Lola's Ginger Brew", tl: "Salabat ni Lola" },
    descL: {
      en: "+0.5 HP per second, +16 max HP, +4% move speed.",
      tl: "+0.5 HP bawat segundo, +16 max HP, +4% bilis ng galaw.",
    },
    loreL: {
      en: "Salabat is the hot ginger drink that Lola presses on anyone who looks tired, cold, or simply within arm's reach. Luya (ginger) is a kitchen staple and a folk remedy for sore throats, nausea, and cold mornings, and its warmth seems to spread all the way to the toes.",
      tl: "Ang salabat ay mainit na inumin ng luya na ipinipilit ni Lola sa sinumang mukhang pagod, nilalamig, o basta abot-kamay. Ang luya ay pangunahing sangkap sa kusina at gamot-bayan sa namamagang lalamunan, pagkahilo, at malamig na umaga, at ang init nito ay tila umaabot hanggang sa mga daliri ng paa.",
    },
    art: "/art/items/item-luya_ng_lola.svg",
    cost: 145,
    slot: "herb",
    rarity: 2,
    effect: { regenFlat: 0.5, hpFlat: 16, speedPct: 4 },
    setId: "set_gamot_ng_lola",
  },
  {
    id: "tawa_tawa",
    nameL: { en: "Tawa-tawa", tl: "Tawa-tawa" },
    descL: { en: "+0.6 HP per second, +20 max HP.", tl: "+0.6 HP bawat segundo, +20 max HP." },
    loreL: {
      en: "Tawa-tawa (Euphorbia hirta) is a low, hairy weed with tiny clustered flowers that folk practice boils into a tea for dengue patients, especially when fever makes the blood count drop. Health workers remind families that it is a traditional aid and not a substitute for medical care — yet many still keep a pouch of it on the shelf.",
      tl: "Ang tawa-tawa (Euphorbia hirta) ay mababang damo na mabalahibo at may maliliit na kumpol na bulaklak, pinapakulo sa kaugalian bilang tsaa para sa may dengue, lalo na kapag bumababa ang bilang ng dugo dahil sa lagnat. Paalala ng mga health worker na ito ay katutubong tulong at hindi kapalit ng pangangalagang medikal — ngunit marami pa rin ang may nakatabing supot nito sa istante.",
    },
    art: "/art/items/item-tawa_tawa.svg",
    cost: 140,
    slot: "herb",
    rarity: 2,
    effect: { regenFlat: 0.6, hpFlat: 20 },
  },
  {
    id: "bawang_ng_lola",
    nameL: { en: "Lola's Garlic Braid", tl: "Bawang ni Lola" },
    descL: {
      en: "+9% thorns, +4% damage resistance. Begin each run with a 25-point shield.",
      tl: "+9% balik-pinsala, +4% resistensya. Nagsisimula sa bawat laro na may 25 na shield.",
    },
    loreL: {
      en: "Ilocos garlic is prized for its small, pungent cloves, and a braid of it hangs in many Filipino kitchens both for cooking and for luck. In folk belief, bawang hung by the door or carried in a pocket keeps aswang and other night visitors at bay — garlic being one of the classic panlaban sa aswang.",
      tl: "Kilala ang bawang ng Ilokos sa maliliit ngunit matapang na sibuyas, at nakasabit ang tirintas nito sa maraming kusinang Pilipino para sa pagluluto at para sa suwerte. Sa paniniwalang-bayan, ang bawang na nakasabit sa pinto o nasa bulsa ay panlaban sa aswang at iba pang bisitang gabi — isa ang bawang sa mga klasikong panlaban sa aswang.",
    },
    art: "/art/items/item-bawang_ng_lola.svg",
    cost: 155,
    slot: "herb",
    rarity: 2,
    effect: { thornsPct: 9, resistPct: 4 },
    activeL: {
      en: "Hung by the door in folk practice to keep bad things out; begins each run with a 25-point shield.",
      tl: "Ikinakabit sa pinto ayon sa kaugalian upang hadlangan ang masasamang bagay; nagsisimula sa bawat laro na may 25 na shield.",
    },
    trigger: "shieldStart",
    triggerPower: 25,
    setId: "set_gamot_ng_lola",
    regionId: "region1",
  },

  // r3
  {
    id: "akapulko",
    nameL: { en: "Akapulko", tl: "Akapulko" },
    descL: { en: "+6% damage resistance, +11% thorns.", tl: "+6% resistensya, +11% balik-pinsala." },
    loreL: {
      en: "Akapulko (Senna alata) is the shrub with long, candle-like yellow flower spikes whose crushed leaves are rubbed on the skin in folk practice for ringworm and other fungal rashes. It is among the herbal plants endorsed by the Philippine Department of Health, and its name is said to come from the Spanish 'acapulco.'",
      tl: "Ang akapulko (Senna alata) ay palumpong na may mahahabang dilaw na bulaklak na parang kandila, at ang dinurog na dahon nito ay ipinapahid sa balat sa kaugalian para sa buni at iba pang sakit sa balat. Isa ito sa mga halamang gamot na inendorso ng Kagawaran ng Kalusugan, at sinasabing mula sa salitang Kastilang 'acapulco' ang pangalan nito.",
    },
    art: "/art/items/item-akapulko.svg",
    cost: 200,
    slot: "herb",
    rarity: 3,
    effect: { resistPct: 6, thornsPct: 11 },
  },
  {
    id: "banaba",
    nameL: { en: "Banaba Blossom", tl: "Bulaklak ng Banaba" },
    descL: { en: "+0.8 HP per second, +26 max HP.", tl: "+0.8 HP bawat segundo, +26 max HP." },
    loreL: {
      en: "Banaba (Lagerstroemia speciosa) is the tree that bursts into mauve-pink flowers in summer, its leaves brewed as a tea long used in folk practice for blood sugar and kidney complaints. It is one of the Department of Health's endorsed herbal plants, and the brew turns a clear reddish-brown.",
      tl: "Ang banaba (Lagerstroemia speciosa) ay punong namumulaklak ng mapula-pulang lila tuwing tag-araw, at ang mga dahon nito ay pinapakulo bilang tsaa na matagal nang gamit sa kaugalian para sa asukal sa dugo at sakit sa bato. Isa ito sa mga halamang gamot na inendorso ng Kagawaran ng Kalusugan, at nagiging malinaw na kulay-kape ang pinagpakuluan.",
    },
    art: "/art/items/item-banaba.svg",
    cost: 210,
    slot: "herb",
    rarity: 3,
    effect: { regenFlat: 0.8, hpFlat: 26 },
  },
  {
    id: "ampalaya",
    nameL: { en: "Ampalaya", tl: "Ampalaya" },
    descL: {
      en: "+28 max HP, +5% damage resistance, +0.7 HP per second.",
      tl: "+28 max HP, +5% resistensya, +0.7 HP bawat segundo.",
    },
    loreL: {
      en: "Ampalaya, the bitter gourd, is a fixture of Filipino gardens and fiestas — and a byword for anything unpleasant but nourishing, as in 'kailangan ng ampalaya sa buhay.' Its leaves and fruit are brewed in folk practice for blood sugar, and it is among the herbal plants endorsed by the Philippine Department of Health.",
      tl: "Ang ampalaya ay hindi mawawala sa mga hardin at handaan ng Pilipino — at naging tawag din sa anumang masakit sa kalooban ngunit nakabubuti, gaya ng kasabihang 'kailangan ng ampalaya sa buhay.' Ang dahon at bunga nito ay pinapakulo sa kaugalian para sa asukal sa dugo, at isa ito sa mga halamang gamot na inendorso ng Kagawaran ng Kalusugan.",
    },
    art: "/art/items/item-ampalaya.svg",
    cost: 225,
    slot: "herb",
    rarity: 3,
    effect: { hpFlat: 28, resistPct: 5, regenFlat: 0.7 },
  },

  // r4
  {
    id: "malunggay",
    nameL: { en: "Malunggay", tl: "Malunggay" },
    descL: {
      en: "+1.1 HP per second, +38 max HP. Restores 5 HP per enemy defeated.",
      tl: "+1.1 HP bawat segundo, +38 max HP. Nagpapagaling ng 5 HP sa bawat kaaway na natalo.",
    },
    loreL: {
      en: "Malunggay, the moringa or 'miracle tree,' grows so easily that a cut branch pushed into the ground often takes root. Its leaves are cooked into tinola and ginataang isda, and folk wisdom calls it a strength-giver for nursing mothers, growing children, and anyone recovering from illness.",
      tl: "Ang malunggay, o 'miracle tree,' ay napakadaling tumubo kaya't ang putol na sanga na itinusok sa lupa ay madalas mag-ugat. Ang mga dahon nito ay isinasahog sa tinola at ginataang isda, at ayon sa karunungang-bayan ito ay nagpapalakas sa mga nagpapasusong ina, lumalaking bata, at sinumang nagpapagaling mula sa sakit.",
    },
    art: "/art/items/item-malunggay.svg",
    cost: 295,
    slot: "herb",
    rarity: 4,
    effect: { regenFlat: 1.1, hpFlat: 38 },
    activeL: {
      en: "Each enemy you defeat restores 5 HP.",
      tl: "Bawat kaaway na matatalo mo ay nagpapagaling ng 5 HP.",
    },
    trigger: "healOnKill",
    triggerPower: 5,
  },
  {
    id: "siling_labuyo",
    nameL: { en: "Siling Labuyo", tl: "Siling Labuyo" },
    descL: {
      en: "+16% thorns, +12% damage. When struck, bursts for 36% damage.",
      tl: "+16% balik-pinsala, +12% pinsala. Kapag tinamaan, sumasabog ng 36% pinsala.",
    },
    loreL: {
      en: "Siling labuyo is the tiny, fiery native chili that gives Bicolano cooking its famous kick, often pounded with coconut milk in laing and Bicol Express. Folk practice also rubs its leaves on aching joints and uses the fruit for toothache — a little heat, as they say, that bites back.",
      tl: "Ang siling labuyo ay maliliit at napakaanghang na katutubong sili na nagbibigay ng tanyag na anghang sa lutong Bikolano, kadalasang dinudurog sa gata para sa laing at Bicol Express. Sa kaugalian, ang dahon nito ay ipinapahid sa mananakit na kasukasuan at ang bunga ay ginagamit sa sakit ng ngipin — kaunting init, ika nga, na marunong gumanti.",
    },
    art: "/art/items/item-siling_labuyo.svg",
    cost: 305,
    slot: "herb",
    rarity: 4,
    effect: { thornsPct: 16, damagePct: 12 },
    activeL: {
      en: "When struck, the chili's fire bursts outward, scorching nearby enemies for 36% of your damage.",
      tl: "Kapag tinamaan, sumasabog palabas ang anghang ng sili at nanununog ng kalapit na kaaway ng 36% ng pinsala mo.",
    },
    trigger: "novaOnHurt",
    triggerPower: 36,
    regionId: "region5",
  },
  {
    id: "ylang_ylang",
    nameL: { en: "Ylang-ylang Blossom", tl: "Ilang-ilang" },
    descL: {
      en: "+7% cooldown reduction, +1.0 HP per second. Nearby enemies are slowed by 25%.",
      tl: "+7% bawas sa cooldown, +1.0 HP bawat segundo. Bumagal ng 25% ang mga kaaway na malapit.",
    },
    loreL: {
      en: "Ilang-ilang (Cananga odorata) is the drooping yellow flower whose heavy, sweet perfume is distilled into oils prized in Philippine and French perfumery alike. Folk practice steeps the flowers for headaches and nerves, and one whiff is said to slow a racing heart — and, apparently, everything else nearby.",
      tl: "Ang ilang-ilang (Cananga odorata) ay nakalaylay na dilaw na bulaklak na ang mabigat at matamis na samyo ay pinipiga upang maging langis na mahalaga sa pabango ng Pilipinas at Pransya. Sa kaugalian, ang bulaklak ay ibinababad para sa sakit ng ulo at nerbiyos, at sinasabing pinapakalma ng isang singaw ang mabilis na tibok ng puso — at, tila, maging ang lahat ng nasa paligid.",
    },
    art: "/art/items/item-ylang_ylang.svg",
    cost: 310,
    slot: "herb",
    rarity: 4,
    effect: { cdrPct: 7, regenFlat: 1.0 },
    activeL: {
      en: "The heavy sweetness of ilang-ilang hangs in the air, slowing nearby enemies by 25%.",
      tl: "Ang mabigat na samyo ng ilang-ilang ay nananatili sa hangin, kaya bumagal ng 25% ang malapit na kaaway.",
    },
    trigger: "slowAura",
    triggerPower: 0.25,
  },

  // r5
  {
    id: "sampaguita_ng_buhay",
    nameL: { en: "Sampaguita of Life", tl: "Sampaguita ng Buhay" },
    descL: {
      en: "+1.5 HP per second, +44 max HP, +8% damage resistance. Once per run, rise again with 50% HP when you fall.",
      tl: "+1.5 HP bawat segundo, +44 max HP, +8% resistensya. Isang beses sa bawat laro, babangon kang muli na may 50% HP kapag nadapa ka.",
    },
    loreL: {
      en: "Sampaguita, the Arabian jasmine, is the national flower of the Philippines, its small white blooms strung into garlands sold outside churches and hung from jeepney mirrors. A garland left at an altar overnight is said in folk devotion to keep its fragrance through the longest night — a promise, like this one, that weariness does not have the final word.",
      tl: "Ang sampaguita, o Arabian jasmine, ay pambansang bulaklak ng Pilipinas, at ang maliliit na puting bulaklak nito ay tinutuhog na kwintas na ibinebenta sa labas ng mga simbahan at isinasabit sa salamin ng dyip. Ang kwintas na iniwan magdamag sa altar ay sinasabing sa debosyong-bayan na nananatiling mabango hanggang sa pinakamahabang gabi — pangakong, tulad nito, hindi ang pagod ang huling salita.",
    },
    art: "/art/items/item-sampaguita_ng_buhay.svg",
    cost: 590,
    slot: "herb",
    rarity: 5,
    effect: { regenFlat: 1.5, hpFlat: 44, resistPct: 8, revive: true },
    activeL: {
      en: "Once per run, when you fall, the garland's unfading fragrance calls you back with 50% HP.",
      tl: "Isang beses sa bawat laro, kapag nadapa ka, ibinabalik ka ng walang-kupas na samyo ng kwintas na may 50% HP.",
    },
    trigger: "revive",
    triggerPower: 50,
    setId: "set_bukang_liwayway",
    regionId: "ncr",
  },
];

/**
 * 9 set bonuses. Piece lists may combine new items (whose `setId` matches the
 * set id) with legacy relics from game/content.ts: anting, salakot, bayong,
 * bakya, puso, kandila.
 */
export const NEW_ITEM_SETS: ItemSetDef[] = [
  {
    id: "set_bukang_liwayway",
    nameL: { en: "Rise of the Breaking Dawn", tl: "Angkatan ng Bukang-liwayway" },
    pieceIds: ["parol_ng_pasko", "agimat_ng_pagasa", "sampaguita_ng_buhay"],
    bonusL: {
      en: "3 pieces: +30 max HP, +0.6 HP per second, and +6% XP gain.",
      tl: "3 piraso: +30 max HP, +0.6 HP bawat segundo, at +6% XP.",
    },
    effect: { hpFlat: 30, regenFlat: 0.6, xpPct: 6 },
  },
  {
    id: "set_habi_ng_ninuno",
    nameL: { en: "Weave of the Ancestors", tl: "Habi ng Ninuno" },
    pieceIds: ["salakot", "habing_pina", "tnalak_ng_panaginip"],
    bonusL: {
      en: "3 pieces: +8% XP gain and +5% damage resistance.",
      tl: "3 piraso: +8% XP at +5% resistensya.",
    },
    effect: { xpPct: 8, resistPct: 5 },
  },
  {
    id: "set_pamana_ng_mandirigma",
    nameL: { en: "Heritage of the Warrior", tl: "Pamana ng Mandirigma" },
    pieceIds: ["anting", "sundang_ng_datu", "kris_ng_dagat"],
    bonusL: {
      en: "3 pieces: +8% damage and +5% crit chance.",
      tl: "3 piraso: +8% pinsala at +5% tsansang kritikal.",
    },
    effect: { damagePct: 8, critPct: 5 },
  },
  {
    id: "set_biyaya_ng_gubat",
    nameL: { en: "Blessing of the Forest", tl: "Biyaya ng Gubat" },
    pieceIds: ["pasiking_ng_gubat", "sambong", "lagundi"],
    bonusL: {
      en: "3 pieces: +0.6 HP per second and +16 max HP.",
      tl: "3 piraso: +0.6 HP bawat segundo at +16 max HP.",
    },
    effect: { regenFlat: 0.6, hpFlat: 16 },
  },
  {
    id: "set_alon_at_hangin",
    nameL: { en: "Wave and Wind", tl: "Alon at Hangin" },
    pieceIds: ["mutya_ng_karagatan", "kalis_ng_amihan", "bakya"],
    bonusL: {
      en: "3 pieces: +6% move speed and +5% cooldown reduction.",
      tl: "3 piraso: +6% bilis ng galaw at +5% bawas sa cooldown.",
    },
    effect: { speedPct: 6, cdrPct: 5 },
  },
  {
    id: "set_apoy_ng_panday",
    nameL: { en: "Fire of the Smith", tl: "Apoy ng Panday" },
    pieceIds: ["selyo_ng_apoy", "anting_ng_panday", "kampilan_ng_alipato"],
    bonusL: {
      en: "3 pieces: +8% damage and +10% thorns.",
      tl: "3 piraso: +8% pinsala at +10% balik-pinsala.",
    },
    effect: { damagePct: 8, thornsPct: 10 },
  },
  {
    id: "set_tinig_ng_kulintang",
    nameL: { en: "Voice of the Kulintang", tl: "Tinig ng Kulintang" },
    pieceIds: ["kubing_ng_baryo", "kudyapi_ng_gabi", "kulintang_ng_tinig"],
    bonusL: {
      en: "3 pieces: +6% cooldown reduction and +10% ultimate charge speed.",
      tl: "3 piraso: +6% bawas sa cooldown at +10% bilis ng ultimate.",
    },
    effect: { cdrPct: 6, ultChargePct: 10 },
  },
  {
    id: "set_gamot_ng_lola",
    nameL: { en: "Grandmother's Remedies", tl: "Gamot ng Lola" },
    pieceIds: ["luya_ng_lola", "bawang_ng_lola", "tahing_agimat_ni_lola"],
    bonusL: {
      en: "3 pieces: +0.6 HP per second and +5% damage resistance.",
      tl: "3 piraso: +0.6 HP bawat segundo at +5% resistensya.",
    },
    effect: { regenFlat: 0.6, resistPct: 5 },
  },
  {
    id: "set_hamon_ng_bakunawa",
    nameL: { en: "Challenge of the Bakunawa", tl: "Hamon ng Bakunawa" },
    pieceIds: ["mutya_ng_buwan", "kris_ng_bakunawa", "kandila"],
    bonusL: {
      en: "3 pieces: +8% damage and +10% ultimate charge speed.",
      tl: "3 piraso: +8% pinsala at +10% bilis ng ultimate.",
    },
    effect: { damagePct: 8, ultChargePct: 10 },
  },
];
