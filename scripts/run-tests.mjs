/**
 * Automated content + progression tests for ANITO: Gabi ng Aswang.
 *
 * Compiles the pure-TS content/profile modules into a temp folder and runs
 * assertions against them with a fake localStorage. No browser needed.
 *
 * Usage: npm test   (or: node scripts/run-tests.mjs)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT = path.join(os.tmpdir(), "anito-tests-build");
const PUBLIC = path.join(ROOT, "public");

let passed = 0;
const failures = [];
function check(cond, label, extra) {
  if (cond) {
    passed++;
  } else {
    failures.push(label + (extra !== undefined ? " :: " + JSON.stringify(extra) : ""));
    console.error("  ✗ " + label + (extra !== undefined ? " " + JSON.stringify(extra) : ""));
  }
}
function section(name) {
  console.log("\n■ " + name);
}

/* ------------------------------------------------------------------ */
/*  Compile content + profile                                          */
/* ------------------------------------------------------------------ */
fs.rmSync(OUT, { recursive: true, force: true });
const tscBin = path.join(ROOT, "node_modules", "typescript", "bin", "tsc");
execFileSync(
  process.execPath,
  [
    tscBin,
    "game/profile.ts",
    "game/content.ts",
    "--outDir",
    OUT,
    "--module",
    "commonjs",
    "--moduleResolution",
    "node",
    "--target",
    "es2020",
    "--esModuleInterop",
    "--skipLibCheck",
    "--strict",
  ],
  { cwd: ROOT, stdio: "pipe" },
);

// Fake browser storage before loading profile.ts
const store = new Map();
const localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
globalThis.window = { localStorage, addEventListener() {}, removeEventListener() {} };

const require = createRequire(import.meta.url);
const c = require(path.join(OUT, "content.js"));
const PROFILE_PATH = path.join(OUT, "profile.js");
let p = require(PROFILE_PATH);
const REGION_DATA = require(path.join(OUT, "data", "regions.js"));
/** Reload profile.ts with a fresh in-memory cache (simulates a page reload). */
function reloadProfile() {
  delete require.cache[require.resolve(PROFILE_PATH)];
  p = require(PROFILE_PATH);
  return p;
}

/* ------------------------------------------------------------------ */
/*  1. Content library integrity                                       */
/* ------------------------------------------------------------------ */
section("Content library");
check(c.ENEMY_ORDER.length >= 100, "at least 100 enemies", c.ENEMY_ORDER.length);
check(c.CHARACTER_ORDER.length >= 24, "at least 24 playable characters", c.CHARACTER_ORDER.length);
check(c.ITEM_ORDER.length >= 60, "at least 60 items", c.ITEM_ORDER.length);
check(c.STORY_ORDER.length >= 100, "at least 100 stories", c.STORY_ORDER.length);
check(Object.keys(c.REGIONS).length === 17, "17 regions", Object.keys(c.REGIONS).length);
check(c.WEAPON_ORDER.length === 10, "10 weapons", c.WEAPON_ORDER.length);
check(c.PASSIVE_ORDER.length === 10, "10 passives", c.PASSIVE_ORDER.length);
check(c.BOSS_ENEMY_IDS.length >= 20, "at least 20 bosses", c.BOSS_ENEMY_IDS.length);
check(c.ACHIEVEMENTS.length >= 30, "at least 30 achievements", c.ACHIEVEMENTS.length);
check(c.ITEM_SETS.length >= 6, "at least 6 item sets", c.ITEM_SETS.length);

// Unique ids & names
const uniq = (arr) => new Set(arr).size === arr.length;
check(uniq(c.ENEMY_ORDER), "enemy ids unique");
check(uniq(c.ENEMY_ORDER.map((id) => c.ENEMIES[id].nameL.en)), "enemy names unique");
check(uniq(c.CHARACTER_ORDER), "character ids unique");
check(uniq(c.CHARACTER_ORDER.map((id) => c.CHARACTERS[id].nameL.en)), "character names unique");
check(uniq(c.ITEM_ORDER), "item ids unique");
check(uniq(c.ITEM_ORDER.map((id) => c.ITEMS[id].nameL.en)), "item names unique");
check(uniq(c.STORY_ORDER), "story ids unique");
check(uniq(c.STORY_SEEDS.map((s) => s.titleL.en)), "story titles unique");

// All classes represented & boss rules
const classes = new Set(c.ENEMY_ORDER.map((id) => c.ENEMIES[id].classification));
for (const cls of ["common", "elite", "ambush", "ranged", "flying", "boss", "legendary"]) {
  check(classes.has(cls), "enemy class represented: " + cls);
}
check(
  c.ENEMY_ORDER.every((id) => {
    const e = c.ENEMIES[id];
    return e.hp > 0 && e.dmg > 0 && e.speed > 0 && e.r > 0 && e.xp > 0 && e.visual && e.arch;
  }),
  "every enemy has positive stats, arch and visual recipe",
);
check(
  c.ENEMY_ORDER.every((id) => (c.ENEMIES[id].boss === true) === (c.ENEMIES[id].arch === "boss")),
  "boss flag matches boss archetype",
);

// Regions coverage: enemies + stories in every region
const regionIds = REGION_DATA.REGION_ORDER;
for (const rid of regionIds) {
  const enemies = c.ENEMY_ORDER.filter((id) => c.ENEMIES[id].regionId === rid);
  const stories = c.STORY_SEEDS.filter((s) => s.regionId === rid);
  check(enemies.length >= 3, "region has >= 3 creatures: " + rid, enemies.length);
  check(stories.length >= 2, "region has >= 2 stories: " + rid, stories.length);
}

