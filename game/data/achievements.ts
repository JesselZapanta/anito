import type { AchievementDef } from "./types";

/**
 * Achievements are evaluated against the player's profile. Progress is
 * computed live; claimed achievements are stored in profile.claimedAchievements
 * and grant their gold reward once.
 */
export const ACHIEVEMENTS: AchievementDef[] = [
  // Combat
  { id: "a_first_blood", nameL: { en: "First Blood", tl: "Unang Dugo" }, descL: { en: "Defeat your first creature of the dark.", tl: "Talunin ang unang nilalang ng dilim." }, category: "combat", metric: "kills", goal: 1, rewardGold: 20 },
  { id: "a_hunter", nameL: { en: "Night Hunter", tl: "Mangangaso ng Gabi" }, descL: { en: "Defeat 250 creatures.", tl: "Talunin ang 250 nilalang." }, category: "combat", metric: "kills", goal: 250, rewardGold: 60 },
  { id: "a_slayer", nameL: { en: "Slayer of Many", tl: "Mamamatay ng Marami" }, descL: { en: "Defeat 1,000 creatures.", tl: "Talunin ang 1,000 nilalang." }, category: "combat", metric: "kills", goal: 1000, rewardGold: 140 },
  { id: "a_legend_hunter", nameL: { en: "Legend Hunter", tl: "Tagapagpatay ng Alamat" }, descL: { en: "Defeat 5,000 creatures.", tl: "Talunin ang 5,000 nilalang." }, category: "combat", metric: "kills", goal: 5000, rewardGold: 350 },
  { id: "a_boss_1", nameL: { en: "Beast Slayer", tl: "Tagapagpatay ng Halimaw" }, descL: { en: "Defeat your first boss.", tl: "Talunin ang unang boss." }, category: "combat", metric: "bossesKilled", goal: 1, rewardGold: 40 },
  { id: "a_boss_10", nameL: { en: "Terror of Titans", tl: "Katakutan ng mga Higante" }, descL: { en: "Defeat 10 bosses.", tl: "Talunin ang 10 boss." }, category: "combat", metric: "bossesKilled", goal: 10, rewardGold: 120 },
  { id: "a_boss_40", nameL: { en: "Calamity Breaker", tl: "Tagasira ng Kalamidad" }, descL: { en: "Defeat 40 bosses.", tl: "Talunin ang 40 boss." }, category: "combat", metric: "bossesKilled", goal: 40, rewardGold: 400 },
  { id: "a_hit_500", nameL: { en: "Mighty Blow", tl: "Malakas na Dagok" }, descL: { en: "Land a single hit of 500 or more damage.", tl: "Magdulot ng isang dagok na 500 o higit pang pinsala." }, category: "combat", metric: "topHit", goal: 500, rewardGold: 60 },
  { id: "a_hit_2000", nameL: { en: "Mountain-Splitter", tl: "Tagabitak ng Bundok" }, descL: { en: "Land a single hit of 2,000 or more damage.", tl: "Magdulot ng isang dagok na 2,000 o higit pang pinsala." }, category: "combat", metric: "topHit", goal: 2000, rewardGold: 180 },
  { id: "a_level_20", nameL: { en: "Rising Ember", tl: "Tumataas na Alipato" }, descL: { en: "Reach level 20 in a single run.", tl: "Umabot sa level 20 sa isang takbo." }, category: "combat", metric: "levelReached", goal: 20, rewardGold: 80 },
  { id: "a_level_50", nameL: { en: "Blazing Spirit", tl: "Nag-aalab na Diwa" }, descL: { en: "Reach level 50 in a single run.", tl: "Umabot sa level 50 sa isang takbo." }, category: "combat", metric: "levelReached", goal: 50, rewardGold: 260 },

  // Story
  { id: "a_story_1", nameL: { en: "The First Dawn", tl: "Unang Liwayway" }, descL: { en: "Complete your first tale.", tl: "Tapusin ang unang kuwento." }, category: "story", metric: "storiesCleared", goal: 1, rewardGold: 30 },
  { id: "a_story_5", nameL: { en: "Storyteller", tl: "Mangangatha" }, descL: { en: "Complete 5 tales.", tl: "Tapusin ang 5 kuwento." }, category: "story", metric: "storiesCleared", goal: 5, rewardGold: 80 },
  { id: "a_story_15", nameL: { en: "Keeper of Legends", tl: "Tagapag-ingat ng Alamat" }, descL: { en: "Complete 15 tales.", tl: "Tapusin ang 15 kuwento." }, category: "story", metric: "storiesCleared", goal: 15, rewardGold: 150 },
  { id: "a_story_30", nameL: { en: "Chronicler of the Night", tl: "Tagasulat ng Gabi" }, descL: { en: "Complete 30 tales.", tl: "Tapusin ang 30 kuwento." }, category: "story", metric: "storiesCleared", goal: 30, rewardGold: 240 },
  { id: "a_story_60", nameL: { en: "Voice of the Islands", tl: "Tinig ng Mga Pulo" }, descL: { en: "Complete 60 tales.", tl: "Tapusin ang 60 kuwento." }, category: "story", metric: "storiesCleared", goal: 60, rewardGold: 420 },
  { id: "a_story_100", nameL: { en: "Hundred Nights", tl: "Isandaang Gabi" }, descL: { en: "Complete 100 tales.", tl: "Tapusin ang 100 kuwento." }, category: "story", metric: "storiesCleared", goal: 100, rewardGold: 800 },
  { id: "a_win_1", nameL: { en: "Dawn Breaker", tl: "Tagapagbukas ng Liwayway" }, descL: { en: "Win your first run.", tl: "Manalo sa unang takbo." }, category: "story", metric: "wins", goal: 1, rewardGold: 25 },
  { id: "a_win_25", nameL: { en: "Veteran of the Dawn", tl: "Beterano ng Liwayway" }, descL: { en: "Win 25 runs.", tl: "Manalo sa 25 takbo." }, category: "story", metric: "wins", goal: 25, rewardGold: 220 },

  // Exploration
  { id: "a_region_1", nameL: { en: "Cartographer", tl: "Mangguguhit ng Mapa" }, descL: { en: "Discover your first region.", tl: "Tumuklas ng unang rehiyon." }, category: "exploration", metric: "regionsDiscovered", goal: 1, rewardGold: 25 },
  { id: "a_region_5", nameL: { en: "Wanderer", tl: "Manlalakbay" }, descL: { en: "Discover 5 regions of the Philippines.", tl: "Tumuklas ng 5 rehiyon ng Pilipinas." }, category: "exploration", metric: "regionsDiscovered", goal: 5, rewardGold: 90 },
  { id: "a_region_12", nameL: { en: "Archipelago Explorer", tl: "Manunuklas ng Kapuluan" }, descL: { en: "Discover 12 regions.", tl: "Tumuklas ng 12 rehiyon." }, category: "exploration", metric: "regionsDiscovered", goal: 12, rewardGold: 240 },
  { id: "a_region_17", nameL: { en: "Lakbay sa Buong Pilipinas", tl: "Lakbay sa Buong Pilipinas" }, descL: { en: "Discover all 17 regions.", tl: "Tumuklas ng lahat ng 17 rehiyon." }, category: "exploration", metric: "regionsDiscovered", goal: 17, rewardGold: 700 },
  { id: "a_seen_20", nameL: { en: "Curious Eyes", tl: "Mausisang Mata" }, descL: { en: "Encounter 20 different creatures.", tl: "Makasabay ang 20 iba't ibang nilalang." }, category: "exploration", metric: "enemiesSeen", goal: 20, rewardGold: 60 },
  { id: "a_seen_60", nameL: { en: "Field Naturalist", tl: "Dalubhasa sa Nilalang" }, descL: { en: "Encounter 60 different creatures.", tl: "Makasabay ang 60 iba't ibang nilalang." }, category: "exploration", metric: "enemiesSeen", goal: 60, rewardGold: 220 },
  { id: "a_seen_all", nameL: { en: "Encyclopedia of the Dark", tl: "Ensiklopedya ng Dilim" }, descL: { en: "Encounter every creature in the bestiary.", tl: "Makasabay ang lahat ng nilalang sa ensiklopedya." }, category: "exploration", metric: "enemiesSeen", goal: 146, rewardGold: 900 },
  { id: "a_endless_300", nameL: { en: "Unbreakable", tl: "Hindi Mababasag" }, descL: { en: "Survive 5 minutes in Endless Mode.", tl: "Mabuhay ng 5 minuto sa Walang Hanggan." }, category: "exploration", metric: "endlessTime", goal: 300, rewardGold: 70 },
  { id: "a_endless_600", nameL: { en: "Longest Night", tl: "Pinakamahabang Gabi" }, descL: { en: "Survive 10 minutes in Endless Mode.", tl: "Mabuhay ng 10 minuto sa Walang Hanggan." }, category: "exploration", metric: "endlessTime", goal: 600, rewardGold: 200 },

  // Collection
  { id: "a_items_5", nameL: { en: "Collector", tl: "Kolektor" }, descL: { en: "Own 5 relics and items.", tl: "Magmay-ari ng 5 relikya at kagamitan." }, category: "collection", metric: "itemsOwned", goal: 5, rewardGold: 50 },
  { id: "a_items_20", nameL: { en: "Treasure Keeper", tl: "Tagapag-ingat ng Kayamanan" }, descL: { en: "Own 20 relics and items.", tl: "Magmay-ari ng 20 relikya at kagamitan." }, category: "collection", metric: "itemsOwned", goal: 20, rewardGold: 160 },
  { id: "a_items_40", nameL: { en: "Museum of Charms", tl: "Museo ng mga Agimat" }, descL: { en: "Own 40 relics and items.", tl: "Magmay-ari ng 40 relikya at kagamitan." }, category: "collection", metric: "itemsOwned", goal: 40, rewardGold: 380 },
  { id: "a_items_60", nameL: { en: "Complete Collection", tl: "Kumpletong Koleksyon" }, descL: { en: "Own 60 relics and items.", tl: "Magmay-ari ng 60 relikya at kagamitan." }, category: "collection", metric: "itemsOwned", goal: 60, rewardGold: 800 },
  { id: "a_equip_4", nameL: { en: "Battle Ready", tl: "Handa sa Laban" }, descL: { en: "Equip a full loadout of four items.", tl: "Magsuot ng kumpletong apat na kagamitan." }, category: "collection", metric: "itemsEquipped", goal: 4, rewardGold: 60 },
  { id: "a_hero_8", nameL: { en: "Rallying the Barrio", tl: "Pagtitipon ng Bayan" }, descL: { en: "Unlock 8 heroes.", tl: "Buksan ang 8 bayani." }, category: "collection", metric: "heroesUnlocked", goal: 8, rewardGold: 150 },
  { id: "a_hero_16", nameL: { en: "Gathering of Guardians", tl: "Pagtitipon ng mga Tagapagbantay" }, descL: { en: "Unlock 16 heroes.", tl: "Buksan ang 16 bayani." }, category: "collection", metric: "heroesUnlocked", goal: 16, rewardGold: 380 },
  { id: "a_hero_24", nameL: { en: "All the Heroes of the Night", tl: "Lahat ng Bayani ng Gabi" }, descL: { en: "Unlock all 24 heroes.", tl: "Buksan ang lahat ng 24 bayani." }, category: "collection", metric: "heroesUnlocked", goal: 24, rewardGold: 900 },

  // Mastery
  { id: "a_forge_1", nameL: { en: "First Spark", tl: "Unang Kislap" }, descL: { en: "Forge your first piece of gear.", tl: "Pandayin ang unang kagamitan." }, category: "mastery", metric: "gearForged", goal: 1, rewardGold: 20 },
  { id: "a_forge_20", nameL: { en: "Apprentice of the Forge", tl: "Aral ng Panday" }, descL: { en: "Forge 20 pieces of gear.", tl: "Pandayin ang 20 kagamitan." }, category: "mastery", metric: "gearForged", goal: 20, rewardGold: 180 },
  { id: "a_hero_max", nameL: { en: "Peak of Mastery", tl: "Rurok ng Husay" }, descL: { en: "Raise a hero to level 20.", tl: "Itaas ang isang bayani sa level 20." }, category: "mastery", metric: "heroesMaxed", goal: 1, rewardGold: 150 },
  { id: "a_hero_max_5", nameL: { en: "Legends of the Barrio", tl: "Mga Alamat ng Baryo" }, descL: { en: "Raise 5 heroes to level 20.", tl: "Itaas ang 5 bayani sa level 20." }, category: "mastery", metric: "heroesMaxed", goal: 5, rewardGold: 500 },
  { id: "a_gold_2000", nameL: { en: "Golden Harvest", tl: "Gintong Ani" }, descL: { en: "Earn 2,000 gold in total.", tl: "Kumita ng 2,000 ginto sa kabuuan." }, category: "mastery", metric: "goldEarned", goal: 2000, rewardGold: 100 },
  { id: "a_gold_20000", nameL: { en: "Treasury of the Dawn", tl: "Ingatang Ginto ng Liwayway" }, descL: { en: "Earn 20,000 gold in total.", tl: "Kumita ng 20,000 ginto sa kabuuan." }, category: "mastery", metric: "goldEarned", goal: 20000, rewardGold: 400 },
  { id: "a_runs_10", nameL: { en: "Ten Nights Strong", tl: "Sampung Gabing Matatag" }, descL: { en: "Play 10 runs.", tl: "Maglaro ng 10 takbo." }, category: "mastery", metric: "runs", goal: 10, rewardGold: 80 },
  { id: "a_runs_50", nameL: { en: "Fifty Nights", tl: "Limampung Gabi" }, descL: { en: "Play 50 runs.", tl: "Maglaro ng 50 takbo." }, category: "mastery", metric: "runs", goal: 50, rewardGold: 260 },
];

export function achievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
