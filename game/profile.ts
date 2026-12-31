import {
  ACHIEVEMENTS,
  ALL_CHAPTERS,
  CHAPTERS,
  CHAPTER_ORDER,
  CHARACTERS,
  CHARACTER_ORDER,
  ENEMIES,
  GEARS,
  GEAR_FORGE_COST,
  GEAR_ORDER,
  GEAR_SLOT_ORDER,
  ITEMS,
  ITEM_ORDER,
  ITEM_SETS,
  ITEM_SLOT_ORDER,
  MAX_HERO_LEVEL,
  RARITY_SELL,
  RARITY_WEIGHTS,
  REGIONS,
  STORY_ORDER,
  WEAPON_ORDER,
  getChapterDef,
  heroLevelBonuses,
  heroUpgradeCost,
  gearMods,
  isStoryChapter,
  itemUpgradeCost,
  scaleItemMods,
} from "./content";
import type {
  AchievementDef,
  AchievementMetric,
  ItemMods,
  ItemSlot,
} from "./data/types";
import {
  PROFILE_FRAMES,
  PROFILE_MILESTONES,
  type ProfileFrameDef,
  type ProfileMilestoneDef,
  type ProfileMilestoneMetric,
} from "./data/profile";
import type {
  CharacterId,
  EnemyId,
  GearDefId,
  GearInstance,
  GearRarity,
  GearSlot,
  HeroBonuses,
  ItemId,
  Language,
  MapId,
  RegionId,
  RunResult,
  RunRewards,
  WeaponId,
} from "./types";

export const PROFILE_KEY = "anito-profile-v2";
/** Rolling backup written after every save — used to recover corrupted saves. */
export const PROFILE_BACKUP_KEY = "anito-profile-v2-backup";
const REGION_KEYS: Record<string, RegionId> = Object.fromEntries(
  Object.keys(REGIONS).map((k) => [k, k as RegionId]),
);
const LEGACY_KEY = "anito-gabi-ng-aswang-v1";
export const PROFILE_VERSION = 5;

export const WEAPON_MAX_LEVEL = 10;
export const WEAPON_MASTERY_STEP = 0.06; // +6% weapon damage per mastery level

export const DEFAULT_MUSIC_VOLUME = 70;
export const DEFAULT_SFX_VOLUME = 85;
export type EffectsQuality = "high" | "low";

export interface ProfileStats {
  totalKills: number;
  bossesKilled: number;
  gearForged: number;
  goldEarned: number;
  topHit: number;
  bestEndlessTime: number;
  maxLevel: number;
  /** Total seconds spent in runs (added on every recorded run). */
  totalPlaytime: number;
}

export type ProfileFrameId = (typeof PROFILE_FRAMES)[number]["id"];

export interface Profile {
  version: 5;
  language: Language;
  muted: boolean;
  /** Player-chosen call sign, stored on this device only. */
  playerName: string;
  /** The hero used for every run (Story, Endless, Map) — chosen once, remembered. */
  activeCharacter: CharacterId;
  /** Portrait shown on the player's profile card (any unlocked hero). */
  avatarCharacter: CharacterId;
  /** Cosmetic frame id (see PROFILE_FRAMES), unlocked by account level. */
  profileFrame: string;
  /** Up to three claimed achievements pinned to the profile card. */
  showcaseAchievements: string[];
  /** Audio levels 0–100 (independent of the global mute toggle). */
  musicVolume: number;
  sfxVolume: number;
  /** Visual effects quality: "low" trims particles & screen shake for weaker devices. */
  quality: EffectsQuality;
  /** How many runs were played with each hero (for the favourite hero stat). */
  characterRuns: Partial<Record<CharacterId, number>>;
  gold: number;
  /** Every relic / item the player owns (collection). */
  ownedItems: ItemId[];
  /** Equipped item per slot (4 slots). */
  loadout: Partial<Record<ItemSlot, ItemId>>;
  /** Upgrade level (1–5) per owned item. */
  itemLevels: Partial<Record<ItemId, number>>;
  unlockedCharacters: CharacterId[];
  completedChapters: string[];
  bestTimes: Record<string, number>;
  totalRuns: number;
  totalWins: number;
  heroLevels: Partial<Record<CharacterId, number>>;
  /** Permanent weapon mastery levels (1–10). */
  weaponMastery: Partial<Record<WeaponId, number>>;
  gear: GearInstance[];
  equipped: Partial<Record<CharacterId, Partial<Record<GearSlot, string>>>>;
  nextGearId: number;
  /** Exploration: regions whose story has been completed (or discovered). */
  discoveredRegions: RegionId[];
  /** Bestiary: every enemy the player has encountered. */
  seenEnemies: EnemyId[];
  /** Achievements that have been completed/claimed (rewards auto-granted). */
  claimedAchievements: string[];
  stats: ProfileStats;
}

export const MAX_PLAYER_NAME = 20;

/** Trim, collapse whitespace, strip control characters and cap the length. */
export function sanitizePlayerName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_PLAYER_NAME);
}

export const DEFAULT_STATS: ProfileStats = {
  totalKills: 0,
  bossesKilled: 0,
  gearForged: 0,
  goldEarned: 0,
  topHit: 0,
  bestEndlessTime: 0,
  maxLevel: 1,
  totalPlaytime: 0,
};

export const DEFAULT_PROFILE: Profile = {
  version: 5,
  language: "en",
  muted: false,
  playerName: "",
  activeCharacter: "babaylan",
  avatarCharacter: "babaylan",
  profileFrame: "habing_daan",
  showcaseAchievements: [],
  musicVolume: DEFAULT_MUSIC_VOLUME,
  sfxVolume: DEFAULT_SFX_VOLUME,
  quality: "high",
  characterRuns: {},
  gold: 0,
  ownedItems: [],
  loadout: {},
  itemLevels: {},
  unlockedCharacters: ["babaylan"],
  completedChapters: [],
  bestTimes: {},
  totalRuns: 0,
  totalWins: 0,
  heroLevels: {},
  weaponMastery: {},
  gear: [],
  equipped: {},
  nextGearId: 1,
  discoveredRegions: [],
  seenEnemies: [],
  claimedAchievements: [],
  stats: { ...DEFAULT_STATS },
};

let cache: Profile | null = null;
const listeners = new Set<() => void>();

export function neutralBonuses(): HeroBonuses {
  return {
    damageMul: 1,
    hpBonus: 0,
    speedMul: 1,
    cdMul: 1,
    dmgTakenMul: 1,
    pickupMul: 1,
    xpMul: 1,
    regen: 0,
    critChance: 0,
    critMul: 1.75,
    lifesteal: 0,
    thorns: 0,
    activeRate: 1,
    ultRate: 1,
    goldMul: 1,
    areaMul: 1,
  };
}

