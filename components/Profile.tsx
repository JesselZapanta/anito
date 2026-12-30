"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ACHIEVEMENTS,
  CHAPTERS,
  CHAPTER_ORDER,
  CHARACTERS,
  CHARACTER_ORDER,
  ENEMY_ORDER,
  ITEM_ORDER,
  REGIONS,
  REGION_ORDER,
  STORY_ORDER,
  STORY_SEEDS,
  achievementById,
  loc,
} from "@/game/content";
import { PROFILE_FRAMES } from "@/game/data/profile";
import type { UIKey } from "@/game/i18n";
import {
  MAX_PLAYER_NAME,
  MAX_SHOWCASE_ACHIEVEMENTS,
  accountLevelInfo,
  canPersistLocally,
  favoriteCharacter,
  getHeroLevel,
  isCharacterUnlocked,
  profileFrameById,
  profileMilestones,
  sanitizePlayerName,
  setAvatarCharacter,
  setPlayerName,
  setProfileFrame,
  toggleShowcaseAchievement,
} from "@/game/profile";
import type { CharacterId } from "@/game/types";
import { CheckIcon, LockIcon, StarIcon, UserIcon } from "./icons";
import { MenuFrame, TopBar, type MenuChromeProps } from "./Menus";

type ProfileTab = "overview" | "customize" | "showcase" | "milestones";

const STORY_TITLE: Record<string, { en: string; tl?: string }> = Object.fromEntries(
  STORY_SEEDS.map((s) => [s.id, s.titleL]),
);

type RankKey = "novice" | "walker" | "hunter" | "warden" | "keeper" | "dawn";

function rankForLevel(level: number): RankKey {
  if (level >= 16) return "dawn";
  if (level >= 13) return "keeper";
  if (level >= 10) return "warden";
  if (level >= 6) return "hunter";
  if (level >= 3) return "walker";
  return "novice";
}

