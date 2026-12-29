import type {
  BossId,
  CharacterId,
  EnemyId,
  GearDefId,
  GearInstance,
  GearRarity,
  GearSlot,
  GearStatMods,
  HeroBonuses,
  HeroVoiceKey,
  ItemId,
  Language,
  MapId,
  PassiveId,
  UpgradeId,
  WeaponId,
  WeaponLevelStats,
} from "./types";

export const TAU = Math.PI * 2;
export const WORLD = { w: 2400, h: 1800, pad: 70 };

/** Localized text block */
export interface L {
  en: string;
  tl: string;
}

export function loc(v: L, lang: Language): string {
  return v[lang] ?? v.en;
}

/* ------------------------------------------------------------------ */
/*  WEAPONS                                                            */
/* ------------------------------------------------------------------ */

export interface WeaponDef {
  id: WeaponId;
  kind: "weapon";
  nameL: L;
  taglineL: L;
  icon: WeaponId;
  art: string;
  maxLevel: number;
  levels: WeaponLevelStats[];
  describe: (s: WeaponLevelStats, lang: Language) => string;
}

export const WEAPON_ORDER: WeaponId[] = [
  "sibat",
  "kidlat",
  "alibata",
  "apoy",
  "kulintang",
];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  sibat: {
    id: "sibat",
    kind: "weapon",
    nameL: { en: "Village Spear", tl: "Sibat ng Bayan" },
    taglineL: { en: "Hurl. Pierce. Repeat.", tl: "Hagis. Tuhog. Tapos." },
    icon: "sibat",
    art: "/art/weapon-sibat.svg",
    maxLevel: 5,
    levels: [
      { cd: 0.78, dmg: 14, count: 1, pierce: 1, speed: 760 },
      { cd: 0.72, dmg: 19, count: 1, pierce: 2, speed: 780 },
      { cd: 0.66, dmg: 24, count: 2, pierce: 2, speed: 800 },
      { cd: 0.58, dmg: 30, count: 2, pierce: 3, speed: 820 },
      { cd: 0.5, dmg: 38, count: 3, pierce: 3, speed: 850 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `${s.count} sibat kada hagis · ${s.dmg} dmg · tumutusok ng ${s.pierce} · kada ${s.cd}s`
        : `${s.count} spear${(s.count ?? 1) > 1 ? "s" : ""} per throw · ${s.dmg} dmg · pierces ${s.pierce} · every ${s.cd}s`,
  },
  kidlat: {
    id: "kidlat",
    kind: "weapon",
    nameL: { en: "Diwata's Lightning", tl: "Kidlat ng Diwata" },
    taglineL: {
      en: "One spark, the whole street lights up.",
      tl: "Isang kidlat, buong kalsada.",
    },
    icon: "kidlat",
    art: "/art/weapon-kidlat.svg",
    maxLevel: 5,
    levels: [
      { cd: 1.9, dmg: 16, chains: 2 },
      { cd: 1.75, dmg: 22, chains: 3 },
      { cd: 1.6, dmg: 29, chains: 4 },
      { cd: 1.45, dmg: 38, chains: 5 },
      { cd: 1.3, dmg: 48, chains: 6 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `Kumikitlat sa ${1 + (s.chains ?? 0)} kalaban · ${s.dmg} dmg · kada ${s.cd}s`
        : `Zaps ${1 + (s.chains ?? 0)} enemies in a chain · ${s.dmg} dmg · every ${s.cd}s`,
  },
  alibata: {
    id: "alibata",
    kind: "weapon",
    nameL: { en: "Alibata Ring", tl: "Singsing ng Alibata" },
    taglineL: {
      en: "Ancient letters circle around you.",
      tl: "Umiiikot ang mga sinaunang titik.",
    },
    icon: "alibata",
    art: "/art/weapon-alibata.svg",
    maxLevel: 5,
    levels: [
      { cd: 0, dmg: 12, glyphs: 2, radius: 80, speed: 2.4 },
      { cd: 0, dmg: 17, glyphs: 2, radius: 88, speed: 2.6 },
      { cd: 0, dmg: 23, glyphs: 3, radius: 98, speed: 2.8 },
      { cd: 0, dmg: 30, glyphs: 3, radius: 108, speed: 3.0 },
      { cd: 0, dmg: 39, glyphs: 4, radius: 120, speed: 3.2 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `${s.glyphs} kumikinang na titik ang umiikot · ${s.dmg} dmg sa dampi`
        : `${s.glyphs} glowing glyphs orbit you · ${s.dmg} dmg on contact`,
  },
  apoy: {
    id: "apoy",
    kind: "weapon",
    nameL: { en: "Adarna's Fire", tl: "Apoy ng Adarna" },
    taglineL: {
      en: "The Adarna's warmth, the people's fire.",
      tl: "Init ng Adarna, apoy ng bayan.",
    },
    icon: "apoy",
    art: "/art/weapon-apoy.svg",
    maxLevel: 5,
    levels: [
      { cd: 0.55, dmg: 7, radius: 85 },
      { cd: 0.52, dmg: 10, radius: 98 },
      { cd: 0.48, dmg: 14, radius: 112 },
      { cd: 0.44, dmg: 19, radius: 128 },
      { cd: 0.4, dmg: 25, radius: 146 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `Nag-aapoy na aura · ${s.dmg} dmg kada ${s.cd}s sa loob ng ${s.radius}px`
        : `Burning aura · ${s.dmg} dmg every ${s.cd}s to everything within ${s.radius}px`,
  },
  kulintang: {
    id: "kulintang",
    kind: "weapon",
    nameL: { en: "Kulintang of the Lineage", tl: "Kulintang ng Lahi" },
    taglineL: {
      en: "One strike shakes the night.",
      tl: "Isang dagok, yayanig ang gabi.",
    },
    icon: "kulintang",
    art: "/art/weapon-kulintang.svg",
    maxLevel: 5,
    levels: [
      { cd: 3.6, dmg: 22, radius: 150, knockback: 240 },
      { cd: 3.4, dmg: 30, radius: 175, knockback: 260 },
      { cd: 3.1, dmg: 40, radius: 200, knockback: 280 },
      { cd: 2.9, dmg: 52, radius: 230, knockback: 300 },
      { cd: 2.6, dmg: 66, radius: 260, knockback: 340 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `Shockwave na ${s.radius}px · ${s.dmg} dmg · itinataboy ang kalaban · kada ${s.cd}s`
        : `Shockwave radius ${s.radius}px · ${s.dmg} dmg · knocks enemies back · every ${s.cd}s`,
  },
};

/* ------------------------------------------------------------------ */
/*  PASSIVES                                                           */
/* ------------------------------------------------------------------ */

export interface PassiveDef {
  id: PassiveId;
  kind: "passive";
  nameL: L;
  taglineL: L;
  icon: PassiveId;
  art: string;
  maxLevel: number;
  describe: (level: number, lang: Language) => string;
}

export const PASSIVE_ORDER: PassiveId[] = [
  "tapang",
  "bilis",
  "buhay",
  "alipato",
  "galaw",
  "balat",
  "puso",
];

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  tapang: {
    id: "tapang",
    kind: "passive",
    nameL: { en: "Courage", tl: "Lakas ng Loob" },
    taglineL: { en: "A brave heart hits harder.", tl: "Lakas ng loob, lakas ng banat." },
    icon: "tapang",
    art: "/art/passive-tapang.svg",
    maxLevel: 5,
    describe: (l, lang) =>
      lang === "tl"
        ? `Lahat ng pinsala +${l * 15}% (kabuuan)`
        : `All damage +${l * 15}% (total)`,
  },
  bilis: {
    id: "bilis",
    kind: "passive",
    nameL: { en: "Wind's Swiftness", tl: "Bilis ng Hangin" },
    taglineL: { en: "Light as wind over the rice fields.", tl: "Parang hangin sa palayan." },
    icon: "bilis",
    art: "/art/passive-bilis.svg",
    maxLevel: 4,
    describe: (l, lang) =>
      lang === "tl"
        ? `Bilis ng galaw +${l * 8}% (kabuuan)`
        : `Move speed +${l * 8}% (total)`,
  },
  buhay: {
    id: "buhay",
    kind: "passive",
    nameL: { en: "Hero's Vigor", tl: "Buhay ng Bayani" },
    taglineL: { en: "A hero's strength never runs dry.", tl: "Hindi uubos ang lakas ng bayani." },
    icon: "buhay",
    art: "/art/passive-buhay.svg",
    maxLevel: 5,
    describe: (l, lang) =>
      lang === "tl"
        ? `+20 max HP at gumagaling ng 20 HP · kabuuang +${l * 20} max HP`
        : `+20 max HP and heals 20 HP · total +${l * 20} max HP`,
  },
  alipato: {
    id: "alipato",
    kind: "passive",
    nameL: { en: "Ember Siphon", tl: "Higop ng Alipato" },
    taglineL: { en: "Every ember finds your hand.", tl: "Hihigupin ang bawat alipato." },
    icon: "alipato",
    art: "/art/passive-alipato.svg",
    maxLevel: 3,
    describe: (l, lang) =>
      lang === "tl"
        ? `Sakop ng paghagip +${l * 35}% (kabuuan)`
        : `Pickup radius +${l * 35}% (total)`,
  },
  galaw: {
    id: "galaw",
    kind: "passive",
    nameL: { en: "Lightning Haste", tl: "Galaw ng Kidlat" },
    taglineL: { en: "Swift as lightning, quick as a hand.", tl: "Bilis ng kidlat, bilis ng kamay." },
    icon: "galaw",
    art: "/art/passive-galaw.svg",
    maxLevel: 4,
    describe: (l, lang) =>
      lang === "tl"
        ? `Cooldown ng sandata -${l * 10}% (kabuuan)`
        : `Weapon cooldowns -${l * 10}% (total)`,
  },
  balat: {
    id: "balat",
    kind: "passive",
    nameL: { en: "Carabao Hide", tl: "Balat ng Kalabaw" },
    taglineL: { en: "Tough skin for a long night.", tl: "Matibay ang balat sa gabi." },
    icon: "balat",
    art: "/art/passive-balat.svg",
    maxLevel: 3,
    describe: (l, lang) =>
      lang === "tl"
        ? `Pinsalang tinatanggap -${l * 10}% (kabuuan)`
        : `Damage taken -${l * 10}% (total)`,
  },
  puso: {
    id: "puso",
    kind: "passive",
    nameL: { en: "Diwata's Heart", tl: "Puso ng Diwata" },
    taglineL: { en: "A gentle light that mends the spirit.", tl: "Hinahangaan ang pusong nagpapagaling." },
    icon: "puso",
    art: "/art/passive-puso.svg",
    maxLevel: 3,
    describe: (l, lang) =>
      lang === "tl"
        ? `Gumagaling ng ${(l * 0.7).toFixed(1)} HP kada segundo`
        : `Regenerate ${(l * 0.7).toFixed(1)} HP per second`,
  },
};

export function upgradeDef(id: UpgradeId): WeaponDef | PassiveDef {
  return id in WEAPONS ? WEAPONS[id as WeaponId] : PASSIVES[id as PassiveId];
}

/* ------------------------------------------------------------------ */
/*  ENEMIES                                                            */
/* ------------------------------------------------------------------ */

export interface EnemyDef {
  nameL: L;
  loreL: L;
  hp: number;
  speed: number;
  r: number;
  dmg: number;
  xp: number;
  boss?: boolean;
}

export const ENEMY_ORDER: EnemyId[] = [
  "tiyanak",
  "sigbin",
  "manananggal",
  "tikbalang",
  "duwende",
  "nuno",
  "aswang",
  "mangkukulam",
  "kapre",
  "haring_tikbalang",
];

export const ENEMIES: Record<EnemyId, EnemyDef> = {
  tiyanak: {
    nameL: { en: "Tiyanak", tl: "Tiyanak" },
    loreL: {
      en: "A restless imp born of sorrow. Fast, many, and always hungry.",
      tl: "Malikot na imp na isinilang ng lungkot. Mabilis, marami, at laging gutom.",
    },
    hp: 12,
    speed: 112,
    r: 12,
    dmg: 6,
    xp: 1,
  },
  sigbin: {
    nameL: { en: "Sigbin", tl: "Sigbin" },
    loreL: {
      en: "A whip-tailed hunter that crouches low before it pounces.",
      tl: "Mangangasong may latikong buntot na yumuyuko bago dumamba.",
    },
    hp: 28,
    speed: 100,
    r: 15,
    dmg: 9,
    xp: 2,
  },
  manananggal: {
    nameL: { en: "Manananggal", tl: "Manananggal" },
    loreL: {
      en: "A flying torso that rains curse-blood from afar.",
      tl: "Lumilipad na katawan na nagbubuhos ng sumpang dugo mula sa malayo.",
    },
    hp: 36,
    speed: 132,
    r: 15,
    dmg: 9,
    xp: 3,
  },
  tikbalang: {
    nameL: { en: "Tikbalang", tl: "Tikbalang" },
    loreL: {
      en: "A horse-headed trickster that charges in a telegraphed line.",
      tl: "Mangangasong may ulong kabayo na sumusugod nang tuwid at kitang-kita.",
    },
    hp: 115,
    speed: 80,
    r: 24,
    dmg: 14,
    xp: 6,
  },
  duwende: {
    nameL: { en: "Duwende", tl: "Duwende" },
    loreL: {
      en: "Tiny forest tricksters that swarm in giggling, zigzagging packs.",
      tl: "Munting mapaglaro sa gubat na dumadagsa nang paikot-ikot at tatawa-tawa.",
    },
    hp: 16,
    speed: 150,
    r: 10,
    dmg: 5,
    xp: 1,
  },
  nuno: {
    nameL: { en: "Nuno sa Punso", tl: "Nuno sa Punso" },
    loreL: {
      en: "A grumpy mound of mossy stone. Slow to anger, hard to topple.",
      tl: "Magagaliting bunton ng lumot na bato. Mabagal magalit, matigas tumbalikin.",
    },
    hp: 95,
    speed: 62,
    r: 22,
    dmg: 12,
    xp: 5,
  },
  aswang: {
    nameL: { en: "Aswang", tl: "Aswang" },
    loreL: {
      en: "A feral shapeshifter that leaps across the clearing, claws out.",
      tl: "Mabangis na nagbabalatkayo na tumatalon nang nakalabas ang mga kuko.",
    },
    hp: 58,
    speed: 122,
    r: 16,
    dmg: 11,
    xp: 3,
  },
  mangkukulam: {
    nameL: { en: "Mangkukulam", tl: "Mangkukulam" },
    loreL: {
      en: "A hooded hex-weaver who lobs three-way curses from the backlines.",
      tl: "Nakatalukbong na mangkukulam na naghahagis ng tatlong sumpa mula sa likuran.",
    },
    hp: 42,
    speed: 104,
    r: 15,
    dmg: 8,
    xp: 4,
  },
  kapre: {
    nameL: { en: "Kapre", tl: "Kapre" },
    loreL: {
      en: "The cigar-smoking tree giant of the barrio. Summons minions and hurls smoke rings.",
      tl: "Higanteng puno na naninigarilyo sa baryo. Nagpapatawag ng alipores at naghahagis ng usok.",
    },
    hp: 1600,
    speed: 72,
    r: 46,
    dmg: 22,
    xp: 40,
    boss: true,
  },
  haring_tikbalang: {
    nameL: { en: "Tikbalang King", tl: "Haring Tikbalang" },
    loreL: {
      en: "Storm-crowned ruler of Gubat ng Balete. Charges, summons aswang, and calls down thunder rings.",
      tl: "Hari ng Gubat ng Balete na may koronang bagyo. Sumusugod, nagpapatawag ng aswang, at nagpapababa ng mga kulog.",
    },
    hp: 1900,
    speed: 86,
    r: 50,
    dmg: 24,
    xp: 60,
    boss: true,
  },
};

export function isBossEnemy(id: EnemyId): boolean {
  return ENEMIES[id].boss === true;
}

export function enemyArt(id: EnemyId): string {
  return id === "haring_tikbalang"
    ? "/art/enemy-haring-tikbalang.svg"
    : `/art/enemy-${id}.svg`;
}

/* ------------------------------------------------------------------ */
/*  HEROES                                                             */
/* ------------------------------------------------------------------ */

export interface CharacterDef {
  id: CharacterId;
  nameL: L;
  titleL: L;
  descL: L;
  passiveNameL: L;
  perkL: L;
  attackNameL: L;
  castColor: string;
  voicePitch: number;
  unlockL: L;
  art: string;
  maxHp: number;
  damageMul: number;
  speedMul: number;
  cdMul: number;
  dmgTakenMul: number;
  regen: number;
  pickupMul: number;
  xpMul: number;
  startWeapon: WeaponId;
  defaultUnlocked: boolean;
  unlockChapter?: string;
  price: number;
}

export const CHARACTER_ORDER: CharacterId[] = [
  "babaylan",
  "bagani",
  "albularyo",
  "mandaragat",
  "paraluman",
];

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  babaylan: {
    id: "babaylan",
    nameL: { en: "Babaylan", tl: "Babaylan" },
    titleL: { en: "Keeper of the Charm", tl: "Bantay ng Anting-anting" },
    descL: {
      en: "The last shaman of the barrio. Balanced, quick to gather embers, and never without a trick.",
      tl: "Ang huling babaylan ng baryo. Balanse, mabilis humagip ng alipato, at laging may paraan.",
    },
    passiveNameL: { en: "Alab ng Diwata", tl: "Alab ng Diwata" },
    perkL: {
      en: "+20% pickup radius and +10% XP. Starts with the Village Spear.",
      tl: "+20% sakop ng paghagip at +10% XP. Nagsisimula sa Sibat ng Bayan.",
    },
    attackNameL: { en: "Charm Cast: Salakay ng Sibat", tl: "Pagpapalabas ng Anting: Sibat" },
    castColor: "#ffd166",
    voicePitch: 1.15,
    unlockL: { en: "Available from the start", tl: "Mula pa sa simula" },
    art: "/art/char-babaylan.svg",
    maxHp: 100,
    damageMul: 1,
    speedMul: 1,
    cdMul: 1,
    dmgTakenMul: 1,
    regen: 0,
    pickupMul: 1.2,
    xpMul: 1.1,
    startWeapon: "sibat",
    defaultUnlocked: true,
    price: 0,
  },
  bagani: {
    id: "bagani",
    nameL: { en: "Bagani", tl: "Bagani" },
    titleL: { en: "Warrior of the Blade", tl: "Mandirigma ng Kampilan" },
    descL: {
      en: "A fierce warrior who trades a little speed for grit, heavy hits and a gong that clears the way.",
      tl: "Mabangis na mandirigma na kapalit ng kaunting bilis ay tibay, mabibigat na hampas, at kulintang na nagbubukas ng daan.",
    },
    passiveNameL: { en: "Puso ng Mandirigma", tl: "Puso ng Mandirigma" },
    perkL: {
      en: "+40 max HP, +15% damage, -12% damage taken, -5% move speed. Starts with Kulintang ng Lahi.",
      tl: "+40 max HP, +15% pinsala, -12% pinsalang tinatanggap, -5% bilis. Nagsisimula sa Kulintang ng Lahi.",
    },
    attackNameL: { en: "War Stomp: Dagok ng Kulintang", tl: "Pagpatak ng Kulintang" },
    castColor: "#ff9a4d",
    voicePitch: 0.85,
    unlockL: {
      en: "Clear Chapter 1 or recruit in the Hero Shop",
      tl: "Tapusin ang Kabanata 1 o bilhin sa Tindahan ng Bayani",
    },
    art: "/art/char-bagani.svg",
    maxHp: 140,
    damageMul: 1.15,
    speedMul: 0.95,
    cdMul: 1.05,
    dmgTakenMul: 0.88,
    regen: 0,
    pickupMul: 1,
    xpMul: 1,
    startWeapon: "kulintang",
    defaultUnlocked: false,
    unlockChapter: "ch1",
    price: 450,
  },
  albularyo: {
    id: "albularyo",
    nameL: { en: "Albularyo", tl: "Albularyo" },
    titleL: { en: "Healer of the Barrio", tl: "Gamot ng Baryo" },
    descL: {
      en: "A wise folk healer sustained by herbs and steady hands. Fragile, but grows stronger faster.",
      tl: "Matalinong manggagamot na binubuhay ng damo at mahinahong kamay. Mahina ang katawan, pero mas mabilis lumakas.",
    },
    passiveNameL: { en: "Kahenera ng Damo", tl: "Kahenera ng Damo" },
    perkL: {
      en: "+1 HP/s regeneration, +15% XP gain, -5% damage. Starts with Kidlat ng Diwata.",
      tl: "+1 HP/s paggaling, +15% XP, -5% pinsala. Nagsisimula sa Kidlat ng Diwata.",
    },
    attackNameL: { en: "Herbal Ward: Kidlat ng Diwata", tl: "Gamutang Kidlat" },
    castColor: "#8fe6a4",
    voicePitch: 1.05,
    unlockL: {
      en: "Clear Chapter 2 or recruit in the Hero Shop",
      tl: "Tapusin ang Kabanata 2 o bilhin sa Tindahan ng Bayani",
    },
    art: "/art/char-albularyo.svg",
    maxHp: 95,
    damageMul: 0.95,
    speedMul: 1,
    cdMul: 1,
    dmgTakenMul: 1,
    regen: 1.0,
    pickupMul: 1.05,
    xpMul: 1.15,
    startWeapon: "kidlat",
    defaultUnlocked: false,
    unlockChapter: "ch2",
    price: 700,
  },
  mandaragat: {
    id: "mandaragat",
    nameL: { en: "Mandaragat", tl: "Mandaragat" },
    titleL: { en: "Tidecaller of the Coast", tl: "Taga-awit ng Alon" },
    descL: {
      en: "A sailor who learned the old songs of the sea. Swift on his feet, and his paddle-strikes burn like sunlit surf.",
      tl: "Mandaragat na natutunan ang lumang awit ng dagat. Mabilis ang paa, at ang hampas ng sagwan ay parang apoy sa alon.",
    },
    passiveNameL: { en: "Indayog ng Alon", tl: "Indayog ng Alon" },
    perkL: {
      en: "+12% move speed and +10% cooldown speed. Starts with Apoy ng Adarna.",
      tl: "+12% bilis ng galaw at +10% bilis ng cooldown. Nagsisimula sa Apoy ng Adarna.",
    },
    attackNameL: { en: "Wave Lash: Sagwan ng Alon", tl: "Hampas ng Sagwan" },
    castColor: "#5fd8ff",
    voicePitch: 0.95,
    unlockL: {
      en: "Clear Chapter 3 or recruit in the Hero Shop",
      tl: "Tapusin ang Kabanata 3 o bilhin sa Tindahan ng Bayani",
    },
    art: "/art/char-mandaragat.svg",
    maxHp: 110,
    damageMul: 1,
    speedMul: 1.12,
    cdMul: 0.9,
    dmgTakenMul: 1,
    regen: 0,
    pickupMul: 1,
    xpMul: 1,
    startWeapon: "apoy",
    defaultUnlocked: false,
    unlockChapter: "ch3",
    price: 1100,
  },
  paraluman: {
    id: "paraluman",
    nameL: { en: "Paraluman", tl: "Paraluman" },
    titleL: { en: "Dancer of the Stars", tl: "Mananayaw ng Bituin" },
    descL: {
      en: "A celestial dancer whose steps echo constellations. Her glyphs orbit wider and her light grows faster.",
      tl: "Mananayaw mula sa kalangitan na ang mga hakbang ay bulong ng mga konstelasyon. Mas malawak ang ikot ng titik at mas mabilis ang liwanag.",
    },
    passiveNameL: { en: "Liwanag ng Bituin", tl: "Liwanag ng Bituin" },
    perkL: {
      en: "+12% damage, +15% pickup radius, +15% XP. Starts with Alibata Ring.",
      tl: "+12% pinsala, +15% sakop ng paghagip, +15% XP. Nagsisimula sa Alibata Ring.",
    },
    attackNameL: { en: "Starfall: Galaw ng Bituin", tl: "Sayaw ng Bituin" },
    castColor: "#ffb3f0",
    voicePitch: 1.25,
    unlockL: {
      en: "Clear Chapter 4 or recruit in the Hero Shop",
      tl: "Tapusin ang Kabanata 4 o bilhin sa Tindahan ng Bayani",
    },
    art: "/art/char-paraluman.svg",
    maxHp: 92,
    damageMul: 1.12,
    speedMul: 1.05,
    cdMul: 1,
    dmgTakenMul: 1,
    regen: 0,
    pickupMul: 1.15,
    xpMul: 1.15,
    startWeapon: "alibata",
    defaultUnlocked: false,
    unlockChapter: "ch4",
    price: 1500,
  },
};

export const MAX_HERO_LEVEL = 20;

/** Gold cost to go from `level` to `level + 1` */
export function heroUpgradeCost(level: number): number {
  return Math.floor(40 + level * 28 + level * level * 2);
}

/** Bonuses from hero level alone (gear is added on top in profile.ts) */
export function heroLevelBonuses(level: number): HeroBonuses {
  const l = Math.max(1, level) - 1;
  return {
    damageMul: 1 + l * 0.03,
    hpBonus: l * 7,
    speedMul: 1,
    cdMul: 1,
    dmgTakenMul: 1,
    pickupMul: 1,
    xpMul: 1,
    regen: 0,
  };
}

/* ------------------------------------------------------------------ */
/*  VOICELINES                                                         */
/* ------------------------------------------------------------------ */

export const HERO_VOICE: Record<CharacterId, Record<HeroVoiceKey, L>> = {
  babaylan: {
    start: {
      en: "The night is long... but my anting-anting will hold!",
      tl: "Mahaba ang gabi... ngunit kakayanin ng aking anting-anting!",
    },
    levelup: {
      en: "Yes! The spirits are growing stronger within me!",
      tl: "Aba! Lumalakas ang diwa ko!",
    },
    boss: {
      en: "Back to the dark with you! You will NOT touch this barrio!",
      tl: "Bumalik ka sa dilim! Hindi mo masisira ang baryong ito!",
    },
    victory: {
      en: "The dawn is ours! We made it... we actually made it!",
      tl: "Atin ang liwayway! Nakayanan natin... salamat!",
    },
    defeat: {
      en: "The night... it's taking me... forgive me...",
      tl: "Ang gabi... nalalamon na ako... patawad...",
    },
  },
  bagani: {
    start: {
      en: "Bagani fights! No aswang passes me tonight!",
      tl: "Lalaban si Bagani! Walang aswang na makakalusot ngayong gabi!",
    },
    levelup: { en: "Hah! More strength for the battle!", tl: "Hah! Lakas pa para sa laban!" },
    boss: { en: "Face my blade and my gong, monster!", tl: "Harapin mo ang kampilan at kulintang ko, halimaw!" },
    victory: { en: "Victory! The barrio is safe — ha ha!", tl: "Tagumpay! Ligtas na ang baryo — ha ha!" },
    defeat: {
      en: "I fall... but another will rise. Fight on...",
      tl: "Bumagsak ako... pero may susunod pa. Ipusha ang laban...",
    },
  },
  albularyo: {
    start: { en: "Herbs, prayers... and a steady hand. I am ready.", tl: "Damo, dasal... at mahinahong kamay. Handa na ako." },
    levelup: { en: "Ah... the healing light grows brighter.", tl: "Aba... lumalaki ang liwanag ng paggaling." },
    boss: { en: "Your darkness cannot stand against the light, beast!", tl: "Hindi uubra ang dilim mo sa liwanag, halimaw!" },
    victory: { en: "Shh... peace returns to the barrio.", tl: "Shh... payapa na muli ang baryo." },
    defeat: {
      en: "Forgive me... my light... is fading...",
      tl: "Patawad... lumalabo na... ang liwanag ko...",
    },
  },
  mandaragat: {
    start: { en: "The tide is high! Ha! Let's ride it!", tl: "Taas na ang alon! Ha! Sakyan natin!" },
    levelup: { en: "Stronger than the storm! Bring it on!", tl: "Mas malakas pa sa bagyo! Subukan n'yo pa!" },
    boss: { en: "I'll drag you down to the deep, where the sun never shines!", tl: "Ilulubog kita sa kalaliman, kung saan hindi umaabot ang araw!" },
    victory: { en: "Haha! The sea is calm again!", tl: "Haha! Kalmado na ang dagat!" },
    defeat: { en: "Swallowed... by the dark... so cold...", tl: "Nilamon ako... ng dilim... ang lamig..." },
  },
  paraluman: {
    start: { en: "The stars will light our way. Shine with me!", tl: "Ang mga bituin ang magbibigay-liwanag. Sumikat ka kasama ko!" },
    levelup: { en: "A new star awakens inside me!", tl: "May bagong bituin na gumigising sa loob ko!" },
    boss: { en: "You cannot hide in darkness! Shine, starlight!", tl: "Hindi ka maitatago ng dilim! Sumikat ka, bituin!" },
    victory: { en: "Listen... the heavens sing with us!", tl: "Pakinggan mo... umaawit ang kalangitan!" },
    defeat: { en: "My star... is fading...", tl: "Kumukupas... ang bituin ko..." },
  },
};

export const BOSS_VOICE: Record<BossId, { intro: L; death: L }> = {
  kapre: {
    intro: { en: "Who wakes the Kapre? Get off my tree!", tl: "Sino ang gumising sa Kapre? Layuan mo ang puno ko!" },
    death: { en: "My smoke... fades... the roots grow cold...", tl: "Kumukupas... ang usok ko... nanlalamig ang mga ugat..." },
  },
  haring_tikbalang: {
    intro: { en: "Bow before the storm-crowned king! Feel the thunder!", tl: "Yumuko ka sa haring may koronang bagyo! Ramdamin ang kulog!" },
    death: { en: "The thunder... is silenced... how...?", tl: "Natahimik... ang kulog... paano...?" },
  },
};

/* ------------------------------------------------------------------ */
/*  GEAR / EQUIPMENT                                                   */
/* ------------------------------------------------------------------ */

export interface GearDef {
  id: GearDefId;
  slot: GearSlot;
  nameL: L;
  loreL: L;
  art: string;
  mods: GearStatMods;
}

export const GEAR_ORDER: GearDefId[] = [
  "kampilan",
  "sibat",
  "baluti",
  "tapis",
  "agimat",
  "korona",
];

export const GEARS: Record<GearDefId, GearDef> = {
  kampilan: {
    id: "kampilan",
    slot: "weapon",
    nameL: { en: "Warrior's Kampilan", tl: "Kampilan ng Mandirigma" },
    loreL: { en: "A blade that remembers every storm it has cleaved.", tl: "Talim na naaalala ang bawat bagyong hinati nito." },
    art: "/art/gear-kampilan.svg",
    mods: { damagePct: 9, cdrPct: 5 },
  },
  sibat: {
    id: "sibat",
    slot: "weapon",
    nameL: { en: "Tidecaller's Spear", tl: "Sibat ng Alon" },
    loreL: { en: "Carved from driftwood that danced with the waves.", tl: "Inukit sa kahoy na sumayaw sa alon." },
    art: "/art/gear-sibat.svg",
    mods: { damagePct: 6, speedPct: 4 },
  },
  baluti: {
    id: "baluti",
    slot: "armor",
    nameL: { en: "Carabao Brassplate", tl: "Baluti ng Kalabaw" },
    loreL: { en: "Horn and brass from a guardian that never backed down.", tl: "Sungay at tanso ng tagapagbantay na hindi umatras." },
    art: "/art/gear-baluti.svg",
    mods: { hpFlat: 22, resistPct: 4 },
  },
  tapis: {
    id: "tapis",
    slot: "armor",
    nameL: { en: "Tapis of the Lineage", tl: "Tapis ng Lahi" },
    loreL: { en: "Woven by the weavers of the old mountain towns.", tl: "Habi ng mga manghahabi ng lumang bayan sa bundok." },
    art: "/art/gear-tapis.svg",
    mods: { hpFlat: 14, speedPct: 4 },
  },
  agimat: {
    id: "agimat",
    slot: "charm",
    nameL: { en: "Talisman of Wisdom", tl: "Agimat ng Dunong" },
    loreL: { en: "A sealed pouch of prayers that sharpens the mind.", tl: "Selyadong supot ng dasal na nagpapatalas ng isip." },
    art: "/art/gear-agimat.svg",
    mods: { xpPct: 8, cdrPct: 4 },
  },
  korona: {
    id: "korona",
    slot: "charm",
    nameL: { en: "Starlight Crown", tl: "Korona ng Bituin" },
    loreL: { en: "Fashioned from dawn rays and the first star of the night.", tl: "Gawa sa sinag ng bukang-liwayway at unang bituin ng gabi." },
    art: "/art/gear-korona.svg",
    mods: { pickupPct: 15, xpPct: 5 },
  },
};

export const GEAR_SLOT_ORDER: GearSlot[] = ["weapon", "armor", "charm"];

/** Multiplier applied to base gear mods per rarity. 6 = Legendary */
export const RARITY_SCALE: Record<GearRarity, number> = {
  1: 1,
  2: 1.4,
  3: 1.85,
  4: 2.4,
  5: 3.1,
  6: 4.2,
};

/** Forge / random drop weights by rarity (1..6). Legendary is rare. */
export const RARITY_WEIGHTS: Record<GearRarity, number> = {
  1: 34,
  2: 27,
  3: 20,
  4: 11,
  5: 6,
  6: 2,
};

/** Gold gained by selling gear of each rarity */
export const RARITY_SELL: Record<GearRarity, number> = {
  1: 12,
  2: 22,
  3: 38,
  4: 60,
  5: 95,
  6: 190,
};

export const GEAR_FORGE_COST = 110;

/** Returns the rarity-scaled raw modifiers of a gear instance. */
export function gearMods(inst: GearInstance): GearStatMods {
  const base = GEARS[inst.defId].mods;
  const s = RARITY_SCALE[inst.rarity];
  return {
    damagePct: base.damagePct ? Math.round(base.damagePct * s * 10) / 10 : undefined,
    hpFlat: base.hpFlat ? Math.round(base.hpFlat * s) : undefined,
    speedPct: base.speedPct ? Math.round(base.speedPct * s * 10) / 10 : undefined,
    cdrPct: base.cdrPct ? Math.round(base.cdrPct * s * 10) / 10 : undefined,
    resistPct: base.resistPct ? Math.round(base.resistPct * s * 10) / 10 : undefined,
    pickupPct: base.pickupPct ? Math.round(base.pickupPct * s * 10) / 10 : undefined,
    xpPct: base.xpPct ? Math.round(base.xpPct * s * 10) / 10 : undefined,
    regenFlat: base.regenFlat ? Math.round(base.regenFlat * s * 100) / 100 : undefined,
  };
}

/** Human readable summary of a gear instance's modifiers */
export function describeGear(inst: GearInstance, lang: Language): string {
  const m = gearMods(inst);
  const parts: string[] = [];
  const push = (v: number | undefined, suffix: string, labelEn: string, labelTl: string) => {
    if (!v) return;
    parts.push(`+${v}${suffix} ${lang === "tl" ? labelTl : labelEn}`);
  };
  push(m.damagePct, "%", "damage", "pinsala");
  if (m.hpFlat) {
    parts.push(`+${m.hpFlat} ${lang === "tl" ? "max HP" : "max HP"}`);
  }
  push(m.speedPct, "%", "speed", "bilis");
  if (m.cdrPct) {
    parts.push(`-${m.cdrPct}% ${lang === "tl" ? "cooldown" : "cooldown"}`);
  }
  if (m.resistPct) {
    parts.push(`-${m.resistPct}% ${lang === "tl" ? "pinsalang tinatanggap" : "damage taken"}`);
  }
  push(m.pickupPct, "%", "pickup radius", "sakop ng paghagip");
  push(m.xpPct, "%", "XP gain", "XP");
  if (m.regenFlat) {
    parts.push(`+${m.regenFlat} HP/s`);
  }
  return parts.join(" · ");
}

export function gearSlotName(slot: GearSlot, lang: Language): string {
  if (slot === "weapon") return lang === "tl" ? "Sandata" : "Weapon";
  if (slot === "armor") return lang === "tl" ? "Baluti" : "Armor";
  return lang === "tl" ? "Agimat" : "Charm";
}

/** Localized label for a rarity: ★..★★★★★ or Legendary */
export function rarityLabel(rarity: GearRarity, lang: Language): string {
  if (rarity >= 6) return lang === "tl" ? "Alamat" : "Legendary";
  return "★".repeat(rarity);
}

/* ------------------------------------------------------------------ */
/*  RELICS / ITEMS                                                     */
/* ------------------------------------------------------------------ */

export interface ItemDef {
  id: ItemId;
  nameL: L;
  descL: L;
  loreL: L;
  art: string;
  cost: number;
  effect: {
    damageMul?: number;
    hpBonus?: number;
    pickupMul?: number;
    xpMul?: number;
    speedMul?: number;
    regen?: number;
    revive?: boolean;
  };
}

export const ITEM_ORDER: ItemId[] = [
  "anting",
  "salakot",
  "bayong",
  "bakya",
  "puso",
  "kandila",
];

export const ITEMS: Record<ItemId, ItemDef> = {
  anting: {
    id: "anting",
    nameL: { en: "Anting-anting of Valor", tl: "Anting-anting ng Tapang" },
    descL: { en: "+10% damage on every run.", tl: "+10% pinsala sa bawat laro." },
    loreL: {
      en: "An old sun-eyed amulet passed down from a warrior who feared no dark.",
      tl: "Lumang amuletong may matang araw mula sa mandirigmang hindi natakot sa dilim.",
    },
    art: "/art/item-anting.svg",
    cost: 80,
    effect: { damageMul: 1.1 },
  },
  salakot: {
    id: "salakot",
    nameL: { en: "Lola's Salakot", tl: "Salakot ni Lola" },
    descL: { en: "+20 max HP.", tl: "+20 max HP." },
    loreL: {
      en: "Woven with prayers and patience. It has shaded three generations.",
      tl: "Habi ng dasal at tiyaga. Inarawan na ng tatlong henerasyon.",
    },
    art: "/art/item-salakot.svg",
    cost: 70,
    effect: { hpBonus: 20 },
  },
  bayong: {
    id: "bayong",
    nameL: { en: "Bayong of Embers", tl: "Bayong ng Alipato" },
    descL: {
      en: "+25% pickup radius and +10% XP gain.",
      tl: "+25% sakop ng paghagip at +10% XP.",
    },
    loreL: {
      en: "A woven basket that never runs empty of warm, guiding embers.",
      tl: "Basket na hindi nauubusan ng mainit at gumagabay na alipato.",
    },
    art: "/art/item-bayong.svg",
    cost: 85,
    effect: { pickupMul: 1.25, xpMul: 1.1 },
  },
  bakya: {
    id: "bakya",
    nameL: { en: "Bakya of the Breeze", tl: "Bakya ng Hangin" },
    descL: { en: "+8% move speed.", tl: "+8% bilis ng galaw." },
    loreL: {
      en: "Clogs carved from a wind-bent narra tree. Every step feels lighter.",
      tl: "Bakyang inukit mula sa nara na yinuko ng hangin. Gumagaan ang bawat hakbang.",
    },
    art: "/art/item-bakya.svg",
    cost: 65,
    effect: { speedMul: 1.08 },
  },
  puso: {
    id: "puso",
    nameL: { en: "Heart of the Diwata", tl: "Puso ng Diwata" },
    descL: { en: "Regenerate 0.6 HP per second.", tl: "Gumagaling ng 0.6 HP kada segundo." },
    loreL: {
      en: "A seed blessed by a forest spirit. It beats softly when you are hurt.",
      tl: "Butil na pinagpala ng diwata ng gubat. Tahimik na tumitibok kapag nasasaktan ka.",
    },
    art: "/art/item-puso.svg",
    cost: 90,
    effect: { regen: 0.6 },
  },
  kandila: {
    id: "kandila",
    nameL: { en: "Candle of Hope", tl: "Kandila ng Pag-asa" },
    descL: {
      en: "Once per run, rise again with 50% HP when you fall.",
      tl: "Isang beses sa bawat laro, babangon kang muli na may 50% HP kapag nadapa ka.",
    },
    loreL: {
      en: "Its flame refuses to die. So, it seems, do you.",
      tl: "Ayaw namatay ng apoy nito. Gaya mo, tila ba.",
    },
    art: "/art/item-kandila.svg",
    cost: 150,
    effect: { revive: true },
  },
};

/* ------------------------------------------------------------------ */
/*  MAPS, WAVES & CHAPTERS                                             */
/* ------------------------------------------------------------------ */

export interface WaveEvent {
  t: number;
  kind: "pack" | "ring" | "boss";
  nameL: L;
  subL: L;
  enemies: Partial<Record<EnemyId, number>>;
  hpMul?: number;
}

export interface MapDef {
  id: MapId;
  nameL: L;
  tagL: L;
  descL: L;
  art: string;
  bossId: BossId;
  waves: WaveEvent[];
}

export const MAP_ORDER: MapId[] = ["baryo", "gubat"];

export const MAPS: Record<MapId, MapDef> = {
  baryo: {
    id: "baryo",
    nameL: { en: "Barangay Maligaya", tl: "Barangay Maligaya" },
    tagL: {
      en: "A lantern-lit barrio beneath a watchful moon.",
      tl: "Baryong may mga parol sa ilalim ng nagbabantay na buwan.",
    },
    descL: {
      en: "Open clearing, classic foes, and the cigar-smoking Kapre.",
      tl: "Bukas na liwasan, klasikong kalaban, at ang Kapreng naninigarilyo.",
    },
    art: "/art/map-baryo.svg",
    bossId: "kapre",
    waves: [
      {
        t: 20,
        kind: "pack",
        nameL: { en: "SIGBIN PACK", tl: "KAPULUNGAN NG SIGBIN" },
        subL: { en: "The click of hooves in the dark...", tl: "Tunog ng kuko sa dilim..." },
        enemies: { sigbin: 8 },
      },
      {
        t: 42,
        kind: "ring",
        nameL: { en: "TIYANAK SWARM", tl: "PULU-PULONG TIYANAK" },
        subL: { en: "You are surrounded by tiyanak!", tl: "Pinalilibutan ka ng mga tiyanak!" },
        enemies: { tiyanak: 20 },
      },
      {
        t: 64,
        kind: "pack",
        nameL: { en: "MANANANGGAL FLOCK", tl: "LIPAD NG MANANANGGAL" },
        subL: { en: "They descend from the night sky.", tl: "Bumababa sila mula sa langit ng gabi." },
        enemies: { manananggal: 5 },
      },
      {
        t: 90,
        kind: "pack",
        nameL: { en: "TIKBALANG RAMPAGE", tl: "GALIT NG TIKBALANG" },
        subL: { en: "The ground shudders!", tl: "Nayanig ang lupa!" },
        enemies: { tikbalang: 2, tiyanak: 8 },
      },
      {
        t: 114,
        kind: "ring",
        nameL: { en: "GABI NG KADILIMAN", tl: "GABI NG KADILIMAN" },
        subL: { en: "Every creature is awake.", tl: "Gising ang lahat ng nilalang." },
        enemies: { tiyanak: 14, sigbin: 6, manananggal: 3 },
      },
    ],
  },
  gubat: {
    id: "gubat",
    nameL: { en: "Gubat ng Balete", tl: "Gubat ng Balete" },
    tagL: {
      en: "An ancient forest where the trees keep secrets.",
      tl: "Sinaunang gubat kung saan may lihim ang mga puno.",
    },
    descL: {
      en: "Dense woods ruled by tricksters and a storm-crowned king.",
      tl: "Siksik na gubat na pinaghaharian ng mga manloloko at ng haring may koronang bagyo.",
    },
    art: "/art/map-gubat.svg",
    bossId: "haring_tikbalang",
    waves: [
      {
        t: 18,
        kind: "pack",
        nameL: { en: "DUWENDE DASH", tl: "DAGSA NG DUWENDE" },
        subL: { en: "Giggling footsteps surround you.", tl: "Pinalilibutan ka ng tawa at yabag." },
        enemies: { duwende: 16 },
      },
      {
        t: 40,
        kind: "ring",
        nameL: { en: "NUNO SA PUNSO", tl: "NUNO SA PUNSO" },
        subL: { en: "The ground itself wakes up.", tl: "Gumigising ang lupa mismo." },
        enemies: { nuno: 3, duwende: 8 },
      },
      {
        t: 62,
        kind: "pack",
        nameL: { en: "ASWANG PACK", tl: "KAPULUNGAN NG ASWANG" },
        subL: { en: "Claws scrape against bark.", tl: "Kumakaskas ang kuko sa balat ng puno." },
        enemies: { aswang: 6 },
      },
      {
        t: 86,
        kind: "ring",
        nameL: { en: "MANGKUKULAM CIRCLE", tl: "BILOG NG MANGKUKULAM" },
        subL: { en: "A green fog closes in...", tl: "Palapit ang berdeng usok..." },
        enemies: { mangkukulam: 4, duwende: 10 },
      },
      {
        t: 110,
        kind: "pack",
        nameL: { en: "STORM OF HOOVES", tl: "BAGYO NG YABAG" },
        subL: { en: "The forest trembles!", tl: "Nayanig ang gubat!" },
        enemies: { tikbalang: 2, aswang: 4 },
      },
    ],
  },
};

export const BOSS_INTROS: Record<BossId, { nameL: L; subL: L }> = {
  kapre: {
    nameL: { en: "UGONG NG KAPRE", tl: "UGONG NG KAPRE" },
    subL: { en: "The Lord of the Forest returns.", tl: "Nagbabalik ang Hari ng Gubat." },
  },
  haring_tikbalang: {
    nameL: { en: "HARING TIKBALANG", tl: "HARING TIKBALANG" },
    subL: { en: "Thunder shakes the forest.", tl: "Nayanig ng kulog ang gubat." },
  },
};

export interface ChapterDef {
  id: string;
  index: number;
  mapId: MapId;
  bossId: BossId;
  titleL: L;
  objectiveL: L;
  introL: L[];
  outroL: L[];
  timeline: WaveEvent[];
  rewards: {
    gold: number;
    itemId?: ItemId;
    characterId?: CharacterId;
    gearReward?: GearRarity;
  };
  requires?: string;
}

export const CHAPTER_ORDER: string[] = ["ch1", "ch2", "ch3", "ch4"];

export const CHAPTERS: Record<string, ChapterDef> = {
  ch1: {
    id: "ch1",
    index: 1,
    mapId: "baryo",
    bossId: "kapre",
    titleL: { en: "The First Night", tl: "Ang Unang Gabi" },
    objectiveL: {
      en: "Survive the night and defeat the Kapre.",
      tl: "Lagpasan ang gabi at talunin ang Kapre.",
    },
    introL: [
      {
        en: "The lanterns of Barangay Maligaya flicker out one by one. The old ones whisper that the Kapre has awoken beneath the balete tree.",
        tl: "Isa-isa nang namamatay ang mga parol sa Barangay Maligaya. Bulong ng matatanda na gising na raw ang Kapre sa ilalim ng puno ng balete.",
      },
      {
        en: "You are the last babaylan of the barrio. Take up your anting-anting, gather the embers of courage, and hold the night until the rooster crows.",
        tl: "Ikaw ang huling babaylan ng baryo. Kunin ang iyong anting-anting, tipunin ang mga alipato ng tapang, at pigilin ang gabi hanggang tumilaok ang tandang.",
      },
    ],
    outroL: [
      {
        en: "With a final groan the Kapre crumbles into moss and smoke. Dawn spills over the rice fields — but at the edge of town, the old forest has begun to whisper your name.",
        tl: "Sa huling pag-ungol, gumuho ang Kapre at naging lumot at usok. Sumibol ang liwayway sa palayan — ngunit sa dulo ng bayan, may bumubulong na gubat na tumatawag sa pangalan mo.",
      },
    ],
    timeline: [
      {
        t: 18,
        kind: "pack",
        nameL: { en: "SIGBIN PACK", tl: "KAPULUNGAN NG SIGBIN" },
        subL: { en: "The click of hooves in the dark...", tl: "Tunog ng kuko sa dilim..." },
        enemies: { sigbin: 8 },
      },
      {
        t: 42,
        kind: "ring",
        nameL: { en: "TIYANAK SWARM", tl: "PULU-PULONG TIYANAK" },
        subL: { en: "You are surrounded by tiyanak!", tl: "Pinalilibutan ka ng mga tiyanak!" },
        enemies: { tiyanak: 20 },
      },
      {
        t: 66,
        kind: "pack",
        nameL: { en: "MANANANGGAL FLOCK", tl: "LIPAD NG MANANANGGAL" },
        subL: { en: "They descend from the night sky.", tl: "Bumababa sila mula sa langit ng gabi." },
        enemies: { manananggal: 5 },
      },
      {
        t: 92,
        kind: "ring",
        nameL: { en: "GABI NG KADILIMAN", tl: "GABI NG KADILIMAN" },
        subL: { en: "Every creature is awake.", tl: "Gising ang lahat ng nilalang." },
        enemies: { tiyanak: 14, sigbin: 6, manananggal: 3 },
      },
      {
        t: 120,
        kind: "boss",
        nameL: { en: "UGONG NG KAPRE", tl: "UGONG NG KAPRE" },
        subL: { en: "The Lord of the Forest arrives.", tl: "Dumarating ang Hari ng Gubat." },
        enemies: { kapre: 1 },
      },
    ],
    rewards: { gold: 120, itemId: "anting", characterId: "bagani" },
  },
  ch2: {
    id: "ch2",
    index: 2,
    mapId: "gubat",
    bossId: "haring_tikbalang",
    requires: "ch1",
    titleL: { en: "Gubat ng Balete", tl: "Gubat ng Balete" },
    objectiveL: {
      en: "Break the Tikbalang King's storm and free the forest.",
      tl: "Durugin ang bagyo ni Haring Tikbalang at palayain ang gubat.",
    },
    introL: [
      {
        en: "The forest beyond the barrio no longer sleeps. Duwende giggle under the roots, and the trees bow to a thunderous hoofbeat.",
        tl: "Hindi na natutulog ang gubat sa dulo ng baryo. Tumatawa ang mga duwende sa ilalim ng ugat, at yumuyuko ang mga puno sa dumadagundong na yabag.",
      },
      {
        en: "Haring Tikbalang has claimed the old balete. Follow the fireflies into the dark and end his storm before it swallows the barrio.",
        tl: "Inangkin na ni Haring Tikbalang ang matandang balete. Sundan ang mga alitaptap sa dilim at tapusin ang kanyang bagyo bago nito lamunin ang baryo.",
      },
    ],
    outroL: [
      {
        en: "Thunder fades into birdsong as the Tikbalang King kneels. The balete blooms with pale light, and the forest breathes freely once more.",
        tl: "Nawala ang kulog at naging huni ng ibon nang lumuhod ang Haring Tikbalang. Namulaklak ang balete ng maputlang liwanag, at muling huminga nang maluwag ang gubat.",
      },
      {
        en: "Back in the barrio, a fiesta is waiting — and the night is no longer something to fear.",
        tl: "Sa baryo, may fiesta nang naghihintay — at hindi na dapat katakutan ang gabi.",
      },
    ],
    timeline: [
      {
        t: 16,
        kind: "pack",
        nameL: { en: "DUWENDE DASH", tl: "DAGSA NG DUWENDE" },
        subL: { en: "Giggling footsteps surround you.", tl: "Pinalilibutan ka ng tawa at yabag." },
        enemies: { duwende: 18 },
      },
      {
        t: 38,
        kind: "ring",
        nameL: { en: "NUNO SA PUNSO", tl: "NUNO SA PUNSO" },
        subL: { en: "The ground itself wakes up.", tl: "Gumigising ang lupa mismo." },
        enemies: { nuno: 3, duwende: 8 },
      },
      {
        t: 60,
        kind: "pack",
        nameL: { en: "ASWANG PACK", tl: "KAPULUNGAN NG ASWANG" },
        subL: { en: "Claws scrape against bark.", tl: "Kumakaskas ang kuko sa balat ng puno." },
        enemies: { aswang: 6 },
      },
      {
        t: 84,
        kind: "ring",
        nameL: { en: "MANGKUKULAM CIRCLE", tl: "BILOG NG MANGKUKULAM" },
        subL: { en: "A green fog closes in...", tl: "Palapit ang berdeng usok..." },
        enemies: { mangkukulam: 5, duwende: 10 },
      },
      {
        t: 108,
        kind: "pack",
        nameL: { en: "STORM OF HOOVES", tl: "BAGYO NG YABAG" },
        subL: { en: "The forest trembles!", tl: "Nayanig ang gubat!" },
        enemies: { tikbalang: 2, aswang: 4 },
      },
      {
        t: 130,
        kind: "boss",
        nameL: { en: "HARING TIKBALANG", tl: "HARING TIKBALANG" },
        subL: { en: "The storm-crowned king descends.", tl: "Bumaba ang haring may koronang bagyo." },
        enemies: { haring_tikbalang: 1 },
      },
    ],
    rewards: { gold: 220, itemId: "kandila", characterId: "albularyo" },
  },
  ch3: {
    id: "ch3",
    index: 3,
    mapId: "baryo",
    bossId: "haring_tikbalang",
    requires: "ch2",
    titleL: { en: "Two Beasts", tl: "Dalawang Halimaw" },
    objectiveL: {
      en: "Defeat both the Kapre and Haring Tikbalang in one night.",
      tl: "Talunin ang Kapre at si Haring Tikbalang sa iisang gabi.",
    },
    introL: [
      {
        en: "Driven from the balete, the storm-crowned king follows the Kapre into Barangay Maligaya. Two ancient monsters now stalk the same moonlit streets.",
        tl: "Napalayas sa balete, sinundan ng haring may koronang bagyo ang Kapre papasok sa Barangay Maligaya. Dalawang sinaunang halimaw na ang gumagala sa iisang kalsada.",
      },
      {
        en: "The lanterns flare as one. Stand your ground, babaylan — tonight, no beast leaves the barrio alive.",
        tl: "Sabay-sabay na nagliwanag ang mga parol. Tumayo ka, babaylan — ngayong gabi, walang halimaw na makalalabas ng baryo nang buhay.",
      },
    ],
    outroL: [
      {
        en: "Kapre and Haring Tikbalang fall one after the other. The barrio erupts in cheers — but far out at sea, a war drum answers the thunder.",
        tl: "Sunod-sunod na bumagsak ang Kapre at si Haring Tikbalang. Nagdiwang ang baryo — ngunit sa di kalayuang dagat, may tambol ng digma ang sumagot sa kulog.",
      },
    ],
    timeline: [
      {
        t: 16,
        kind: "pack",
        nameL: { en: "SIGBIN PACK", tl: "KAPULUNGAN NG SIGBIN" },
        subL: { en: "The click of hooves in the dark...", tl: "Tunog ng kuko sa dilim..." },
        enemies: { sigbin: 8, duwende: 8 },
      },
      {
        t: 38,
        kind: "ring",
        nameL: { en: "ASWANG PACK", tl: "KAPULUNGAN NG ASWANG" },
        subL: { en: "Claws scrape against bark.", tl: "Kumakaskas ang kuko sa balat ng puno." },
        enemies: { aswang: 6, tiyanak: 10 },
      },
      {
        t: 60,
        kind: "ring",
        nameL: { en: "MANGKUKULAM CIRCLE", tl: "BILOG NG MANGKUKULAM" },
        subL: { en: "A green fog closes in...", tl: "Palapit ang berdeng usok..." },
        enemies: { mangkukulam: 5, manananggal: 4 },
      },
      {
        t: 82,
        kind: "pack",
        nameL: { en: "GABI NG KADILIMAN", tl: "GABI NG KADILIMAN" },
        subL: { en: "Every creature is awake.", tl: "Gising ang lahat ng nilalang." },
        enemies: { tikbalang: 2, nuno: 2, sigbin: 6 },
      },
      {
        t: 102,
        kind: "boss",
        nameL: { en: "UGONG NG KAPRE", tl: "UGONG NG KAPRE" },
        subL: { en: "The Lord of the Forest arrives.", tl: "Dumarating ang Hari ng Gubat." },
        enemies: { kapre: 1 },
      },
      {
        t: 118,
        kind: "pack",
        nameL: { en: "STORM OF HOOVES", tl: "BAGYO NG YABAG" },
        subL: { en: "The second beast is coming!", tl: "Dumarating ang ikalawang halimaw!" },
        enemies: { aswang: 4, duwende: 10 },
      },
      {
        t: 130,
        kind: "boss",
        nameL: { en: "HARING TIKBALANG", tl: "HARING TIKBALANG" },
        subL: { en: "The storm-crowned king descends.", tl: "Bumaba ang haring may koronang bagyo." },
        enemies: { haring_tikbalang: 1 },
        hpMul: 0.9,
      },
    ],
    rewards: { gold: 300, characterId: "mandaragat", gearReward: 4 },
  },
  ch4: {
    id: "ch4",
    index: 4,
    mapId: "gubat",
    bossId: "haring_tikbalang",
    requires: "ch3",
    titleL: { en: "The Last Night", tl: "Ang Huling Gabi" },
    objectiveL: {
      en: "End the storm for good: defeat Haring Tikbalang and the storm-swollen Kapre.",
      tl: "Tapusin na ang bagyo: talunin si Haring Tikbalang at ang Kapreng pinalakas ng unos.",
    },
    introL: [
      {
        en: "The old balete bleeds thunder. Haring Tikbalang has called the Kapre back from the mist, swollen with storm-light and older anger.",
        tl: "Dumudugo ng kulog ang matandang balete. Tinawag ni Haring Tikbalang ang Kapre mula sa usok, pinalakas ng liwanag ng bagyo at lumang galit.",
      },
      {
        en: "Every creature of the dark is awake tonight. This is the last night, babaylan — end the legend once and for all.",
        tl: "Gising ang lahat ng nilalang ng dilim ngayong gabi. Ito na ang huling gabi, babaylan — wakasan na ang alamat.",
      },
    ],
    outroL: [
      {
        en: "Dawn breaks without a single shadow left. The balete blooms, the sea falls calm, and the whole barrio sings your name.",
        tl: "Sumibol ang liwayway na walang natirang anino. Namulaklak ang balete, kumalma ang dagat, at umaawit ang buong baryo ng pangalan mo.",
      },
      {
        en: "They will tell this story for generations: the night the babaylan held back the dark.",
        tl: "Ikukuwento nila ito sa mga susunod na henerasyon: ang gabing pinigil ng babaylan ang kadiliman.",
      },
    ],
    timeline: [
      {
        t: 14,
        kind: "pack",
        nameL: { en: "DUWENDE DASH", tl: "DAGSA NG DUWENDE" },
        subL: { en: "Giggling footsteps surround you.", tl: "Pinalilibutan ka ng tawa at yabag." },
        enemies: { duwende: 20, sigbin: 6 },
      },
      {
        t: 34,
        kind: "ring",
        nameL: { en: "NUNO SA PUNSO", tl: "NUNO SA PUNSO" },
        subL: { en: "The ground itself wakes up.", tl: "Gumigising ang lupa mismo." },
        enemies: { nuno: 4, duwende: 10 },
      },
      {
        t: 54,
        kind: "pack",
        nameL: { en: "ASWANG PACK", tl: "KAPULUNGAN NG ASWANG" },
        subL: { en: "Claws scrape against bark.", tl: "Kumakaskas ang kuko sa balat ng puno." },
        enemies: { aswang: 8 },
      },
      {
        t: 76,
        kind: "ring",
        nameL: { en: "MANGKUKULAM CIRCLE", tl: "BILOG NG MANGKUKULAM" },
        subL: { en: "A green fog closes in...", tl: "Palapit ang berdeng usok..." },
        enemies: { mangkukulam: 6, manananggal: 4 },
      },
      {
        t: 96,
        kind: "boss",
        nameL: { en: "HARING TIKBALANG", tl: "HARING TIKBALANG" },
        subL: { en: "The storm-crowned king descends.", tl: "Bumaba ang haring may koronang bagyo." },
        enemies: { haring_tikbalang: 1 },
        hpMul: 1.1,
      },
      {
        t: 116,
        kind: "pack",
        nameL: { en: "GABI NG KADILIMAN", tl: "GABI NG KADILIMAN" },
        subL: { en: "Every creature is awake.", tl: "Gising ang lahat ng nilalang." },
        enemies: { tikbalang: 3, aswang: 5, duwende: 12, mangkukulam: 3 },
      },
      {
        t: 134,
        kind: "boss",
        nameL: { en: "UGONG NG KAPRE", tl: "UGONG NG KAPRE" },
        subL: { en: "The storm-swollen Kapre awakens.", tl: "Gumising ang Kapreng pinalakas ng unos." },
        enemies: { kapre: 1 },
        hpMul: 1.4,
      },
    ],
    rewards: { gold: 450, characterId: "paraluman", gearReward: 5 },
  },
};

/* ------------------------------------------------------------------ */
/*  SHARED COPY                                                        */
/* ------------------------------------------------------------------ */

export const INTRO_BANNER: { textL: L; subL: L } = {
  textL: { en: "NIGHT FALLS!", tl: "GABI NA!" },
  subL: {
    en: "Slay the creatures of the dark.",
    tl: "Patayin ang mga nilalang ng dilim.",
  },
};

export const BOSS_DOWN: { titleL: L; subL: L } = {
  titleL: { en: "THE BEAST FALLS!", tl: "NATUMBA ANG HALIMAW!" },
  subL: { en: "The night grows darker...", tl: "Lalong dumilim ang gabi..." },
};

export const REVIVE_BANNER: { titleL: L; subL: L } = {
  titleL: { en: "CANDLE OF HOPE", tl: "KANDILA NG PAG-ASA" },
  subL: { en: "Its flame refuses to die.", tl: "Ayaw namatay ng apoy nito." },
};

/* ------------------------------------------------------------------ */
/*  LEVELING                                                           */
/* ------------------------------------------------------------------ */

export function xpForLevel(level: number): number {
  return Math.floor(10 * Math.pow(1.22, level - 1));
}
