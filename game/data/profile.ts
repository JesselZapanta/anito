import type { L } from "../types";

/* ------------------------------------------------------------------ */
/*  PLAYER PROFILE — decorations, milestones & progression metadata    */
/* ------------------------------------------------------------------ */

export interface ProfileFrameDef {
  id: string;
  nameL: L;
  descL: L;
  /** Account level required to unlock this frame. */
  minLevel: number;
  /** Primary border / accent colour. */
  accent: string;
  /** Secondary glow colour. */
  glow: string;
  /** Short glyph used inside the frame ring. */
  glyph: string;
}

/**
 * Unlockable profile decorations. Purely cosmetic: they change the avatar rim
 * and backdrop of the player card, never gameplay.
 */
export const PROFILE_FRAMES: ProfileFrameDef[] = [
  {
    id: "habing_daan",
    nameL: { en: "Woven Mat", tl: "Habing Daan" },
    descL: {
      en: "A simple buri-mat rim given to every babaylan who answers the night.",
      tl: "Simpleng gilid na yari sa buri, ibinibigay sa bawat babaylang sumasagot sa gabi.",
    },
    minLevel: 1,
    accent: "#d9b97a",
    glow: "#6b4a22",
    glyph: "◇",
  },
  {
    id: "parol",
    nameL: { en: "Parol Star", tl: "Bituin ng Parol" },
    descL: {
      en: "A five-point lantern star for keepers who have already walked a few nights.",
      tl: "Limang-sungay na bituin ng parol para sa mga tagapag-ingat na nakalakad na ng ilang gabi.",
    },
    minLevel: 2,
    accent: "#ffd166",
    glow: "#8c5a12",
    glyph: "✦",
  },
  {
    id: "apoy",
    nameL: { en: "Alipato Flame", tl: "Alipato ng Apoy" },
    descL: {
      en: "Drifting embers frame a player who has felt the heat of many battles.",
      tl: "Mga lumilipad na alipato ang bumabalot sa manlalarong naramdaman na ang init ng maraming labanan.",
    },
    minLevel: 4,
    accent: "#ff8a4d",
    glow: "#7a2410",
    glyph: "✹",
  },
  {
    id: "gubat",
    nameL: { en: "Gubat Vine", tl: "Baging ng Gubat" },
    descL: {
      en: "Living forest vines for those the deep woods have learned to respect.",
      tl: "Buhay na baging ng gubat para sa mga natutunan nang igalang ng kaloob-looban ng kakahuyan.",
    },
    minLevel: 6,
    accent: "#6fd38f",
    glow: "#1d4d33",
    glyph: "❧",
  },
  {
    id: "dagat",
    nameL: { en: "Dagat Tide", tl: "Alon ng Dagat" },
    descL: {
      en: "Sea-foam and tide rings for a traveller of the seven thousand islands.",
      tl: "Bula at mga singsing ng alon para sa manlalakbay ng pitong libong pulo.",
    },
    minLevel: 9,
    accent: "#5cc8ff",
    glow: "#0f3d5c",
    glyph: "≈",
  },
  {
    id: "buwan",
    nameL: { en: "Buwan Eclipse", tl: "Eklipse ng Buwan" },
    descL: {
      en: "A moon-ringed halo for veterans who have stared down the moon-eater.",
      tl: "Halo na napapalibutan ng buwan para sa mga beteranong hinarap ang lumalamon sa buwan.",
    },
    minLevel: 12,
    accent: "#c9b6ff",
    glow: "#3a2a6b",
    glyph: "☾",
  },
  {
    id: "liwayway",
    nameL: { en: "Breaking Dawn", tl: "Bukang-liwayway" },
    descL: {
      en: "The golden rim of first light, earned by those who have seen the whole long night through.",
      tl: "Gintong gilid ng unang liwanag, para sa mga nakatawid sa buong mahabang gabi.",
    },
    minLevel: 16,
    accent: "#ffe66d",
    glow: "#8a5a0a",
    glyph: "☀",
  },
];

export type ProfileMilestoneMetric =
  | "level"
  | "wins"
  | "stories"
  | "regions"
  | "enemiesSeen"
  | "bosses"
  | "achievements"
  | "endlessTime"
  | "heroes"
  | "items";

export interface ProfileMilestoneDef {
  id: string;
  nameL: L;
  descL: L;
  metric: ProfileMilestoneMetric;
  goal: number;
}