function readLegacy(): Partial<Profile> | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const old = JSON.parse(raw) as {
      bestTime?: number;
      runs?: number;
      wins?: number;
    };
    const bestTimes: Record<string, number> = {};
    if (old.bestTime && old.bestTime > 0) {
      bestTimes["endless:baryo"] = old.bestTime;
    }
    return {
      bestTimes,
      totalRuns: Number(old.runs) || 0,
      totalWins: Number(old.wins) || 0,
    };
  } catch {
    return null;
  }
}

function sanitizeGear(raw: unknown): GearInstance[] {
  if (!Array.isArray(raw)) return [];
  const out: GearInstance[] = [];
  for (const g of raw) {
    if (!g || typeof g !== "object") continue;
    const r = g as Partial<GearInstance>;
    if (
      typeof r.id === "string" &&
      typeof r.defId === "string" &&
      r.defId in GEARS &&
      typeof r.rarity === "number" &&
      r.rarity >= 1 &&
      r.rarity <= 6
    ) {
      out.push({
        id: r.id,
        defId: r.defId as GearDefId,
        rarity: Math.round(r.rarity) as GearRarity,
      });
    }
  }
  return out;
}

function sanitizeLoadout(
  rawLoadout: unknown,
  owned: ItemId[],
  legacyEquipped?: Partial<Record<string, ItemId[]>>,
): Partial<Record<ItemSlot, ItemId>> {
  const ownedSet = new Set(owned);
  const out: Partial<Record<ItemSlot, ItemId>> = {};
  // v4 loadout: keep if valid and owned; if the same item is used in two slots keep the first.
  if (rawLoadout && typeof rawLoadout === "object") {
    const used = new Set<ItemId>();
    for (const slot of ITEM_SLOT_ORDER) {
      const id = (rawLoadout as Record<string, unknown>)[slot];
      if (typeof id === "string" && ownedSet.has(id) && ITEMS[id]?.slot === slot && !used.has(id)) {
        out[slot] = id;
        used.add(id);
      }
    }
  }
  // Auto-fill empty slots for migrated/old saves (first owned item of that slot wins).
  for (const slot of ITEM_SLOT_ORDER) {
    if (out[slot]) continue;
    const candidate = owned.find(
      (id) => ITEMS[id]?.slot === slot && !Object.values(out).includes(id),
    );
    if (candidate) out[slot] = candidate;
  }
  void legacyEquipped;
  return out;
}

function sanitizeStats(raw: Partial<ProfileStats> | undefined): ProfileStats {
  return {
    totalKills: Math.max(0, Number(raw?.totalKills) || 0),
    bossesKilled: Math.max(0, Number(raw?.bossesKilled) || 0),
    gearForged: Math.max(0, Number(raw?.gearForged) || 0),
    goldEarned: Math.max(0, Number(raw?.goldEarned) || 0),
    topHit: Math.max(0, Number(raw?.topHit) || 0),
    bestEndlessTime: Math.max(0, Number(raw?.bestEndlessTime) || 0),
    maxLevel: Math.max(1, Number(raw?.maxLevel) || 1),
    totalPlaytime: Math.max(0, Number(raw?.totalPlaytime) || 0),
  };
}

function clampVolume(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, Math.round(n)));
}

/** Validate and normalise any parsed save object (v3, v4 or v5) into a clean v5 Profile. */
function resolveProfile(p: Partial<Profile> & { version?: number }): Profile {
  const gear = sanitizeGear(p.gear);
  const ownedItems = ITEM_ORDER.filter((id) =>
    p.ownedItems?.includes(id as ItemId),
  );
  const unlockedCharacters = CHARACTER_ORDER.filter(
    (id) =>
      CHARACTERS[id]?.defaultUnlocked ||
      p.unlockedCharacters?.includes(id as CharacterId),
  );
  const unlockedSet = new Set(unlockedCharacters);
  const activeCharacter: CharacterId =
    typeof p.activeCharacter === "string" &&
    unlockedSet.has(p.activeCharacter) &&
    p.activeCharacter in CHARACTERS
      ? p.activeCharacter
      : "babaylan";
  const avatarCharacter: CharacterId =
    typeof p.avatarCharacter === "string" &&
    unlockedSet.has(p.avatarCharacter) &&
    p.avatarCharacter in CHARACTERS
      ? p.avatarCharacter
      : activeCharacter;
  const equipped: Profile["equipped"] = {};
  for (const id of CHARACTER_ORDER) {
    const eq = p.equipped?.[id];
    if (!eq) continue;
    const slots: Partial<Record<GearSlot, string>> = {};
    for (const slot of GEAR_SLOT_ORDER) {
      const gid = eq[slot];
      if (!gid) continue;
      const g = gear.find((x) => x.id === gid);
      if (g && GEARS[g.defId].slot === slot) slots[slot] = gid;
    }
    if (Object.keys(slots).length > 0) equipped[id] = slots;
  }
  const heroLevels: Profile["heroLevels"] = {};
  for (const id of CHARACTER_ORDER) {
    const lvl = Number(p.heroLevels?.[id]) || 1;
    heroLevels[id] = Math.min(MAX_HERO_LEVEL, Math.max(1, Math.floor(lvl)));
  }
  let nextGearId = Number(p.nextGearId) || 1;
  for (const g of gear) {
    const m = /^g(\d+)$/.exec(g.id);
    if (m) nextGearId = Math.max(nextGearId, Number(m[1]) + 1);
  }
  const weaponMastery: Profile["weaponMastery"] = {};
  for (const wid of WEAPON_ORDER) {
    const lv = Number(p.weaponMastery?.[wid]) || 1;
    weaponMastery[wid] = Math.min(WEAPON_MAX_LEVEL, Math.max(1, Math.floor(lv)));
  }
  const itemLevels: Profile["itemLevels"] = {};
  for (const id of ownedItems) {
    const lv = Number(p.itemLevels?.[id]) || 1;
    itemLevels[id] = Math.min(5, Math.max(1, Math.floor(lv)));
  }
  const completedChapters = Object.keys(ALL_CHAPTERS).filter(
    (id) =>
      p.completedChapters?.includes(id as string) &&
      (id in CHAPTERS || isStoryChapter(id)),
  );
  // Preserve canonical order: main chapters first, then stories.
  const completedSet = new Set(completedChapters);
  const orderedCompleted = [
    ...CHAPTER_ORDER.filter((id) => completedSet.has(id)),
    ...STORY_ORDER.filter((id) => completedSet.has(id)),
  ];
  const seenEnemies = Array.isArray(p.seenEnemies)
    ? Array.from(new Set(p.seenEnemies.filter((e): e is string => typeof e === "string")))
    : [];
  const discoveredRegions = Array.isArray(p.discoveredRegions)
    ? Array.from(
        new Set(
          p.discoveredRegions.filter(
            (r): r is RegionId => typeof r === "string" && r in REGION_KEYS,
          ),
        ),
      )
    : [];
  const claimedAchievements = Array.isArray(p.claimedAchievements)
    ? Array.from(
        new Set(
          p.claimedAchievements.filter(
            (a): a is string =>
              typeof a === "string" && ACHIEVEMENTS.some((def) => def.id === a),
          ),
        ),
      )
    : [];
  const rawBestTimes =
    p.bestTimes && typeof p.bestTimes === "object" ? p.bestTimes : {};
  const bestTimes: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawBestTimes)) {
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) bestTimes[k] = n;
  }
  const stats = sanitizeStats(p.stats);
  // Derive a sensible endless best time for saves that predate stats.
  if (!p.stats) {
    for (const [k, v] of Object.entries(bestTimes)) {
      if (k.startsWith("endless:")) stats.bestEndlessTime = Math.max(stats.bestEndlessTime, v);
    }
    stats.bossesKilled = Math.max(stats.bossesKilled, Number(p.totalWins) || 0);
  }
  const characterRuns: Profile["characterRuns"] = {};
  for (const id of CHARACTER_ORDER) {
    const runs = Number(p.characterRuns?.[id]) || 0;
    if (runs > 0) characterRuns[id] = Math.floor(runs);
  }
  const resolved: Profile = {
    ...DEFAULT_PROFILE,
    ...p,
    version: 5,
    playerName: sanitizePlayerName(p.playerName),
    activeCharacter,
    avatarCharacter,
    profileFrame: "habing_daan",
    showcaseAchievements: Array.isArray(p.showcaseAchievements)
      ? Array.from(new Set(p.showcaseAchievements.filter((a): a is string => typeof a === "string"))).slice(0, 3)
      : [],
    musicVolume: clampVolume(p.musicVolume, DEFAULT_MUSIC_VOLUME),
    sfxVolume: clampVolume(p.sfxVolume, DEFAULT_SFX_VOLUME),
    quality: p.quality === "low" ? "low" : "high",
    characterRuns,
    ownedItems,
    loadout: sanitizeLoadout(p.loadout, ownedItems),
    itemLevels,
    unlockedCharacters: CHARACTER_ORDER.filter((id) => unlockedSet.has(id)),
    completedChapters: orderedCompleted,
    bestTimes,
    totalRuns: Math.max(0, Math.floor(Number(p.totalRuns) || 0)),
    totalWins: Math.max(0, Math.floor(Number(p.totalWins) || 0)),
    heroLevels,
    weaponMastery,
    gear,
    equipped,
    nextGearId,
    discoveredRegions,
    seenEnemies,
    claimedAchievements,
    stats,
  };
  // Customizations must be valid and unlocked; sanitize the rest against the resolved profile.
  resolved.avatarCharacter =
    typeof p.avatarCharacter === "string" &&
    resolved.unlockedCharacters.includes(p.avatarCharacter as CharacterId)
      ? (p.avatarCharacter as CharacterId)
      : activeCharacter;
  const frame = PROFILE_FRAMES.find((f) => f.id === p.profileFrame);
  const levelInfo = accountLevelInfo(resolved);
  resolved.profileFrame =
    frame && frame.minLevel <= levelInfo.level ? frame.id : "habing_daan";
  resolved.showcaseAchievements = resolved.showcaseAchievements
    .filter((id) => resolved.claimedAchievements.includes(id))
    .slice(0, 3);
  return resolved;
}

