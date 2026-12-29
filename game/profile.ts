import {
  CHAPTERS,
  CHAPTER_ORDER,
  CHARACTERS,
  CHARACTER_ORDER,
  GEARS,
  GEAR_FORGE_COST,
  GEAR_ORDER,
  GEAR_SLOT_ORDER,
  ITEMS,
  ITEM_ORDER,
  MAX_HERO_LEVEL,
  RARITY_SELL,
  RARITY_WEIGHTS,
  heroLevelBonuses,
  heroUpgradeCost,
  gearMods,
} from "./content";
import type {
  CharacterId,
  GearDefId,
  GearInstance,
  GearRarity,
  GearSlot,
  HeroBonuses,
  ItemId,
  Language,
  MapId,
  RunResult,
  RunRewards,
} from "./types";

export interface Profile {
  version: 3;
  language: Language;
  muted: boolean;
  /** Player-chosen call sign, stored on this device only. */
  playerName: string;
  gold: number;
  ownedItems: ItemId[];
  unlockedCharacters: CharacterId[];
  completedChapters: string[];
  bestTimes: Record<string, number>;
  totalRuns: number;
  totalWins: number;
  heroLevels: Partial<Record<CharacterId, number>>;
  gear: GearInstance[];
  equipped: Partial<Record<CharacterId, Partial<Record<GearSlot, string>>>>;
  nextGearId: number;
}

const STORAGE_KEY = "anito-profile-v2";
const LEGACY_KEY = "anito-gabi-ng-aswang-v1";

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

export const DEFAULT_PROFILE: Profile = {
  version: 3,
  language: "en",
  muted: false,
  playerName: "",
  gold: 0,
  ownedItems: [],
  unlockedCharacters: ["babaylan"],
  completedChapters: [],
  bestTimes: {},
  totalRuns: 0,
  totalWins: 0,
  heroLevels: {},
  gear: [],
  equipped: {},
  nextGearId: 1,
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

function read(): Profile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Profile>;
      const gear = sanitizeGear(p.gear);
      const unlockedCharacters = CHARACTER_ORDER.filter(
        (id) =>
          CHARACTERS[id].defaultUnlocked ||
          p.unlockedCharacters?.includes(id as CharacterId),
      );
      const unlockedSet = new Set(unlockedCharacters);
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
      cache = {
        ...DEFAULT_PROFILE,
        ...p,
        version: 3,
        playerName: sanitizePlayerName(p.playerName),
        ownedItems: ITEM_ORDER.filter((id) =>
          p.ownedItems?.includes(id as ItemId),
        ),
        unlockedCharacters: CHARACTER_ORDER.filter((id) =>
          unlockedSet.has(id),
        ),
        completedChapters: CHAPTER_ORDER.filter((id) =>
          p.completedChapters?.includes(id),
        ),
        bestTimes: p.bestTimes ?? {},
        heroLevels,
        gear,
        equipped,
        nextGearId,
      };
    } else {
      const legacy = readLegacy();
      cache = legacy ? { ...DEFAULT_PROFILE, ...legacy } : DEFAULT_PROFILE;
    }
  } catch {
    cache = DEFAULT_PROFILE;
  }
  return cache;
}

function write(next: Profile) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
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
    if (e.key === STORAGE_KEY) {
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
  return CHARACTERS[id].defaultUnlocked || p.unlockedCharacters.includes(id);
}

export function isChapterUnlocked(id: string, p: Profile): boolean {
  const ch = CHAPTERS[id];
  if (!ch) return false;
  if (!ch.requires) return true;
  return p.completedChapters.includes(ch.requires);
}