// Heroes kits
const actKinds = new Set(["nova", "dash", "heal", "volley", "chain", "summon", "slow", "shield"]);
const ultKinds = new Set(["storm", "cataclysm", "avatar", "soulPack", "blackhole", "sunburst"]);
for (const id of c.CHARACTER_ORDER) {
  const ch = c.CHARACTERS[id];
  check(actKinds.has(ch.active?.kind), "hero active kind valid: " + id);
  check(ultKinds.has(ch.ultimate?.kind), "hero ultimate kind valid: " + id);
  check(Boolean(c.WEAPONS[ch.startWeapon]), "hero start weapon valid: " + id);
  check(Boolean(c.REGIONS[ch.regionId]), "hero region valid: " + id);
  check(Boolean(c.HERO_VOICE[id]?.start?.en), "hero has battle barks: " + id);
}
check(new Set(c.CHARACTER_ORDER.map((id) => c.CHARACTERS[id].active.kind)).size === 8, "all 8 active kinds used");
check(new Set(c.CHARACTER_ORDER.map((id) => c.CHARACTERS[id].ultimate.kind)).size === 6, "all 6 ultimate kinds used");
check(new Set(c.CHARACTER_ORDER.map((id) => c.CHARACTERS[id].startWeapon)).size === 10, "all 10 weapons used as starters");

// Items & sets
for (const id of c.ITEM_ORDER) {
  const it = c.ITEMS[id];
  check(["talisman", "weapon", "charm", "herb"].includes(it.slot), "item slot valid: " + id);
  check(it.rarity >= 1 && it.rarity <= 5 && it.cost > 0, "item rarity/cost valid: " + id);
  check(Boolean(it.nameL.en && it.loreL.en && it.art), "item has name/lore/art: " + id);
}
let setsEquippable = true;
for (const set of c.ITEM_SETS) {
  const slots = set.pieceIds.map((id) => c.ITEMS[id]?.slot);
  const ok = set.pieceIds.length >= 2 && new Set(slots).size === slots.length && slots.every(Boolean);
  if (!ok) {
    setsEquippable = false;
    console.error("   set conflict:", set.id, set.pieceIds, slots);
  }
  for (const pid of set.pieceIds) {
    check(c.ITEMS[pid]?.setId === set.id, "set piece linked back: " + set.id + "/" + pid);
  }
}
check(setsEquippable, "every item set is equippable (distinct slots)");
for (const id of c.ITEM_ORDER) {
  const it = c.ITEMS[id];
  if (it.setId) check(c.ITEM_SETS.some((s) => s.id === it.setId && s.pieceIds.includes(id)), "item setId has set: " + id);
}

// Stories
let storyIssues = 0;
for (let i = 0; i < c.STORY_ORDER.length; i++) {
  const sid = c.STORY_ORDER[i];
  const s = c.STORY_SEEDS.find((x) => x.id === sid);
  const ch = c.getChapterDef(sid);
  if (!ch) { storyIssues++; continue; }
  const ok =
    sid === "s" + String(i + 1).padStart(3, "0") &&
    Boolean(c.REGIONS[s.regionId]) &&
    Boolean(c.MAPS[s.mapId]) &&
    Boolean(c.ENEMIES[s.bossId]?.boss === true) &&
    Array.isArray(s.encounters) &&
    s.encounters.every((e) => c.ENEMIES[e.enemyId] && !c.ENEMIES[e.enemyId].boss && e.count >= 1) &&
    ch.timeline.some((e) => e.kind === "boss") &&
    ch.timeline.filter((e) => e.kind !== "boss").every((e) => Object.keys(e.enemies).every((id) => c.ENEMIES[id] && !c.ENEMIES[id].boss)) &&
    s.introL?.en && s.narrativeL?.en && s.endingL?.en && s.objectivesL?.length &&
    s.references?.length > 0 &&
    s.rewards.gold > 0 &&
    (s.requires ? Boolean(c.ALL_CHAPTERS[s.requires]) : sid === "s001");
  if (!ok) {
    storyIssues++;
    console.error("   bad story", sid);
  }
}
check(storyIssues === 0, "all stories valid (boss, encounters, refs, rewards, unlock chain)", storyIssues);

// Story special rewards wired: hero unlocks + 12 item rewards
const storyHeroes = c.CHARACTER_ORDER.filter((id) => /^s\d{3}$/.test(c.CHARACTERS[id].unlockChapter ?? ""));
check(storyHeroes.length === 8, "8 heroes unlocked through stories", storyHeroes.length);
for (const hid of storyHeroes) {
  const sid = c.CHARACTERS[hid].unlockChapter;
  check(c.STORY_CHAPTERS[sid]?.rewards.characterId === hid, "story unlock wired " + hid + " -> " + sid);
}
const itemRewards = c.STORY_ORDER.filter((sid) => c.STORY_CHAPTERS[sid].rewards.itemId);
check(itemRewards.length >= 10, "at least 10 stories grant items", itemRewards.length);
for (const sid of itemRewards) check(Boolean(c.ITEMS[c.STORY_CHAPTERS[sid].rewards.itemId]), "story item reward exists " + sid);

// Maps & endless rotation
for (const mid of c.MAP_ORDER) {
  const m = c.MAPS[mid];
  check(Boolean(m) && Boolean(c.ENEMIES[m.bossId]), "map + boss valid: " + mid);
  check(m.waves.every((w) => Object.keys(w.enemies).every((id) => c.ENEMIES[id] && !c.ENEMIES[id].boss)), "map waves use non-boss enemies: " + mid);
  check((c.ENDLESS_BOSSES[mid] ?? []).every((b) => c.ENEMIES[b]?.boss), "endless boss rotation valid: " + mid);
}
{
  const endlessBossSet = new Set(Object.values(c.ENDLESS_BOSSES).flat());
  const storyBossSet = new Set(c.STORY_SEEDS.map((s) => s.bossId));
  const uncovered = c.BOSS_ENEMY_IDS.filter((b) => !endlessBossSet.has(b) && !storyBossSet.has(b));
  check(uncovered.length === 0, "every boss is reachable via a story or an endless rotation", uncovered);
  const withoutStory = c.BOSS_ENEMY_IDS.filter((b) => !storyBossSet.has(b));
  check(withoutStory.length === 0, "every boss now has its own Alamat story", withoutStory);
  check(c.ACT_ORDER.includes(7) && Boolean(c.ACT_TITLES[7]), "Act VII registered", c.ACT_ORDER);
  const act7 = c.STORY_SEEDS.filter((s) => s.act === 7);
  check(act7.length === 11, "Act VII has 11 tales", act7.length);
  check(uniq(act7.map((s) => s.bossId)), "Act VII bosses are unique");
  check(act7.every((s) => c.ENEMIES[s.bossId]?.boss === true), "Act VII bosses are boss enemies");
  check(act7[0].requires === "s108", "Act VII opens after s108", act7[0].requires);
  for (let i = 1; i < act7.length; i++) {
    check(act7[i].requires === act7[i - 1].id, "Act VII chain link " + act7[i].id);
  }
}