function parseSave(raw: string | null): Partial<Profile> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Partial<Profile>;
  } catch {
    return null;
  }
}

function read(): Profile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  if (cache) return cache;
  let raw: string | null = null;
  let backup: string | null = null;
  try {
    raw = window.localStorage.getItem(PROFILE_KEY);
    backup = window.localStorage.getItem(PROFILE_BACKUP_KEY);
  } catch {
    return DEFAULT_PROFILE;
  }
  const primary = parseSave(raw);
  if (primary) {
    cache = resolveProfile(primary);
    return cache;
  }
  const recovered = parseSave(backup);
  if (recovered) {
    // Primary save was missing or corrupted: restore from the rolling backup.
    cache = resolveProfile(recovered);
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(cache));
    } catch {
      /* storage may be unavailable */
    }
    return cache;
  }
  if (raw === null && backup === null) {
    const legacy = readLegacy();
    cache = legacy
      ? resolveProfile({ ...DEFAULT_PROFILE, ...legacy })
      : DEFAULT_PROFILE;
  } else {
    cache = DEFAULT_PROFILE;
  }
  return cache;
}

/* ------------------------------------------------------------------ */
/*  ACHIEVEMENT EVALUATION                                             */
/* ------------------------------------------------------------------ */

export function achievementValue(metric: AchievementMetric, p: Profile): number {
  switch (metric) {
    case "runs":
      return p.totalRuns;
    case "wins":
      return p.totalWins;
    case "kills":
      return p.stats.totalKills;
    case "bossesKilled":
      return p.stats.bossesKilled;
    case "storiesCleared":
      return p.completedChapters.filter((id) => isStoryChapter(id)).length;
    case "regionsDiscovered":
      return p.discoveredRegions.length;
    case "enemiesSeen":
      return p.seenEnemies.length;
    case "itemsOwned":
      return p.ownedItems.length;
    case "itemsEquipped":
      return ITEM_SLOT_ORDER.filter((s) => Boolean(p.loadout[s])).length;
    case "heroesUnlocked":
      return p.unlockedCharacters.length;
    case "heroesMaxed":
      return CHARACTER_ORDER.filter((id) => getHeroLevel(p, id) >= MAX_HERO_LEVEL).length;
    case "gearForged":
      return p.stats.gearForged;
    case "goldEarned":
      return p.stats.goldEarned;
    case "topTime":
    case "endlessTime":
      return p.stats.bestEndlessTime;
    case "levelReached":
      return p.stats.maxLevel;
    case "topHit":
      return p.stats.topHit;
    default:
      return 0;
  }
}

export function achievementProgress(def: AchievementDef, p: Profile): { value: number; goal: number; done: boolean; claimed: boolean } {
  const value = achievementValue(def.metric, p);
  return {
    value: Math.min(value, def.goal),
    goal: def.goal,
    done: value >= def.goal,
    claimed: p.claimedAchievements.includes(def.id),
  };
}

/** Auto-complete any newly satisfied achievements, granting their gold rewards. */
function withAchievements(p: Profile): Profile {
  let cur = p;
  for (let loop = 0; loop < 8; loop++) {
    let changed = false;
    for (const a of ACHIEVEMENTS) {
      if (cur.claimedAchievements.includes(a.id)) continue;
      if (achievementValue(a.metric, cur) >= a.goal) {
        cur = {
          ...cur,
          gold: cur.gold + a.rewardGold,
          claimedAchievements: [...cur.claimedAchievements, a.id],
        };
        changed = true;
      }
    }
    if (!changed) break;
  }
  return cur;
}

function write(next: Profile) {
  const resolved = withAchievements(next);
  cache = resolved;
  try {
    const serialized = JSON.stringify(resolved);
    window.localStorage.setItem(PROFILE_KEY, serialized);
    // Keep a rolling backup so a corrupted primary save can be recovered.
    window.localStorage.setItem(PROFILE_BACKUP_KEY, serialized);
  } catch {
    /* storage may be unavailable */
  }
  for (const l of listeners) l();
}