export function isMapUnlocked(id: MapId, p: Profile): boolean {
  return id === "baryo" || p.completedChapters.includes("ch1");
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

/** Combined level + equipment bonuses (does NOT include base character stats or relics). */
export function getHeroBonuses(
  charId: CharacterId,
  p: Profile,
): HeroBonuses {
  let out = heroLevelBonuses(getHeroLevel(p, charId));
  for (const slot of GEAR_SLOT_ORDER) {
    const g = equippedGearForSlot(p, charId, slot);
    if (!g) continue;
    const extra = neutralBonuses();
    applyGear(g, extra);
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
  if (def.price <= 0 || p.gold < def.price) return false;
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
/*  SHOP ITEMS                                                         */
/* ------------------------------------------------------------------ */

export function buyItem(id: ItemId): boolean {
  const p = read();
  if (p.ownedItems.includes(id)) return false;
  const cost = ITEMS[id].cost;
  if (p.gold < cost) return false;
  write({
    ...p,
    gold: p.gold - cost,
    ownedItems: ITEM_ORDER.filter(
      (item) => item === id || p.ownedItems.includes(item),
    ),
  });
  return true;
}

/* ------------------------------------------------------------------ */
/*  GEAR ACQUISITION                                                   */
/* ------------------------------------------------------------------ */

export function rollRarity(): GearRarity {
  const entries = (Object.keys(RARITY_WEIGHTS) as unknown as string[]).map(
    (k) => [Number(k) as GearRarity, RARITY_WEIGHTS[Number(k) as GearRarity]] as const,
  );
  let total = 0;
  for (const [, w] of entries) total += w;
  let r = Math.random() * total;
  for (const [rarity, w] of entries) {
    r -= w;
    if (r <= 0) return rarity;
  }
  return 1;
}

export function rollGearDef(): GearDefId {
  return GEAR_ORDER[Math.floor(Math.random() * GEAR_ORDER.length)];
}

export function forgeGear(): { ok: boolean; gear?: GearInstance } {
  const p = read();
  if (p.gold < GEAR_FORGE_COST) return { ok: false };
  const inst: GearInstance = {
    id: `g${p.nextGearId}`,
    defId: rollGearDef(),
    rarity: rollRarity(),
  };
  write({
    ...p,
    gold: p.gold - GEAR_FORGE_COST,
    gear: [...p.gear, inst],
    nextGearId: p.nextGearId + 1,
  });
  return { ok: true, gear: inst };
}

/* ------------------------------------------------------------------ */
/*  RUN RESULTS & REWARDS                                              */
/* ------------------------------------------------------------------ */

export function recordRun(res: RunResult): RunRewards {
  const p = read();
  const ownedItems = new Set<ItemId>(p.ownedItems);
  const ownedChars = new Set<CharacterId>(p.unlockedCharacters);
  const completed = new Set<string>(p.completedChapters);
  const gear = [...p.gear];
  let nextGearId = p.nextGearId;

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
  let bonusGold = 0;
  let duplicateGold = 0;
  let itemDrop: ItemId | undefined;
  let gearDrop: GearInstance | undefined;
  let unlockedCharacter: CharacterId | undefined;
  let chapterFirstClear = false;
  let nextChapterId: string | undefined;

  if (res.mode === "story" && res.victory && res.chapterId) {
    const ch = CHAPTERS[res.chapterId];
    if (ch) {
      if (!completed.has(ch.id)) {
        chapterFirstClear = true;
        bonusGold += ch.rewards.gold;
        if (ch.rewards.itemId) {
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
          !ownedChars.has(ch.rewards.characterId)
        ) {
          unlockedCharacter = ch.rewards.characterId;
          ownedChars.add(unlockedCharacter);
        }
        completed.add(ch.id);
        const idx = CHAPTER_ORDER.indexOf(ch.id);
        if (idx >= 0 && idx < CHAPTER_ORDER.length - 1) {
          nextChapterId = CHAPTER_ORDER[idx + 1];
        }
      } else {
        bonusGold += Math.floor(ch.rewards.gold * 0.25);
      }
    }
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
  const nextBest = res.mode === "story" ? res.time : Math.max(prevBest, res.time);

  const next: Profile = {
    ...p,
    gold: p.gold + baseGold + bonusGold + duplicateGold,
    ownedItems: ITEM_ORDER.filter((id) => ownedItems.has(id)),
    unlockedCharacters: CHARACTER_ORDER.filter((id) => ownedChars.has(id)),
    completedChapters: CHAPTER_ORDER.filter((id) => completed.has(id)),
    bestTimes: { ...p.bestTimes, [bestKey]: nextBest },
    totalRuns: p.totalRuns + 1,
    totalWins: p.totalWins + (res.victory ? 1 : 0),
    gear,
    nextGearId,
  };
  write(next);

  return {
    baseGold,
    bonusGold,
    duplicateGold,
    totalGold: baseGold + bonusGold + duplicateGold,
    itemDrop,
    gearDrop,
    unlockedCharacter,
    chapterFirstClear,
    nextChapterId,
  };
}