// Assets exist on disk
const missing = [];
function asset(pth, label) {
  if (!pth) return missing.push(label + " (empty)");
  if (!fs.existsSync(path.join(PUBLIC, pth.replace(/^\//, "")))) missing.push(label + " -> " + pth);
}
for (const id of c.ENEMY_ORDER) asset(c.enemyArt(id), "enemy " + id);
for (const id of c.CHARACTER_ORDER) asset(c.CHARACTERS[id].art, "char " + id);
for (const id of c.ITEM_ORDER) asset(c.ITEMS[id].art, "item " + id);
for (const id of c.WEAPON_ORDER) asset(c.WEAPONS[id].art, "weapon " + id);
for (const id of c.PASSIVE_ORDER) asset(c.PASSIVES[id].art, "passive " + id);
for (const id of c.MAP_ORDER) asset(c.MAPS[id].art, "map " + id);
check(missing.length === 0, "every referenced art asset exists", missing.slice(0, 10));

// Map shapes match regions
const mapTs = fs.readFileSync(path.join(ROOT, "game", "data", "ph-map.ts"), "utf8");
const shapes = JSON.parse(mapTs.match(/PH_REGION_SHAPES: PhRegionShape\[\] = (\[.*\]);/s)[1]);
check(shapes.length === 17 && regionIds.every((r) => shapes.some((s) => s.id === r)), "17 map shapes match region ids");

/* ------------------------------------------------------------------ */
/*  2. Profile v3 → v4 migration                                       */
/* ------------------------------------------------------------------ */
section("Profile v3 → v5 migration");
store.clear();
store.set(
  "anito-profile-v2",
  JSON.stringify({
    version: 3,
    language: "tl",
    muted: false,
    playerName: "  Test   Name  ",
    gold: 500,
    ownedItems: ["anting", "salakot", "kandila"],
    unlockedCharacters: ["bagani", "albularyo"],
    completedChapters: ["ch1", "ch2"],
    bestTimes: { "story:ch1": 120, "endless:baryo": 200 },
    totalRuns: 7,
    totalWins: 3,
    heroLevels: { babaylan: 4, bagani: 2 },
    gear: [{ id: "g3", defId: "kampilan", rarity: 3 }],
    equipped: { babaylan: { weapon: "g3" } },
    nextGearId: 4,
  }),
);
const migrated = p.getProfile();
check(migrated.version === 5, "migrated profile is version 5");
check(migrated.musicVolume === 70 && migrated.sfxVolume === 85, "legacy save gets default audio levels", { m: migrated.musicVolume, s: migrated.sfxVolume });
check(migrated.quality === "high", "legacy save gets high effects quality");
check(migrated.profileFrame === "habing_daan" && migrated.avatarCharacter === "babaylan", "legacy save gets default frame/avatar", { f: migrated.profileFrame, a: migrated.avatarCharacter });
check(Array.isArray(migrated.showcaseAchievements) && migrated.showcaseAchievements.length === 0, "legacy save gets empty showcase");
check(migrated.stats.totalPlaytime === 0, "legacy save playtime starts at 0");
check(migrated.activeCharacter === "babaylan", "legacy saves default the active hero to babaylan", migrated.activeCharacter);
check(p.setActiveCharacter("bagani") === true, "setActiveCharacter accepts an unlocked hero");
check(p.getProfile().activeCharacter === "bagani", "active hero updated in memory");
reloadProfile();
check(p.getProfile().activeCharacter === "bagani", "active hero persists across reloads", p.getProfile().activeCharacter);
check(p.setActiveCharacter("sultan") === false, "setActiveCharacter rejects a locked hero");
check(p.getProfile().activeCharacter === "bagani", "rejected change keeps the previous active hero");
store.set("anito-profile-v2", JSON.stringify({ ...migrated, activeCharacter: "sultan" }));
reloadProfile();
check(p.getProfile().activeCharacter === "babaylan", "stored locked/invalid active hero falls back to babaylan", p.getProfile().activeCharacter);
// restore the migrated save for the following assertions
store.set("anito-profile-v2", JSON.stringify({ ...migrated, activeCharacter: "bagani" }));
reloadProfile();
const migrated2 = p.getProfile();
check(migrated2.playerName === "Test Name", "player name sanitized", migrated2.playerName);
check(migrated2.language === "tl", "language kept");
check(migrated2.gold === 500, "gold kept");
check(migrated2.ownedItems.length === 3, "owned items kept");
check(migrated2.loadout.talisman === "anting", "loadout auto-fills talisman", migrated2.loadout);
check(migrated2.loadout.charm === "salakot", "loadout auto-fills charm (first charm wins)", migrated2.loadout);
check(migrated2.itemLevels.anting === 1, "item levels initialized");
check(migrated2.weaponMastery.sibat === 1, "weapon mastery initialized");
check(migrated2.completedChapters.join(",") === "ch1,ch2", "completed chapters kept", migrated2.completedChapters);
check(migrated2.unlockedCharacters.includes("bagani") && migrated2.unlockedCharacters.includes("albularyo"), "unlocked characters kept");
check(migrated2.heroLevels.babaylan === 4 && migrated2.heroLevels.bagani === 2, "hero levels kept");
check(migrated2.equipped.babaylan?.weapon === "g3", "equipped gear kept");
check(migrated2.stats.bestEndlessTime === 200, "endless best derived from legacy bestTimes", migrated2.stats);
check(migrated2.seenEnemies.length === 0 && migrated2.discoveredRegions.length === 0, "exploration fresh on migration");
check(p.isChapterUnlocked("s001", migrated2) === true, "s001 unlocked by default");
check(p.isChapterUnlocked("s002", migrated2) === false, "s002 locked before s001");
check(p.isChapterUnlocked("ch3", migrated2) === true, "ch3 unlocked after ch2");
check(p.isMapUnlocked("gubat", migrated2) === true && p.isMapUnlocked("dagat", migrated2) === true, "maps unlocked from completed chapters");
check(p.isMapUnlocked("bundok", migrated2) === false, "bundok locked before ch3");

/* ------------------------------------------------------------------ */
/*  3. Shop, loadout, upgrades, sets                                   */
/* ------------------------------------------------------------------ */
section("Items, loadout, sets & upgrades");
store.clear();
store.set("anito-profile-v2", JSON.stringify({ version: 4, gold: 60000 }));
reloadProfile();
let prof = p.getProfile();
check(prof.gold === 60000, "fresh v4 profile loaded with gold");
check(p.buyItem("anting") === true, "buy anting");
check(p.buyItem("anting") === false, "cannot buy owned item twice");
prof = p.getProfile();
check(prof.loadout.talisman === "anting", "bought item auto-equips into empty slot");
check(p.getHeroBonuses("babaylan", prof).damageMul > p.getHeroBonuses("bagani", { ...prof, loadout: {} }).damageMul, "anting damage bonus applies");

check(p.buyItem("sundang_ng_datu") === true, "buy sundang_ng_datu");
prof = p.getProfile();
check(prof.loadout.weapon === "sundang_ng_datu", "weapon relic auto-equipped");
const sets1 = p.activeItemSets(prof);
check(sets1.some((s) => s.set.id === "set_pamana_ng_mandirigma"), "2-piece warrior set becomes active", sets1.map((s) => s.set.id));
const bWithSet = p.getHeroBonuses("babaylan", prof);
check((bWithSet.critChance ?? 0) > 0.04, "set + item crit applies", bWithSet.critChance);

// Equip swap, unequip
check(p.buyItem("tahing_agimat_ni_lola") === true, "buy second talisman");
prof = p.getProfile();
check(prof.loadout.talisman === "anting", "occupied slot not overwritten on buy");
check(p.equipItem("tahing_agimat_ni_lola") === true, "equip talisman swap");
prof = p.getProfile();
check(prof.loadout.talisman === "tahing_agimat_ni_lola", "talisman swapped");
check(p.unequipItem("talisman") === true && p.getProfile().loadout.talisman === undefined, "unequip talisman");
check(p.unequipItem("talisman") === false, "unequip empty slot fails");

// Upgrades
prof = p.getProfile();
const goldBefore = prof.gold;
const cost1 = p.nextItemUpgradeCost(prof, "anting");
check(cost1 > 0, "upgrade cost computed", cost1);
check(p.upgradeItem("anting") === true, "upgrade anting to Lv2");
prof = p.getProfile();
check(p.getItemLevel(prof, "anting") === 2, "anting level 2");
check(prof.gold === goldBefore - cost1, "upgrade deducted gold");
for (let i = 0; i < 3; i++) p.upgradeItem("anting");
check(p.getItemLevel(p.getProfile(), "anting") === 5, "anting reaches Lv5");
check(p.nextItemUpgradeCost(p.getProfile(), "anting") === 0 && p.upgradeItem("anting") === false, "max level blocks upgrades");

// Full set: Rise of the Breaking Dawn (talisman+charm+herb)
for (const id of ["parol_ng_pasko", "agimat_ng_pagasa", "sampaguita_ng_buhay"]) {
  check(p.buyItem(id) === true, "buy set piece " + id);
  p.equipItem(id);
}
prof = p.getProfile();
check(p.activeItemSets(prof).some((s) => s.set.id === "set_bukang_liwayway"), "3-piece set active", p.activeItemSets(prof).map((s) => s.set.id));
check(Object.values(prof.loadout).filter(Boolean).length === 4, "full loadout of 4 items");
const fullBonuses = p.getHeroBonuses("babaylan", prof);
check((fullBonuses.regen ?? 0) > 0 && (fullBonuses.critChance ?? 0) > 0 && fullBonuses.hpBonus > 40, "items + set bonuses accumulate", {
  regen: fullBonuses.regen,
  crit: fullBonuses.critChance,
  hp: fullBonuses.hpBonus,
});

// Weapon mastery
const goldW = p.getProfile().gold;
check(p.upgradeWeapon("sibat") === true, "upgrade weapon mastery");
check(p.getWeaponMastery(p.getProfile(), "sibat") === 2, "weapon mastery level 2");
check(Math.abs(p.weaponMasteryMul(p.getProfile(), "sibat") - 1.06) < 1e-9, "weapon mastery multiplier +6%");
check(p.getProfile().gold < goldW, "weapon mastery costs gold");

// Forge / equip gear / sell
const goldF = p.getProfile().gold;
const forged = p.forgeGear();
check(forged.ok && forged.gear, "forge gear succeeds");
prof = p.getProfile();
check(prof.stats.gearForged === 1, "gear forged stat tracked");
check(
  prof.gold === goldF - c.GEAR_FORGE_COST + c.achievementById("a_forge_1").rewardGold,
  "forge cost deducted (first forge also auto-grants its achievement reward)",
  { before: goldF, after: prof.gold },
);
check(p.equipGear("babaylan", forged.gear.id) === true, "equip forged gear");
check(p.equippedBy(p.getProfile(), forged.gear.id) === "babaylan", "gear ownership tracked");
check(p.sellGear(forged.gear.id) === 0, "cannot sell equipped gear");
p.unequipGear("babaylan", c.GEARS[forged.gear.defId].slot);
const sellValue = p.sellGear(forged.gear.id);
check(sellValue === c.RARITY_SELL[forged.gear.rarity], "sell value matches rarity", sellValue);

// Forge mechanics: slot focus + rarity tiers
check(
  p.FORGE_TIER_ORDER.join(",") === "basic,tempered,master" &&
    p.FORGE_TIERS.basic.cost === c.GEAR_FORGE_COST &&
    p.FORGE_TIERS.basic.minRarity === 1 &&
    p.FORGE_TIERS.tempered.minRarity === 3 &&
    p.FORGE_TIERS.master.minRarity === 4,
  "forge tiers define cost and minimum rarity",
  p.FORGE_TIERS,
);
const temperedOdds = p.forgeRarityOdds(3);
check(
  temperedOdds[1] === 0 && temperedOdds[2] === 0 && temperedOdds[3] > temperedOdds[6] && temperedOdds[6] > 0,
  "tempered odds exclude Common/Uncommon and keep Legendary possible",
  temperedOdds,
);
const masterOdds = p.forgeRarityOdds(4);
check(masterOdds[3] === 0 && masterOdds[4] > masterOdds[5] && masterOdds[6] > 0, "master odds start at Epic", masterOdds);
let goldBeforeTempered = p.getProfile().gold;
const temperedGear = p.forgeGear({ slot: "weapon", tier: "tempered" });
check(
  temperedGear.ok && c.GEARS[temperedGear.gear.defId].slot === "weapon" && temperedGear.gear.rarity >= 3,
  "tempered weapon forge focuses the slot and guarantees Rare+",
  temperedGear.gear,
);
check(
  p.getProfile().gold === goldBeforeTempered - p.FORGE_TIERS.tempered.cost,
  "tempered forge charges its tier cost",
  { before: goldBeforeTempered, after: p.getProfile().gold },
);
let masterForgeOk = true;
let masterForged = 0;
for (let i = 0; i < 10; i++) {
  const res = p.forgeGear({ slot: "charm", tier: "master" });
  if (!res.ok || !res.gear) {
    masterForgeOk = false;
    break;
  }
  masterForged += 1;
  if (c.GEARS[res.gear.defId].slot !== "charm" || res.gear.rarity < 4) masterForgeOk = false;
}
check(masterForgeOk && masterForged === 10, "master charm forges always yield Epic+ charms", masterForged);
const gearSnapshot = JSON.stringify(p.getProfile());
store.set("anito-profile-v2", JSON.stringify({ ...p.getProfile(), gold: 0 }));
reloadProfile();
const brokeForge = p.forgeGear({ slot: "weapon", tier: "master" });
check(brokeForge.ok === false, "forge fails when gold is below the selected tier cost");
store.set("anito-profile-v2", gearSnapshot);
reloadProfile();

// Hero upgrades & recruit
const lvlB = p.getHeroLevel(p.getProfile(), "babaylan");
const goldH = p.getProfile().gold;
check(p.upgradeHero("babaylan") === true, "upgrade hero");
check(p.getHeroLevel(p.getProfile(), "babaylan") === lvlB + 1 && p.getProfile().gold < goldH, "hero level & gold updated");
check(p.buyCharacter("mangangaso") === true, "recruit shop hero");
check(p.isCharacterUnlocked("mangangaso", p.getProfile()) === true, "recruited hero unlocked");
check(p.buyCharacter("mangangaso") === false, "no duplicate recruit");

/* ------------------------------------------------------------------ */
/*  4. Full Alamat campaign simulation via recordRun                   */
/* ------------------------------------------------------------------ */
section(`Story campaign simulation (${c.STORY_ORDER.length} tales)`);
store.clear();
store.set("anito-profile-v2", JSON.stringify({ version: 4, gold: 0 }));
reloadProfile();
prof = p.getProfile();
let guard = 0;
for (const sid of c.STORY_ORDER) {
  const s = c.STORY_SEEDS.find((x) => x.id === sid);
  const ch = c.getChapterDef(sid);
  const kills = {};
  for (const e of s.encounters) kills[e.enemyId] = (kills[e.enemyId] ?? 0) + e.count;
  const result = {
    victory: true,
    mode: "story",
    mapId: s.mapId,
    characterId: "babaylan",
    chapterId: sid,
    regionId: s.regionId,
    time: s.duration + 20,
    level: 8 + s.difficulty,
    kills: Object.values(kills).reduce((a, b) => a + b, 0) + 1,
    damageDealt: 5000 + s.difficulty * 1000,
    weapons: [{ id: "sibat", level: 5 }],
    revived: false,
    enemyKills: kills,
    bossesDefeated: [s.bossId],
    topHit: 100 + s.difficulty * 150,
    goldCollected: 3,
  };
  const rw = p.recordRun(result);
  if (sid === "s001") {
    check(rw.chapterFirstClear === true, "s001 first-clear flagged");
    check(rw.nextChapterId === "s002", "s001 unlocks s002", rw.nextChapterId);
    check(rw.discoveredRegions?.includes(s.regionId), "s001 discovers its region", rw.discoveredRegions);
    check((rw.newEnemies?.length ?? 0) >= 4, "s001 reveals new bestiary entries", rw.newEnemies);
    prof = p.getProfile();
    check(p.isChapterUnlocked("s002", prof) === true, "s002 unlocked after victory");
    check(p.isChapterUnlocked("s003", prof) === false, "s003 still locked");
    check(p.isChapterUnlocked("s019", prof) === true, "act II opener unlocked after s001");
    check(prof.stats.totalKills === result.kills, "kill stat tracked");
    check(prof.stats.bossesKilled === 1, "boss kill stat tracked");
    check(prof.stats.topHit === result.topHit, "top hit tracked");
    check(prof.claimedAchievements.includes("a_story_1") && prof.claimedAchievements.includes("a_win_1") && prof.claimedAchievements.includes("a_boss_1"), "first-win achievements auto-complete", prof.claimedAchievements);
    check(rw.totalGold > 0 && prof.stats.goldEarned === rw.totalGold, "gold earned tracked", { total: rw.totalGold, earned: prof.stats.goldEarned });
    check((rw.newAchievements?.length ?? 0) > 0 && rw.achievementGold > 0, "achievement rewards returned");
  }
  if (sid === "s018") {
    check(rw.unlockedCharacter === "bantay", "s018 unlocks hero bantay", rw.unlockedCharacter);
    check(Boolean(rw.gearDrop), "s018 grants gear");
    check(Boolean(rw.itemDrop), "s018 grants an item", rw.itemDrop);
  }
  guard++;
}
prof = p.getProfile();
const STORY_TOTAL = c.STORY_ORDER.length;
check(STORY_TOTAL === 119, "119 Alamat tales in the library", STORY_TOTAL);
check(guard === STORY_TOTAL, `${STORY_TOTAL} runs simulated`, guard);
check(prof.completedChapters.length === STORY_TOTAL, "all tales recorded", prof.completedChapters.length);
check(prof.discoveredRegions.length === 17, "all 17 regions discovered", prof.discoveredRegions.length);
check(prof.totalWins === STORY_TOTAL && prof.totalRuns === STORY_TOTAL, "run/win totals");
check(prof.stats.totalPlaytime > 0, "playtime accumulated across runs", prof.stats.totalPlaytime);
check(prof.characterRuns.babaylan === STORY_TOTAL, "character run counts tracked", prof.characterRuns.babaylan);
check(p.favoriteCharacter(prof) === "babaylan", "favourite character derived from run counts");
check(p.accountLevelInfo(prof).level >= 15, "full campaign reaches a high account level", p.accountLevelInfo(prof));
const fullMilestones = p.profileMilestones(prof);
check(fullMilestones.find((m) => m.def.id === "m_story_all")?.done === true, "story-all milestone completes after every tale");
check(fullMilestones.find((m) => m.def.id === "m_region_17")?.done === true, "all-regions milestone completes");
check(fullMilestones.find((m) => m.def.id === "m_level_15")?.done === true, "level 15 milestone completes");
check(p.unlockedProfileFrames(prof).length === 7, "all profile frames unlocked at campaign level", p.unlockedProfileFrames(prof).length);
for (const hid of storyHeroes) check(prof.unlockedCharacters.includes(hid), "story hero unlocked after full clear: " + hid);
check(prof.claimedAchievements.includes("a_story_100"), "100-story achievement unlocked");
check(prof.claimedAchievements.includes("a_region_17"), "all-regions achievement unlocked");
check(prof.claimedAchievements.includes("a_boss_40"), "40-boss achievement unlocked");
check(prof.claimedAchievements.includes("a_items_60") || prof.ownedItems.length < 60, "60-item achievement consistent", { owned: prof.ownedItems.length, claimed: prof.claimedAchievements.includes("a_items_60") });
const storyHeroAch = prof.claimedAchievements.filter((id) => c.achievementById(id)?.metric === "storiesCleared").length;
check(storyHeroAch >= 6, "story milestones achievements claimed", storyHeroAch);

/* ------------------------------------------------------------------ */
/*  5. Story unlock chain rules                                        */
/* ------------------------------------------------------------------ */
section("Unlock chain rules");
store.clear();
store.set("anito-profile-v2", JSON.stringify({ version: 4, gold: 0 }));
reloadProfile();
check(p.isChapterUnlocked("ch1", p.getProfile()) === true, "ch1 open");
check(p.isChapterUnlocked("ch2", p.getProfile()) === false, "ch2 locked before ch1");
check(p.isChapterUnlocked("s001", p.getProfile()) === true && p.isChapterUnlocked("s019", p.getProfile()) === false, "act openers locked until predecessor");
p.recordRun({
  victory: true, mode: "story", mapId: "baryo", characterId: "babaylan", chapterId: "ch1",
  time: 130, level: 10, kills: 90, damageDealt: 8000, weapons: [{ id: "sibat", level: 3 }], revived: false,
  enemyKills: { tiyanak: 50, sigbin: 30, kapre: 1 }, bossesDefeated: ["kapre"], topHit: 200, goldCollected: 0,
});
let pr = p.getProfile();
check(pr.completedChapters.includes("ch1") && p.isChapterUnlocked("ch2", pr), "ch1 victory unlocks ch2");
check(pr.unlockedCharacters.includes("bagani"), "ch1 first clear unlocks Bagani");
check(pr.ownedItems.includes("anting"), "ch1 first clear grants anting");
check(pr.seenEnemies.includes("kapre") && pr.seenEnemies.includes("tiyanak"), "chapter kills register in bestiary");
const ch1Reward = p.recordRun({
  victory: true, mode: "story", mapId: "baryo", characterId: "babaylan", chapterId: "ch1",
  time: 100, level: 10, kills: 90, damageDealt: 8000, weapons: [], revived: false, enemyKills: {}, bossesDefeated: [],
});
check(ch1Reward.chapterFirstClear === false && ch1Reward.bonusGold > 0 && ch1Reward.bonusGold < 120, "replay gives reduced bonus, no first-clear", ch1Reward.bonusGold);

/* ------------------------------------------------------------------ */
/*  6. Endless + endless achievements                                  */
/* ------------------------------------------------------------------ */
section("Endless mode bookkeeping");
p.recordRun({
  victory: false, mode: "endless", mapId: "dagat", characterId: "babaylan",
  time: 320, level: 14, kills: 260, damageDealt: 20000, weapons: [{ id: "sibat", level: 5 }], revived: false,
  enemyKills: Object.fromEntries(c.ENEMY_ORDER.slice(0, 25).map((id) => [id, 1])), bossesDefeated: ["kugtong"], topHit: 900, goldCollected: 10,
});
pr = p.getProfile();
check(pr.stats.bestEndlessTime === 320, "endless best time tracked", pr.stats.bestEndlessTime);
check(pr.bestTimes["endless:dagat"] === 320, "endless best key stored", pr.bestTimes["endless:dagat"]);
check(pr.seenEnemies.length >= 25, "endless encounters expand bestiary", pr.seenEnemies.length);
check(pr.claimedAchievements.includes("a_endless_300"), "5-minute endless achievement unlocked");
check(pr.stats.maxLevel >= 14, "max level stat tracked");

/* ------------------------------------------------------------------ */
/*  7. Profile progression, customization & save recovery              */
/* ------------------------------------------------------------------ */
section("Profile progression, customization & save recovery");
store.clear();
store.set("anito-profile-v2", JSON.stringify({ version: 4, gold: 100 }));
reloadProfile();
check(p.getProfile().version === 5, "v4 save migrates to v5");
check(p.accountLevelInfo(p.getProfile()).level === 1, "fresh profile starts at level 1");
{
  const run = {
    victory: true, mode: "story", mapId: "baryo", characterId: "babaylan", chapterId: "ch1",
    time: 150, level: 9, kills: 80, damageDealt: 7000, weapons: [{ id: "sibat", level: 3 }], revived: false,
    enemyKills: { tiyanak: 40, sigbin: 30, kapre: 1 }, bossesDefeated: ["kapre"], topHit: 220, goldCollected: 5,
  };
  p.recordRun(run);
  let cur = p.getProfile();
  check(cur.stats.totalPlaytime === 150, "run time added to total playtime", cur.stats.totalPlaytime);
  check(cur.characterRuns.babaylan === 1, "run counted for the played hero", cur.characterRuns);
  check(p.favoriteCharacter(cur) === "babaylan", "favourite hero is the most-played hero");
  const lvl = p.accountLevelInfo(cur);
  check(lvl.level >= 2 && lvl.xp > 0 && lvl.progress >= 0 && lvl.progress <= 1, "account level & XP derived from run", lvl);
  check(p.xpForAccountLevel(1) === 150 && p.xpForAccountLevel(3) === 350, "account XP curve");

  // Avatar customization
  check(p.setAvatarCharacter("bagani") === true, "avatar can be set to an unlocked hero");
  check(p.setAvatarCharacter("sultan") === false, "avatar rejects a locked hero");
  check(p.getProfile().avatarCharacter === "bagani", "avatar updated");

  // Frame unlocking by level
  const levelNow = p.accountLevelInfo(cur).level;
  check(levelNow >= 2, "level 2 reached after first victory", levelNow);
  check(p.setProfileFrame("parol") === true, "unlocked frame equips");
  check(p.setProfileFrame("liwayway") === false, "high-level frame stays locked");
  check(p.getProfile().profileFrame === "parol", "locked frame does not replace current");
  check(p.setProfileFrame("does_not_exist") === false, "unknown frame rejected");
  check(p.profileFrameById("parol").id === "parol", "frame lookup");

  reloadProfile();
  check(p.getProfile().avatarCharacter === "bagani", "avatar persists after reload");
  check(p.getProfile().profileFrame === "parol", "frame persists after reload");

  // Achievement showcase
  const claimed = p.getProfile().claimedAchievements;
  check(claimed.length >= 2, "first victory unlocks achievements", claimed);
  const [a1, a2, a3] = claimed;
  check(p.toggleShowcaseAchievement("a_win_5") === null, "unclaimed achievement cannot be pinned");
  check(p.toggleShowcaseAchievement(a1) === true, "pin first achievement");
  check(p.toggleShowcaseAchievement(a1) === false, "unpin first achievement");
  check(p.getProfile().showcaseAchievements.length === 0, "showcase empty after unpin");
  check(p.toggleShowcaseAchievement(a1) === true, "re-pin first achievement");
  check(p.getProfile().showcaseAchievements[0] === a1, "first achievement pinned again");
  check(p.toggleShowcaseAchievement(a2) === true, "pin second achievement");
  if (claimed.length >= 3) {
    check(p.toggleShowcaseAchievement(a3) === true, "pin third achievement");
    const fourth = claimed.find((id) => ![a1, a2, a3].includes(id));
    if (fourth) check(p.toggleShowcaseAchievement(fourth) === null, "showcase caps at three achievements");
  }
  reloadProfile();
  check(p.getProfile().showcaseAchievements[0] === a1, "showcase persists after reload");

  // Milestones
  const ms = p.profileMilestones(p.getProfile());
  check(ms.length >= 16, "profile milestones available", ms.length);
  check(ms.find((m) => m.def.id === "m_first_dawn")?.done === true, "first-dawn milestone completes");
  check(ms.find((m) => m.def.id === "m_story_10")?.done === false, "story milestone tracks progress");
  check(ms.every((m) => m.value <= m.def.goal), "milestone values clamp to goal");

  // Export / import
  p.setPlayerName("Backup Tester");
  const dump = p.exportProfile();
  check(JSON.parse(dump).playerName === "Backup Tester", "export produces valid JSON");
  check(p.importProfile("{not json")?.ok === false, "import rejects malformed JSON");
  check(p.importProfile("[1,2,3]")?.ok === false, "import rejects arrays");
  check(p.importProfile(JSON.stringify({ hello: "world" }))?.ok === false, "import rejects unrelated JSON");
  p.setPlayerName("Changed");
  check(p.getProfile().playerName === "Changed", "name changed before restore");
  const importRes = p.importProfile(dump);
  check(importRes.ok === true, "import accepts exported save");
  check(p.getProfile().playerName === "Backup Tester", "import restores saved name");
  check(p.getProfile().gold === JSON.parse(dump).gold, "import restores gold");
  check(p.getProfile().avatarCharacter === "bagani", "import restores avatar");

  // Save recovery: corrupt primary falls back to the rolling backup.
  check(store.has("anito-profile-v2-backup"), "backup key written after save");
  store.set("anito-profile-v2", "{corrupted!!!");
  reloadProfile();
  const recovered = p.getProfile();
  check(recovered.playerName === "Backup Tester", "corrupted primary recovered from backup", recovered.playerName);
  check(store.has("anito-profile-v2") && store.get("anito-profile-v2").startsWith("{"), "recovered primary rewritten");
  check(recovered.avatarCharacter === "bagani", "recovered profile keeps customization");

  // Missing primary with backup present recovers too.
  store.delete("anito-profile-v2");
  reloadProfile();
  check(p.getProfile().playerName === "Backup Tester", "missing primary restored from backup");

  // Bad data sanitisation
  store.set("anito-profile-v2", JSON.stringify({
    version: 5, musicVolume: 999, sfxVolume: -50, quality: "ultra",
    avatarCharacter: "sultan", profileFrame: "liwayway", showcaseAchievements: ["a_win_1", "a_win_1", "nope"],
    totalRuns: -9, totalWins: "abc", stats: { totalKills: -100, totalPlaytime: -5 },
    claimedAchievements: ["a_win_1", "bogus"],
  }));
  reloadProfile();
  const cleaned = p.getProfile();
  check(cleaned.musicVolume === 100 && cleaned.sfxVolume === 0, "audio levels clamped to 0..100", { m: cleaned.musicVolume, s: cleaned.sfxVolume });
  check(cleaned.quality === "high", "invalid quality falls back to high");
  check(cleaned.avatarCharacter === "babaylan", "locked avatar falls back to active hero", cleaned.avatarCharacter);
  check(cleaned.profileFrame === "habing_daan", "locked frame falls back to default", cleaned.profileFrame);
  check(cleaned.showcaseAchievements.length <= 3 && cleaned.showcaseAchievements.every((id) => cleaned.claimedAchievements.includes(id)), "showcase sanitised", cleaned.showcaseAchievements);
  check(cleaned.totalRuns === 0 && cleaned.totalWins === 0, "invalid run totals coerced to 0");
  check(cleaned.stats.totalKills === 0 && cleaned.stats.totalPlaytime === 0, "invalid stats coerced to 0");
  check(!cleaned.claimedAchievements.includes("bogus"), "unknown achievements removed");

  // Reset
  p.resetProfile();
  check(p.getProfile().totalRuns === 0 && p.getProfile().playerName === "", "reset clears profile");
  check(!store.has("anito-profile-v2") && !store.has("anito-profile-v2-backup"), "reset removes primary and backup");
  reloadProfile();
  check(p.getProfile().stats.totalKills === 0, "reset persists across reload");
}

/* ------------------------------------------------------------------ */
/*  8. Settings: audio mix & effects quality                           */
/* ------------------------------------------------------------------ */
section("Settings: audio mix & effects quality");
{
  p.setMusicVolume(35);
  p.setSfxVolume(120);
  p.setQuality("low");
  let cur = p.getProfile();
  check(cur.musicVolume === 35, "music volume saved", cur.musicVolume);
  check(cur.sfxVolume === 100, "sfx volume clamped to 100", cur.sfxVolume);
  check(cur.quality === "low", "low effects quality saved");
  p.setMusicVolume(-10.4);
  check(p.getProfile().musicVolume === 0, "negative music volume clamped to 0", p.getProfile().musicVolume);
  p.setSfxVolume(64.6);
  check(p.getProfile().sfxVolume === 65, "sfx volume rounded", p.getProfile().sfxVolume);
  reloadProfile();
  cur = p.getProfile();
  check(cur.musicVolume === 0 && cur.sfxVolume === 65 && cur.quality === "low", "settings persist after reload", { m: cur.musicVolume, s: cur.sfxVolume, q: cur.quality });
  p.setQuality("high");
  check(p.getProfile().quality === "high", "quality can be switched back to high");
}

/* ------------------------------------------------------------------ */
/*  9. PWA assets & offline manifest                                   */
/* ------------------------------------------------------------------ */
section("PWA assets & offline manifest");
{
  const manifestPath = path.join(PUBLIC, "manifest.webmanifest");
  check(fs.existsSync(manifestPath), "manifest.webmanifest exists");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  check(manifest.name.includes("ANITO") && manifest.short_name === "ANITO", "manifest names the app");
  check(manifest.display === "standalone" && manifest.start_url === "/", "manifest is standalone at /");
  check(Array.isArray(manifest.icons) && manifest.icons.length >= 3, "manifest lists icons", manifest.icons?.length);
  check(manifest.icons.every((i) => fs.existsSync(path.join(PUBLIC, i.src.replace(/^\//, "")))), "every manifest icon exists");
  check(manifest.icons.some((i) => i.purpose === "maskable"), "manifest has a maskable icon");
  const swPath = path.join(ROOT, "public", "sw.js");
  check(fs.existsSync(swPath), "service worker exists");
  const sw = fs.readFileSync(swPath, "utf8");
  check(sw.includes("SKIP_WAITING") && sw.includes("precache-manifest.json") && sw.includes("caches.open"), "service worker handles updates and caching");
  check(sw.includes("/_next/static/") && sw.includes("/art/") && sw.includes("/audio/"), "service worker caches bundles, art and audio");
  const precachePath = path.join(PUBLIC, "precache-manifest.json");
  check(fs.existsSync(precachePath), "precache manifest exists");
  const precache = JSON.parse(fs.readFileSync(precachePath, "utf8"));
  check(precache.files.includes("/art/title-key.svg") && precache.files.includes("/manifest.webmanifest"), "precache lists art and manifest");
  check(precache.files.length > 300, "precache covers the full asset library", precache.files.length);
  check(precache.files.every((f) => fs.existsSync(path.join(PUBLIC, f.replace(/^\//, "")))), "every precached file exists");
  check(fs.existsSync(path.join(ROOT, "app", "layout.tsx")) && fs.readFileSync(path.join(ROOT, "app", "layout.tsx"), "utf8").includes("manifest: \"/manifest.webmanifest\""), "layout links the web manifest");
  const swEntry = fs.readFileSync(path.join(ROOT, "game", "pwa.ts"), "utf8");
  check(swEntry.includes("register(\"/sw.js\"") && swEntry.includes("beforeinstallprompt"), "client registers the SW and captures install prompt");
}

/* ------------------------------------------------------------------ */
console.log("\n──────────────────────────────────────────────");
console.log(`Tests passed: ${passed}   Failed: ${failures.length}`);
if (failures.length) {
  console.log("FAILURES:");
  for (const f of failures) console.log(" - " + f);
  process.exit(1);
}
console.log("ALL TESTS PASSED ✔");