export function getProfile(): Profile {
  return read();
}

export function getServerProfile(): Profile {
  return DEFAULT_PROFILE;
}

export function subscribeProfile(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PROFILE_KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setLanguage(language: Language) {
  const p = read();
  if (p.language === language) return;
  write({ ...p, language });
}

export function setMuted(muted: boolean) {
  const p = read();
  if (p.muted === muted) return;
  write({ ...p, muted });
}

/**
 * Save the player's name into the local profile (localStorage on this device
 * only — nothing leaves the browser). Returns the cleaned name.
 */
export function setPlayerName(name: string): string {
  const clean = sanitizePlayerName(name);
  const p = read();
  if (p.playerName !== clean) {
    write({ ...p, playerName: clean });
  }
  return clean;
}

/**
 * Choose the active hero used for every mode (Story, Endless, Map).
 * Only unlocked heroes can become active; returns false otherwise.
 */
export function setActiveCharacter(id: CharacterId): boolean {
  const p = read();
  if (!isCharacterUnlocked(id, p)) return false;
  if (p.activeCharacter === id) return true;
  write({ ...p, activeCharacter: id });
  return true;
}

/* ------------------------------------------------------------------ */
/*  PROFILE PROGRESSION, CUSTOMIZATION & SETTINGS                      */
/* ------------------------------------------------------------------ */

/** XP needed to advance from `level` to `level + 1`. */
export function xpForAccountLevel(level: number): number {
  return 150 + Math.max(0, Math.floor(level) - 1) * 100;
}

/**
 * Lifetime account XP, derived from real progress so it never drifts out of
 * sync with the save data and needs no separate bookkeeping.
 */
export function accountXp(p: Profile): number {
  const stories = p.completedChapters.filter((id) => isStoryChapter(id)).length;
  return Math.floor(
    p.stats.totalKills * 1 +
      p.stats.bossesKilled * 30 +
      p.totalWins * 40 +
      stories * 15 +
      p.discoveredRegions.length * 20 +
      p.claimedAchievements.length * 10 +
      p.stats.goldEarned * 0.02 +
      p.stats.totalPlaytime * 0.05,
  );
}

export interface AccountLevelInfo {
  level: number;
  xp: number;
  /** XP earned inside the current level. */
  into: number;
  /** XP needed to finish the current level. */
  need: number;
  /** 0..1 progress toward the next level. */
  progress: number;
  /** Total XP at which the next level is reached. */
  nextAt: number;
}

export function accountLevelInfo(p: Profile): AccountLevelInfo {
  const xp = accountXp(p);
  let level = 1;
  let into = xp;
  let need = xpForAccountLevel(1);
  while (into >= need && level < 99) {
    into -= need;
    level += 1;
    need = xpForAccountLevel(level);
  }
  return {
    level,
    xp,
    into,
    need,
    progress: Math.max(0, Math.min(1, into / need)),
    nextAt: xp + (need - into),
  };
}

/** Frames the player has unlocked at their current account level. */
export function unlockedProfileFrames(p: Profile): ProfileFrameDef[] {
  const { level } = accountLevelInfo(p);
  return PROFILE_FRAMES.filter((f) => f.minLevel <= level);
}

export function profileFrameById(id: string): ProfileFrameDef {
  return PROFILE_FRAMES.find((f) => f.id === id) ?? PROFILE_FRAMES[0];
}

/** Pick the portrait shown on the profile card (must be an unlocked hero). */
export function setAvatarCharacter(id: CharacterId): boolean {
  const p = read();
  if (!isCharacterUnlocked(id, p)) return false;
  if (p.avatarCharacter === id) return true;
  write({ ...p, avatarCharacter: id });
  return true;
}

/** Equip a cosmetic profile frame if the account level has unlocked it. */
export function setProfileFrame(id: string): boolean {
  const p = read();
  const frame = PROFILE_FRAMES.find((f) => f.id === id);
  if (!frame) return false;
  if (frame.minLevel > accountLevelInfo(p).level) return false;
  if (p.profileFrame === id) return true;
  write({ ...p, profileFrame: id });
  return true;
}

export const MAX_SHOWCASE_ACHIEVEMENTS = 3;

/**
 * Pin / unpin a claimed achievement on the profile card. Returns the new
 * pinned state, or null when the achievement is not claimed / the showcase is
 * already full.
 */
export function toggleShowcaseAchievement(id: string): boolean | null {
  const p = read();
  if (!p.claimedAchievements.includes(id)) return null;
  const pinned = p.showcaseAchievements.includes(id);
  if (pinned) {
    write({
      ...p,
      showcaseAchievements: p.showcaseAchievements.filter((a) => a !== id),
    });
    return false;
  }
  if (p.showcaseAchievements.length >= MAX_SHOWCASE_ACHIEVEMENTS) return null;
  write({ ...p, showcaseAchievements: [...p.showcaseAchievements, id] });
  return true;
}

export function setMusicVolume(volume: number): void {
  const p = read();
  const v = clampVolume(volume, DEFAULT_MUSIC_VOLUME);
  if (p.musicVolume === v) return;
  write({ ...p, musicVolume: v });
}

export function setSfxVolume(volume: number): void {
  const p = read();
  const v = clampVolume(volume, DEFAULT_SFX_VOLUME);
  if (p.sfxVolume === v) return;
  write({ ...p, sfxVolume: v });
}

export function setQuality(quality: EffectsQuality): void {
  const p = read();
  const q: EffectsQuality = quality === "low" ? "low" : "high";
  if (p.quality === q) return;
  write({ ...p, quality: q });
}

/** The hero played most often (ties / no runs fall back to the active hero). */
export function favoriteCharacter(p: Profile): CharacterId {
  let best: CharacterId = p.activeCharacter;
  let bestRuns = 0;
  for (const id of CHARACTER_ORDER) {
    const runs = p.characterRuns[id] ?? 0;
    if (runs > bestRuns) {
      best = id;
      bestRuns = runs;
    }
  }
  return best;
}

export function profileMilestoneValue(
  metric: ProfileMilestoneMetric,
  p: Profile,
): number {
  switch (metric) {
    case "level":
      return accountLevelInfo(p).level;
    case "wins":
      return p.totalWins;
    case "stories":
      return p.completedChapters.filter((id) => isStoryChapter(id)).length;
    case "regions":
      return p.discoveredRegions.length;
    case "enemiesSeen":
      return p.seenEnemies.length;
    case "bosses":
      return p.stats.bossesKilled;
    case "achievements":
      return p.claimedAchievements.length;
    case "endlessTime":
      return p.stats.bestEndlessTime;
    case "heroes":
      return p.unlockedCharacters.length;
    case "items":
      return p.ownedItems.length;
    default:
      return 0;
  }
}

export function profileMilestones(
  p: Profile,
): { def: ProfileMilestoneDef; value: number; done: boolean }[] {
  return PROFILE_MILESTONES.map((def) => {
    const value = profileMilestoneValue(def.metric, p);
    return { def, value: Math.min(value, def.goal), done: value >= def.goal };
  });
}

/* ------------------------------------------------------------------ */
/*  SAVE MANAGEMENT: EXPORT / IMPORT / RESET / RECOVERY                */
/* ------------------------------------------------------------------ */

/** Serialize the current profile for backup or moving to another device. */
export function exportProfile(): string {
  return JSON.stringify(read());
}

/** Import a previously exported save. Invalid payloads are rejected untouched. */
export function importProfile(raw: string): { ok: boolean; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "invalid-json" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "invalid-format" };
  }
  const obj = parsed as Record<string, unknown>;
  const looksLikeSave = ["gold", "totalRuns", "playerName", "version", "ownedItems"].some(
    (k) => k in obj,
  );
  if (!looksLikeSave) return { ok: false, error: "not-a-save" };
  const resolved = resolveProfile(obj as Partial<Profile>);
  write(resolved);
  return { ok: true };
}

