export type Language = "en" | "tl";

/** Localized text block. Tagalog is optional and falls back to English. */
export interface L {
  en: string;
  tl?: string;
}

export function loc(v: L | undefined | null, lang: Language): string {
  if (!v) return "";
  return (lang === "tl" ? v.tl : undefined) ?? v.en;
}

/** Build a localized string quickly: L(en) or L(en, tl). */
export function Lx(en: string, tl?: string): L {
  return tl ? { en, tl } : { en };
}

export type Phase =
  | "title"
  | "playing"
  | "levelup"
  | "paused"
  | "gameover"
  | "victory";

export type GameMode = "story" | "endless";

export type MapId =
  | "baryo"
  | "gubat"
  | "dagat"
  | "bundok"
  | "latian"
  | "lungsod";

export type RegionId =
  | "region1"
  | "region2"
  | "region3"
  | "region4a"
  | "mimaropa"
  | "region5"
  | "region6"
  | "region7"
  | "region8"
  | "region9"
  | "region10"
  | "region11"
  | "region12"
  | "caraga"
  | "ncr"
  | "car"
  | "barmm";

export type IslandGroup = "Luzon" | "Visayas" | "Mindanao";

/** Character, enemy, item and boss ids are open strings backed by content libraries. */
export type CharacterId = string;

export type ItemId = string;

export type WeaponId =
  | "sibat"
  | "kidlat"
  | "alibata"
  | "apoy"
  | "kulintang"
  | "kampilan"
  | "pana"
  | "kris"
  | "batingaw"
  | "yelo";

export type PassiveId =
  | "tapang"
  | "bilis"
  | "buhay"
  | "alipato"
  | "galaw"
  | "balat"
  | "puso"
  | "kritiko"
  | "sipsip"
  | "lawak";

export type UpgradeId = WeaponId | PassiveId;

export type EnemyId = string;

/** Any enemy can be a boss; only "kapre" and "haring_tikbalang" have recorded voice clips. */
export type BossId = string;

export type IconKey = WeaponId | PassiveId;

/* ---- Equipment ---- */

export type GearSlot = "weapon" | "armor" | "charm";

/** 1–5 stars, 6 = Legendary */
export type GearRarity = 1 | 2 | 3 | 4 | 5 | 6;

export type GearDefId = string;

export interface GearInstance {
  id: string;
  defId: GearDefId;
  rarity: GearRarity;
}

/** Raw percentage/flat modifiers stored on gear definitions */
export interface GearStatMods {
  damagePct?: number;
  hpFlat?: number;
  speedPct?: number;
  cdrPct?: number;
  resistPct?: number;
  pickupPct?: number;
  xpPct?: number;
  regenFlat?: number;
  critPct?: number;
  lifestealPct?: number;
}

/** Final multipliers/bonuses applied to a hero at the start of a run */
export interface HeroBonuses {
  damageMul: number;
  hpBonus: number;
  speedMul: number;
  cdMul: number;
  dmgTakenMul: number;
  pickupMul: number;
  xpMul: number;
  regen: number;
  /** Crit chance 0..1 */
  critChance?: number;
  /** Crit damage multiplier (1.75 = +75%) */
  critMul?: number;
  /** Fraction of damage dealt returned as HP (0..0.3) */
  lifesteal?: number;
  /** Fraction of melee hit damage reflected to attacker (0..1) */
  thorns?: number;
  /** Multiplier on active-skill recharge speed */
  activeRate?: number;
  /** Multiplier on ultimate charge speed */
  ultRate?: number;
  /** Multiplier on gold earned */
  goldMul?: number;
  /** Multiplier on area / aura sizes */
  areaMul?: number;
}

export type HeroVoiceKey = "start" | "levelup" | "boss" | "victory" | "defeat";

export interface WeaponLevelStats {
  cd: number;
  dmg: number;
  count?: number;
  pierce?: number;
  chains?: number;
  glyphs?: number;
  radius?: number;
  speed?: number;
  knockback?: number;
  stun?: number;
  slow?: number;
  arc?: number;
}

export interface UpgradeChoice {
  id: UpgradeId;
  kind: "weapon" | "passive";
  name: string;
  tagline: string;
  desc: string;
  icon: IconKey;
  art: string;
  currentLevel: number;
  nextLevel: number;
  maxLevel: number;
  isNew: boolean;
}

export interface HudWeapon {
  id: WeaponId;
  level: number;
}

export interface HudState {
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpNext: number;
  time: number;
  kills: number;
  weapons: HudWeapon[];
  boss: { id: BossId; name?: string; hp: number; maxHp: number } | null;
  bossesLeft: number;
  reviveReady: boolean;
  mode: GameMode;
  mapId: MapId;
  /** Dodge stamina 0..100 */
  stamina?: number;
  /** Active skill cooldown remaining (s) and total (s) */
  activeCd?: number;
  activeMax?: number;
  /** Ultimate charge 0..1 */
  ultCharge?: number;
  /** Active shield HP (from skills / items) */
  shield?: number;
  /** Enemies defeated this run, by enemy id */
  enemyKills?: Record<string, number>;
}

export interface RunConfig {
  mode: GameMode;
  mapId: MapId;
  characterId: CharacterId;
  chapterId?: string;
  language: Language;
  relics: ItemId[];
  bonuses?: HeroBonuses;
  heroLevel?: number;
  itemLevels?: Record<string, number>;
  weaponMastery?: Record<string, number>;
}

export interface RunResult {
  victory: boolean;
  mode: GameMode;
  mapId: MapId;
  characterId: CharacterId;
  chapterId?: string;
  time: number;
  level: number;
  kills: number;
  damageDealt: number;
  weapons: { id: WeaponId; level: number }[];
  revived: boolean;
  /** Kills by enemy id — feeds bestiary discovery & achievements */
  enemyKills?: Record<string, number>;
  /** Boss enemy ids defeated during the run */
  bossesDefeated?: string[];
  /** Highest crit dealt */
  topHit?: number;
  /** Gold collected from loot drops in-run */
  goldCollected?: number;
  /** Region of the story (if any) */
  regionId?: RegionId;
}

export interface RunRewards {
  baseGold: number;
  bonusGold: number;
  duplicateGold: number;
  totalGold: number;
  itemDrop?: ItemId;
  gearDrop?: GearInstance;
  unlockedCharacter?: CharacterId;
  chapterFirstClear: boolean;
  nextChapterId?: string;
  /** Newly unlocked regions this run */
  discoveredRegions?: RegionId[];
  /** Newly seen enemies this run */
  newEnemies?: string[];
  /** Achievements newly completed (unclaimed) */
  newAchievements?: string[];
  /** Achievement reward gold automatically granted */
  achievementGold?: number;
  /** Gold picked up from loot coins during the run */
  lootGold?: number;
}

export interface EngineCallbacks {
  onHud: (hud: HudState) => void;
  onPhase: (phase: Phase) => void;
  onLevelUp: (choices: UpgradeChoice[], level: number, locked?: UpgradeChoice[]) => void;
  onResult: (result: RunResult) => void;
  onVoice?: (text: string, kind: "hero" | "boss") => void;
}
