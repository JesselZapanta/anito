"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  ACT_ORDER,
  ACT_TITLES,
  CHAPTERS,
  CHAPTER_ORDER,
  CHARACTERS,
  DIFFICULTY_NAMES,
  ENEMIES,
  ITEMS,
  MAPS,
  REGIONS,
  REGION_ORDER,
  STORY_SEEDS,
  STORY_ORDER,
  enemyName,
  getChapterDef,
  loc,
  rarityLabel,
  storySeedById,
  type ChapterDef,
  type StorySeed,
} from "@/game/content";
import {
  bestKeyForStory,
  isChapterUnlocked,
  isCharacterUnlocked,
} from "@/game/profile";
import type { CharacterId } from "@/game/types";
import { HeroPicker, MenuFrame, TopBar, type MenuChromeProps } from "./Menus";
import {
  ArrowRightIcon,
  CheckIcon,
  CoinIcon,
  CompassIcon,
  LockIcon,
  MapIcon,
  SwordsIcon,
} from "./icons";

const PAGE_SIZE = 12;
/** Synthetic act value for the four original prologue chapters. */
const PROLOGUE = 0;

type Entry =
  | { kind: "chapter"; id: string; chapter: ChapterDef }
  | { kind: "story"; id: string; seed: StorySeed; chapter: ChapterDef };

function chapterDifficulty(ch: ChapterDef): number {
  return Math.max(1, Math.min(4, ch.index));
}

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`text-[11px] leading-none ${i < n ? "text-[#ffd166]" : "text-white/15"}`}
        >
          ★
        </span>
      ))}
    </span>
  );
}

/**
 * Combined Story Mode screen: the four original prologue chapters and the 108
 * Alamat folklore tales live together in one library with shared filters,
 * search, pagination and a single detail panel.
 */
