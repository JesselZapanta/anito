import type {
  GearRarity,
  IslandGroup,
  L,
  MapId,
  RegionId,
  WeaponId,
} from "../types";

/* ------------------------------------------------------------------ */
/*  ENEMIES                                                            */
/* ------------------------------------------------------------------ */

export type EnemyClass =
  | "common"
  | "elite"
  | "ambush"
  | "ranged"
  | "flying"
  | "boss"
  | "legendary";

/** AI behaviour family implemented by the engine. */
export type EnemyArch =
  | "chaser"
  | "swarmer"
  | "dasher"
  | "charger"
  | "shooter"
  | "caster"
  | "summoner"
  | "tank"
  | "ambusher"
  | "flier"
  | "orbiter"
  | "boss";

export type EnemyBody =
  | "humanoid"
  | "beast"
  | "flying"
  | "serpent"
  | "giant"
  | "spirit"
  | "object"
  | "plant"
  | "aquatic"
  | "hybrid";

/** Visual recipe used by both the canvas sprite renderer and codex portraits. */
export interface EnemyVisual {
  body: EnemyBody;
  /** Main body colour (hex) */
  primary: string;
  /** Secondary / underside colour (hex) */
  secondary: string;
  /** Glow / eye / accent colour (hex) */
  accent: string;
  /** Visual scale, 0.7–2.2 (default 1) */
  size?: number;
  eyes?: number;
  horns?: boolean;
  wings?: boolean;
  tail?: boolean;
  halo?: boolean;
  flames?: boolean;
  aura?: boolean;
  fangs?: boolean;
  cloak?: boolean;
  crown?: boolean;
  bones?: boolean;
  shell?: boolean;
  mask?: boolean;
  orb?: boolean;
  smoke?: boolean;
}

export interface EnemySeed {
  id: string;
  nameL: L;
  altNames?: string[];
  regionId: RegionId;
  culturalGroup: string;
  classification: EnemyClass;
  arch: EnemyArch;
  visual: EnemyVisual;
  /** Folklore background & description (cultural, careful, hedged where traditions vary). */
  loreL: L;
  /** Attack patterns (short phrases). */
  attacksL: L[];
  /** Special abilities (short phrases). */
  abilitiesL: L[];
  /** AI behaviour summary shown in the codex. */
  aiL: L;
  difficulty: 1 | 2 | 3 | 4 | 5;
  hp: number;
  dmg: number;
  speed: number;
  r: number;
  xp: number;
  loot: {
    goldChance?: number;
    itemChance?: number;
    gearChance?: number;
    noteL?: L;
  };
  /** Spawn conditions (biome / time / event). */
  spawnL: L;
  sources?: string[];
  boss?: boolean;
}

/* ------------------------------------------------------------------ */
/*  CHARACTERS                                                         */
/* ------------------------------------------------------------------ */

export type ActiveSkillKind =
  | "nova"
  | "dash"
  | "heal"
  | "volley"
  | "chain"
  | "summon"
  | "slow"
  | "shield";

export type UltimateSkillKind =
  | "storm"
  | "cataclysm"
  | "avatar"
  | "soulPack"
  | "blackhole"
  | "sunburst";

export interface SkillSeed {
  nameL: L;
  descL: L;
  kind: string;
  /** Damage / heal multiplier (1 = 100% of hero damage as base) */
  power: number;
  /** Cooldown seconds for active skills, charge seconds for ultimates */
  cooldown: number;
}

export interface CharacterSeed {
  id: string;
  nameL: L;
  titleL: L;
  descL: L;
  backgroundL: L;
  regionId: RegionId;
  culturalGroup: string;
  archetype: string;
  passiveNameL: L;
  perkL: L;
  attackNameL: L;
  active: SkillSeed;
  ultimate: SkillSeed;
  strengthsL: L;
  weaknessesL: L;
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
  /** Visual recipe for the in-game procedural hero body */
  look: {
    primary: string;
    secondary: string;
    accent: string;
    /** hood | salakot | crown | bandana | horned | bun | helmet | topknot | veil | hat */
    head: string;
    /** staff | spear | blade | bow | fan | shield | lantern | drum | book | axe */
    weapon: string;
    /** skirt | pants | robe | armor */
    garb?: string;
  };
  /** Battle barks shown as subtitles (5 per hero). */
  voice: {
    start: L;
    levelup: L;
    boss: L;
    victory: L;
    defeat: L;
  };
  sources?: string[];
}

/* ------------------------------------------------------------------ */
/*  ITEMS / RELICS                                                     */
/* ------------------------------------------------------------------ */

export type ItemSlot = "talisman" | "weapon" | "charm" | "herb";