/** Profile milestones shown on the player card (progress is derived, never stored). */
export const PROFILE_MILESTONES: ProfileMilestoneDef[] = [
  {
    id: "m_first_dawn",
    nameL: { en: "First Dawn", tl: "Unang Liwayway" },
    descL: { en: "Win your first run.", tl: "Manalo sa iyong unang takbo." },
    metric: "wins",
    goal: 1,
  },
  {
    id: "m_story_10",
    nameL: { en: "Storyteller", tl: "Mangangatha" },
    descL: { en: "Complete 10 Alamat tales.", tl: "Tapusin ang 10 kuwento ng Alamat." },
    metric: "stories",
    goal: 10,
  },
  {
    id: "m_level_5",
    nameL: { en: "Seasoned Babaylan", tl: "Beteranong Babaylan" },
    descL: { en: "Reach account level 5.", tl: "Umabot sa account level 5." },
    metric: "level",
    goal: 5,
  },
  {
    id: "m_region_8",
    nameL: { en: "Island Hopper", tl: "Manlalakbay ng Pulo" },
    descL: { en: "Discover 8 regions on the Philippine map.", tl: "Tumuklas ng 8 rehiyon sa mapa ng Pilipinas." },
    metric: "regions",
    goal: 8,
  },
  {
    id: "m_seen_40",
    nameL: { en: "Field Scholar", tl: "Dalubhasa sa Nilalang" },
    descL: { en: "Encounter 40 different creatures.", tl: "Makasalamuha ang 40 iba't ibang nilalang." },
    metric: "enemiesSeen",
    goal: 40,
  },
  {
    id: "m_boss_20",
    nameL: { en: "Giant-Slayer", tl: "Tagapagpatay ng Higante" },
    descL: { en: "Defeat 20 bosses.", tl: "Talunin ang 20 boss." },
    metric: "bosses",
    goal: 20,
  },
  {
    id: "m_endless_300",
    nameL: { en: "Unbroken Vigil", tl: "Walang Patid na Pagbabantay" },
    descL: { en: "Survive 5 minutes in Endless Mode.", tl: "Mabuhay ng 5 minuto sa Endless Mode." },
    metric: "endlessTime",
    goal: 300,
  },
  {
    id: "m_achievement_20",
    nameL: { en: "Decorated Keeper", tl: "Ginintuang Tagapag-ingat" },
    descL: { en: "Unlock 20 achievements.", tl: "Buksan ang 20 achievement." },
    metric: "achievements",
    goal: 20,
  },
  {
    id: "m_heroes_12",
    nameL: { en: "Gathering of Heroes", tl: "Pagtitipon ng mga Bayani" },
    descL: { en: "Unlock 12 playable heroes.", tl: "Buksan ang 12 bayaning malalaro." },
    metric: "heroes",
    goal: 12,
  },
  {
    id: "m_story_60",
    nameL: { en: "Keeper of Tales", tl: "Tagapag-ingat ng Alamat" },
    descL: { en: "Complete 60 Alamat tales.", tl: "Tapusin ang 60 kuwento ng Alamat." },
    metric: "stories",
    goal: 60,
  },
  {
    id: "m_level_10",
    nameL: { en: "Legend of the Barrio", tl: "Alamat ng Baryo" },
    descL: { en: "Reach account level 10.", tl: "Umabot sa account level 10." },
    metric: "level",
    goal: 10,
  },
  {
    id: "m_region_17",
    nameL: { en: "Archipelago Explorer", tl: "Manlalakbay ng Kapuluan" },
    descL: { en: "Discover all 17 regions.", tl: "Tuklasin ang lahat ng 17 rehiyon." },
    metric: "regions",
    goal: 17,
  },
  {
    id: "m_items_40",
    nameL: { en: "Relic Collector", tl: "Kolektor ng Relikya" },
    descL: { en: "Own 40 relics.", tl: "Magmay-ari ng 40 relikya." },
    metric: "items",
    goal: 40,
  },
  {
    id: "m_seen_100",
    nameL: { en: "Living Bestiary", tl: "Buhay na Ensiklopedya" },
    descL: { en: "Encounter 100 different creatures.", tl: "Makasalamuha ang 100 iba't ibang nilalang." },
    metric: "enemiesSeen",
    goal: 100,
  },
  {
    id: "m_level_15",
    nameL: { en: "Dawnbringer", tl: "Tagapagdala ng Liwayway" },
    descL: { en: "Reach account level 15.", tl: "Umabot sa account level 15." },
    metric: "level",
    goal: 15,
  },
  {
    id: "m_story_all",
    nameL: { en: "Every Tale Told", tl: "Lahat ng Kuwento" },
    descL: { en: "Complete every Alamat tale in Story Mode.", tl: "Tapusin ang lahat ng kuwento ng Alamat sa Story Mode." },
    metric: "stories",
    goal: 119,
  },
];