export function StoryLibraryScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    selectedChapter: string;
    onSelectChapter: (id: string) => void;
    selectedChar: CharacterId;
    onSelectChar: (id: CharacterId) => void;
    onStart: (chapterId: string, charId: CharacterId) => void;
    onOpenMap?: () => void;
  },
) {
  const {
    t,
    lang,
    profile,
    onBack,
    selectedChapter,
    onSelectChapter,
    selectedChar,
    onSelectChar,
    onStart,
    onOpenMap,
    ...chrome
  } = props;

  const [act, setAct] = useState<number | "all">("all");
  const [region, setRegion] = useState<string>("all");
  const [diff, setDiff] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const totalTales = CHAPTER_ORDER.length + STORY_ORDER.length;
  const doneCount = [...CHAPTER_ORDER, ...STORY_ORDER].filter((id) =>
    profile.completedChapters.includes(id),
  ).length;

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out: Entry[] = [];

    // Original four prologue chapters (treated as "Prologue" entries in CALABARZON).
    if (act === "all" || act === PROLOGUE) {
      for (const cid of CHAPTER_ORDER) {
        const ch = CHAPTERS[cid];
        if (!ch) continue;
        if (region !== "all" && region !== "region4a") continue;
        if (diff !== "all" && diff !== chapterDifficulty(ch)) continue;
        if (q) {
          const hay = [
            ch.titleL.en,
            ch.titleL.tl ?? "",
            ch.objectiveL.en,
            ch.objectiveL.tl ?? "",
            ...ch.introL.map((p) => `${p.en} ${p.tl ?? ""}`),
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) continue;
        }
        out.push({ kind: "chapter", id: cid, chapter: ch });
      }
    }

    // 108 Alamat folklore tales.
    if (act !== PROLOGUE) {
      for (const s of STORY_SEEDS) {
        if (typeof act === "number" && s.act !== act) continue;
        if (region !== "all" && s.regionId !== region) continue;
        if (diff !== "all" && s.difficulty !== diff) continue;
        if (q) {
          const regName = loc(REGIONS[s.regionId]?.nameL, lang).toLowerCase();
          const bossName = enemyName(s.bossId, lang).toLowerCase();
          const group = s.culturalGroup.toLowerCase();
          const tlTitle = s.titleL.tl?.toLowerCase() ?? "";
          const hit =
            s.titleL.en.toLowerCase().includes(q) ||
            tlTitle.includes(q) ||
            regName.includes(q) ||
            bossName.includes(q) ||
            group.includes(q) ||
            s.narrativeL.en.toLowerCase().includes(q) ||
            s.introL.en.toLowerCase().includes(q);
          if (!hit) continue;
        }
        const ch = getChapterDef(s.id);
        if (ch) out.push({ kind: "story", id: s.id, seed: s, chapter: ch });
      }
    }
    return out;
  }, [act, region, diff, query, lang]);

  const pages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const pageItems = entries.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Always keep a valid selection (defaults to the selectedChapter prop, e.g. "ch1").
  const selChapter = getChapterDef(selectedChapter) ?? getChapterDef("ch1")!;
  const selKind: "chapter" | "story" = CHAPTERS[selChapter.id] ? "chapter" : "story";
  const selSeed: StorySeed | undefined =
    selKind === "story" ? storySeedById(selChapter.id) : undefined;
  const unlocked = isChapterUnlocked(selChapter.id, profile);
  const completed = profile.completedChapters.includes(selChapter.id);
  const chosenChar: CharacterId = isCharacterUnlocked(selectedChar, profile)
    ? selectedChar
    : "babaylan";
  const best = profile.bestTimes[bestKeyForStory(selChapter.id)] ?? 0;
  const selMap = MAPS[selSeed?.mapId ?? selChapter.mapId];
  const selTitle = loc(selSeed?.titleL ?? selChapter.titleL, lang);
  const selDifficulty = selSeed ? selSeed.difficulty : chapterDifficulty(selChapter);
  const prevChapter = selChapter.requires ? getChapterDef(selChapter.requires) : undefined;
  const rewardItem = selChapter.rewards.itemId ? ITEMS[selChapter.rewards.itemId] : undefined;
  const rewardHero = selChapter.rewards.characterId
    ? CHARACTERS[selChapter.rewards.characterId]
    : undefined;
  const bossIds: string[] = selSeed
    ? [selSeed.bossId]
    : Array.from(
        new Set(
          selChapter.timeline
            .filter((e) => e.kind === "boss")
            .flatMap((e) => Object.keys(e.enemies)),
        ),
      );

  // Aggregated encounter chips for the selected entry.
  const encounterChips: { enemyId: string; count: number }[] = (() => {
    if (selSeed) {
      return selSeed.encounters
        .filter((e) => !ENEMIES[e.enemyId]?.boss)
        .map((e) => ({ enemyId: e.enemyId, count: e.count }));
    }
    const agg = new Map<string, number>();
    for (const ev of selChapter.timeline) {
      if (ev.kind === "boss") continue;
      for (const [id, n] of Object.entries(ev.enemies)) {
        if (ENEMIES[id]?.boss) continue;
        agg.set(id, (agg.get(id) ?? 0) + (n ?? 0));
      }
    }
    return Array.from(agg.entries()).map(([enemyId, count]) => ({ enemyId, count }));
  })();

  const selectAct = (value: number | "all") => {
    setAct(value);
    setPage(1);
  };

  return (
    <MenuFrame bg={selMap?.art ?? "/art/maps/map-bundok.svg"}>
      <TopBar {...chrome} t={t} lang={lang} profile={profile} onBack={onBack} showGold />

      <header className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#f2c14e]/85">
              {t("story.eyebrow")} · {t("title.alamat")}
            </p>
            <h1 className="mt-1 font-display text-3xl font-black text-[#fff3c4] sm:text-4xl">
              {t("story.title")}
            </h1>
          </div>
          <p className="rounded-full border border-[#f2c14e]/25 bg-black/40 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#ffe6a3]">
            {t("alamat.progress", { done: doneCount, total: totalTales })}
          </p>
        </div>
        <p className="mt-1.5 max-w-3xl text-sm text-[#f4ead2]/65">{t("alamat.combinedSub")}</p>
      </header>

      {/* Filters */}
      <div className="mb-4 space-y-2.5 rounded-2xl border border-white/10 bg-black/40 p-3 backdrop-blur-sm sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="thin-scroll flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => selectAct("all")}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                act === "all"
                  ? "border-[#f2c14e] bg-[#f2c14e] text-[#1a0e03]"
                  : "border-white/15 bg-black/30 text-[#f4ead2]/70 hover:border-[#f2c14e]/50"
              }`}
            >
              {t("alamat.allActs")}
            </button>
            <button
              type="button"
              onClick={() => selectAct(PROLOGUE)}
              title={t("alamat.prologueL")}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                act === PROLOGUE
                  ? "border-[#f2c14e] bg-[#f2c14e] text-[#1a0e03]"
                  : "border-white/15 bg-black/30 text-[#f4ead2]/70 hover:border-[#f2c14e]/50"
              }`}
            >
              {t("alamat.prologue")}
            </button>
            {ACT_ORDER.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => selectAct(n)}
                title={loc(ACT_TITLES[n], lang)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                  act === n
                    ? "border-[#f2c14e] bg-[#f2c14e] text-[#1a0e03]"
                    : "border-white/15 bg-black/30 text-[#f4ead2]/70 hover:border-[#f2c14e]/50"
                }`}
              >
                {t("alamat.actLabel", { n })}
              </button>
            ))}
          </div>
          <span className="ml-auto text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f4ead2]/50">
            {t("alamat.count", { n: entries.length })}
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t("alamat.searchPlaceholder")}
            className="w-full rounded-xl border border-white/15 bg-[#04100d]/80 px-3.5 py-2 text-sm text-[#fff3d6] outline-none placeholder:text-[#f4ead2]/35 focus:border-[#f2c14e]/70"
          />
          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setPage(1);
            }}
            aria-label={t("alamat.region")}
            className="rounded-xl border border-white/15 bg-[#04100d] px-3 py-2 text-sm text-[#fff3d6] outline-none focus:border-[#f2c14e]/70"
          >
            <option value="all">{t("alamat.allRegions")}</option>
            {REGION_ORDER.map((rid) => (
              <option key={rid} value={rid}>
                {loc(REGIONS[rid].nameL, lang)}
              </option>
            ))}
          </select>
          <select
            value={diff}
            onChange={(e) => {
              setDiff(e.target.value === "all" ? "all" : Number(e.target.value));
              setPage(1);
            }}
            aria-label={t("alamat.difficulty")}
            className="rounded-xl border border-white/15 bg-[#04100d] px-3 py-2 text-sm text-[#fff3d6] outline-none focus:border-[#f2c14e]/70"
          >
            <option value="all">{t("alamat.allDifficulties")}</option>
            {[1, 2, 3, 4, 5].map((d) => (
              <option key={d} value={d}>
                {"★".repeat(d)} · {loc(DIFFICULTY_NAMES[d], lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
        {/* List */}
        <div className="min-w-0">
          {pageItems.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-black/40 px-4 py-8 text-center text-sm text-[#f4ead2]/65">
              {t("alamat.noResults")}
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {pageItems.map((entry) => {
                const sUnlocked = isChapterUnlocked(entry.id, profile);
                const sDone = profile.completedChapters.includes(entry.id);
                const active = entry.id === selChapter.id;
                const isChapter = entry.kind === "chapter";
                const title = loc(isChapter ? entry.chapter.titleL : entry.seed.titleL, lang);
                const blurb = isChapter
                  ? loc(entry.chapter.objectiveL, lang)
                  : loc(entry.seed.introL, lang);
                const eyebrow = isChapter
                  ? t("alamat.prologueLabel", { n: entry.chapter.index })
                  : `${t("alamat.actLabel", { n: entry.seed.act })} · #${entry.seed.index}`;
                const where = isChapter
                  ? loc(MAPS[entry.chapter.mapId].nameL, lang)
                  : loc(REGIONS[entry.seed.regionId]?.nameL, lang);
                const stars = isChapter
                  ? chapterDifficulty(entry.chapter)
                  : entry.seed.difficulty;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectChapter(entry.id)}
                    className={`group flex flex-col rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-[#f2c14e] bg-[#f2c14e]/[0.08] shadow-[0_0_28px_rgba(242,193,78,0.14)]"
                        : isChapter
                          ? "border-[#f2c14e]/25 bg-[#1a1508]/40 hover:border-[#f2c14e]/60"
                          : "border-white/10 bg-black/35 hover:border-[#f2c14e]/45"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em]">
                      <span
                        className={
                          isChapter ? "text-[#ffd166]" : "text-[#f2c14e]/85"
                        }
                      >
                        {eyebrow}
                      </span>
                      {sDone ? (
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#2f8a62]/30 px-2 py-0.5 text-[#a9f2c8]">
                          <CheckIcon className="h-2.5 w-2.5" />
                          {t("alamat.completed")}
                        </span>
                      ) : !sUnlocked ? (
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[#f4ead2]/55">
                          <LockIcon className="h-2.5 w-2.5" />
                          {t("alamat.locked")}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 font-display text-[15px] font-extrabold leading-tight text-[#fff3d6]">
                      {title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#f4ead2]/60">
                      {blurb}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[#f4ead2]/55">
                      <span className="truncate">{where}</span>
                      <Stars n={stars} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          {pages > 1 && (
            <div className="mt-3 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-ghost-sm disabled:cursor-not-allowed disabled:opacity-35"
              >
                {t("alamat.prev")}
              </button>
              <span className="text-xs font-semibold tracking-wider text-[#f4ead2]/65">
                {t("alamat.page", { page: safePage, pages })}
              </span>
              <button
                type="button"
                disabled={safePage >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                className="btn-ghost-sm disabled:cursor-not-allowed disabled:opacity-35"
              >
                {t("alamat.next")}
              </button>
            </div>
          )}
        </div>

        {/* Detail */}
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <article className="thin-scroll max-h-none min-w-0 overflow-hidden rounded-3xl border border-[#f2c14e]/25 bg-gradient-to-b from-[#10231d] to-[#07120f] shadow-[0_24px_70px_rgba(0,0,0,0.5)] lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
            <div className="relative h-28 w-full overflow-hidden sm:h-32">
              <Image
                src={selMap?.art ?? "/art/map-gubat.svg"}
                alt=""
                fill
                unoptimized
                sizes="(max-width:1024px) 100vw, 480px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-[#07120f]/40 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/90">
                  {selSeed
                    ? `${loc(ACT_TITLES[selSeed.act] ?? selSeed.actTitleL, lang)} · #${selSeed.index}`
                    : t("alamat.prologueLabel", { n: selChapter.index })}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-black leading-tight text-[#fff3c4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-2xl">
                  {selTitle}
                </h2>
              </div>
            </div>

            <div className="space-y-3.5 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                {selSeed ? (
                  <>
                    <span className="rounded-full border border-[#f2c14e]/30 bg-[#f2c14e]/10 px-2.5 py-1 text-[#ffe6a3]">
                      {loc(REGIONS[selSeed.regionId]?.nameL, lang)}
                    </span>
                    <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[#f4ead2]/70">
                      {selSeed.culturalGroup}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="rounded-full border border-[#f2c14e]/30 bg-[#f2c14e]/10 px-2.5 py-1 text-[#ffe6a3]">
                      {t("alamat.prologue")}
                    </span>
                    <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[#f4ead2]/70">
                      {loc(MAPS[selChapter.mapId].nameL, lang)}
                    </span>
                  </>
                )}
                <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[#f4ead2]/70">
                  <Stars n={selDifficulty} /> {loc(DIFFICULTY_NAMES[selDifficulty], lang)}
                </span>
                {selSeed && (
                  <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[#f4ead2]/70">
                    {t("alamat.durationValue", { s: selSeed.duration })}
                  </span>
                )}
                {completed && (
                  <span className="rounded-full bg-[#2f8a62]/30 px-2.5 py-1 text-[#a9f2c8]">
                    {t("alamat.completed")}
                  </span>
                )}
              </div>

              {selSeed?.heroLineL && (
                <p className="border-l-2 border-[#f2c14e]/50 pl-3 font-display text-[13px] italic leading-relaxed text-[#ffe6a3]/85">
                  “{loc(selSeed.heroLineL, lang)}”
                </p>
              )}

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/75">
                  {t("alamat.narrative")}
                </p>
                {selSeed ? (
                  <p className="mt-1 text-[13px] leading-relaxed text-[#f4ead2]/85">
                    {loc(selSeed.introL, lang)} {loc(selSeed.narrativeL, lang)}
                  </p>
                ) : (
                  <div className="mt-1 space-y-2 text-[13px] leading-relaxed text-[#f4ead2]/85">
                    {selChapter.introL.map((p, i) => (
                      <p key={i}>{loc(p, lang)}</p>
                    ))}
                  </div>
                )}
              </div>

              {selSeed && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-black/25 p-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#ff9c78]/85">
                      {t("alamat.threat")}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#f4ead2]/80">
                      {loc(selSeed.threatL, lang)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/25 p-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#ff9c78]/85">
                      {t("alamat.location")}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#f4ead2]/80">
                      {loc(selSeed.locationL, lang)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/25 p-2.5 sm:col-span-2">
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#ff9c78]/85">
                      {t("alamat.featured")}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#f4ead2]/80">
                      {loc(selSeed.charactersL, lang)}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/75">
                  {t("alamat.objectives")}
                </p>
                {selSeed ? (
                  <ul className="mt-1.5 space-y-1">
                    {selSeed.objectivesL.map((o, i) => (
                      <li key={i} className="flex gap-2 text-[13px] leading-snug text-[#f4ead2]/85">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f2c14e]" />
                        {loc(o, lang)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 flex gap-2 text-[13px] leading-snug text-[#f4ead2]/85">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f2c14e]" />
                    {loc(selChapter.objectiveL, lang)}
                  </p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/75">
                  {t("alamat.encounters")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {encounterChips.map((e, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[11px] text-[#f4ead2]/80"
                    >
                      <span className="font-condensed text-sm tracking-wider text-[#ffe6a3]">
                        {e.count}×
                      </span>{" "}
                      {enemyName(e.enemyId, lang)}
                    </span>
                  ))}
                  {bossIds.map((bid) => (
                    <span
                      key={bid}
                      className="rounded-full border border-[#ff8a3d]/45 bg-[#ff8a3d]/10 px-2.5 py-1 text-[11px] font-bold text-[#ffd9a8]"
                    >
                      ★ {t("alamat.boss")}: {enemyName(bid, lang)}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/75">
                  {t("alamat.rewards")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                  <span className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-2.5 pr-3 text-[#fff3d6]">
                    <CoinIcon className="h-4 w-4 text-[#f2c14e]" />+
                    {selChapter.rewards.gold ?? selSeed?.rewards.gold ?? 0} {t("common.gold")}
                  </span>
                  {rewardItem && (
                    <span className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-1.5 pr-3 text-[#fff3d6]">
                      <Image
                        src={rewardItem.art}
                        alt=""
                        width={28}
                        height={28}
                        unoptimized
                        className="h-7 w-7 rounded-lg object-cover"
                      />
                      {t("alamat.itemReward")}: {loc(rewardItem.nameL, lang)}
                    </span>
                  )}
                  {rewardHero && (
                    <span className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-1.5 pr-3 text-[#fff3d6]">
                      <Image
                        src={rewardHero.art}
                        alt=""
                        width={28}
                        height={28}
                        unoptimized
                        className="h-7 w-7 rounded-lg object-cover"
                      />
                      {t("alamat.heroReward")}: {loc(rewardHero.nameL, lang)}
                    </span>
                  )}
                  {selChapter.rewards.gearReward && (
                    <span className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 px-2.5 py-1.5 text-[#fff3d6]">
                      {t("alamat.startingGear")}: {rarityLabel(selChapter.rewards.gearReward, lang)}
                    </span>
                  )}
                </div>
              </div>

              {selSeed && selSeed.references.length > 0 && (
                <details className="rounded-xl border border-white/10 bg-black/25 p-2.5">
                  <summary className="cursor-pointer text-[10px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75">
                    {t("alamat.references")}
                  </summary>
                  <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-[#f4ead2]/65">
                    {selSeed.references.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </details>
              )}

              {!unlocked && (
                <p className="rounded-xl border border-[#f2c14e]/25 bg-[#f2c14e]/[0.07] px-3 py-2 text-xs leading-relaxed text-[#ffe6a3]/90">
                  {prevChapter
                    ? t("alamat.needs", { name: loc(prevChapter.titleL, lang) })
                    : t("alamat.lockedHint")}
                </p>
              )}

              <div className="border-t border-white/10 pt-3">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/75">
                  {t("alamat.chooseHero")}
                </p>
                <HeroPicker
                  t={t}
                  lang={lang}
                  profile={profile}
                  selected={chosenChar}
                  onSelect={onSelectChar}
                />
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onStart(selChapter.id, chosenChar)}
                    className={`flex-1 ${unlocked ? "btn-gold-sm" : "btn-ghost-sm cursor-not-allowed opacity-50"}`}
                  >
                    <SwordsIcon className="h-4 w-4" />
                    {completed
                      ? selKind === "chapter"
                        ? t("story.replay")
                        : t("alamat.replay")
                      : selKind === "chapter"
                        ? t("story.start")
                        : t("alamat.start")}
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                  {onOpenMap && (
                    <button type="button" onClick={onOpenMap} className="btn-ghost-sm">
                      <MapIcon className="h-4 w-4" />
                      {t("alamat.openMap")}
                    </button>
                  )}
                </div>
                {best > 0 && (
                  <p className="mt-2 text-center text-[11px] tracking-wider text-[#f2c14e]/65">
                    {t("story.best")}: {Math.floor(best / 60)}:
                    {String(Math.floor(best % 60)).padStart(2, "0")}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-[#f4ead2]/55">
                {selSeed ? (
                  <>
                    <span>
                      {t("alamat.regionStories")}:{" "}
                      <strong className="text-[#ffe6a3]">
                        {STORY_SEEDS.filter((s) => s.regionId === selSeed.regionId).length}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRegion(selSeed.regionId);
                        setAct("all");
                        setDiff("all");
                        setQuery("");
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1 text-[#8bead8] hover:underline"
                    >
                      <CompassIcon className="h-3.5 w-3.5" />
                      {loc(REGIONS[selSeed.regionId]?.nameL, lang)}
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      {t("alamat.prologueL")}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectAct(PROLOGUE)}
                      className="inline-flex items-center gap-1 text-[#8bead8] hover:underline"
                    >
                      <CompassIcon className="h-3.5 w-3.5" />
                      {t("alamat.prologue")}
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </MenuFrame>
  );
}
