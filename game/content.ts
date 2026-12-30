import { loc, type L } from "./types";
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
  RegionId,
  UpgradeId,
  WeaponId,
  WeaponLevelStats,
} from "./types";
import type {
  ActiveSkillKind,
  CharacterSeed,
  EnemyArch,
  EnemyBody,
  EnemyClass,
  EnemySeed,
  EnemyVisual,
  ItemMods,
  ItemRarity,
  ItemSeed,
  ItemSetDef,
  ItemSlot,
  ItemTrigger,
  SkillSeed,
  StorySeed,
  UltimateSkillKind,
} from "./data/types";
import { NEW_ENEMIES } from "./data/enemies";
import { NEW_CHARACTERS } from "./data/characters";
import { NEW_ITEMS, NEW_ITEM_SETS } from "./data/items";
import { STORIES_1 } from "./data/stories-part1";
import { STORIES_2 } from "./data/stories-part2";
import { STORIES_3 } from "./data/stories-part3";

export type { L };
export { loc } from "./types";
export type {
  ActiveSkillKind,
  CharacterSeed,
  EnemyArch,
  EnemyBody,
  EnemyClass,
  EnemySeed,
  EnemyVisual,
  ItemMods,
  ItemRarity,
  ItemSeed,
  ItemSetDef,
  ItemSlot,
  ItemTrigger,
  SkillSeed,
  StorySeed,
  UltimateSkillKind,
};

export const TAU = Math.PI * 2;
export const WORLD = { w: 2400, h: 1800, pad: 70 };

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
  "kampilan",
  "pana",
  "kris",
  "batingaw",
  "yelo",
];