export type ItemRarity = 1 | 2 | 3 | 4 | 5;

export type ItemTrigger =
  | "none"
  | "revive"
  | "novaOnHurt"
  | "healOnKill"
  | "shieldStart"
  | "slowAura"
  | "ultBurst"
  | "goldRush";

export interface ItemMods {
  damagePct?: number;
  hpFlat?: number;
  speedPct?: number;
  cdrPct?: number;
  resistPct?: number;
  pickupPct?: number;
  xpPct?: number;
  regenFlat?: number;
  critPct?: number;
  critDmgPct?: number;
  lifestealPct?: number;
  thornsPct?: number;
  activeCdPct?: number;
  ultChargePct?: number;
  goldPct?: number;
  areaPct?: number;
}

export interface ItemSeed {
  id: string;
  nameL: L;
  descL: L;
  loreL: L;
  art: string;
  cost: number;
  slot: ItemSlot;
  rarity: ItemRarity;
  effect: ItemMods & { revive?: boolean };
  /** Passive effect description (most items only have stat bonuses) */
  passiveL?: L;
  /** Active / triggered effect description */
  activeL?: L;
  trigger?: ItemTrigger;
  triggerPower?: number;
  /** Set id for combination bonuses */
  setId?: string;
  regionId?: RegionId;
  sources?: string[];
}

export interface ItemSetDef {
  id: string;
  nameL: L;
  pieceIds: string[];
  bonusL: L;
  effect: ItemMods;
}

/* ------------------------------------------------------------------ */
/*  STORIES                                                            */
/* ------------------------------------------------------------------ */

export interface StoryEncounter {
  enemyId: string;
  count: number;
  /** "pack" | "ring" = formation */
  kind?: "pack" | "ring";
  /** Optional label shown in the pre-run briefing */
  labelL?: L;
}

export interface StorySeed {
  id: string;
  index: number;
  /** Act number 1–6 */
  act: number;
  actTitleL: L;
  titleL: L;
  regionId: RegionId;
  culturalGroup: string;
  /** 1 = Liwayway (easy) … 5 = Hatinggabi (nightmare) */
  difficulty: 1 | 2 | 3 | 4 | 5;
  mapId: MapId;
  bossId: string;
  /** Target run length in seconds before the boss arrives */
  duration: number;
  introL: L;
  narrativeL: L;
  threatL: L;
  charactersL: L;
  locationL: L;
  objectivesL: L[];
  encounters: StoryEncounter[];
  rewards: {
    gold: number;
    itemId?: string;
    gearRarity?: GearRarity;
    characterId?: string;
  };
  endingL: L;
  /** Folklore references & source notes (real works only, no page numbers invented) */
  references: string[];
  requires?: string;
  /** Optional hero for the story's epigraph */
  heroLineL?: L;
}

/* ------------------------------------------------------------------ */
/*  REGIONS                                                            */
/* ------------------------------------------------------------------ */

export interface RegionLandmark {
  nameL: L;
  descL: L;
  /** x, y in the 1000x1700 map viewBox */
  x: number;
  y: number;
}

export interface RegionDef {
  id: RegionId;
  nameL: L;
  islandGroup: IslandGroup;
  culturalGroups: string[];
  blurbL: L;
  folkloreL: L;
  theme: MapId;
  color: string;
  label: string;
  landmarks: RegionLandmark[];
  sources: string[];
}

/* ------------------------------------------------------------------ */
/*  ACHIEVEMENTS                                                       */
/* ------------------------------------------------------------------ */

export type AchievementMetric =
  | "runs"
  | "wins"
  | "kills"
  | "bossesKilled"
  | "storiesCleared"
  | "regionsDiscovered"
  | "enemiesSeen"
  | "itemsOwned"
  | "itemsEquipped"
  | "heroesUnlocked"
  | "heroesMaxed"
  | "gearForged"
  | "goldEarned"
  | "topTime"
  | "endlessTime"
  | "levelReached"
  | "topHit";

export interface AchievementDef {
  id: string;
  nameL: L;
  descL: L;
  category: "combat" | "story" | "exploration" | "collection" | "mastery";
  metric: AchievementMetric;
  goal: number;
  rewardGold: number;
}

/** Helper to shrink a StorySeed when writing large libraries. */
export function story(
  s: Omit<StorySeed, "rewards"> & { rewards?: StorySeed["rewards"] },
): StorySeed {
  return {
    ...s,
    rewards: s.rewards ?? { gold: 40 + s.difficulty * 35 },
  };
}

export function reg(regionId: RegionId, id: string, nameL: L): Pick<EnemySeed, "regionId" | "nameL"> {
  return { regionId, nameL };
}

export type { GearRarity, IslandGroup, MapId, RegionId };
