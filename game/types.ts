export type Language = "en" | "tl";

export type Phase =
  | "title"
  | "playing"
  | "levelup"
  | "paused"
  | "gameover"
  | "victory";

export type GameMode = "story" | "endless";

export type MapId = "baryo" | "gubat";

export type CharacterId =
  | "babaylan"
  | "bagani"
  | "albularyo"
  | "mandaragat"
  | "paraluman";

export type ItemId =
  | "anting"
  | "salakot"
  | "bayong"
  | "bakya"
  | "puso"
  | "kandila";

export type WeaponId = "sibat" | "kidlat" | "alibata" | "apoy" | "kulintang";

export type PassiveId =
  | "tapang"
  | "bilis"
  | "buhay"
  | "alipato"
  | "galaw"
  | "balat"
  | "puso";

export type UpgradeId = WeaponId | PassiveId;

export type EnemyId =
  | "tiyanak"
  | "sigbin"
  | "manananggal"
  | "tikbalang"
  | "kapre"
  | "duwende"
  | "nuno"
  | "aswang"
  | "mangkukulam"
  | "haring_tikbalang";

export type BossId = "kapre" | "haring_tikbalang";

export type IconKey = WeaponId | PassiveId;

/* ---- Equipment ---- */

export type GearSlot = "weapon" | "armor" | "charm";

/** 1–5 stars, 6 = Legendary */
export type GearRarity = 1 | 2 | 3 | 4 | 5 | 6;

export type GearDefId =
  | "kampilan"
  | "sibat"
  | "baluti"
  | "tapis"
  | "agimat"
  | "korona";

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
  boss: { id: BossId; hp: number; maxHp: number } | null;
  bossesLeft: number;
  reviveReady: boolean;
  mode: GameMode;
  mapId: MapId;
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
}

export interface EngineCallbacks {
  onHud: (hud: HudState) => void;
  onPhase: (phase: Phase) => void;
  onLevelUp: (choices: UpgradeChoice[], level: number) => void;
  onResult: (result: RunResult) => void;
  onVoice?: (text: string, kind: "hero" | "boss") => void;
}