export const LEGACY_WEAPON_ORDER: WeaponId[] = [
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
  kampilan: {
    id: "kampilan",
    kind: "weapon",
    nameL: { en: "Kampilan Cleave", tl: "Hampas ng Kampilan" },
    taglineL: {
      en: "One wide arc, many fallen.",
      tl: "Isang malawak na arko, maraming babagsak.",
    },
    icon: "kampilan",
    art: "/art/weapons/weapon-kampilan.svg",
    maxLevel: 5,
    levels: [
      { cd: 0.95, dmg: 22, radius: 125, arc: 1.15, knockback: 140 },
      { cd: 0.88, dmg: 29, radius: 138, arc: 1.25, knockback: 155 },
      { cd: 0.82, dmg: 37, radius: 150, arc: 1.35, knockback: 170 },
      { cd: 0.74, dmg: 47, radius: 164, arc: 1.45, knockback: 190 },
      { cd: 0.66, dmg: 60, radius: 180, arc: 1.6, knockback: 220 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `Hiwa na ${s.radius}px sa unahan · ${s.dmg} dmg · itinataboy · kada ${s.cd}s`
        : `Front cleave arc ${s.radius}px · ${s.dmg} dmg · knocks back · every ${s.cd}s`,
  },
  pana: {
    id: "pana",
    kind: "weapon",
    nameL: { en: "Pana Volley", tl: "Palasong Pana" },
    taglineL: {
      en: "A rain of arrows from the hunter's bow.",
      tl: "Ulan ng palaso mula sa pana ng mangangaso.",
    },
    icon: "pana",
    art: "/art/weapons/weapon-pana.svg",
    maxLevel: 5,
    levels: [
      { cd: 1.0, dmg: 9, count: 3, pierce: 1, speed: 860, arc: 0.5 },
      { cd: 0.92, dmg: 12, count: 4, pierce: 1, speed: 880, arc: 0.55 },
      { cd: 0.84, dmg: 15, count: 5, pierce: 2, speed: 900, arc: 0.6 },
      { cd: 0.76, dmg: 19, count: 6, pierce: 2, speed: 930, arc: 0.68 },
      { cd: 0.68, dmg: 24, count: 7, pierce: 3, speed: 960, arc: 0.76 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `${s.count} palaso sa tagiliran · ${s.dmg} dmg bawat isa · tumutusok ng ${s.pierce} · kada ${s.cd}s`
        : `${s.count} arrows in a fan · ${s.dmg} dmg each · pierce ${s.pierce} · every ${s.cd}s`,
  },
  kris: {
    id: "kris",
    kind: "weapon",
    nameL: { en: "Kris ng Mandirigma", tl: "Kris ng Mandirigma" },
    taglineL: {
      en: "The wavy blade flies out — and comes back for more.",
      tl: "Lumilipad ang kulukot na talim — at bumabalik pa.",
    },
    icon: "kris",
    art: "/art/weapons/weapon-kris.svg",
    maxLevel: 5,
    levels: [
      { cd: 1.7, dmg: 16, count: 1, pierce: 5, radius: 260, speed: 520 },
      { cd: 1.58, dmg: 21, count: 1, pierce: 6, radius: 285, speed: 545 },
      { cd: 1.46, dmg: 27, count: 2, pierce: 6, radius: 305, speed: 570 },
      { cd: 1.34, dmg: 34, count: 2, pierce: 7, radius: 330, speed: 600 },
      { cd: 1.2, dmg: 43, count: 3, pierce: 8, radius: 360, speed: 630 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `${s.count} kris na lumilipad at bumabalik · ${s.dmg} dmg · hanggang ${s.radius}px · kada ${s.cd}s`
        : `${s.count} flying boomerang blade${(s.count ?? 1) > 1 ? "s" : ""} · ${s.dmg} dmg · out to ${s.radius}px and back · every ${s.cd}s`,
  },
  batingaw: {
    id: "batingaw",
    kind: "weapon",
    nameL: { en: "Batingaw ng Simbahan", tl: "Batingaw ng Simbahan" },
    taglineL: {
      en: "The old bell tolls, and the dark flinches.",
      tl: "Tumutunog ang lumang batingaw, tumitigil ang dilim.",
    },
    icon: "batingaw",
    art: "/art/weapons/weapon-batingaw.svg",
    maxLevel: 5,
    levels: [
      { cd: 2.9, dmg: 14, radius: 130, stun: 0.55, knockback: 120 },
      { cd: 2.7, dmg: 19, radius: 145, stun: 0.65, knockback: 135 },
      { cd: 2.5, dmg: 25, radius: 162, stun: 0.75, knockback: 150 },
      { cd: 2.3, dmg: 32, radius: 180, stun: 0.9, knockback: 170 },
      { cd: 2.1, dmg: 41, radius: 200, stun: 1.05, knockback: 195 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `Tugtog ng batingaw ${s.radius}px · ${s.dmg} dmg · natitigilan ng ${s.stun}s · kada ${s.cd}s`
        : `Bell toll radius ${s.radius}px · ${s.dmg} dmg · stuns ${s.stun}s · every ${s.cd}s`,
  },
  yelo: {
    id: "yelo",
    kind: "weapon",
    nameL: { en: "Yelong Bundok", tl: "Yelong Bundok" },
    taglineL: {
      en: "Mountain frost bites slow and deep.",
      tl: "Malamig na yelo ng bundok, dahan-dahang kumakagat.",
    },
    icon: "yelo",
    art: "/art/weapons/weapon-yelo.svg",
    maxLevel: 5,
    levels: [
      { cd: 1.25, dmg: 10, radius: 105, slow: 0.3, knockback: 40 },
      { cd: 1.15, dmg: 13, radius: 118, slow: 0.36, knockback: 45 },
      { cd: 1.05, dmg: 17, radius: 132, slow: 0.42, knockback: 50 },
      { cd: 0.95, dmg: 22, radius: 146, slow: 0.48, knockback: 56 },
      { cd: 0.85, dmg: 28, radius: 162, slow: 0.55, knockback: 62 },
    ],
    describe: (s, lang) =>
      lang === "tl"
        ? `Lamig na ${s.radius}px · ${s.dmg} dmg · binagalgal ang galaw ng ${Math.round((s.slow ?? 0.3) * 100)}% · kada ${s.cd}s`
        : `Frost nova ${s.radius}px · ${s.dmg} dmg · slows enemies ${Math.round((s.slow ?? 0.3) * 100)}% · every ${s.cd}s`,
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
  "kritiko",
  "sipsip",
  "lawak",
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
  kritiko: {
    id: "kritiko",
    kind: "passive",
    nameL: { en: "Eye of the Hunter", tl: "Mata ng Mangangaso" },
    taglineL: { en: "Find the gap in every hide.", tl: "Hanapin ang butas ng bawat balat." },
    icon: "kritiko",
    art: "/art/passive-kritiko.svg",
    maxLevel: 5,
    describe: (l, lang) =>
      lang === "tl"
        ? `+${l * 5}% tsansang kritikal (kabuuan)`
        : `+${l * 5}% critical hit chance (total)`,
  },
  sipsip: {
    id: "sipsip",
    kind: "passive",
    nameL: { en: "Siphon of the Diwata", tl: "Higop ng Diwata" },
    taglineL: { en: "Every wound returns a little light.", tl: "Bawat sugat ay may bumabalik na liwanag." },
    icon: "sipsip",
    art: "/art/passive-sipsip.svg",
    maxLevel: 4,
    describe: (l, lang) =>
      lang === "tl"
        ? `Higupin ang ${(l * 1.5).toFixed(1)}% ng pinsalang naidudulot bilang HP`
        : `Heal for ${(l * 1.5).toFixed(1)}% of damage dealt`,
  },
  lawak: {
    id: "lawak",
    kind: "passive",
    nameL: { en: "Wide Reach", tl: "Lawak ng Saklaw" },
    taglineL: { en: "Let your power stretch further.", tl: "Palawakin ang abot ng lakas." },
    icon: "lawak",
    art: "/art/passive-lawak.svg",
    maxLevel: 4,
    describe: (l, lang) =>
      lang === "tl"
        ? `+${l * 10}% sakop ng epekto at aura (kabuuan)`
        : `+${l * 10}% area of effect and aura size (total)`,
  },
};

export function upgradeDef(id: UpgradeId): WeaponDef | PassiveDef {
  return id in WEAPONS ? WEAPONS[id as WeaponId] : PASSIVES[id as PassiveId];
}

/* ------------------------------------------------------------------ */
/*  ENEMIES                                                            */
/* ------------------------------------------------------------------ */

export type EnemyDef = EnemySeed;

export const LEGACY_ENEMY_IDS: EnemyId[] = [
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

const SRC_LOWER = [
  "Ramos, M. D. (1971). Creatures of Philippine Lower Mythology.",
  "Eugenio, D. L. (2002). Philippine Folk Literature: The Legends.",
];

const LEGACY_ENEMIES: Record<EnemyId, EnemySeed> = {
  tiyanak: {
    id: "tiyanak",
    nameL: { en: "Tiyanak", tl: "Tiyanak" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    classification: "common",
    arch: "swarmer",
    visual: {
      body: "humanoid",
      primary: "#3fe0c5",
      secondary: "#1e6a64",
      accent: "#a7fff0",
      size: 0.82,
      eyes: 2,
      fangs: true,
    },
    loreL: {
      en: "A restless imp born of sorrow. Fast, many, and always hungry.",
      tl: "Malikot na imp na isinilang ng lungkot. Mabilis, marami, at laging gutom.",
    },
    attacksL: [
      { en: "Clawing lunge", tl: "Kalmot na paglundag" },
      { en: "Swarming bites", tl: "Kagat ng kawan" },
    ],
    abilitiesL: [{ en: "Wailing cry draws nearby swarm", tl: "Panaghoy na tumatawag sa kawan" }],
    aiL: { en: "Swarmers that wobble toward the hero in fast packs.", tl: "Mabilis na kawan na paikot-ikot na lumalapit sa bayani." },
    difficulty: 1,
    hp: 12,
    speed: 112,
    r: 12,
    dmg: 6,
    xp: 1,
    loot: { goldChance: 0.06 },
    spawnL: { en: "Anywhere after dark; appears in groups.", tl: "Kahit saan pagkatapos ng dilim; kadalasang kawan." },
    sources: SRC_LOWER,
  },
  sigbin: {
    id: "sigbin",
    nameL: { en: "Sigbin", tl: "Sigbin" },
    regionId: "region6",
    culturalGroup: "Hiligaynon / Cebuano",
    classification: "common",
    arch: "dasher",
    visual: {
      body: "beast",
      primary: "#ff7a3d",
      secondary: "#7a2f22",
      accent: "#ffd166",
      size: 0.95,
      eyes: 2,
      tail: true,
      fangs: true,
    },
    loreL: {
      en: "A whip-tailed hunter that crouches low before it pounces.",
      tl: "Mangangasong may latikong buntot na yumuyuko bago dumamba.",
    },
    attacksL: [{ en: "Low crouch then dash", tl: "Yuko at biglang dasdas" }],
    abilitiesL: [{ en: "Burst dash", tl: "Mabilis na dasdas" }],
    aiL: { en: "Stalks, crouches, then dashes in a short burst.", tl: "Nagtatanod, yumuyuko, sabay dasdas." },
    difficulty: 2,
    hp: 28,
    speed: 100,
    r: 15,
    dmg: 9,
    xp: 2,
    loot: { goldChance: 0.08 },
    spawnL: { en: "Open ground after 16 seconds.", tl: "Bukas na lugar pagkalipas ng 16 segundo." },
    sources: SRC_LOWER,
  },
  manananggal: {
    id: "manananggal",
    nameL: { en: "Manananggal", tl: "Manananggal" },
    regionId: "region6",
    culturalGroup: "Capiznon / Hiligaynon",
    classification: "ranged",
    arch: "shooter",
    visual: {
      body: "flying",
      primary: "#c084fc",
      secondary: "#5b2a7a",
      accent: "#ff4d6d",
      size: 1,
      eyes: 2,
      wings: true,
      fangs: true,
    },
    loreL: {
      en: "A flying torso that rains curse-blood from afar.",
      tl: "Lumilipad na katawan na nagbubuhos ng sumpang dugo mula sa malayo.",
    },
    attacksL: [{ en: "Curse-blood dart", tl: "Palis ng sumpang dugo" }],
    abilitiesL: [{ en: "Leads shots toward the hero's movement", tl: "Sinundan ang direksyon ng bayani" }],
    aiL: { en: "Hovers at range and fires blood darts.", tl: "Lumulutang sa malayo at bumabato ng dugo." },
    difficulty: 2,
    hp: 36,
    speed: 132,
    r: 15,
    dmg: 9,
    xp: 3,
    loot: { goldChance: 0.12, itemChance: 0.01 },
    spawnL: { en: "Night sky after 45 seconds.", tl: "Langit ng gabi pagkalipas ng 45 segundo." },
    sources: SRC_LOWER,
  },
  tikbalang: {
    id: "tikbalang",
    nameL: { en: "Tikbalang", tl: "Tikbalang" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    classification: "elite",
    arch: "charger",
    visual: {
      body: "hybrid",
      primary: "#ffb020",
      secondary: "#6b4f24",
      accent: "#ffe9b0",
      size: 1.35,
      eyes: 2,
      horns: true,
      tail: true,
    },
    loreL: {
      en: "A horse-headed trickster that charges in a telegraphed line.",
      tl: "Mangangasong may ulong kabayo na sumusugod nang tuwid at kitang-kita.",
    },
    attacksL: [{ en: "Line charge", tl: "Tuwid na pagsugod" }],
    abilitiesL: [{ en: "Telegraphed charge line", tl: "Kitang-kitang linya ng pagsugod" }],
    aiL: { en: "Winds up and charges across the clearing.", tl: "Nag-agat-agat bago sumugod sa buong liwasan." },
    difficulty: 3,
    hp: 115,
    speed: 80,
    r: 24,
    dmg: 14,
    xp: 6,
    loot: { goldChance: 0.3, gearChance: 0.01 },
    spawnL: { en: "Open ground after 75 seconds.", tl: "Bukas na lugar pagkalipas ng 75 segundo." },
    sources: SRC_LOWER,
  },
  duwende: {
    id: "duwende",
    nameL: { en: "Duwende", tl: "Duwende" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    classification: "common",
    arch: "swarmer",
    visual: {
      body: "humanoid",
      primary: "#8ff27e",
      secondary: "#2f8a4a",
      accent: "#d4ffc8",
      size: 0.64,
      eyes: 2,
    },
    loreL: {
      en: "Tiny forest tricksters that swarm in giggling, zigzagging packs.",
      tl: "Munting mapaglaro sa gubat na dumadagsa nang paikot-ikot at tatawa-tawa.",
    },
    attacksL: [{ en: "Zigzag swarm", tl: "Paikot-ikot na kawan" }],
    abilitiesL: [{ en: "Erratic dodging path", tl: "Paliku-likong landas" }],
    aiL: { en: "Swarmers that zigzag toward the hero.", tl: "Mga kawan na paliku-liko kung lumapit." },
    difficulty: 1,
    hp: 16,
    speed: 150,
    r: 10,
    dmg: 5,
    xp: 1,
    loot: { goldChance: 0.07 },
    spawnL: { en: "Forest paths at any time.", tl: "Mga daan sa gubat sa kahit anong oras." },
    sources: SRC_LOWER,
  },
  nuno: {
    id: "nuno",
    nameL: { en: "Nuno sa Punso", tl: "Nuno sa Punso" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    classification: "elite",
    arch: "tank",
    visual: {
      body: "object",
      primary: "#8fd8ff",
      secondary: "#4a6a78",
      accent: "#d4f2ff",
      size: 1.05,
      eyes: 2,
      horns: true,
    },
    loreL: {
      en: "A grumpy mound of mossy stone. Slow to anger, hard to topple.",
      tl: "Magagaliting bunton ng lumot na bato. Mabagal magalit, matigas tumbalikin.",
    },
    attacksL: [{ en: "Heavy stomp", tl: "Mabigat na pagyapak" }],
    abilitiesL: [{ en: "Stony hide resists knockback", tl: "Matigas ang balat sa pagkataboy" }],
    aiL: { en: "Slow, steady walk; heavy contact hits.", tl: "Mabagal ngunit tuloy-tuloy; mabibigat ang dampi." },
    difficulty: 2,
    hp: 95,
    speed: 62,
    r: 22,
    dmg: 12,
    xp: 5,
    loot: { goldChance: 0.25, itemChance: 0.01 },
    spawnL: { en: "Mossy groves after 58 seconds.", tl: "Mga masukal na lugar pagkalipas ng 58 segundo." },
    sources: SRC_LOWER,
  },
  aswang: {
    id: "aswang",
    nameL: { en: "Aswang", tl: "Aswang" },
    regionId: "region6",
    culturalGroup: "Hiligaynon / Capiznon",
    classification: "common",
    arch: "dasher",
    visual: {
      body: "hybrid",
      primary: "#ff4d4d",
      secondary: "#7a1c1c",
      accent: "#ffb3a8",
      size: 1,
      eyes: 2,
      fangs: true,
      tail: true,
    },
    loreL: {
      en: "A feral shapeshifter that leaps across the clearing, claws out.",
      tl: "Mabangis na nagbabalatkayo na tumatalon nang nakalabas ang mga kuko.",
    },
    attacksL: [{ en: "Leaping claw dash", tl: "Kalmot na paglundag" }],
    abilitiesL: [{ en: "Fast pounce", tl: "Mabilis na paglundag" }],
    aiL: { en: "Closes in, then pounces in a short dash.", tl: "Lumalapit bago dumasdas." },
    difficulty: 2,
    hp: 58,
    speed: 122,
    r: 16,
    dmg: 11,
    xp: 3,
    loot: { goldChance: 0.12 },
    spawnL: { en: "Forest trails after 14 seconds.", tl: "Mga landas sa gubat pagkalipas ng 14 segundo." },
    sources: SRC_LOWER,
  },
  mangkukulam: {
    id: "mangkukulam",
    nameL: { en: "Mangkukulam", tl: "Mangkukulam" },
    regionId: "region6",
    culturalGroup: "Hiligaynon",
    classification: "ranged",
    arch: "caster",
    visual: {
      body: "humanoid",
      primary: "#7dff9b",
      secondary: "#2a5a36",
      accent: "#d4ffc8",
      size: 0.95,
      eyes: 2,
      cloak: true,
    },
    loreL: {
      en: "A hooded hex-weaver who lobs three-way curses from the backlines.",
      tl: "Nakatalukbong na mangkukulam na naghahagis ng tatlong sumpa mula sa likuran.",
    },
    attacksL: [{ en: "Three-way hex bolt", tl: "Tatlong sumpang bato" }],
    abilitiesL: [{ en: "Keeps its distance", tl: "Lumalayo sa labanan" }],
    aiL: { en: "Hovers at range and fires three-way hex bolts.", tl: "Lumulutang sa malayo at bumabato ng tatlong sumpa." },
    difficulty: 2,
    hp: 42,
    speed: 104,
    r: 15,
    dmg: 8,
    xp: 4,
    loot: { goldChance: 0.14 },
    spawnL: { en: "Backline caster from 36 seconds.", tl: "Sa likuran pagkalipas ng 36 segundo." },
    sources: SRC_LOWER,
  },
  kapre: {
    id: "kapre",
    nameL: { en: "Kapre", tl: "Kapre" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    classification: "boss",
    arch: "boss",
    visual: {
      body: "giant",
      primary: "#6b5a45",
      secondary: "#3d3427",
      accent: "#ffd166",
      size: 1.45,
      eyes: 2,
      smoke: true,
    },
    loreL: {
      en: "The cigar-smoking tree giant of the barrio. Summons minions and hurls smoke rings.",
      tl: "Higanteng puno na naninigarilyo sa baryo. Nagpapatawag ng alipores at naghahagis ng usok.",
    },
    attacksL: [
      { en: "Radial smoke burst", tl: "Sinsing ng usok" },
      { en: "Summons tiyanak", tl: "Tumatawag ng tiyanak" },
    ],
    abilitiesL: [{ en: "Enrages below half health", tl: "Nagagalit kapag kalahati na ang buhay" }],
    aiL: { en: "Lumbers forward, alternating smoke volleys and summoning.", tl: "Mabigat na lumalapit, salit-salit ang usok at pagtawag ng alipores." },
    difficulty: 4,
    hp: 1600,
    speed: 72,
    r: 46,
    dmg: 22,
    xp: 40,
    loot: { goldChance: 1, gearChance: 0.3 },
    spawnL: { en: "Boss encounter in Chapter 1 and story events.", tl: "Boss sa Kabanata 1 at mga kuwento." },
    boss: true,
    sources: SRC_LOWER,
  },
  haring_tikbalang: {
    id: "haring_tikbalang",
    nameL: { en: "Tikbalang King", tl: "Haring Tikbalang" },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    classification: "legendary",
    arch: "boss",
    visual: {
      body: "hybrid",
      primary: "#ffd166",
      secondary: "#6b4f24",
      accent: "#fff6d6",
      size: 1.8,
      eyes: 2,
      horns: true,
      crown: true,
      tail: true,
    },
    loreL: {
      en: "Storm-crowned ruler of Gubat ng Balete. Charges, summons aswang, and calls down thunder rings.",
      tl: "Hari ng Gubat ng Balete na may koronang bagyo. Sumusugod, nagpapatawag ng aswang, at nagpapababa ng mga kulog.",
    },
    attacksL: [
      { en: "Storm charge", tl: "Pagsugod ng bagyo" },
      { en: "Thunder ring", tl: "Sinsing ng kulog" },
      { en: "Summons aswang", tl: "Tumatawag ng aswang" },
    ],
    abilitiesL: [{ en: "Storm enrage below half health", tl: "Bagyong galit sa kalahating buhay" }],
    aiL: { en: "Alternates line charges, thunder volleys and summons.", tl: "Salit-salit na pagsugod, kulog, at pagtawag ng alipores." },
    difficulty: 5,
    hp: 1900,
    speed: 86,
    r: 50,
    dmg: 24,
    xp: 60,
    loot: { goldChance: 1, gearChance: 0.4 },
    spawnL: { en: "Boss encounter in the balete forest and story events.", tl: "Boss sa gubat ng balete at mga kuwento." },
    boss: true,
    sources: SRC_LOWER,
  },
};

const NEW_ENEMY_MAP: Record<EnemyId, EnemySeed> = {};
for (const e of NEW_ENEMIES) {
  // Ambushers that were filed as elites/commons get the distinct "ambush" class
  // so every mission class (common, elite, ambush, ranged, flying, boss, legendary)
  // is represented in the bestiary filters.
  const classification =
    e.arch === "ambusher" && (e.classification === "elite" || e.classification === "common")
      ? ("ambush" as const)
      : e.classification;
  NEW_ENEMY_MAP[e.id] = classification === e.classification ? e : { ...e, classification };
}

export const ENEMIES: Record<EnemyId, EnemySeed> = {
  ...LEGACY_ENEMIES,
  ...NEW_ENEMY_MAP,
};

export const ENEMY_ORDER: EnemyId[] = [
  ...LEGACY_ENEMY_IDS,
  ...NEW_ENEMIES.map((e) => e.id).filter((id) => !LEGACY_ENEMY_IDS.includes(id)),
];

export function isBossEnemy(id: EnemyId): boolean {
  return ENEMIES[id]?.boss === true;
}

export function enemyArt(id: EnemyId): string {
  if (id === "haring_tikbalang") return "/art/enemy-haring-tikbalang.svg";
  if (LEGACY_ENEMY_IDS.includes(id)) return `/art/enemy-${id}.svg`;
  return `/art/enemies/${id}.svg`;
}

export function enemyArch(id: EnemyId): EnemyArch {
  return ENEMIES[id]?.arch ?? "chaser";
}

export function enemyName(id: EnemyId, lang: Language): string {
  const name = loc(ENEMIES[id]?.nameL, lang);
  return name || id;
}

export const BOSS_ENEMY_IDS: EnemyId[] = ENEMY_ORDER.filter((id) => ENEMIES[id]?.boss === true);


/* ------------------------------------------------------------------ */
/*  HEROES                                                             */
/* ------------------------------------------------------------------ */

export type CharacterDef = CharacterSeed;

export const LEGACY_CHARACTER_IDS: CharacterId[] = [
  "babaylan",
  "bagani",
  "albularyo",
  "mandaragat",
  "paraluman",
];

const LEGACY_CHARACTERS: Record<CharacterId, CharacterDef> = {
  babaylan: {
    id: "babaylan",
    nameL: { en: "Babaylan", tl: "Babaylan" },
    titleL: { en: "Keeper of the Charm", tl: "Bantay ng Anting-anting" },
    descL: {
      en: "The last shaman of the barrio. Balanced, quick to gather embers, and never without a trick.",
      tl: "Ang huling babaylan ng baryo. Balanse, mabilis humagip ng alipato, at laging may paraan.",
    },
    backgroundL: {
      en: "The last babaylan of Barangay Maligaya, schooled in the old songs of the anting-anting and the memory of the diwata. When the lanterns go out, the barrio turns to her.",
    },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    archetype: "Babaylan",
    passiveNameL: { en: "Alab ng Diwata", tl: "Alab ng Diwata" },
    perkL: {
      en: "+20% pickup radius and +10% XP. Starts with the Village Spear.",
      tl: "+20% sakop ng paghagip at +10% XP. Nagsisimula sa Sibat ng Bayan.",
    },
    attackNameL: { en: "Charm Cast: Salakay ng Sibat", tl: "Pagpapalabas ng Anting: Sibat" },
    active: {
      nameL: { en: "Anting Burst", tl: "Pagsabog ng Anting" },
      descL: {
        en: "Release a ring of charm-light that scorches and repels nearby creatures.",
        tl: "Magpakawala ng singsing ng liwanag na sumusunog at nagtataboy sa mga nilalang.",
      },
      kind: "nova",
      power: 3.2,
      cooldown: 9,
    },
    ultimate: {
      nameL: { en: "Alab ng Diwata", tl: "Alab ng Diwata" },
      descL: {
        en: "The Diwata's flame erupts around you, scorching the horde over several seconds.",
        tl: "Sumasabog ang apoy ng Diwata sa paligid mo, nilalapa ang mga nilalang ng ilang segundo.",
      },
      kind: "cataclysm",
      power: 7,
      cooldown: 30,
    },
    strengthsL: { en: "Balanced kit, fast ember gathering and strong crowd control with her ring skills." },
    weaknessesL: { en: "No innate regeneration or armor; punishes careless positioning." },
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
    look: { primary: "#2c3d6e", secondary: "#1a2747", accent: "#f2c14e", head: "salakot", weapon: "staff", garb: "robe" },
    voice: {
      start: { en: "The night is long... but my anting-anting will hold!", tl: "Mahaba ang gabi... ngunit kakayanin ng aking anting-anting!" },
      levelup: { en: "Yes! The spirits are growing stronger within me!", tl: "Aba! Lumalakas ang diwa ko!" },
      boss: { en: "Back to the dark with you! You will NOT touch this barrio!", tl: "Bumalik ka sa dilim! Hindi mo masisira ang baryong ito!" },
      victory: { en: "The dawn is ours! We made it... we actually made it!", tl: "Atin ang liwayway! Nakayanan natin... salamat!" },
      defeat: { en: "The night... it's taking me... forgive me...", tl: "Ang gabi... nalalamon na ako... patawad..." },
    },
  },
  bagani: {
    id: "bagani",
    nameL: { en: "Bagani", tl: "Bagani" },
    titleL: { en: "Warrior of the Blade", tl: "Mandirigma ng Kampilan" },
    descL: {
      en: "A fierce warrior who trades a little speed for grit, heavy hits and a gong that clears the way.",
      tl: "Mabangis na mandirigma na kapalit ng kaunting bilis ay tibay, mabibigat na hampas, at kulintang na nagbubukas ng daan.",
    },
    backgroundL: {
      en: "A Bagani warrior of the Davao highlands, sworn to guard the clearing where the ancestors first lit their fires. He answers every horn with a gong of his own.",
    },
    regionId: "region11",
    culturalGroup: "Bagobo",
    archetype: "Mandirigma",
    passiveNameL: { en: "Puso ng Mandirigma", tl: "Puso ng Mandirigma" },
    perkL: {
      en: "+40 max HP, +15% damage, -12% damage taken, -5% move speed. Starts with Kulintang ng Lahi.",
      tl: "+40 max HP, +15% pinsala, -12% pinsalang tinatanggap, -5% bilis. Nagsisimula sa Kulintang ng Lahi.",
    },
    attackNameL: { en: "War Stomp: Dagok ng Kulintang", tl: "Pagpatak ng Kulintang" },
    active: {
      nameL: { en: "Sigaw ng Digma", tl: "Sigaw ng Digma" },
      descL: {
        en: "A war-cry shockwave that throws back everything around you.",
        tl: "Sigaw ng digmang nagtataboy sa lahat ng nasa paligid mo.",
      },
      kind: "nova",
      power: 3.6,
      cooldown: 10,
    },
    ultimate: {
      nameL: { en: "Paghahari ng Bakal", tl: "Paghahari ng Bakal" },
      descL: {
        en: "Forge your skin in iron: heal, gain a shield, and strike harder for a time.",
        tl: "Balutin ang balat sa bakal: gumaling, magkaroon ng kalasag, at lumakas ang hampas.",
      },
      kind: "avatar",
      power: 7,
      cooldown: 32,
    },
    strengthsL: { en: "Tanky frontliner with high burst and knockback; forgiving for new players." },
    weaknessesL: { en: "Slower movement and slower cooldowns; struggles to outrun fast swarms." },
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
    look: { primary: "#8c2b1e", secondary: "#3a1814", accent: "#ffb020", head: "bandana", weapon: "blade", garb: "armor" },
    voice: {
      start: { en: "Bagani fights! No aswang passes me tonight!", tl: "Lalaban si Bagani! Walang aswang na makakalusot ngayong gabi!" },
      levelup: { en: "Hah! More strength for the battle!", tl: "Hah! Lakas pa para sa laban!" },
      boss: { en: "Face my blade and my gong, monster!", tl: "Harapin mo ang kampilan at kulintang ko, halimaw!" },
      victory: { en: "Victory! The barrio is safe — ha ha!", tl: "Tagumpay! Ligtas na ang baryo — ha ha!" },
      defeat: { en: "I fall... but another will rise. Fight on...", tl: "Bumagsak ako... pero may susunod pa. Ipusha ang laban..." },
    },
  },
  albularyo: {
    id: "albularyo",
    nameL: { en: "Albularyo", tl: "Albularyo" },
    titleL: { en: "Healer of the Barrio", tl: "Gamot ng Baryo" },
    descL: {
      en: "A wise folk healer sustained by herbs and steady hands. Fragile, but grows stronger faster.",
      tl: "Matalinong manggagamot na binubuhay ng damo at mahinahong kamay. Mahina ang katawan, pero mas mabilis lumakas.",
    },
    backgroundL: {
      en: "Trained by her Lola in the herbal lore of Laguna, she treats both the living and the restless dead with the same steady hands.",
    },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    archetype: "Albularyo",
    passiveNameL: { en: "Kahenera ng Damo", tl: "Kahenera ng Damo" },
    perkL: {
      en: "+1 HP/s regeneration, +15% XP gain, -5% damage. Starts with Kidlat ng Diwata.",
      tl: "+1 HP/s paggaling, +15% XP, -5% pinsala. Nagsisimula sa Kidlat ng Diwata.",
    },
    attackNameL: { en: "Herbal Ward: Kidlat ng Diwata", tl: "Gamutang Kidlat" },
    active: {
      nameL: { en: "Gamot ng Damo", tl: "Gamot ng Damo" },
      descL: {
        en: "Crush healing herbs in your palm: restore health and weave a small ward.",
        tl: "Pisain ang mga gamot na dahon: gumaling at maghabi ng maliit na kalasag.",
      },
      kind: "heal",
      power: 0.22,
      cooldown: 9,
    },
    ultimate: {
      nameL: { en: "Biyaya ng Diwata", tl: "Biyaya ng Diwata" },
      descL: {
        en: "A blessing of the forest spirits heals your wounds and fills you with resolve.",
        tl: "Pagpapala ng diwata ng gubat: nagpapagaling at nagbibigay ng tapang.",
      },
      kind: "avatar",
      power: 6,
      cooldown: 28,
    },
    strengthsL: { en: "Built-in regeneration and XP gain keep her alive and scaling through long nights." },
    weaknessesL: { en: "Low health and reduced damage; relies on positioning and lightning chains." },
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
    look: { primary: "#2f6b4f", secondary: "#173b2c", accent: "#8fe6a4", head: "hat", weapon: "staff", garb: "robe" },
    voice: {
      start: { en: "Herbs, prayers... and a steady hand. I am ready.", tl: "Damo, dasal... at mahinahong kamay. Handa na ako." },
      levelup: { en: "Ah... the healing light grows brighter.", tl: "Aba... lumalaki ang liwanag ng paggaling." },
      boss: { en: "Your darkness cannot stand against the light, beast!", tl: "Hindi uubra ang dilim mo sa liwanag, halimaw!" },
      victory: { en: "Shh... peace returns to the barrio.", tl: "Shh... payapa na muli ang baryo." },
      defeat: { en: "Forgive me... my light... is fading...", tl: "Patawad... lumalabo na... ang liwanag ko..." },
    },
  },
  mandaragat: {
    id: "mandaragat",
    nameL: { en: "Mandaragat", tl: "Mandaragat" },
    titleL: { en: "Tidecaller of the Coast", tl: "Taga-awit ng Alon" },
    descL: {
      en: "A sailor who learned the old songs of the sea. Swift on his feet, and his paddle-strikes burn like sunlit surf.",
      tl: "Mandaragat na natutunan ang lumang awit ng dagat. Mabilis ang paa, at ang hampas ng sagwan ay parang apoy sa alon.",
    },
    backgroundL: {
      en: "An Aklanon boatman who has crossed the strait in every storm and carried the old sea-songs of Panay in his chest. The dark water knows his name.",
    },
    regionId: "region6",
    culturalGroup: "Aklanon",
    archetype: "Mandaragat",
    passiveNameL: { en: "Indayog ng Alon", tl: "Indayog ng Alon" },
    perkL: {
      en: "+12% move speed and +10% cooldown speed. Starts with Apoy ng Adarna.",
      tl: "+12% bilis ng galaw at +10% bilis ng cooldown. Nagsisimula sa Apoy ng Adarna.",
    },
    attackNameL: { en: "Wave Lash: Sagwan ng Alon", tl: "Hampas ng Sagwan" },
    active: {
      nameL: { en: "Hampas ng Alon", tl: "Hampas ng Alon" },
      descL: {
        en: "Surge forward as a breaking wave, passing through foes and leaving them stunned.",
        tl: "Sumugod na parang alon, dumaan sa mga kalaban at naninigarilyo sila.",
      },
      kind: "dash",
      power: 3,
      cooldown: 7,
    },
    ultimate: {
      nameL: { en: "Daluyong ng Dagat", tl: "Daluyong ng Dagat" },
      descL: {
        en: "Call the tide to your side. A surging ring of sea-fire sweeps the clearing for seconds.",
        tl: "Tawagin ang daluyong. Sinsing ng apoy-dagat ang lalamon sa liwasan ng ilang segundo.",
      },
      kind: "cataclysm",
      power: 7.5,
      cooldown: 30,
    },
    strengthsL: { en: "Fast movement, quick cooldowns and a dash that repositions while dealing damage." },
    weaknessesL: { en: "Fragile for a melee-range brawler; mistimed dashes can carry him into danger." },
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
    look: { primary: "#1f6f8b", secondary: "#0e3a4d", accent: "#5fd8ff", head: "bandana", weapon: "spear", garb: "pants" },
    voice: {
      start: { en: "The tide is high! Ha! Let's ride it!", tl: "Taas na ang alon! Ha! Sakyan natin!" },
      levelup: { en: "Stronger than the storm! Bring it on!", tl: "Mas malakas pa sa bagyo! Subukan n'yo pa!" },
      boss: { en: "I'll drag you down to the deep, where the sun never shines!", tl: "Ilulubog kita sa kalaliman, kung saan hindi umaabot ang araw!" },
      victory: { en: "Haha! The sea is calm again!", tl: "Haha! Kalmado na ang dagat!" },
      defeat: { en: "Swallowed... by the dark... so cold...", tl: "Nilamon ako... ng dilim... ang lamig..." },
    },
  },
  paraluman: {
    id: "paraluman",
    nameL: { en: "Paraluman", tl: "Paraluman" },
    titleL: { en: "Dancer of the Stars", tl: "Mananayaw ng Bituin" },
    descL: {
      en: "A celestial dancer whose steps echo constellations. Her glyphs orbit wider and her light grows faster.",
      tl: "Mananayaw mula sa kalangitan na ang mga hakbang ay bulong ng mga konstelasyon. Mas malawak ang ikot ng titik at mas mabilis ang liwanag.",
    },
    backgroundL: {
      en: "A wandering dancer from the foothills of Mount Makiling who learned her steps from a falling star. Where she dances, the dark keeps its distance.",
    },
    regionId: "region4a",
    culturalGroup: "Tagalog",
    archetype: "Mystic",
    passiveNameL: { en: "Liwanag ng Bituin", tl: "Liwanag ng Bituin" },
    perkL: {
      en: "+12% damage, +15% pickup radius, +15% XP. Starts with Alibata Ring.",
      tl: "+12% pinsala, +15% sakop ng paghagip, +15% XP. Nagsisimula sa Alibata Ring.",
    },
    attackNameL: { en: "Starfall: Galaw ng Bituin", tl: "Sayaw ng Bituin" },
    active: {
      nameL: { en: "Kislap ng Bituin", tl: "Kislap ng Bituin" },
      descL: {
        en: "Scatter a ring of star-shards outward, piercing every creature in their path.",
        tl: "Magkalat ng mga pira-piraso ng bituin na bumubutas sa mga nilalang.",
      },
      kind: "volley",
      power: 2.8,
      cooldown: 8,
    },
    ultimate: {
      nameL: { en: "Liwanag ng Kalangitan", tl: "Liwanag ng Kalangitan" },
      descL: {
        en: "Become a small sun. A burst of star-fire radiates in every direction.",
        tl: "Maging munting araw. Sumabog ang apoy ng bituin sa lahat ng direksyon.",
      },
      kind: "sunburst",
      power: 8,
      cooldown: 32,
    },
    strengthsL: { en: "High damage and fast leveling with a piercing radial active skill." },
    weaknessesL: { en: "Lowest starting health of the five; needs careful spacing." },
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
    look: { primary: "#6b3fa0", secondary: "#2d1b4e", accent: "#ffb3f0", head: "crown", weapon: "fan", garb: "robe" },
    voice: {
      start: { en: "The stars will light our way. Shine with me!", tl: "Ang mga bituin ang magbibigay-liwanag. Sumikat ka kasama ko!" },
      levelup: { en: "A new star awakens inside me!", tl: "May bagong bituin na gumigising sa loob ko!" },
      boss: { en: "You cannot hide in darkness! Shine, starlight!", tl: "Hindi ka maitatago ng dilim! Sumikat ka, bituin!" },
      victory: { en: "Listen... the heavens sing with us!", tl: "Pakinggan mo... umaawit ang kalangitan!" },
      defeat: { en: "My star... is fading...", tl: "Kumukupas... ang bituin ko..." },
    },
  },
};

const NEW_CHARACTER_MAP: Record<CharacterId, CharacterDef> = {};
for (const c of NEW_CHARACTERS) NEW_CHARACTER_MAP[c.id] = c;

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  ...LEGACY_CHARACTERS,
  ...NEW_CHARACTER_MAP,
};

export const CHARACTER_ORDER: CharacterId[] = [
  ...LEGACY_CHARACTER_IDS,
  ...NEW_CHARACTERS.map((c) => c.id).filter((id) => !LEGACY_CHARACTER_IDS.includes(id)),
];

export const HERO_VOICE: Record<CharacterId, Record<HeroVoiceKey, L>> = (() => {
  const out: Record<CharacterId, Record<HeroVoiceKey, L>> = {};
  for (const c of Object.values(CHARACTERS)) out[c.id] = c.voice;
  return out;
})();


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

export type ItemDef = ItemSeed;

export const LEGACY_ITEM_IDS: ItemId[] = [
  "anting",
  "salakot",
  "bayong",
  "bakya",
  "puso",
  "kandila",
];

const LEGACY_ITEMS: Record<ItemId, ItemSeed> = {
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
    slot: "talisman",
    rarity: 2,
    setId: "set_pamana_ng_mandirigma",
    effect: { damagePct: 10 },
    passiveL: { en: "Steadies the hand: all weapon damage +10%.", tl: "Pinatatatag ang kamay: +10% pinsala ng sandata." },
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
    slot: "charm",
    rarity: 1,
    effect: { hpFlat: 20 },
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
    slot: "charm",
    rarity: 2,
    effect: { pickupPct: 25, xpPct: 10 },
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
    slot: "charm",
    rarity: 1,
    setId: "set_alon_at_hangin",
    effect: { speedPct: 8 },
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
    slot: "herb",
    rarity: 2,
    effect: { regenFlat: 0.6 },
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
    slot: "charm",
    rarity: 4,
    setId: "set_hamon_ng_bakunawa",
    effect: { revive: true },
    trigger: "revive",
    triggerPower: 0.5,
    activeL: {
      en: "Trigger: once per run, rise again with 50% HP.",
      tl: "Trigger: isang beses sa bawat laro, babangon na may 50% HP.",
    },
  },
};

/**
 * Slot / set rebalancing so every one of the 9 relic sets can actually be worn
 * with one item per loadout slot (talisman · weapon · charm · herb).
 */
const ITEM_SLOT_PATCH: Record<string, { slot?: ItemSlot; setId?: string | null }> = {
  habing_pina: { slot: "talisman", setId: "set_habi_ng_ninuno" },
  tnalak_ng_panaginip: { slot: "charm", setId: "set_habi_ng_ninuno" },
  anting_ng_panday: { slot: "charm" },
  bawang_ng_lola: { slot: "charm" },
  kudyapi_ng_gabi: { slot: "weapon" },
  kris_ng_dagat: { setId: null },
  lagundi: { setId: null },
  kubing_ng_baryo: { setId: null },
};
const ITEM_SET_PATCH: Record<string, string[]> = {
  set_habi_ng_ninuno: ["habing_pina", "tnalak_ng_panaginip"],
  set_pamana_ng_mandirigma: ["anting", "sundang_ng_datu"],
  set_biyaya_ng_gubat: ["pasiking_ng_gubat", "sambong"],
  set_tinig_ng_kulintang: ["kudyapi_ng_gabi", "kulintang_ng_tinig"],
};

const NEW_ITEM_MAP: Record<ItemId, ItemSeed> = {};
for (const it of NEW_ITEMS) {
  const patch = ITEM_SLOT_PATCH[it.id];
  if (!patch) {
    NEW_ITEM_MAP[it.id] = it;
    continue;
  }
  const next: ItemSeed = { ...it };
  if (patch.slot) next.slot = patch.slot;
  if (patch.setId === null) delete next.setId;
  else if (patch.setId) next.setId = patch.setId;
  NEW_ITEM_MAP[it.id] = next;
}

export const ITEMS: Record<ItemId, ItemSeed> = {
  ...LEGACY_ITEMS,
  ...NEW_ITEM_MAP,
};

export const ITEM_ORDER: ItemId[] = [
  ...LEGACY_ITEM_IDS,
  ...NEW_ITEMS.map((it) => it.id).filter((id) => !LEGACY_ITEM_IDS.includes(id)),
];

export const ITEM_SETS: ItemSetDef[] = NEW_ITEM_SETS.map((set) =>
  ITEM_SET_PATCH[set.id] ? { ...set, pieceIds: ITEM_SET_PATCH[set.id] } : set,
);

export const ITEM_SLOT_ORDER: ItemSlot[] = ["talisman", "weapon", "charm", "herb"];
export const ITEM_MAX_LEVEL = 5;

export function itemSlotName(slot: ItemSlot, lang: Language): string {
  if (slot === "talisman") return lang === "tl" ? "Anting-anting" : "Talisman";
  if (slot === "weapon") return lang === "tl" ? "Sandatang Relikya" : "Weapon Relic";
  if (slot === "charm") return lang === "tl" ? "Pamalagay" : "Charm";
  return lang === "tl" ? "Gamot" : "Herb";
}

export function itemRarityLabel(rarity: ItemRarity, lang: Language): string {
  const en = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"];
  const tl = ["", "Karaniwan", "Hindi Karaniwan", "Bihasa", "Dakila", "Alamat"];
  return (lang === "tl" ? tl[rarity] : en[rarity]) ?? en[rarity];
}

export function itemSetName(setId: string, lang: Language): string {
  const set = ITEM_SETS.find((s) => s.id === setId);
  return set ? loc(set.nameL, lang) : setId;
}

/** Gold cost to upgrade an item from `currentLevel` to `currentLevel + 1` (max level 5). */
export function itemUpgradeCost(def: ItemSeed, currentLevel: number): number {
  if (currentLevel >= ITEM_MAX_LEVEL) return 0;
  const base = [0, 55, 120, 220, 380][Math.min(4, Math.max(0, currentLevel))] ?? 380;
  return Math.round((base * (0.75 + def.rarity * 0.32)) / 5) * 5;
}

/** Scales an item's numeric modifiers by its upgrade level (1..5, +20% per level). */
export function scaleItemMods(effect: ItemSeed["effect"], level: number): ItemMods & { revive?: boolean } {
  const lv = Math.min(ITEM_MAX_LEVEL, Math.max(1, level));
  const f = 1 + 0.2 * (lv - 1);
  const out: ItemMods & { revive?: boolean } = {};
  const keys: (keyof ItemMods)[] = [
    "damagePct",
    "hpFlat",
    "speedPct",
    "cdrPct",
    "resistPct",
    "pickupPct",
    "xpPct",
    "regenFlat",
    "critPct",
    "critDmgPct",
    "lifestealPct",
    "thornsPct",
    "activeCdPct",
    "ultChargePct",
    "goldPct",
    "areaPct",
  ];
  for (const k of keys) {
    const v = effect[k];
    if (v === undefined) continue;
    out[k] = k === "regenFlat" ? Math.round(v * f * 100) / 100 : Math.round(v * f * 10) / 10;
  }
  if (effect.revive) out.revive = true;
  return out;
}

export function describeItemMods(m: ItemMods, lang: Language): string {
  const parts: string[] = [];
  const push = (v: number | undefined, suffix: string, en: string, tl: string) => {
    if (!v) return;
    parts.push(`+${v}${suffix} ${lang === "tl" ? tl : en}`);
  };
  push(m.damagePct, "%", "damage", "pinsala");
  if (m.hpFlat) parts.push(`+${m.hpFlat} ${lang === "tl" ? "max HP" : "max HP"}`);
  push(m.speedPct, "%", "move speed", "bilis");
  if (m.cdrPct) parts.push(`-${m.cdrPct}% ${lang === "tl" ? "cooldown" : "cooldown"}`);
  if (m.resistPct) parts.push(`-${m.resistPct}% ${lang === "tl" ? "pinsalang tinatanggap" : "damage taken"}`);
  push(m.pickupPct, "%", "pickup radius", "sakop ng paghagip");
  push(m.xpPct, "%", "XP gain", "XP");
  if (m.regenFlat) parts.push(`+${m.regenFlat} HP/s`);
  push(m.critPct, "%", "crit chance", "tsansang kritikal");
  push(m.critDmgPct, "%", "crit damage", "pinsalang kritikal");
  push(m.lifestealPct, "%", "lifesteal", "higop ng buhay");
  push(m.thornsPct, "%", "thorns", "balik-pinsala");
  push(m.activeCdPct, "%", "skill recharge", "bilis ng kasanayan");
  push(m.ultChargePct, "%", "ultimate charge", "karga ng ultimo");
  push(m.goldPct, "%", "gold", "ginto");
  push(m.areaPct, "%", "area", "sakop");
  return parts.join(" · ");
}

/** Full localized description of an item at a given upgrade level. */
export function describeItem(def: ItemSeed, level: number, lang: Language): string {
  const mods = scaleItemMods(def.effect, level);
  const stats = describeItemMods(mods, lang);
  return stats || loc(def.descL, lang);
}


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

export const MAP_ORDER: MapId[] = [
  "baryo",
  "gubat",
  "dagat",
  "bundok",
  "latian",
  "lungsod",
];

export const LEGACY_MAP_ORDER: MapId[] = ["baryo", "gubat"];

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
  dagat: {
    id: "dagat",
    nameL: { en: "Dagat ng Sirena", tl: "Dagat ng Sirena" },
    tagL: {
      en: "Moonlit shoals where sea-songs turn to warnings.",
      tl: "Mga bubog sa liwanag ng buwan kung saan babala ang awit ng dagat.",
    },
    descL: {
      en: "Shallow tides, singing reefs and the many-mouthed Kugtong.",
      tl: "Mababaw na tubig, umaawit na bahura, at ang Kugtong na puno ng bibig.",
    },
    art: "/art/maps/map-dagat.svg",
    bossId: "kugtong",
    waves: [
      {
        t: 18,
        kind: "pack",
        nameL: { en: "TIKTIK FLOCK", tl: "LIPAD NG TIKTIK" },
        subL: { en: "Wings beat low over the shore.", tl: "Kumakampay ang mga pakpak sa dalampasigan." },
        enemies: { tiktik: 10, kataw: 4 },
      },
      {
        t: 38,
        kind: "ring",
        nameL: { en: "SIRENA CHOIR", tl: "KORO NG SIRENA" },
        subL: { en: "Do not answer their song.", tl: "Huwag mong sagutin ang kanilang awit." },
        enemies: { sirena: 4, ekek: 6, kataw: 4 },
      },
      {
        t: 60,
        kind: "pack",
        nameL: { en: "SIYOKOY TIDE", tl: "ALON NG SIYOKOY" },
        subL: { en: "The shallows churn with scales.", tl: "Kumukulo ang mababaw sa kaliskis." },
        enemies: { siyokoy: 5, berbalang: 2 },
      },
      {
        t: 82,
        kind: "ring",
        nameL: { en: "LAMBAT NG DAGAT", tl: "LAMBAT NG DAGAT" },
        subL: { en: "The sea closes in from every side.", tl: "Pumapalibot ang dagat sa lahat ng dako." },
        enemies: { magindara: 3, santelmo: 3, ekek: 6, kataw: 4 },
      },
      {
        t: 106,
        kind: "pack",
        nameL: { en: "WAKWAK STORM", tl: "UNOS NG WAKWAK" },
        subL: { en: "Wak-wak! Wak-wak!", tl: "Wak-wak! Wak-wak!" },
        enemies: { wakwak: 5, tiktik: 8 },
      },
    ],
  },
  bundok: {
    id: "bundok",
    nameL: { en: "Bundok ng Anito", tl: "Bundok ng Anito" },
    tagL: {
      en: "Terraced slopes where old guardians keep watch.",
      tl: "Mga palayang gulod kung saan may nagbabantay na lumang diwa.",
    },
    descL: {
      en: "Highland trails, stone guardians and the restless Amomongo.",
      tl: "Mataas na landas, batong bantay, at ang malikot na Amomongo.",
    },
    art: "/art/maps/map-bundok.svg",
    bossId: "amomongo",
    waves: [
      {
        t: 18,
        kind: "pack",
        nameL: { en: "KAIBAAN RAID", tl: "PANGUNGUBO NG KAIBAAN" },
        subL: { en: "Small feet scatter between the terraces.", tl: "Nagkakalat ang maliliit na paa sa pagitan ng palayan." },
        enemies: { kaibaan: 12, kikik: 4 },
      },
      {
        t: 40,
        kind: "ring",
        nameL: { en: "IMPAKTO CIRCLE", tl: "BILOG NG IMPAKTO" },
        subL: { en: "A cold breath circles the clearing.", tl: "May malamig na hininga sa paligid." },
        enemies: { impakto: 10, alalia: 5 },
      },
      {
        t: 62,
        kind: "pack",
        nameL: { en: "ANGGITAY CHARGE", tl: "SUGOD NG ANGGITAY" },
        subL: { en: "Hoofbeats on the mountain path!", tl: "Yabag sa daanan ng bundok!" },
        enemies: { anggitay: 5, cafre: 2 },
      },
      {
        t: 86,
        kind: "ring",
        nameL: { en: "GUARDIANS OF THE SLOPE", tl: "MGA BANTAY NG GULOD" },
        subL: { en: "Stone and root move as one.", tl: "Gumagalaw ang bato at ugat na parang isa." },
        enemies: { bulul_guardian: 3, bungisngis: 2, sarangay: 2, tigmamanukan: 4 },
      },
      {
        t: 112,
        kind: "pack",
        nameL: { en: "HIGHLAND HUNT", tl: "PANGANGASO SA BUNDOK" },
        subL: { en: "The whole ridge is awake.", tl: "Gising ang buong gulod." },
        enemies: { tikbalang: 2, anito: 3, impakto: 8 },
      },
    ],
  },
  latian: {
    id: "latian",
    nameL: { en: "Latian ng Busaw", tl: "Latian ng Busaw" },
    tagL: {
      en: "Reed-choked marsh where the water keeps its dead.",
      tl: "Latian ng mga tambo kung saan itinatago ng tubig ang mga patay.",
    },
    descL: {
      en: "Fog, reeds and shape-stealing Busaw under a low moon.",
      tl: "Hamog, tambo, at mga Busaw na nagnanakaw ng anyo sa ilalim ng buwan.",
    },
    art: "/art/maps/map-latian.svg",
    bossId: "tarabusaw",
    waves: [
      {
        t: 18,
        kind: "pack",
        nameL: { en: "TIYANAK REEDS", tl: "TIYANAK SA TAMBO" },
        subL: { en: "Something cries beneath the boardwalk.", tl: "May tumatawag sa ilalim ng tulay." },
        enemies: { tiyanak: 14, aswang_pusa: 5 },
      },
      {
        t: 40,
        kind: "ring",
        nameL: { en: "BUSAHAN", tl: "BUSAHAN" },
        subL: { en: "The marsh wears borrowed faces.", tl: "Nagsusuot ng hiram na mukha ang latian." },
        enemies: { busaw: 5, aswang_baboy: 5 },
      },
      {
        t: 62,
        kind: "pack",
        nameL: { en: "UNGO PACK", tl: "KAPULUNGAN NG UNGO" },
        subL: { en: "Low growls close in.", tl: "Palapit ang mahinang ungol." },
        enemies: { ungo: 6, wakwak: 4, aswang_pusa: 6 },
      },
      {
        t: 86,
        kind: "ring",
        nameL: { en: "TABANG CIRCLE", tl: "BILOG NG TABANG" },
        subL: { en: "The waters rise around you.", tl: "Tumataas ang tubig sa paligid mo." },
        enemies: { tahamaling: 4, balbal: 4, mangkukulam: 4, tiyanak: 10 },
      },
      {
        t: 112,
        kind: "pack",
        nameL: { en: "GABI NG LATIAN", tl: "GABI NG LATIAN" },
        subL: { en: "Every reed is moving.", tl: "Gumagalaw ang bawat tambo." },
        enemies: { aswang_baboy: 5, busaw: 4, wakwak: 4, tiyanak: 12 },
      },
    ],
  },
  lungsod: {
    id: "lungsod",
    nameL: { en: "Lungsod ng Anino", tl: "Lungsod ng Anino" },
    tagL: {
      en: "Neon, rain and old walls that remember older nights.",
      tl: "Neon, ulan, at lumang pader na naaalala ang mas lumang gabi.",
    },
    descL: {
      en: "Narrow streets, city legends and the White Lady of Balete.",
      tl: "Makikipot na kalsada, alamat ng lungsod, at ang White Lady ng Balete.",
    },
    art: "/art/maps/map-lungsod.svg",
    bossId: "white_lady",
    waves: [
      {
        t: 16,
        kind: "pack",
        nameL: { en: "THREE KNOCKS", tl: "TATLONG KATOK" },
        subL: { en: "Knock. Knock. Knock.", tl: "Katok. Katok. Katok." },
        enemies: { kumakatok: 5, tiktik: 10 },
      },
      {
        t: 38,
        kind: "ring",
        nameL: { en: "ASWANG ALLEY", tl: "ESKINITA NG ASWANG" },
        subL: { en: "The streetlights flicker out.", tl: "Namamatay ang mga ilaw sa kalsada." },
        enemies: { aswang_ibon: 6, aswang: 4, impakto: 8 },
      },
      {
        t: 60,
        kind: "pack",
        nameL: { en: "DALAKETNON PROCESSION", tl: "PRUSISYON NG DALAKETNON" },
        subL: { en: "The otherworld passes by with a borrowed smile.", tl: "Dumaraan ang kabilang daigdig na may hiram na ngiti." },
        enemies: { dalaketnon: 4, ekek: 6, manananggal: 3 },
      },
      {
        t: 84,
        kind: "ring",
        nameL: { en: "MIDNIGHT CURFEW", tl: "KURFEW NG HATINGGABI" },
        subL: { en: "No one walks these streets after midnight.", tl: "Walang naglalakad sa kalsadang ito pagkatapos ng hatinggabi." },
        enemies: { kumakatok: 5, ungo: 5, mangkukulam: 4, santelmo: 3 },
      },
      {
        t: 110,
        kind: "pack",
        nameL: { en: "BALETE DRIVE", tl: "BALETE DRIVE" },
        subL: { en: "A figure waves from the back seat.", tl: "May kumakaway mula sa likod ng sasakyan." },
        enemies: { manananggal: 4, aswang: 5, impakto: 10, tiktik: 8 },
      },
    ],
  },
};

export const ENDLESS_BOSSES: Record<MapId, BossId[]> = {
  baryo: ["kapre", "haring_tikbalang", "pugot", "white_lady", "amomongo"],
  gubat: ["haring_tikbalang", "kapre", "makiling", "bernardo_echo", "amomongo", "laho", "tame", "mantiw"],
  dagat: ["kugtong", "berberoka", "bakunawa", "naga", "oryol", "tekbeken", "mameleu"],
  bundok: ["amomongo", "sinukuan", "apo_sandawa", "kanlaon", "haring_tikbalang", "inlablabbuut", "burikay", "talahiang"],
  latian: ["tarabusaw", "kurita", "pah", "bakunawa", "naga", "gurayu_bird", "amakay", "ta_awi"],
  lungsod: ["white_lady", "pugot", "bernardo_echo", "sinukuan", "haring_tikbalang"],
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

export function bossIntroFor(id: BossId, _lang: Language): { nameL: L; subL: L } {
  void _lang;
  const known = BOSS_INTROS[id];
  if (known) return known;
  const name = enemyName(id, "en");
  return {
    nameL: { en: `${name.toUpperCase()} RISES`, tl: `BUMANGON SI ${name.toUpperCase()}` },
    subL: {
      en: "The night holds its breath.",
      tl: "Napatigil ang gabi sa hininga.",
    },
  };
}

export function bossDeathLine(id: BossId, _lang: Language): L {
  void _lang;
  if (id === "kapre") {
    return { en: "My smoke... fades... the roots grow cold...", tl: "Kumukupas... ang usok ko... nanlalamig ang mga ugat..." };
  }
  if (id === "haring_tikbalang") {
    return { en: "The thunder... is silenced... how...?", tl: "Natahimik... ang kulog... paano...?" };
  }
  const name = enemyName(id, "en");
  return {
    en: `The ${name} falters... the dark pulls back...`,
    tl: `Natitisod ang ${name}... umaatras ang dilim...`,
  };
}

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
  /** Story-library fields (present for Alamat stories generated from StorySeed) */
  storyId?: string;
  regionId?: RegionId;
  act?: number;
  difficulty?: number;
  narrativeL?: L;
  threatL?: L;
  charactersL?: L;
  locationL?: L;
  endingL?: L;
  references?: string[];
  isStory?: boolean;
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
/*  STORY LIBRARY (100+ folklore stories)                              */
/* ------------------------------------------------------------------ */

export const STORY_SEEDS: StorySeed[] = [...STORIES_1, ...STORIES_2, ...STORIES_3].sort(
  (a, b) => a.index - b.index,
);

export const STORY_ORDER: string[] = STORY_SEEDS.map((s) => s.id);

export const ACT_ORDER: number[] = [1, 2, 3, 4, 5, 6, 7];

export const ACT_TITLES: Record<number, L> = {
  1: { en: "Act I — Toward the First Dawn", tl: "Unang Bahagi — Tungo sa Unang Liwayway" },
  2: { en: "Act II — Sea and Spirit", tl: "Ikalawang Bahagi — Dagat at Diwata" },
  3: { en: "Act III — Heart of the Forest", tl: "Ikatlong Bahagi — Puso ng Gubat" },
  4: { en: "Act IV — Fire and Tide", tl: "Ikaapat na Bahagi — Apoy at Alon" },
  5: { en: "Act V — The Midnight Hour", tl: "Ikalimang Bahagi — Hatinggabi" },
  6: { en: "Act VI — The Breaking Dawn", tl: "Ikaanim na Bahagi — Bukang-liwayway" },
  7: { en: "Act VII — The Unwritten Names", tl: "Ikapitong Bahagi — Ang mga Pangalang Hindi Naisulat" },
};

export const DIFFICULTY_NAMES: L[] = [
  { en: "Unknown", tl: "Hindi Alam" },
  { en: "Liwayway · Easy", tl: "Liwayway · Madali" },
  { en: "Takipsilim · Normal", tl: "Takipsilim · Katamtaman" },
  { en: "Gabi · Hard", tl: "Gabi · Mahirap" },
  { en: "Hatinggabi · Expert", tl: "Hatinggabi · Dalubhasa" },
  { en: "Paghawak ng Dilim · Nightmare", tl: "Paghawak ng Dilim · Bangungot" },
];

/** Deterministic special rewards layered onto milestone stories. */
const STORY_SPECIAL_REWARDS: Record<string, { itemId?: ItemId; characterId?: CharacterId }> = (() => {
  const out: Record<string, { itemId?: ItemId; characterId?: CharacterId }> = {};
  for (const c of NEW_CHARACTERS) {
    if (c.unlockChapter && /^s\d{3}$/.test(c.unlockChapter)) {
      out[c.unlockChapter] = { ...(out[c.unlockChapter] ?? {}), characterId: c.id };
    }
  }
  // Give the act finales and a few milestone stories one of the new relics.
  const milestones = ["s009", "s018", "s027", "s036", "s045", "s054", "s063", "s072", "s081", "s090", "s099", "s108"];
  const pool = [...NEW_ITEMS]
    .filter((it) => it.rarity >= 3)
    .sort((a, b) => b.rarity - a.rarity || a.id.localeCompare(b.id));
  const used = new Set<ItemId>();
  let cursor = 0;
  for (const sid of milestones) {
    let picked: ItemSeed | undefined;
    for (let tries = 0; tries < pool.length; tries++) {
      const cand = pool[(cursor + tries) % pool.length];
      if (!used.has(cand.id)) {
        picked = cand;
        cursor = (cursor + tries + 1) % pool.length;
        break;
      }
    }
    if (picked) {
      used.add(picked.id);
      out[sid] = { ...(out[sid] ?? {}), itemId: picked.id };
    }
  }
  return out;
})();

export function storyToChapter(s: StorySeed): ChapterDef {
  const boss =
    ENEMIES[s.bossId] && ENEMIES[s.bossId].boss
      ? s.bossId
      : "haring_tikbalang";
  const bossName = enemyName(boss, "en");
  const timeline: WaveEvent[] = [];
  // Bosses never appear in regular waves: any boss mentioned among the
  // encounters is represented by the dedicated final boss event below.
  const regular = s.encounters.filter((enc) => !ENEMIES[enc.enemyId]?.boss);
  const n = regular.length;
  const startT = 10;
  const span = Math.max(24, s.duration - 24);
  const fallbackFoe = "tiyanak";
  regular.forEach((enc, i) => {
    const enemyId = ENEMIES[enc.enemyId] ? enc.enemyId : fallbackFoe;
    const count = Math.max(1, Math.round(enc.count));
    const t = Math.round(startT + (span * i) / Math.max(1, n));
    const kind = enc.kind ?? (count >= 8 ? "ring" : "pack");
    const ename = enemyName(enemyId, "en");
    timeline.push({
      t,
      kind,
      nameL: enc.labelL ?? {
        en: `${ename.toUpperCase()} ${kind === "ring" ? "SURROUND" : "PACK"}`,
      },
      subL: {
        en: `${count} ${ename}${count > 1 ? "s" : ""} approach...`,
      },
      enemies: { [enemyId]: count },
    });
  });
  timeline.push({
    t: Math.round(s.duration),
    kind: "boss",
    nameL: { en: bossName.toUpperCase() },
    subL: {
      en:
        s.difficulty >= 4
          ? "The night's guardian has awakened."
          : "The creature of the story shows itself.",
    },
    enemies: { [boss]: 1 },
    hpMul: Math.round((0.82 + s.difficulty * 0.08) * 100) / 100,
  });

  const special = STORY_SPECIAL_REWARDS[s.id];
  return {
    id: s.id,
    index: s.index,
    mapId: s.mapId,
    bossId: boss,
    titleL: s.titleL,
    objectiveL:
      s.objectivesL[0] ?? {
        en: `Survive the night and face ${bossName}.`,
      },
    introL: [s.introL, s.narrativeL],
    outroL: [s.endingL],
    timeline,
    rewards: {
      gold: s.rewards.gold,
      itemId: special?.itemId,
      characterId: special?.characterId,
      gearReward: s.rewards.gearRarity,
    },
    requires: s.requires,
    storyId: s.id,
    regionId: s.regionId,
    act: s.act,
    difficulty: s.difficulty,
    narrativeL: s.narrativeL,
    threatL: s.threatL,
    charactersL: s.charactersL,
    locationL: s.locationL,
    endingL: s.endingL,
    references: s.references,
    isStory: true,
  };
}

export const STORY_CHAPTERS: Record<string, ChapterDef> = {};
for (const s of STORY_SEEDS) STORY_CHAPTERS[s.id] = storyToChapter(s);

export const STORY_SEED_MAP: Record<string, StorySeed> = {};
for (const s of STORY_SEEDS) STORY_SEED_MAP[s.id] = s;

/** Main 4 chapters + all generated story chapters. */
export const ALL_CHAPTERS: Record<string, ChapterDef> = {
  ...CHAPTERS,
  ...STORY_CHAPTERS,
};

export const ALL_CHAPTER_ORDER: string[] = [
  ...CHAPTER_ORDER,
  ...STORY_ORDER,
];

export function getChapterDef(id: string): ChapterDef | undefined {
  return ALL_CHAPTERS[id];
}

export function isStoryChapter(id: string): boolean {
  return id in STORY_CHAPTERS;
}

export function storySeedById(id: string): StorySeed | undefined {
  return STORY_SEED_MAP[id];
}

export function storyEncountersLabel(s: StorySeed, lang: Language): string {
  return s.encounters
    .map((e) => `${e.count}× ${enemyName(e.enemyId, lang)}`)
    .join(" · ");
}

/* ------------------------------------------------------------------ */
/*  REGIONS & ACHIEVEMENTS (re-exported from data modules)             */
/* ------------------------------------------------------------------ */

export { REGIONS, REGION_ORDER, regionName } from "./data/regions";
export { ACHIEVEMENTS, achievementById } from "./data/achievements";
export type { AchievementDef, AchievementMetric, RegionDef, RegionLandmark } from "./data/types";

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
  return Math.floor(12 * Math.pow(1.235, level - 1));
}