function hexA(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return `rgba(242, 193, 78, ${alpha})`;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function fmtTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function fmtPlaytime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

function fmtNum(n: number): string {
  return Math.max(0, Math.round(n)).toLocaleString("en-US");
}

function StatTile({
  label,
  value,
  sub,
  accent = "#f2c14e",
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/35 px-2.5 py-2">
      <p className="truncate text-[7.5px] font-bold uppercase tracking-[0.07em] text-[#f4ead2]/50 lg:text-[8.5px] lg:tracking-[0.16em]">
        {label}
      </p>
      <p
        className="mt-0.5 truncate font-condensed text-lg leading-none tracking-wide sm:text-xl"
        style={{ color: accent }}
      >
        {value}
      </p>
      {sub && (
        <p className="mt-0.5 truncate text-[9px] text-[#f4ead2]/45">{sub}</p>
      )}
    </div>
  );
}

function AvatarPortrait({
  heroId,
  frameId,
  size,
}: {
  heroId: CharacterId;
  frameId: string;
  size: number;
}) {
  const hero = CHARACTERS[heroId] ?? CHARACTERS["babaylan"];
  const frame = profileFrameById(frameId);
  return (
    <div
      className="profile-avatar relative shrink-0 rounded-full p-[3px]"
      style={
        {
          width: size,
          height: size,
          background: `conic-gradient(from 210deg, ${frame.accent}, ${frame.glow}, ${frame.accent}, ${frame.glow}, ${frame.accent})`,
          boxShadow: `0 0 26px ${hexA(frame.accent, 0.35)}, inset 0 0 12px ${hexA(frame.glow, 0.6)}`,
        } as CSSProperties
      }
    >
      <div className="relative h-full w-full overflow-hidden rounded-full border border-black/50 bg-[#07120f]">
        <Image
          src={hero.art}
          alt={loc(hero.nameL, "en")}
          fill
          unoptimized
          sizes={`${size}px`}
          className="object-cover object-top"
        />
      </div>
      <span
        className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border text-[12px] font-black"
        style={{
          borderColor: frame.accent,
          background: "#07120f",
          color: frame.accent,
          boxShadow: `0 0 10px ${hexA(frame.accent, 0.6)}`,
        }}
        aria-hidden="true"
      >
        {frame.glyph}
      </span>
    </div>
  );
}

export function ProfileScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    activeChar: CharacterId;
    onOpenCharacters: () => void;
    onSound: (kind: "select" | "equip" | "deny" | "star") => void;
  },
) {
  const {
    t,
    lang,
    profile,
    onBack,
    activeChar,
    onOpenCharacters,
    onSound,
    ...chrome
  } = props;

  const [tab, setTab] = useState<ProfileTab>("overview");
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const savedTimer = useRef<number | null>(null);
  const noticeTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    };
  }, []);

  const flashSaved = () => {
    setSavedFlash(true);
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSavedFlash(false), 1800);
  };

  const showNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2400);
  };

  const commitName = (raw: string) => {
    setPlayerName(sanitizePlayerName(raw));
    setNameDraft(null);
    flashSaved();
  };

  const levelInfo = accountLevelInfo(profile);
  const rank = rankForLevel(levelInfo.level);
  const frame = profileFrameById(profile.profileFrame);
  const avatarId = isCharacterUnlocked(profile.avatarCharacter, profile)
    ? profile.avatarCharacter
    : activeChar;
  const activeHero = CHARACTERS[activeChar] ?? CHARACTERS["babaylan"];
  const activeHeroRegion = REGIONS[activeHero.regionId];
  const favId = favoriteCharacter(profile);
  const favHero = CHARACTERS[favId] ?? CHARACTERS["babaylan"];
  const storiesDone = profile.completedChapters.filter((id) =>
    STORY_ORDER.includes(id),
  ).length;
  const defeats = Math.max(0, profile.totalRuns - profile.totalWins);
  const unlockedHeroes = CHARACTER_ORDER.filter((id) =>
    isCharacterUnlocked(id, profile),
  );
  const displayName = profile.playerName || t("profile.namePlaceholder");

  const nextMainId = CHAPTER_ORDER.find(
    (id) => !profile.completedChapters.includes(id),
  );
  const nextMain = nextMainId ? CHAPTERS[nextMainId] : undefined;
  const nextStoryId = nextMainId
    ? undefined
    : STORY_ORDER.find((id) => !profile.completedChapters.includes(id));
  const nextStory = nextStoryId ? STORY_ORDER.indexOf(nextStoryId) : -1;

  const getStoryTitle = (id: string): string => {
    const titleL = STORY_TITLE[id];
    return titleL ? loc(titleL, lang) : id;
  };

  const progressLine = nextMain
    ? t("profile.nextMain", {
        name: `${t("story.chapterLabel", { n: nextMain.index })} · ${loc(nextMain.titleL, lang)}`,
      })
    : nextStoryId
      ? t("profile.nextStory", {
          n: nextStory + 1,
          name: getStoryTitle(nextStoryId),
        })
      : t("profile.allStories");

  const stats: { label: string; value: string; accent?: string }[] = [
    { label: t("profile.statPlaytime"), value: fmtPlaytime(profile.stats.totalPlaytime), accent: "#8bead8" },
    { label: t("profile.statRuns"), value: fmtNum(profile.totalRuns) },
    { label: t("profile.statWins"), value: fmtNum(profile.totalWins), accent: "#8ff2a5" },
    { label: t("profile.statLosses"), value: fmtNum(defeats), accent: "#ff9b7a" },
    { label: t("profile.statKills"), value: fmtNum(profile.stats.totalKills), accent: "#ffe6a3" },
    { label: t("profile.statBosses"), value: fmtNum(profile.stats.bossesKilled), accent: "#ffb066" },
    { label: t("profile.statStories"), value: `${storiesDone}/${STORY_ORDER.length}`, accent: "#ffe6a3" },
    { label: t("profile.statRegions"), value: `${profile.discoveredRegions.length}/${REGION_ORDER.length}`, accent: "#8bead8" },
    { label: t("profile.statAchievements"), value: `${profile.claimedAchievements.length}/${ACHIEVEMENTS.length}`, accent: "#ffd166" },
    { label: t("profile.statEndless"), value: profile.stats.bestEndlessTime > 0 ? fmtTime(profile.stats.bestEndlessTime) : "—", accent: "#c9b6ff" },
    { label: t("profile.statFavorite"), value: loc(favHero.nameL, lang), accent: "#fff3d6" },
    { label: t("profile.statTopHit"), value: fmtNum(profile.stats.topHit), accent: "#ff9b7a" },
    { label: t("profile.statGold"), value: fmtNum(profile.stats.goldEarned), accent: "#f2c14e" },
    { label: t("profile.statSeen"), value: `${profile.seenEnemies.length}/${ENEMY_ORDER.length}`, accent: "#8bead8" },
    { label: t("profile.statHeroes"), value: `${unlockedHeroes.length}/${CHARACTER_ORDER.length}`, accent: "#fff3d6" },
    { label: t("profile.statItems"), value: `${profile.ownedItems.length}/${ITEM_ORDER.length}`, accent: "#ffd166" },
  ];

  const milestones = profileMilestones(profile);
  const milestonesDone = milestones.filter((m) => m.done).length;
  const claimedDefs = profile.claimedAchievements
    .map((id) => achievementById(id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const pickAvatar = (id: CharacterId) => {
    if (setAvatarCharacter(id)) onSound("equip");
    else onSound("deny");
  };
  const pickFrame = (id: string) => {
    if (setProfileFrame(id)) onSound("equip");
    else onSound("deny");
  };
  const onToggleShowcase = (id: string) => {
    const res = toggleShowcaseAchievement(id);
    if (res === null) {
      onSound("deny");
      if (profile.showcaseAchievements.length >= MAX_SHOWCASE_ACHIEVEMENTS) {
        showNotice(t("profile.showcaseFull"));
      }
    } else {
      onSound(res ? "star" : "select");
    }
  };

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: "overview", label: t("profile.tabOverview") },
    { id: "customize", label: t("profile.tabCustomize") },
    { id: "showcase", label: t("profile.tabShowcase") },
    { id: "milestones", label: t("profile.tabMilestones") },
  ];

  return (
    <MenuFrame bg={`/art/characters/bg-${avatarId}.svg`}>
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <div className="flex shrink-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h1 className="menu-title text-xl sm:text-2xl">{t("profile.title")}</h1>
        <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/85">
          {t("profile.eyebrow")}
        </span>
        <span className="ml-auto hidden max-w-md truncate text-[10px] text-[#f4ead2]/55 lg:block">
          {t("profile.sub")}
        </span>
      </div>

      <div className="mt-2 grid min-h-0 flex-1 grid-cols-[minmax(172px,0.66fr)_minmax(0,1.34fr)] gap-2 sm:gap-2.5">
        {/* ---------------- PLAYER CARD ---------------- */}
        <aside
          className="pane thin-scroll pane-scroll flex min-h-0 flex-col overflow-y-auto p-2.5 sm:p-3"
          style={{
            boxShadow: `inset 0 0 0 1px ${hexA(frame.accent, 0.2)}, 0 12px 30px rgba(0,0,0,0.35)`,
          }}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <AvatarPortrait heroId={avatarId} frameId={profile.profileFrame} size={78} />
            <div className="min-w-0 flex-1">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/80">
                {t(`profile.rank.${rank}` as UIKey)}
              </p>
              <h2 className="truncate font-display text-base font-extrabold leading-tight text-[#fff3d6] sm:text-lg">
                {profile.playerName || t("profile.namePlaceholder")}
              </h2>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8bead8]/85">
                {t("profile.level", { n: levelInfo.level })}
              </p>
              <p className="text-[9px] text-[#f4ead2]/50">
                {t("profile.xp", { xp: fmtNum(levelInfo.xp) })}
              </p>
            </div>
          </div>

          {/* XP bar */}
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#f4ead2]/55">
              <span>{t("profile.currentProgress")}</span>
              <span style={{ color: frame.accent }}>
                {Math.round(levelInfo.progress * 100)}%
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full border border-white/10 bg-black/50">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{
                  width: `${Math.max(3, Math.round(levelInfo.progress * 100))}%`,
                  background: `linear-gradient(90deg, ${frame.glow}, ${frame.accent})`,
                  boxShadow: `0 0 10px ${hexA(frame.accent, 0.6)}`,
                }}
              />
            </div>
            <p className="mt-1 text-[9px] text-[#f4ead2]/50">
              {t("profile.xpNext", {
                a: fmtNum(levelInfo.into),
                b: fmtNum(levelInfo.need),
                n: levelInfo.level + 1,
              })}
            </p>
          </div>

          {/* Display name */}
          <label className="mt-3 block">
            <span className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#f4ead2]/55">
              {t("profile.displayName")}
            </span>
            <input
              type="text"
              value={nameDraft ?? profile.playerName}
              maxLength={MAX_PLAYER_NAME}
              onChange={(e) => setNameDraft(e.target.value.slice(0, MAX_PLAYER_NAME))}
              onBlur={(e) => commitName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.currentTarget.blur();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setNameDraft(null);
                  e.currentTarget.blur();
                }
              }}
              placeholder={t("profile.namePlaceholder")}
              autoComplete="off"
              spellCheck={false}
              className="mt-1 w-full rounded-lg border border-white/15 bg-black/45 px-2 py-1.5 text-sm font-semibold text-[#fff3d6] outline-none transition focus:border-[#f2c14e]/70"
            />
            <span className="mt-1 flex items-center gap-1 text-[8.5px] text-[#f4ead2]/45" aria-live="polite">
              <StarIcon className="h-2.5 w-2.5 text-[#f2c14e]/70" />
              {savedFlash
                ? t("profile.saved")
                : canPersistLocally()
                  ? t("title.localSave")
                  : t("profile.saveOff")}
            </span>
          </label>

          {/* Current progression */}
          <div className="mt-2.5 rounded-xl border border-[#f2c14e]/20 bg-[#f2c14e]/[0.06] px-2.5 py-2">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/75">
              {t("profile.currentProgress")}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[#fff3d6]">
              {progressLine}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 text-[9px] text-[#f4ead2]/60">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[#8bead8]" />
              {t("profile.activeHero", { name: loc(activeHero.nameL, lang) })}
              <span className="text-[#f4ead2]/35">
                · {loc(activeHeroRegion?.nameL, lang)}
              </span>
            </div>
          </div>

          {/* Active hero mini-card */}
          <button
            type="button"
            onClick={onOpenCharacters}
            className="group mt-2.5 flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 p-1.5 text-left transition hover:border-[#f2c14e]/50"
          >
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#f2c14e]/35">
              <Image
                src={activeHero.art}
                alt=""
                fill
                unoptimized
                sizes="40px"
                className="object-cover object-top transition duration-300 group-hover:scale-105"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-extrabold text-[#fff3d6]">
                {loc(activeHero.nameL, lang)}
              </span>
              <span className="block truncate text-[9px] uppercase tracking-[0.12em] text-[#f4ead2]/50">
                {t("title.heroLevel", { n: getHeroLevel(profile, activeChar) })} ·{" "}
                {t("profile.viewHero")}
              </span>
            </span>
            <UserIcon className="h-4 w-4 shrink-0 text-[#f2c14e]/70" />
          </button>
        </aside>

        {/* ---------------- TAB PANE ---------------- */}
        <section className="pane flex min-h-0 min-w-0 flex-col">
          <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-white/10 p-1.5">
            {tabs.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => {
                  setTab(tb.id);
                  onSound("select");
                }}
                aria-pressed={tab === tb.id}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] transition ${
                  tab === tb.id
                    ? "bg-[#f2c14e] text-[#1a0e03] shadow-[0_0_14px_rgba(242,193,78,0.3)]"
                    : "border border-white/10 bg-black/25 text-[#f4ead2]/65 hover:border-[#f2c14e]/40 hover:text-[#ffe6a3]"
                }`}
              >
                {tb.label}
              </button>
            ))}
            {notice && (
              <span className="ml-auto rounded-full border border-[#ff8a5a]/40 bg-[#ff8a5a]/10 px-2 py-0.5 text-[9px] font-semibold text-[#ffd0b8]">
                {notice}
              </span>
            )}
          </div>

          <div className="thin-scroll pane-scroll min-h-0 flex-1 overflow-y-auto p-2 sm:p-2.5">
            {/* ============ OVERVIEW ============ */}
            {tab === "overview" && (
              <div className="anim-fade-up">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/80">
                    {t("profile.eyebrow")} · {displayName}
                  </p>
                  <p className="text-[9px] text-[#f4ead2]/45">
                    {t("profile.milestonesCount", {
                      done: milestonesDone,
                      total: milestones.length,
                    })}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
                  {stats.map((s) => (
                    <StatTile
                      key={s.label}
                      label={s.label}
                      value={s.value}
                      accent={s.accent}
                    />
                  ))}
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-1.5 lg:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                    <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#8bead8]/80">
                      {t("profile.showcaseTitle")}
                    </p>
                    {profile.showcaseAchievements.length === 0 ? (
                      <p className="mt-1 text-[11px] text-[#f4ead2]/55">
                        {t("profile.showcaseEmpty")}
                      </p>
                    ) : (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {profile.showcaseAchievements.map((id) => {
                          const a = achievementById(id);
                          if (!a) return null;
                          return (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1 rounded-full border border-[#f2c14e]/35 bg-[#f2c14e]/10 px-2 py-0.5 text-[10px] font-semibold text-[#ffe6a3]"
                            >
                              <StarIcon className="h-3 w-3" />
                              {loc(a.nameL, lang)}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                    <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#8bead8]/80">
                      {t("profile.frameTitle")}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-[#fff3d6]">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full border text-sm"
                        style={{ borderColor: frame.accent, color: frame.accent }}
                      >
                        {frame.glyph}
                      </span>
                      {loc(frame.nameL, lang)}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#f4ead2]/55">
                      {loc(frame.descL, lang)}
                    </p>
                  </div>
                </div>

                <div className="mt-2 rounded-xl border border-white/10 bg-black/25 px-2.5 py-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/70">
                    {t("profile.activeHero", { name: loc(activeHero.nameL, lang) })}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#f4ead2]/55">
                    {loc(activeHero.descL, lang)}
                  </p>
                </div>
              </div>
            )}

            {/* ============ CUSTOMIZE ============ */}
            {tab === "customize" && (
              <div className="anim-fade-up space-y-3">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/85">
                      {t("profile.avatarTitle")}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (profile.avatarCharacter === activeChar) return;
                        // Active hero is always unlocked, so this cannot fail.
                        pickAvatar(activeChar);
                      }}
                      disabled={profile.avatarCharacter === activeChar}
                      className="btn-xs-ghost disabled:opacity-40"
                    >
                      {t("profile.useActive")}
                    </button>
                  </div>
                  <p className="mt-0.5 text-[10px] text-[#f4ead2]/50">
                    {t("profile.avatarHint")}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {unlockedHeroes.map((id) => {
                      const h = CHARACTERS[id];
                      const selected = id === avatarId;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => pickAvatar(id)}
                          title={loc(h.nameL, lang)}
                          aria-pressed={selected}
                          className={`group relative h-14 w-14 overflow-hidden rounded-xl border-2 bg-black/40 transition sm:h-16 sm:w-16 ${
                            selected
                              ? "border-[#f2c14e] shadow-[0_0_16px_rgba(242,193,78,0.45)]"
                              : "border-white/10 hover:border-[#f2c14e]/55"
                          }`}
                        >
                          <Image
                            src={h.art}
                            alt={loc(h.nameL, lang)}
                            fill
                            unoptimized
                            sizes="64px"
                            className="object-cover object-top transition duration-300 group-hover:scale-105"
                          />
                          <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/90 to-transparent px-1 pb-0.5 text-center text-[8px] font-bold text-[#fff3d6]">
                            {loc(h.nameL, lang)}
                          </span>
                          {selected && (
                            <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#f2c14e] text-[#1a0e03]">
                              <CheckIcon className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/85">
                    {t("profile.frameTitle")}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#f4ead2]/50">
                    {t("profile.frameHint")}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {PROFILE_FRAMES.map((f) => {
                      const unlocked = f.minLevel <= levelInfo.level;
                      const equipped = f.id === profile.profileFrame;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => pickFrame(f.id)}
                          disabled={!unlocked}
                          aria-pressed={equipped}
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${
                            equipped
                              ? "border-[#f2c14e]/80 bg-[#f2c14e]/[0.08]"
                              : unlocked
                                ? "border-white/10 bg-black/30 hover:border-[#f2c14e]/45"
                                : "border-white/5 bg-black/25 opacity-60"
                          }`}
                          style={
                            equipped
                              ? { boxShadow: `0 0 16px ${hexA(f.accent, 0.25)}` }
                              : undefined
                          }
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-base font-black"
                            style={{
                              borderColor: unlocked ? f.accent : "#666",
                              color: unlocked ? f.accent : "#888",
                              background: `radial-gradient(circle, ${hexA(f.glow, unlocked ? 0.55 : 0.2)}, transparent 72%)`,
                            }}
                          >
                            {unlocked ? f.glyph : <LockIcon className="h-3.5 w-3.5" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11px] font-extrabold text-[#fff3d6]">
                              {loc(f.nameL, lang)}
                            </span>
                            <span className="block text-[9px] leading-snug text-[#f4ead2]/55">
                              {unlocked
                                ? equipped
                                  ? t("profile.frameEquipped")
                                  : loc(f.descL, lang)
                                : t("profile.frameLocked", { n: f.minLevel })}
                            </span>
                          </span>
                          {equipped && (
                            <CheckIcon className="h-4 w-4 shrink-0 text-[#f2c14e]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ============ SHOWCASE ============ */}
            {tab === "showcase" && (
              <div className="anim-fade-up">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/85">
                  {t("profile.showcaseTitle")}
                </p>
                <p className="mt-0.5 text-[10px] text-[#f4ead2]/50">
                  {t("profile.showcaseHint")}
                </p>

                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {Array.from({ length: MAX_SHOWCASE_ACHIEVEMENTS }).map((_, i) => {
                    const id = profile.showcaseAchievements[i];
                    const a = id ? achievementById(id) : undefined;
                    return (
                      <div
                        key={i}
                        className={`flex min-h-[62px] flex-col justify-center rounded-xl border p-2 ${
                          a
                            ? "border-[#f2c14e]/50 bg-gradient-to-br from-[#f2c14e]/15 to-transparent"
                            : "border-dashed border-white/15 bg-black/25"
                        }`}
                      >
                        {a ? (
                          <>
                            <span className="flex items-center gap-1 text-[10px] font-extrabold leading-tight text-[#ffe6a3]">
                              <StarIcon className="h-3 w-3 shrink-0" />
                              <span className="truncate">{loc(a.nameL, lang)}</span>
                            </span>
                            <span className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-[#f4ead2]/60">
                              {loc(a.descL, lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleShowcase(id)}
                              className="mt-1 self-start text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#ffb08a] hover:text-[#ffd0b8]"
                            >
                              {t("profile.showcaseRemove")}
                            </button>
                          </>
                        ) : (
                          <span className="text-center text-[9px] uppercase tracking-[0.16em] text-[#f4ead2]/35">
                            {t("profile.showcaseEmpty")}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/85">
                  {t("profile.showcasePick")}
                  <span className="ml-1.5 text-[#f4ead2]/45">
                    ({profile.showcaseAchievements.length}/{MAX_SHOWCASE_ACHIEVEMENTS})
                  </span>
                </p>
                {claimedDefs.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-white/10 bg-black/25 p-3 text-[11px] text-[#f4ead2]/50">
                    {t("profile.showcaseNone")}
                  </p>
                ) : (
                  <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {claimedDefs.map((a) => {
                      const pinned = profile.showcaseAchievements.includes(a.id);
                      return (
                        <div
                          key={a.id}
                          className={`flex items-center gap-2 rounded-xl border p-2 ${
                            pinned
                              ? "border-[#f2c14e]/60 bg-[#f2c14e]/[0.08]"
                              : "border-white/10 bg-black/30"
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#f2c14e]/30 bg-black/40 text-[#f2c14e]">
                            <StarIcon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11px] font-extrabold text-[#fff3d6]">
                              {loc(a.nameL, lang)}
                            </span>
                            <span className="block truncate text-[9px] text-[#f4ead2]/55">
                              {loc(a.descL, lang)}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleShowcase(a.id)}
                            className={`shrink-0 rounded-lg border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] transition ${
                              pinned
                                ? "border-[#f2c14e]/60 bg-[#f2c14e]/20 text-[#ffe6a3]"
                                : "border-white/15 bg-black/40 text-[#f4ead2]/70 hover:border-[#f2c14e]/50 hover:text-[#ffe6a3]"
                            }`}
                          >
                            {pinned
                              ? t("profile.showcaseRemove")
                              : t("profile.showcaseAdd")}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============ MILESTONES ============ */}
            {tab === "milestones" && (
              <div className="anim-fade-up">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/85">
                    {t("profile.milestonesTitle")}
                  </p>
                  <span className="text-[10px] font-semibold text-[#8bead8]/85">
                    {t("profile.milestonesCount", {
                      done: milestonesDone,
                      total: milestones.length,
                    })}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full border border-white/10 bg-black/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8bead8] to-[#f2c14e]"
                    style={{
                      width: `${Math.round((milestonesDone / Math.max(1, milestones.length)) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {milestones.map(({ def, value, done }) => (
                    <div
                      key={def.id}
                      className={`rounded-xl border p-2 ${
                        done
                          ? "border-[#8bead8]/40 bg-[#8bead8]/[0.06]"
                          : "border-white/10 bg-black/30"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            done
                              ? "border-[#8bead8] bg-[#8bead8]/20 text-[#8bead8]"
                              : "border-white/15 text-[#f4ead2]/30"
                          }`}
                        >
                          {done ? (
                            <CheckIcon className="h-3 w-3" />
                          ) : (
                            <LockIcon className="h-2.5 w-2.5" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11px] font-extrabold text-[#fff3d6]">
                          {loc(def.nameL, lang)}
                        </span>
                        <span className="shrink-0 font-condensed text-[11px] tracking-wider text-[#f2c14e]/85">
                          {value}/{def.goal}
                        </span>
                      </div>
                      <p className="mt-1 text-[9.5px] leading-snug text-[#f4ead2]/55">
                        {loc(def.descL, lang)}
                      </p>
                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/50">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.round((value / Math.max(1, def.goal)) * 100)}%`,
                            background: done ? "#8bead8" : "#f2c14e",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </MenuFrame>
  );
}