/** Wipe all local progress (primary + backup) and return to a fresh profile. */
export function resetProfile(): void {
  cache = { ...DEFAULT_PROFILE, stats: { ...DEFAULT_STATS } };
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(PROFILE_BACKUP_KEY);
    window.localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* storage may be unavailable */
  }
  for (const l of listeners) l();
}

/** True when the browser allows persistence (localStorage usable). */
export function canPersistLocally(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const probe = "__anito_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/*  UNLOCK HELPERS                                                     */
/* ------------------------------------------------------------------ */

export function isCharacterUnlocked(id: CharacterId, p: Profile): boolean {
  return CHARACTERS[id]?.defaultUnlocked || p.unlockedCharacters.includes(id);
}

export function isChapterUnlocked(id: string, p: Profile): boolean {
  const ch = getChapterDef(id);
  if (!ch) return false;
  if (!ch.requires) return true;
  return p.completedChapters.includes(ch.requires);
}

export function isMapUnlocked(id: MapId, p: Profile): boolean {
  const done = (cid: string) => p.completedChapters.includes(cid);
  switch (id) {
    case "baryo":
      return true;
    case "gubat":
      return done("ch1");
    case "dagat":
      return done("ch2");
    case "bundok":
      return done("ch3");
    case "latian":
      return done("ch4");
    case "lungsod":
      return done("ch3") || p.completedChapters.some((c) => isStoryChapter(c));
    default:
      return false;
  }
}

export function mapUnlockHint(id: MapId): string {
  switch (id) {
    case "gubat":
      return "ch1";
    case "dagat":
      return "ch2";
    case "bundok":
      return "ch3";
    case "latian":
      return "ch4";
    case "lungsod":
      return "story";
    default:
      return "";
  }
}

export function bestKeyForStory(chapterId: string): string {
  return `story:${chapterId}`;
}
export function bestKeyForEndless(mapId: MapId): string {
  return `endless:${mapId}`;
}

export function getHeroLevel(p: Profile, id: CharacterId): number {
  return p.heroLevels[id] ?? 1;
}

export function getWeaponMastery(p: Profile, id: WeaponId): number {
  return Math.min(WEAPON_MAX_LEVEL, Math.max(1, p.weaponMastery[id] ?? 1));
}

export function weaponUpgradeCost(level: number): number {
  return Math.round((80 + level * 45) / 5) * 5;
}

export function upgradeWeapon(id: WeaponId): boolean {
  const p = read();
  const level = getWeaponMastery(p, id);
  if (level >= WEAPON_MAX_LEVEL) return false;
  const cost = weaponUpgradeCost(level);
  if (p.gold < cost) return false;
  write({
    ...p,
    gold: p.gold - cost,
    weaponMastery: { ...p.weaponMastery, [id]: level + 1 },
  });
  return true;
}

/** Damage multiplier from permanent weapon mastery. */
export function weaponMasteryMul(p: Profile, id: WeaponId): number {
  return 1 + (getWeaponMastery(p, id) - 1) * WEAPON_MASTERY_STEP;
}

/* ------------------------------------------------------------------ */
/*  EQUIPMENT MATH                                                     */
/* ------------------------------------------------------------------ */

/** Apply a gear instance's scaled modifiers into an output bonus bag */
function applyGear(inst: GearInstance, out: HeroBonuses) {
  const m = gearMods(inst);
  if (m.damagePct) out.damageMul *= 1 + m.damagePct / 100;
  if (m.hpFlat) out.hpBonus += m.hpFlat;
  if (m.speedPct) out.speedMul *= 1 + m.speedPct / 100;
  if (m.cdrPct) out.cdMul *= 1 / (1 + m.cdrPct / 100);
  if (m.resistPct) out.dmgTakenMul *= Math.max(0.45, 1 - m.resistPct / 100);
  if (m.pickupPct) out.pickupMul *= 1 + m.pickupPct / 100;
  if (m.xpPct) out.xpMul *= 1 + m.xpPct / 100;
  if (m.regenFlat) out.regen += m.regenFlat;
  if (m.critPct) out.critChance = (out.critChance ?? 0) + m.critPct / 100;
  if (m.lifestealPct) out.lifesteal = (out.lifesteal ?? 0) + m.lifestealPct / 100;
}

export function applyItemMods(mods: ItemMods, out: HeroBonuses) {
  if (mods.damagePct) out.damageMul *= 1 + mods.damagePct / 100;
  if (mods.hpFlat) out.hpBonus += mods.hpFlat;
  if (mods.speedPct) out.speedMul *= 1 + mods.speedPct / 100;
  if (mods.cdrPct) out.cdMul *= 1 / (1 + mods.cdrPct / 100);
  if (mods.resistPct) out.dmgTakenMul *= Math.max(0.45, 1 - mods.resistPct / 100);
  if (mods.pickupPct) out.pickupMul *= 1 + mods.pickupPct / 100;
  if (mods.xpPct) out.xpMul *= 1 + mods.xpPct / 100;
  if (mods.regenFlat) out.regen += mods.regenFlat;
  if (mods.critPct) out.critChance = (out.critChance ?? 0) + mods.critPct / 100;
  if (mods.critDmgPct) out.critMul = (out.critMul ?? 1.75) + mods.critDmgPct / 100;
  if (mods.lifestealPct) out.lifesteal = (out.lifesteal ?? 0) + mods.lifestealPct / 100;
  if (mods.thornsPct) out.thorns = (out.thorns ?? 0) + mods.thornsPct / 100;
  if (mods.activeCdPct) out.activeRate = (out.activeRate ?? 1) * (1 + mods.activeCdPct / 100);
  if (mods.ultChargePct) out.ultRate = (out.ultRate ?? 1) * (1 + mods.ultChargePct / 100);
  if (mods.goldPct) out.goldMul = (out.goldMul ?? 1) * (1 + mods.goldPct / 100);
  if (mods.areaPct) out.areaMul = (out.areaMul ?? 1) * (1 + mods.areaPct / 100);
}

function multiplyBonuses(base: HeroBonuses, extra: HeroBonuses): HeroBonuses {
  return {
    damageMul: base.damageMul * extra.damageMul,
    hpBonus: base.hpBonus + extra.hpBonus,
    speedMul: base.speedMul * extra.speedMul,
    cdMul: base.cdMul * extra.cdMul,
    dmgTakenMul: base.dmgTakenMul * extra.dmgTakenMul,
    pickupMul: base.pickupMul * extra.pickupMul,
    xpMul: base.xpMul * extra.xpMul,
    regen: base.regen + extra.regen,
    critChance: (base.critChance ?? 0) + (extra.critChance ?? 0),
    critMul: (base.critMul ?? 1.75) + ((extra.critMul ?? 1.75) - 1.75),
    lifesteal: (base.lifesteal ?? 0) + (extra.lifesteal ?? 0),
    thorns: (base.thorns ?? 0) + (extra.thorns ?? 0),
    activeRate: (base.activeRate ?? 1) * (extra.activeRate ?? 1),
    ultRate: (base.ultRate ?? 1) * (extra.ultRate ?? 1),
    goldMul: (base.goldMul ?? 1) * (extra.goldMul ?? 1),
    areaMul: (base.areaMul ?? 1) * (extra.areaMul ?? 1),
  };
}

export function equippedGearForSlot(
  p: Profile,
  charId: CharacterId,
  slot: GearSlot,
): GearInstance | undefined {
  const gid = p.equipped[charId]?.[slot];
  if (!gid) return undefined;
  return p.gear.find((g) => g.id === gid);
}

/** Item ids currently equipped in the loadout (in slot order). */
export function loadoutItemIds(p: Profile): ItemId[] {
  const ids: ItemId[] = [];
  for (const slot of ITEM_SLOT_ORDER) {
    const id = p.loadout[slot];
    if (id && p.ownedItems.includes(id)) ids.push(id);
  }
  return ids;
}

/** Active set bonuses given the current loadout. */
export function activeItemSets(p: Profile): { set: (typeof ITEM_SETS)[number]; equippedCount: number }[] {
  const worn = new Set(loadoutItemIds(p));
  const out: { set: (typeof ITEM_SETS)[number]; equippedCount: number }[] = [];
  for (const set of ITEM_SETS) {
    const count = set.pieceIds.filter((id) => worn.has(id)).length;
    if (count >= 2 || (set.pieceIds.length === 1 && count === 1)) {
      out.push({ set, equippedCount: count });
    }
  }
  return out;
}

/** Combined level + equipment + loadout item + set bonuses (no base character or relics). */
export function getHeroBonuses(
  charId: CharacterId,
  p: Profile,
): HeroBonuses {
  let out = heroLevelBonuses(getHeroLevel(p, charId));
  out = multiplyBonuses(out, neutralBonuses());
  for (const slot of GEAR_SLOT_ORDER) {
    const g = equippedGearForSlot(p, charId, slot);
    if (!g) continue;
    const extra = neutralBonuses();
    applyGear(g, extra);
    out = multiplyBonuses(out, extra);
  }
  for (const id of loadoutItemIds(p)) {
    const def = ITEMS[id];
    if (!def) continue;
    const lv = p.itemLevels[id] ?? 1;
    const extra = neutralBonuses();
    applyItemMods(scaleItemMods(def.effect, lv), extra);
    out = multiplyBonuses(out, extra);
  }
  for (const { set } of activeItemSets(p)) {
    const extra = neutralBonuses();
    applyItemMods(set.effect, extra);
    out = multiplyBonuses(out, extra);
  }
  return out;
}

export function isGearEquipped(p: Profile, gearId: string): boolean {
  for (const id of CHARACTER_ORDER) {
    const eq = p.equipped[id];
    if (!eq) continue;
    for (const slot of GEAR_SLOT_ORDER) {
      if (eq[slot] === gearId) return true;
    }
  }
  return false;
}

export function equippedBy(p: Profile, gearId: string): CharacterId | undefined {
  for (const id of CHARACTER_ORDER) {
    const eq = p.equipped[id];
    if (!eq) continue;
    for (const slot of GEAR_SLOT_ORDER) {
      if (eq[slot] === gearId) return id;
    }
  }
  return undefined;
}

export function equipGear(charId: CharacterId, gearId: string): boolean {
  const p = read();
  const g = p.gear.find((x) => x.id === gearId);
  if (!g) return false;
  const slot = GEARS[g.defId].slot;
  const equipped = {
    ...p.equipped,
    [charId]: { ...(p.equipped[charId] ?? {}), [slot]: gearId },
  };
  write({ ...p, equipped });
  return true;
}

export function unequipGear(charId: CharacterId, slot: GearSlot): boolean {
  const p = read();
  const eq = p.equipped[charId];
  if (!eq || !eq[slot]) return false;
  const nextSlots = { ...eq };
  delete nextSlots[slot];
  write({
    ...p,
    equipped: { ...p.equipped, [charId]: nextSlots },
  });
  return true;
}

export function sellGear(gearId: string): number {
  const p = read();
  if (isGearEquipped(p, gearId)) return 0;
  const g = p.gear.find((x) => x.id === gearId);
  if (!g) return 0;
  const value = RARITY_SELL[g.rarity];
  write({
    ...p,
    gold: p.gold + value,
    gear: p.gear.filter((x) => x.id !== gearId),
  });
  return value;
}

/* ------------------------------------------------------------------ */
/*  CHARACTER PROGRESSION                                              */
/* ------------------------------------------------------------------ */

export function upgradeHero(charId: CharacterId): boolean {
  const p = read();
  const level = getHeroLevel(p, charId);
  if (level >= MAX_HERO_LEVEL) return false;
  const cost = heroUpgradeCost(level);
  if (p.gold < cost) return false;
  write({
    ...p,
    gold: p.gold - cost,
    heroLevels: { ...p.heroLevels, [charId]: level + 1 },
  });
  return true;
}

export function buyCharacter(charId: CharacterId): boolean {
  const p = read();
  if (isCharacterUnlocked(charId, p)) return false;
  const def = CHARACTERS[charId];
  if (!def || def.price <= 0 || p.gold < def.price) return false;
  write({
    ...p,
    gold: p.gold - def.price,
    unlockedCharacters: CHARACTER_ORDER.filter(
      (id) => id === charId || p.unlockedCharacters.includes(id),
    ),
  });
  return true;
}

/* ------------------------------------------------------------------ */
/*  ITEMS: BUY, EQUIP, UPGRADE                                         */
/* ------------------------------------------------------------------ */

export function buyItem(id: ItemId): boolean {
  const p = read();
  if (p.ownedItems.includes(id)) return false;
  const def = ITEMS[id];
  if (!def || p.gold < def.cost) return false;
  const ownedItems = ITEM_ORDER.filter((item) => item === id || p.ownedItems.includes(item));
  const loadout = { ...p.loadout };
  if (!loadout[def.slot]) loadout[def.slot] = id;
  write({
    ...p,
    gold: p.gold - def.cost,
    ownedItems,
    loadout,
    itemLevels: { ...p.itemLevels, [id]: Math.max(1, p.itemLevels[id] ?? 1) },
  });
  return true;
}

/** Equip an owned item in its slot (replaces the current slot item). */
export function equipItem(id: ItemId): boolean {
  const p = read();
  const def = ITEMS[id];
  if (!def || !p.ownedItems.includes(id)) return false;
  write({
    ...p,
    loadout: { ...p.loadout, [def.slot]: id },
  });
  return true;
}

export function unequipItem(slot: ItemSlot): boolean {
  const p = read();
  if (!p.loadout[slot]) return false;
  const loadout = { ...p.loadout };
  delete loadout[slot];
  write({ ...p, loadout });
  return true;
}

export function getItemLevel(p: Profile, id: ItemId): number {
  return Math.min(5, Math.max(1, p.itemLevels[id] ?? 1));
}

/** Cost of the next upgrade level, or 0 if maxed / not owned. */
export function nextItemUpgradeCost(p: Profile, id: ItemId): number {
  const def = ITEMS[id];
  if (!def || !p.ownedItems.includes(id)) return 0;
  const lv = getItemLevel(p, id);
  if (lv >= 5) return 0;
  return itemUpgradeCost(def, lv);
}

export function upgradeItem(id: ItemId): boolean {
  const p = read();
  const def = ITEMS[id];
  if (!def || !p.ownedItems.includes(id)) return false;
  const lv = getItemLevel(p, id);
  if (lv >= 5) return false;
  const cost = itemUpgradeCost(def, lv);
  if (p.gold < cost) return false;
  write({
    ...p,
    gold: p.gold - cost,
    itemLevels: { ...p.itemLevels, [id]: lv + 1 },
  });
  return true;
}

/* ------------------------------------------------------------------ */
/*  GEAR ACQUISITION                                                   */
/* ------------------------------------------------------------------ */

export type ForgeTierId = "basic" | "tempered" | "master";

export interface ForgeTierDef {
  id: ForgeTierId;
  cost: number;
  /** Lowest gear rarity this tier can roll. */
  minRarity: GearRarity;
}

export const FORGE_TIER_ORDER: ForgeTierId[] = ["basic", "tempered", "master"];

export const FORGE_TIERS: Record<ForgeTierId, ForgeTierDef> = {
  basic: { id: "basic", cost: GEAR_FORGE_COST, minRarity: 1 },
  tempered: { id: "tempered", cost: 260, minRarity: 3 },
  master: { id: "master", cost: 520, minRarity: 4 },
};

export interface ForgeOptions {
  /** Restrict the forged piece to one gear slot (default random). */
  slot?: GearSlot | "random";
  /** Rarity tier: higher tiers cost more and guarantee a minimum rarity. */
  tier?: ForgeTierId;
}

/** Normalised drop chances (percent) for rarities allowed by a tier. */
export function forgeRarityOdds(minRarity: GearRarity = 1): Record<GearRarity, number> {
  const out: Record<GearRarity, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  let total = 0;
  for (const key of Object.keys(RARITY_WEIGHTS)) {
    const r = Number(key) as GearRarity;
    if (r >= minRarity) total += RARITY_WEIGHTS[r];
  }
  if (total <= 0) return out;
  for (const key of Object.keys(RARITY_WEIGHTS)) {
    const r = Number(key) as GearRarity;
    if (r >= minRarity) out[r] = Math.round((RARITY_WEIGHTS[r] / total) * 100);
  }
  return out;
}

export function rollRarity(minRarity: GearRarity = 1): GearRarity {
  const entries = (Object.keys(RARITY_WEIGHTS) as unknown as string[])
    .map((k) => [Number(k) as GearRarity, RARITY_WEIGHTS[Number(k) as GearRarity]] as const)
    .filter(([rarity]) => rarity >= minRarity);
  if (entries.length === 0) return 1;
  let total = 0;
  for (const [, w] of entries) total += w;
  let r = Math.random() * total;
  for (const [rarity, w] of entries) {
    r -= w;
    if (r <= 0) return rarity;
  }
  return entries[0][0];
}

export function rollGearDef(slot?: GearSlot | "random"): GearDefId {
  const pool =
    slot && slot !== "random"
      ? GEAR_ORDER.filter((id) => GEARS[id].slot === slot)
      : GEAR_ORDER;
  const list = pool.length > 0 ? pool : GEAR_ORDER;
  return list[Math.floor(Math.random() * list.length)];
}

export function forgeGear(opts: ForgeOptions = {}): { ok: boolean; gear?: GearInstance } {
  const p = read();
  const tier = FORGE_TIERS[opts.tier ?? "basic"] ?? FORGE_TIERS.basic;
  if (p.gold < tier.cost) return { ok: false };
  const inst: GearInstance = {
    id: `g${p.nextGearId}`,
    defId: rollGearDef(opts.slot),
    rarity: rollRarity(tier.minRarity),
  };
  write({
    ...p,
    gold: p.gold - tier.cost,
    gear: [...p.gear, inst],
    nextGearId: p.nextGearId + 1,
    stats: { ...p.stats, gearForged: p.stats.gearForged + 1 },
  });
  return { ok: true, gear: inst };
}

/* ------------------------------------------------------------------ */
/*  EXPLORATION                                                        */
/* ------------------------------------------------------------------ */

export function discoverRegion(regionId: RegionId): boolean {
  const p = read();
  if (p.discoveredRegions.includes(regionId)) return false;
  write({ ...p, discoveredRegions: [...p.discoveredRegions, regionId] });
  return true;
}

/* ------------------------------------------------------------------ */
/*  RUN RESULTS & REWARDS                                              */
/* ------------------------------------------------------------------ */

export function recordRun(res: RunResult): RunRewards {
  const p = read();
  const ownedItems = new Set<ItemId>(p.ownedItems);
  const ownedChars = new Set<CharacterId>(p.unlockedCharacters);
  const completed = new Set<string>(p.completedChapters);
  const seen = new Set<EnemyId>(p.seenEnemies);
  const discovered = new Set<RegionId>(p.discoveredRegions);
  const gear = [...p.gear];
  let nextGearId = p.nextGearId;
  const stats: ProfileStats = { ...p.stats };

  const makeGear = (defId: GearDefId, rarity: GearRarity): GearInstance => {
    const inst: GearInstance = { id: `g${nextGearId}`, defId, rarity };
    nextGearId += 1;
    gear.push(inst);
    return inst;
  };

  const baseGold = Math.max(
    5,
    Math.floor(
      res.time * 1.1 +
        res.kills * 0.45 +
        (res.level - 1) * 2 +
        (res.victory ? 50 : 0),
    ),
  );
  const lootGold = Math.max(0, Math.round(res.goldCollected ?? 0));
  let bonusGold = 0;
  let duplicateGold = 0;
  let itemDrop: ItemId | undefined;
  let gearDrop: GearInstance | undefined;
  let unlockedCharacter: CharacterId | undefined;
  let chapterFirstClear = false;
  let nextChapterId: string | undefined;

  if (res.mode === "story" && res.victory && res.chapterId) {
    const ch = getChapterDef(res.chapterId);
    if (ch) {
      if (!completed.has(ch.id)) {
        chapterFirstClear = true;
        bonusGold += ch.rewards.gold;
        if (ch.rewards.itemId && ITEMS[ch.rewards.itemId]) {
          if (ownedItems.has(ch.rewards.itemId)) {
            duplicateGold += 40;
          } else {
            itemDrop = ch.rewards.itemId;
            ownedItems.add(itemDrop);
          }
        }
        if (ch.rewards.gearReward) {
          gearDrop = makeGear(rollGearDef(), ch.rewards.gearReward);
        }
        if (
          ch.rewards.characterId &&
          CHARACTERS[ch.rewards.characterId] &&
          !ownedChars.has(ch.rewards.characterId)
        ) {
          unlockedCharacter = ch.rewards.characterId;
          ownedChars.add(unlockedCharacter);
        }
        completed.add(ch.id);
        if (ch.isStory) {
          const idx = STORY_ORDER.indexOf(ch.id);
          if (idx >= 0 && idx < STORY_ORDER.length - 1) {
            nextChapterId = STORY_ORDER[idx + 1];
          }
        } else {
          const idx = CHAPTER_ORDER.indexOf(ch.id);
          if (idx >= 0 && idx < CHAPTER_ORDER.length - 1) {
            nextChapterId = CHAPTER_ORDER[idx + 1];
          }
        }
      } else {
        bonusGold += Math.floor(ch.rewards.gold * 0.25);
      }
    }
  }

  // Exploration: completing a story reveals its region.
  const newlyDiscovered: RegionId[] = [];
  if (res.victory && res.regionId && !discovered.has(res.regionId)) {
    discovered.add(res.regionId);
    newlyDiscovered.push(res.regionId);
    bonusGold += 25;
  }

  // Bestiary discovery from kills this run.
  const newEnemies: EnemyId[] = [];
  for (const id of Object.keys(res.enemyKills ?? {})) {
    if ((res.enemyKills?.[id] ?? 0) > 0 && !seen.has(id) && ENEMY_EXISTS(id)) {
      seen.add(id);
      newEnemies.push(id);
    }
  }
  for (const b of res.bossesDefeated ?? []) {
    if (!seen.has(b) && ENEMY_EXISTS(b)) {
      seen.add(b);
      newEnemies.push(b);
    }
  }
  // The ambient roster of the map is always "seen" once you survive there.
  stats.totalKills += res.kills;
  stats.bossesKilled += res.bossesDefeated?.length ?? 0;
  stats.topHit = Math.max(stats.topHit, res.topHit ?? 0);
  stats.maxLevel = Math.max(stats.maxLevel, res.level);
  stats.totalPlaytime += Math.max(0, Math.round(Number(res.time) || 0));
  if (res.mode === "endless") {
    stats.bestEndlessTime = Math.max(stats.bestEndlessTime, res.time);
  }

  // Random relic drop on runs that did not already grant one
  if (!itemDrop) {
    const chance =
      res.mode === "endless" ? 0.12 : 0.16 + (res.victory ? 0.08 : 0);
    if (res.mode === "endless" && Math.random() < chance) {
      const pool = ITEM_ORDER.filter((id) => !ownedItems.has(id));
      if (pool.length > 0) {
        itemDrop = pool[Math.floor(Math.random() * pool.length)];
        ownedItems.add(itemDrop);
      } else {
        duplicateGold += 35;
      }
    } else if (res.mode === "story" && !res.victory && Math.random() < 0.14) {
      const pool = ITEM_ORDER.filter((id) => !ownedItems.has(id));
      if (pool.length > 0) {
        itemDrop = pool[Math.floor(Math.random() * pool.length)];
        ownedItems.add(itemDrop);
      } else {
        duplicateGold += 35;
      }
    }
  }

  // Random gear drop (not on guaranteed chapter gear)
  if (!gearDrop) {
    const gearChance =
      res.mode === "endless"
        ? 0.15
        : res.victory
          ? 0.25
          : 0.1;
    if (Math.random() < gearChance) {
      gearDrop = makeGear(rollGearDef(), rollRarity());
    }
  }

  const bestKey = `${res.mode}:${res.chapterId ?? res.mapId}`;
  const prevBest = p.bestTimes[bestKey] ?? 0;
  const nextBest =
    res.mode === "story"
      ? prevBest > 0
        ? Math.min(prevBest, res.time)
        : res.time
      : Math.max(prevBest, res.time);

  const earnedGold = baseGold + bonusGold + duplicateGold + lootGold;
  stats.goldEarned += earnedGold;

  const ownedFinal = ITEM_ORDER.filter((id) => ownedItems.has(id));
  const itemLevels = { ...p.itemLevels };
  for (const id of ownedFinal) itemLevels[id] = Math.max(1, itemLevels[id] ?? 1);
  // Auto-equip newly dropped items into empty slots.
  const loadout = { ...p.loadout };
  if (itemDrop && ITEMS[itemDrop] && !loadout[ITEMS[itemDrop].slot]) {
    loadout[ITEMS[itemDrop].slot] = itemDrop;
  }

  const claimedBefore = new Set(p.claimedAchievements);
  const next: Profile = {
    ...p,
    gold: p.gold + earnedGold,
    ownedItems: ownedFinal,
    loadout,
    itemLevels,
    unlockedCharacters: CHARACTER_ORDER.filter((id) => ownedChars.has(id)),
    completedChapters: [
      ...CHAPTER_ORDER.filter((id) => completed.has(id)),
      ...STORY_ORDER.filter((id) => completed.has(id)),
    ],
    bestTimes: { ...p.bestTimes, [bestKey]: nextBest },
    totalRuns: p.totalRuns + 1,
    totalWins: p.totalWins + (res.victory ? 1 : 0),
    characterRuns: {
      ...p.characterRuns,
      [res.characterId]: (p.characterRuns[res.characterId] ?? 0) + 1,
    },
    gear,
    nextGearId,
    discoveredRegions: Array.from(discovered),
    seenEnemies: Array.from(seen),
    stats,
  };
  write(next);
  const after = cache ?? next;
  const newAchievements = after.claimedAchievements.filter((id) => !claimedBefore.has(id));
  const achievementGold = ACHIEVEMENTS.filter((a) => newAchievements.includes(a.id)).reduce(
    (s, a) => s + a.rewardGold,
    0,
  );

  return {
    baseGold,
    bonusGold,
    duplicateGold,
    totalGold: earnedGold,
    itemDrop,
    gearDrop,
    unlockedCharacter,
    chapterFirstClear,
    nextChapterId,
    discoveredRegions: newlyDiscovered,
    newEnemies,
    newAchievements,
    achievementGold,
    lootGold,
  };
}

function ENEMY_EXISTS(id: string): boolean {
  return Boolean(ENEMIES[id]);
}
