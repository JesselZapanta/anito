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
import {
  ActiveHeroChip,
  MenuFrame,
  TopBar,
  type MenuChromeProps,
} from "./Menus";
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
const PROLOGUE = 0;

type Entry =
  | { kind: "chapter"; id: string; chapter: ChapterDef }
  | { kind: "story"; id: string; seed: StorySeed; chapter: ChapterDef };

function chapterDifficulty(ch: ChapterDef): number {
  return Math.max(1, Math.min(4, ch.index));
}

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-px" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`text-[9px] leading-none ${i < n ? "text-[#ffd166]" : "text-white/15"}`}
        >
          ★
        </span>
      ))}
    </span>
  );
}

/**
 * Story Mode — full-screen landscape library that combines the four original
 * prologue chapters and the 119 Alamat tales: filter/list pane on the left and
 * a single inline detail pane on the right (no modals, no page scroll).
 */
export function StoryLibraryScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    selectedChapter: string;
    onSelectChapter: (id: string) => void;
    activeChar: CharacterId;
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
    activeChar,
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
    if (act !== PROLOGUE) {
      for (const s of STORY_SEEDS) {
        if (typeof act === "number" && s.act !== act) continue;
        if (region !== "all" && s.regionId !== region) continue;
        if (diff !== "all" && s.difficulty !== diff) continue;
        if (q) {
          const regName = loc(REGIONS[s.regionId]?.nameL, lang).toLowerCase();
          const bossName = enemyName(s.bossId, lang).toLowerCase();
          const hit =
            s.titleL.en.toLowerCase().includes(q) ||
            (s.titleL.tl ?? "").toLowerCase().includes(q) ||
            regName.includes(q) ||
            bossName.includes(q) ||
            s.culturalGroup.toLowerCase().includes(q) ||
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

  const selChapter = getChapterDef(selectedChapter) ?? getChapterDef("ch1")!;
  const selKind: "chapter" | "story" = CHAPTERS[selChapter.id] ? "chapter" : "story";
  const selSeed: StorySeed | undefined =
    selKind === "story" ? storySeedById(selChapter.id) : undefined;
  const unlocked = isChapterUnlocked(selChapter.id, profile);
  const completed = profile.completedChapters.includes(selChapter.id);
  const chosenChar: CharacterId = isCharacterUnlocked(activeChar, profile)
    ? activeChar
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
    <MenuFrame bg={selMap?.art}>
      <TopBar {...chrome} t={t} lang={lang} profile={profile} onBack={onBack} showGold />

      {/* Header + filters — two slim rows, never scroll the page */}
      <div className="mb-1.5 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="menu-title text-xl sm:text-2xl">{t("story.title")}</h1>
        <span className="hidden text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/80 md:inline">
          {t("story.eyebrow")} · {t("title.alamat")}
        </span>
        <span className="rounded-full border border-[#f2c14e]/25 bg-black/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffe6a3]">
          {t("alamat.progress", { done: doneCount, total: totalTales })}
        </span>
        <div className="short-hide ml-auto hidden sm:block">
          <ActiveHeroChip t={t} lang={lang} profile={profile} activeChar={chosenChar} compact />
        </div>
      </div>

      <div className="mb-2 flex shrink-0 items-center gap-1.5">
        <div className="thin-scroll chip-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => selectAct("all")}
            className={`btn-xs-ghost shrink-0 !text-[10px] !px-2.5 !py-1.5 ${
              act === "all" ? "!border-[#f2c14e] !bg-[#f2c14e] !text-[#1a0e03]" : ""
            }`}
          >
            {t("alamat.allActs")}
          </button>
          <button
            type="button"
            onClick={() => selectAct(PROLOGUE)}
            title={t("alamat.prologueL")}
            className={`btn-xs-ghost shrink-0 !text-[10px] !px-2.5 !py-1.5 ${
              act === PROLOGUE ? "!border-[#ffd166] !bg-[#ffd166] !text-[#1a0e03]" : ""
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
              className={`btn-xs-ghost shrink-0 !text-[10px] !px-2.5 !py-1.5 ${
                act === n ? "!border-[#f2c14e] !bg-[#f2c14e] !text-[#1a0e03]" : ""
              }`}
            >
              {t("alamat.actLabel", { n })}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder={t("alamat.searchPlaceholder")}
          className="field !w-[130px] shrink-0 !py-1 !text-[11px] sm:!w-[170px]"
        />
        <select
          value={region}
          onChange={(e) => {
            setRegion(e.target.value);
            setPage(1);
          }}
          aria-label={t("alamat.region")}
          className="field hidden !w-auto shrink-0 !py-1 !text-[11px] sm:block"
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
          className="field hidden !w-auto shrink-0 !py-1 !text-[11px] md:block"
        >
          <option value="all">{t("alamat.allDifficulties")}</option>
          {[1, 2, 3, 4, 5].map((d) => (
            <option key={d} value={d}>
              {"★".repeat(d)}
            </option>
          ))}
        </select>
      </div>

      {/* Body: bounded list pane + bounded detail pane */}
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] gap-2.5">
        {/* LEFT: list */}
        <div className="pane flex min-h-0 flex-col">
          <div className="thin-scroll pane-scroll grid flex-1 grid-cols-2 content-start gap-1.5 p-1.5 max-[900px]:grid-cols-1">
            {pageItems.length === 0 ? (
              <p className="col-span-full px-3 py-8 text-center text-xs text-[#f4ead2]/60">
                {t("alamat.noResults")}
              </p>
            ) : (
              pageItems.map((entry) => {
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
                const stars = isChapter ? chapterDifficulty(entry.chapter) : entry.seed.difficulty;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectChapter(entry.id)}
                    className={`group flex min-w-0 flex-col rounded-xl border p-2 text-left transition ${
                      active
                        ? "border-[#f2c14e] bg-[#f2c14e]/[0.1] shadow-[0_0_18px_rgba(242,193,78,0.14)]"
                        : isChapter
                          ? "border-[#f2c14e]/25 bg-[#1a1508]/45 hover:border-[#f2c14e]/60"
                          : "border-white/10 bg-black/35 hover:border-[#f2c14e]/45"
                    }`}
                  >
                    <div className="flex items-center gap-1 text-[7.5px] font-bold uppercase tracking-[0.12em]">
                      <span
                        className={`truncate ${isChapter ? "text-[#ffd166]" : "text-[#f2c14e]/85"}`}
                      >
                        {eyebrow}
                      </span>
                      {sDone ? (
                        <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#2f8a62]/30 px-1.5 py-px text-[#a9f2c8]">
                          <CheckIcon className="h-2 w-2" />
                          {t("alamat.completed")}
                        </span>
                      ) : !sUnlocked ? (
                        <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 rounded-full bg-black/50 px-1.5 py-px text-[#f4ead2]/55">
                          <LockIcon className="h-2 w-2" />
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-0.5 line-clamp-1 font-display text-[13px] font-extrabold leading-tight text-[#fff3d6]">
                      {title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[10px] leading-snug text-[#f4ead2]/55">
                      {blurb}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-1 text-[9px] text-[#f4ead2]/50">
                      <span className="truncate">{where}</span>
                      <Stars n={stars} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 px-2 py-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-xs-ghost !px-2.5 !py-1 !text-[11px]"
            >
              ← {t("alamat.prev")}
            </button>
            <span className="text-[10px] font-semibold tracking-wider text-[#f4ead2]/60">
              {t("alamat.count", { n: entries.length })} · {safePage}/{pages}
            </span>
            <button
              type="button"
              disabled={safePage >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              className="btn-xs-ghost !px-2.5 !py-1 !text-[11px]"
            >
              {t("alamat.next")} →
            </button>
          </div>
        </div>

        {/* RIGHT: inline detail pane */}
        <div className="pane flex min-h-0 flex-col">
          <div className="thin-scroll pane-scroll flex-1 p-3">
            {/* Detail head */}
            <div className="flex items-start gap-2.5">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#f2c14e]/30 sm:h-16 sm:w-24">
                <Image
                  src={selMap?.art ?? "/art/map-gubat.svg"}
                  alt=""
                  fill
                  unoptimized
                  sizes="120px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/90">
                  {selSeed
                    ? `${loc(ACT_TITLES[selSeed.act] ?? selSeed.actTitleL, lang)} · #${selSeed.index}`
                    : t("alamat.prologueLabel", { n: selChapter.index })}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-black leading-tight text-[#fff3c4] sm:text-xl">
                  {selTitle}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.1em]">
                  {selSeed ? (
                    <>
                      <span className="rounded-full border border-[#f2c14e]/30 bg-[#f2c14e]/10 px-2 py-0.5 text-[#ffe6a3]">
                        {loc(REGIONS[selSeed.regionId]?.nameL, lang)}
                      </span>
                      <span className="rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[#f4ead2]/70">
                        {selSeed.culturalGroup}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="rounded-full border border-[#f2c14e]/30 bg-[#f2c14e]/10 px-2 py-0.5 text-[#ffe6a3]">
                        {t("alamat.prologue")}
                      </span>
                      <span className="rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[#f4ead2]/70">
                        {loc(MAPS[selChapter.mapId].nameL, lang)}
                      </span>
                    </>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[#f4ead2]/70">
                    <Stars n={selDifficulty} /> {loc(DIFFICULTY_NAMES[selDifficulty], lang)}
                  </span>
                  {selSeed && (
                    <span className="rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[#f4ead2]/70">
                      {t("alamat.durationValue", { s: selSeed.duration })}
                    </span>
                  )}
                  {completed && (
                    <span className="rounded-full bg-[#2f8a62]/30 px-2 py-0.5 text-[#a9f2c8]">
                      {t("alamat.completed")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {selSeed?.heroLineL && (
              <p className="mt-2 border-l-2 border-[#f2c14e]/50 pl-2 font-display text-[11.5px] italic leading-snug text-[#ffe6a3]/85">
                “{loc(selSeed.heroLineL, lang)}”
              </p>
            )}

            <div className="mt-2.5">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75">
                {t("alamat.narrative")}
              </p>
              {selSeed ? (
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#f4ead2]/85">
                  {loc(selSeed.introL, lang)} {loc(selSeed.narrativeL, lang)}
                </p>
              ) : (
                <div className="mt-0.5 space-y-1.5 text-[12px] leading-relaxed text-[#f4ead2]/85">
                  {selChapter.introL.map((p, i) => (
                    <p key={i}>{loc(p, lang)}</p>
                  ))}
                </div>
              )}
            </div>

            {selSeed && (
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ff9c78]/85">
                    {t("alamat.threat")}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/80">
                    {loc(selSeed.threatL, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ff9c78]/85">
                    {t("alamat.location")}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/80">
                    {loc(selSeed.locationL, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2 sm:col-span-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ff9c78]/85">
                    {t("alamat.featured")}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/80">
                    {loc(selSeed.charactersL, lang)}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75">
                  {t("alamat.objectives")}
                </p>
                {selSeed ? (
                  <ul className="mt-1 space-y-0.5">
                    {selSeed.objectivesL.map((o, i) => (
                      <li key={i} className="flex gap-1.5 text-[12px] leading-snug text-[#f4ead2]/85">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#f2c14e]" />
                        {loc(o, lang)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 flex gap-1.5 text-[12px] leading-snug text-[#f4ead2]/85">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#f2c14e]" />
                    {loc(selChapter.objectiveL, lang)}
                  </p>
                )}
                <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75">
                  {t("alamat.encounters")}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {encounterChips.map((e, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] text-[#f4ead2]/80"
                    >
                      <span className="font-condensed text-[12px] tracking-wider text-[#ffe6a3]">
                        {e.count}×
                      </span>{" "}
                      {enemyName(e.enemyId, lang)}
                    </span>
                  ))}
                  {bossIds.map((bid) => (
                    <span
                      key={bid}
                      className="rounded-full border border-[#ff8a3d]/45 bg-[#ff8a3d]/10 px-2 py-0.5 text-[10px] font-bold text-[#ffd9a8]"
                    >
                      ★ {enemyName(bid, lang)}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75">
                  {t("alamat.rewards")}
                </p>
                <div className="mt-1 flex flex-wrap gap-1 text-[10.5px]">
                  <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-[#fff3d6]">
                    <CoinIcon className="h-3.5 w-3.5 text-[#f2c14e]" />+
                    {selChapter.rewards.gold ?? selSeed?.rewards.gold ?? 0} {t("common.gold")}
                  </span>
                  {rewardItem && (
                    <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 py-1 pl-1 pr-2 text-[#fff3d6]">
                      <Image
                        src={rewardItem.art}
                        alt=""
                        width={22}
                        height={22}
                        unoptimized
                        className="h-5 w-5 rounded object-cover"
                      />
                      {loc(rewardItem.nameL, lang)}
                    </span>
                  )}
                  {rewardHero && (
                    <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 py-1 pl-1 pr-2 text-[#fff3d6]">
                      <Image
                        src={rewardHero.art}
                        alt=""
                        width={22}
                        height={22}
                        unoptimized
                        className="h-5 w-5 rounded object-cover object-top"
                      />
                      {loc(rewardHero.nameL, lang)}
                    </span>
                  )}
                  {selChapter.rewards.gearReward && (
                    <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-[#fff3d6]">
                      ★ {rarityLabel(selChapter.rewards.gearReward, lang)}
                    </span>
                  )}
                </div>

                {selSeed && selSeed.references.length > 0 && (
                  <details className="mt-2 rounded-lg border border-white/10 bg-black/25 p-1.5">
                    <summary className="cursor-pointer text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/75">
                      {t("alamat.references")}
                    </summary>
                    <ul className="mt-1 space-y-0.5 text-[10px] leading-snug text-[#f4ead2]/60">
                      {selSeed.references.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </div>

            {!unlocked && (
              <p className="mt-2 rounded-lg border border-[#f2c14e]/25 bg-[#f2c14e]/[0.07] px-2.5 py-1.5 text-[11px] leading-snug text-[#ffe6a3]/90">
                {prevChapter
                  ? t("alamat.needs", { name: loc(prevChapter.titleL, lang) })
                  : t("alamat.lockedHint")}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-2 text-[10px] text-[#f4ead2]/55">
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
                    <CompassIcon className="h-3 w-3" />
                    {loc(REGIONS[selSeed.regionId]?.nameL, lang)}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => selectAct(PROLOGUE)}
                  className="inline-flex items-center gap-1 text-[#8bead8] hover:underline"
                >
                  <CompassIcon className="h-3 w-3" />
                  {t("alamat.prologueL")}
                </button>
              )}
              {best > 0 && (
                <span className="ml-auto tracking-wider text-[#f2c14e]/65">
                  {t("story.best")}: {Math.floor(best / 60)}:
                  {String(Math.floor(best % 60)).padStart(2, "0")}
                </span>
              )}
            </div>
          </div>

          {/* Pinned action bar (always visible, no scrolling needed) */}
          <div className="flex shrink-0 items-center gap-2 border-t border-[#f2c14e]/15 bg-black/40 p-2">
            <div className="min-w-0 flex-1 sm:hidden">
              <ActiveHeroChip t={t} lang={lang} profile={profile} activeChar={chosenChar} compact />
            </div>
            <div className="hidden min-w-0 flex-1 items-center gap-1.5 text-[10px] text-[#f4ead2]/55 sm:flex">
              <SwordsIcon className="h-3.5 w-3.5 text-[#f2c14e]/70" />
              <span className="truncate">{t("hero.activeNamed", { name: loc(CHARACTERS[chosenChar].nameL, lang) })}</span>
            </div>
            {onOpenMap && (
              <button type="button" onClick={onOpenMap} className="btn-xs-ghost shrink-0">
                <MapIcon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t("alamat.openMap")}</span>
              </button>
            )}
            <button
              type="button"
              disabled={!unlocked}
              onClick={() => onStart(selChapter.id, chosenChar)}
              className={`shrink-0 ${unlocked ? "btn-xs-gold" : "btn-xs-ghost cursor-not-allowed opacity-50"}`}
            >
              {completed
                ? selKind === "chapter"
                  ? t("story.replay")
                  : t("alamat.replay")
                : selKind === "chapter"
                  ? t("story.start")
                  : t("alamat.start")}
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </MenuFrame>
  );
}
