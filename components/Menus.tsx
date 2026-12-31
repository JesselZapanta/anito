"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ACHIEVEMENTS,
  CHAPTERS,
  CHAPTER_ORDER,
  CHARACTERS,
  CHARACTER_ORDER,
  ENDLESS_BOSSES,
  ENEMIES,
  ENEMY_ORDER,
  GEARS,
  GEAR_ORDER,
  GEAR_SLOT_ORDER,
  ITEMS,
  ITEM_ORDER,
  ITEM_SETS,
  ITEM_SLOT_ORDER,
  MAPS,
  MAP_ORDER,
  MAX_HERO_LEVEL,
  RARITY_SELL,
  REGIONS,
  REGION_ORDER,
  STORY_ORDER,
  WEAPONS,
  WEAPON_ORDER,
  describeGear,
  describeItem,
  enemyArt,
  enemyName,
  gearSlotName,
  getChapterDef,
  heroUpgradeCost,
  itemRarityLabel,
  itemSlotName,
  loc,
  rarityLabel,
} from "@/game/content";
import type {
  CharacterId,
  GearInstance,
  GearRarity,
  GearSlot,
  ItemId,
  Language,
  MapId,
  WeaponId,
} from "@/game/types";
import type { TFunc, UIKey } from "@/game/i18n";
import {
  FORGE_TIERS,
  FORGE_TIER_ORDER,
  WEAPON_MAX_LEVEL,
  accountLevelInfo,
  activeItemSets,
  achievementProgress,
  bestKeyForEndless,
  equipGear,
  equipItem,
  equippedBy,
  equippedGearForSlot,
  forgeRarityOdds,
  getHeroBonuses,
  getHeroLevel,
  getItemLevel,
  getWeaponMastery,
  isCharacterUnlocked,
  isGearEquipped,
  isMapUnlocked,
  loadoutItemIds,
  mapUnlockHint,
  nextItemUpgradeCost,
  profileFrameById,
  sellGear,
  unequipGear,
  unequipItem,
  upgradeHero,
  upgradeItem,
  upgradeWeapon,
  weaponMasteryMul,
  weaponUpgradeCost,
  type ForgeOptions,
  type ForgeTierId,
  type Profile,
} from "@/game/profile";
import {
  ArrowLeftIcon,
  BagIcon,
  CheckIcon,
  CoinIcon,
  FlameIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  InfinityIcon,
  LockIcon,
  MapIcon,
  SettingsIcon,
  SoundOffIcon,
  SoundOnIcon,
  SwordsIcon,
  TrophyIcon,
} from "./icons";

const RARITY_KEYS: GearRarity[] = [1, 2, 3, 4, 5, 6];

function gearFrameClass(rarity: GearRarity): string {
  return rarity >= 6 ? "gear-r6" : `gear-r${rarity}`;
}
function rarityTextClass(rarity: GearRarity): string {
  return `rarity-t${rarity}`;
}

export interface MenuChromeProps {
  t: TFunc;
  lang: Language;
  profile: Profile;
  isFullscreen: boolean;
  onSetLanguage: (l: Language) => void;
  onToggleFullscreen: () => void;
  onToggleMute: () => void;
}

function fmtTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Hex colour -> rgba() string (used for the active hero's ambient glow). */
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

/* ------------------------------------------------------------------ */
/*  SHARED CHROME                                                      */
/* ------------------------------------------------------------------ */

function LanguageToggle({
  lang,
  onChange,
}: {
  lang: Language;
  onChange: (l: Language) => void;
}) {
  return (
    <div
      className="flex items-center rounded-full border border-white/15 bg-black/45 p-0.5 backdrop-blur-sm"
      role="group"
      aria-label="Language"
    >
      {(["en", "tl"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => onChange(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-2.5 py-0.5 font-condensed text-[13px] leading-none tracking-[0.12em] transition ${
            lang === code
              ? "bg-[#f2c14e] text-[#1a0e03]"
              : "text-[#f4ead2]/65 hover:text-[#ffe6a3]"
          }`}
        >
          {code === "en" ? "EN" : "TL"}
        </button>
      ))}
    </div>
  );
}

export function TopBar({
  t,
  lang,
  profile,
  isFullscreen,
  onSetLanguage,
  onToggleFullscreen,
  onToggleMute,
  onBack,
  showGold = false,
}: MenuChromeProps & { onBack?: () => void; showGold?: boolean }) {
  return (
    <div className="relative z-10 mb-2 flex shrink-0 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} className="btn-xs-ghost">
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            {t("common.back")}
          </button>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {showGold && (
          <span className="flex items-center gap-1.5 rounded-full border border-[#f2c14e]/35 bg-[#f2c14e]/10 px-2.5 py-1 font-condensed text-base leading-none tracking-wider text-[#ffe6a3]">
            <CoinIcon className="h-3.5 w-3.5 text-[#f2c14e]" />
            {profile.gold}
          </span>
        )}
        <LanguageToggle lang={lang} onChange={onSetLanguage} />
        <button
          type="button"
          onClick={onToggleMute}
          className="btn-icon !h-8 !w-8"
          aria-label={profile.muted ? t("hud.unmute") : t("hud.mute")}
          title={profile.muted ? t("hud.unmute") : t("hud.mute")}
        >
          {profile.muted ? (
            <SoundOffIcon className="h-4 w-4" />
          ) : (
            <SoundOnIcon className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="btn-icon !h-8 !w-8"
          aria-label={
            isFullscreen ? t("title.exitFullscreen") : t("title.fullscreen")
          }
          title={isFullscreen ? t("title.exitFullscreen") : t("title.fullscreen")}
        >
          {isFullscreen ? (
            <FullscreenExitIcon className="h-4 w-4" />
          ) : (
            <FullscreenIcon className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

/**
 * Full-viewport menu shell: fills the entire landscape screen and never scrolls
 * the page itself — each screen manages its own bounded inner panes instead.
 */
export function MenuFrame({
  bg,
  children,
  className = "",
}: {
  bg?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`menu-screen absolute inset-0 z-30 overflow-hidden bg-[#04100d] ${className}`}
    >
      {bg && (
        <div className="pointer-events-none absolute inset-0">
          <Image
            src={bg}
            alt=""
            fill
            unoptimized
            sizes="100vw"
            className="object-cover object-center opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#04100d]/88 via-[#04100d]/94 to-[#04100d]" />
        </div>
      )}
      <div className="menu-zoom relative mx-auto flex h-full w-full max-w-[1800px] flex-col px-3 pb-2.5 pt-2 sm:px-4 sm:pb-3 sm:pt-2.5">
        {children}
      </div>
    </section>
  );
}

/**
 * Compact "Active hero" chip used by Story / Endless / Map. The hero is chosen
 * once (persisted in the profile) — no hero picking before each game.
 */
export function ActiveHeroChip({
  t,
  lang,
  profile,
  activeChar,
  compact = false,
}: {
  t: TFunc;
  lang: Language;
  profile: Profile;
  activeChar: CharacterId;
  compact?: boolean;
}) {
  const hero = CHARACTERS[activeChar] ?? CHARACTERS["babaylan"];
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-[#f2c14e]/25 bg-black/35 px-2 py-1.5">
      <Image
        src={hero.art}
        alt=""
        width={40}
        height={40}
        unoptimized
        className="h-9 w-9 shrink-0 rounded-xl border border-[#f2c14e]/40 object-cover object-top"
      />
      <div className="min-w-0">
        <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/75">
          {t("title.activeHero")}
        </p>
        <p className="truncate text-xs font-extrabold leading-tight text-[#fff3d6]">
          {loc(hero.nameL, lang)}
        </p>
        {!compact && (
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#f4ead2]/50">
            {t("title.heroLevel", { n: getHeroLevel(profile, activeChar) })}
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  TITLE SCREEN                                                       */
/* ------------------------------------------------------------------ */

type TitleScreenId =
  | "story"
  | "mapa"
  | "endless"
  | "characters"
  | "shop"
  | "codex"
  | "profile"
  | "settings";

const TITLE_ORDER: readonly TitleScreenId[] = [
  "story",
  "mapa",
  "endless",
  "characters",
  "shop",
  "codex",
];

/** Deterministic pseudo-random in [0, 1) so server and client markup match. */
function titleRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Ambient scene overlays live in the 16:9 "stage" coordinate space (0–100% of
 * the stage element) above the active hero's full-bleed background art.
 */
const TITLE_STARS = Array.from({ length: 34 }, (_, i) => ({
  x: +(2 + titleRand(i + 1) * 96).toFixed(2),
  y: +(2 + titleRand(i + 101) * 46).toFixed(2),
  s: +(1.8 + titleRand(i + 201) * 2.2).toFixed(1),
  dur: +(2.4 + titleRand(i + 301) * 3.4).toFixed(2),
  delay: +(titleRand(i + 401) * 4.5).toFixed(2),
}));

const SKY_SHOOTERS = [
  { left: "62%", top: "4%", dur: 11, delay: 1.5 },
  { left: "38%", top: "2%", dur: 15, delay: 7 },
];

const TITLE_FIREFLIES = Array.from({ length: 16 }, (_, i) => ({
  x: +(3 + titleRand(i + 501) * 93).toFixed(2),
  y: +(46 + titleRand(i + 601) * 44).toFixed(2),
  dx: Math.round((titleRand(i + 701) - 0.5) * 110),
  dy: Math.round(-20 - titleRand(i + 801) * 70),
  dur: +(7 + titleRand(i + 901) * 6).toFixed(1),
  delay: +(titleRand(i + 1001) * 5).toFixed(2),
  s: +(5 + titleRand(i + 1101) * 4).toFixed(1),
}));

const NEAR_FIREFLIES = [
  { x: 12, y: 74, dx: 44, dy: -52, dur: 9.5, delay: 0.4, s: 9 },
  { x: 67, y: 62, dx: -38, dy: 30, dur: 11, delay: 1.8, s: 8 },
  { x: 88, y: 78, dx: -46, dy: -44, dur: 10, delay: 3.1, s: 10 },
  { x: 44, y: 88, dx: 36, dy: -54, dur: 12, delay: 2.4, s: 8 },
];

const TITLE_EMBERS = Array.from({ length: 18 }, (_, i) => ({
  x: +(2 + titleRand(i + 1201) * 96).toFixed(2),
  y: +(76 + titleRand(i + 1301) * 22).toFixed(2),
  dx: Math.round((titleRand(i + 1401) - 0.5) * 70),
  dur: +(5.5 + titleRand(i + 1501) * 4.5).toFixed(1),
  delay: +(titleRand(i + 1601) * 8).toFixed(2),
  s: +(2.6 + titleRand(i + 1701) * 2.6).toFixed(1),
}));

/** Okir-inspired corner flourish for the mode plaques. */
function PlaqueCorner({ className }: { className: string }) {
  return (
    <svg
      className={`plaque-corner ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 29.5 V10.5 Q2.5 2.5 10.5 2.5 H29.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7.5 23.5 V13.5 Q7.5 7.5 13.5 7.5 H23.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity=".55"
      />
      <path
        d="M12.5 19.5 C13 15.2 15.4 13.2 20.8 13.4 C18 15.1 16.5 16.8 16.2 19.8 Z"
        fill="currentColor"
      />
      <circle cx="10.2" cy="10.2" r="1.5" fill="currentColor" />
    </svg>
  );
}

function PlaqueCorners() {
  return (
    <>
      <PlaqueCorner className="plaque-corner-tl" />
      <PlaqueCorner className="plaque-corner-br" />
      <PlaqueCorner className="plaque-corner-bl" />
    </>
  );
}

/** Watermark emblem for the gilded Story plate: a five-point parol star. */
function ParolStar() {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path
        d="M50 9 L58.6 32.2 L82.4 33.5 L63.8 48.4 L70 71.6 L50 58.5 L30 71.6 L36.2 48.4 L17.6 33.5 L41.4 32.2 Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="42" r="8.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="50" cy="42" r="2.6" fill="currentColor" />
      <path
        d="M43 62 L36 95 M50 62 L50 96 M57 62 L64 95 M40.5 86 H59.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TitleScreen(
  props: MenuChromeProps & {
    onOpen: (screen: TitleScreenId) => void;
    activeChar: CharacterId;
    onSelectChar: (id: CharacterId) => void;
  },
) {
  const { t, lang, profile, onOpen, activeChar, onSelectChar, ...chrome } = props;
  const sceneRef = useRef<HTMLDivElement>(null);
  const menuRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  const regionsFound = profile.discoveredRegions.length;
  const nextMainId = CHAPTER_ORDER.find(
    (id) => !profile.completedChapters.includes(id),
  );
  const nextChapter = nextMainId ? CHAPTERS[nextMainId] : undefined;
  const nextStoryId = nextMainId
    ? undefined
    : STORY_ORDER.find((id) => !profile.completedChapters.includes(id));
  const nextStoryChapter = nextStoryId ? getChapterDef(nextStoryId) : undefined;
  const allTalesDone = !nextChapter && !nextStoryChapter;
  const endlessBest = profile.bestTimes[bestKeyForEndless("baryo")] ?? 0;
  const heroesUnlocked = CHARACTER_ORDER.filter((id) =>
    isCharacterUnlocked(id, profile),
  ).length;
  const unlockedHeroes = CHARACTER_ORDER.filter((id) =>
    isCharacterUnlocked(id, profile),
  );
  const activeHero = CHARACTERS[activeChar] ?? CHARACTERS["babaylan"];
  const activeHeroLevel = getHeroLevel(profile, activeHero.id);
  const activeHeroRegion = REGIONS[activeHero.regionId];
  const activeHeroIdx = Math.max(0, unlockedHeroes.indexOf(activeHero.id));
  const titleAvatar =
    CHARACTERS[profile.avatarCharacter] &&
    isCharacterUnlocked(profile.avatarCharacter, profile)
      ? CHARACTERS[profile.avatarCharacter]
      : activeHero;
  const titleLevel = accountLevelInfo(profile);
  const titleFrame = profileFrameById(profile.profileFrame);
  const cycleHero = (dir: number) => {
    if (unlockedHeroes.length < 2) return;
    const next =
      unlockedHeroes[
        (activeHeroIdx + dir + unlockedHeroes.length) % unlockedHeroes.length
      ];
    onSelectChar(next);
  };

  const items: {
    id: TitleScreenId;
    label: string;
    sub: string;
    desc: string;
    art: string;
  }[] = [
    {
      id: "story",
      label: t("title.story"),
      sub: nextChapter
        ? `${t("story.chapterLabel", { n: nextChapter.index })} · ${loc(nextChapter.titleL, lang)}`
        : nextStoryChapter
          ? `#${nextStoryChapter.index} · ${loc(nextStoryChapter.titleL, lang)}`
          : allTalesDone
            ? t("story.completed")
            : t("story.eyebrow"),
      desc: t("title.storyDesc"),
      art: "/art/map-baryo.svg",
    },
    {
      id: "mapa",
      label: t("title.mapa"),
      sub: t("mapa.discovered", { done: regionsFound, total: REGION_ORDER.length }),
      desc: t("title.mapaDesc"),
      art: "/art/maps/map-dagat.svg",
    },
    {
      id: "endless",
      label: t("title.endless"),
      sub:
        endlessBest > 0
          ? `${fmtTime(endlessBest)} · ${t("endless.best")}`
          : t("title.endlessEyebrow"),
      desc: t("title.endlessDesc"),
      art: "/art/map-gubat.svg",
    },
    {
      id: "characters",
      label: t("title.characters"),
      sub: t("title.heroesMeta", {
        unlocked: heroesUnlocked,
        total: CHARACTER_ORDER.length,
      }),
      desc: t("title.charactersDesc"),
      art: "/art/char-paraluman.svg",
    },
    {
      id: "shop",
      label: t("title.shop"),
      sub: t("title.relicsMeta", {
        owned: profile.ownedItems.length,
        total: ITEM_ORDER.length,
      }),
      desc: t("title.shopDesc"),
      art: "/art/shop-header.svg",
    },
    {
      id: "codex",
      label: t("title.codex"),
      sub: t("title.enemiesMeta", { n: ENEMY_ORDER.length }),
      desc: t("title.codexDesc"),
      art: "/art/enemy-aswang.svg",
    },
  ];

  // Pointer parallax: eases the scene layers toward the cursor.
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const tick = () => {
      cx += (tx - cx) * 0.075;
      cy += (ty - cy) * 0.075;
      el.style.setProperty("--px", cx.toFixed(4));
      el.style.setProperty("--py", cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.0015 || Math.abs(ty - cy) > 0.0015) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      queue();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      queue();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Gamepad-style menu navigation: arrows / WASD to move, Enter to confirm,
  // 1–5 to jump straight to a mode.
  useEffect(() => {
    const move = (idx: number, moveFocus: boolean) => {
      activeRef.current = idx;
      setActive(idx);
      if (moveFocus) {
        menuRefs.current[idx]?.focus({ preventScroll: true });
      }
    };
    const menuHasFocus = () =>
      menuRefs.current.some((el) => el !== null && el === document.activeElement);

    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      const forward =
        key === "arrowright" ||
        key === "arrowdown" ||
        key === "d" ||
        key === "s";
      const backward =
        key === "arrowleft" || key === "arrowup" || key === "a" || key === "w";
      if (forward || backward) {
        e.preventDefault();
        const step = forward ? 1 : -1;
        const next =
          (activeRef.current + step + TITLE_ORDER.length) % TITLE_ORDER.length;
        move(next, menuHasFocus());
        return;
      }
      if (/^[1-6]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        move(idx, false);
        onOpen(TITLE_ORDER[idx]);
        return;
      }
      if (e.key === "Enter") {
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag !== "BUTTON") {
          e.preventDefault();
          onOpen(TITLE_ORDER[activeRef.current]);
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpen]);

  const choose = (idx: number) => {
    activeRef.current = idx;
    setActive(idx);
  };
  const activeItem = items[active];

  return (
    <section className="title-screen thin-scroll absolute inset-0 z-30 overflow-x-hidden overflow-y-auto">
      {/* Full-bleed active hero background + ambient night effects */}
      <div
        ref={sceneRef}
        className="title-scene title-scene-hero pointer-events-none fixed inset-0 overflow-hidden"
        style={
          {
            "--hero-accent": activeHero.castColor,
            "--hero-primary": activeHero.look?.primary ?? "#163d30",
          } as CSSProperties
        }
        aria-hidden="true"
      >
        <div className="title-hero-bg" key={activeHero.id}>
          <Image
            src={`/art/characters/bg-${activeHero.id}.svg`}
            alt=""
            fill
            priority
            unoptimized
            draggable={false}
            sizes="100vw"
            className="title-hero-bg-img"
          />
        </div>
        <div
          className="title-hero-aura"
          style={{
            background: `radial-gradient(58% 64% at 52% 44%, ${hexA(activeHero.castColor, 0.28)} 0%, ${hexA(activeHero.castColor, 0.08)} 44%, transparent 74%)`,
          }}
        />
        <div className="title-hero-tint" />

        <div className="title-parallax">
          {/* MID — twinkling stars, shooting stars, mist and drifting fireflies */}
          <div className="title-layer title-layer-mid">
            <div className="title-cam">
              <div className="title-stage">
                {TITLE_STARS.map((s, i) => (
                  <span
                    key={`star-${i}`}
                    className="sky-star"
                    style={
                      {
                        left: `${s.x}%`,
                        top: `${s.y}%`,
                        "--s": `${s.s}px`,
                        "--dur": `${s.dur}s`,
                        "--delay": `${s.delay}s`,
                      } as CSSProperties
                    }
                  />
                ))}
                {SKY_SHOOTERS.map((s, i) => (
                  <span
                    key={`shooter-${i}`}
                    className="shooting-star"
                    style={
                      {
                        left: s.left,
                        top: s.top,
                        "--dur": `${s.dur}s`,
                        "--delay": `${s.delay}s`,
                      } as CSSProperties
                    }
                  />
                ))}
                <div className="mist-band mist-a" />
                <div className="mist-band mist-b" />
                {TITLE_FIREFLIES.map((f, i) => (
                  <span
                    key={`firefly-${i}`}
                    className="title-firefly"
                    style={
                      {
                        left: `${f.x}%`,
                        top: `${f.y}%`,
                        "--dx": `${f.dx}px`,
                        "--dy": `${f.dy}px`,
                        "--dur": `${f.dur}s`,
                        "--delay": `${f.delay}s`,
                        "--fw": `${f.s}px`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          {/* NEAR — foreground fireflies and rising embers */}
          <div className="title-layer title-layer-near">
            <div className="title-cam">
              <div className="title-stage">
                {NEAR_FIREFLIES.map((f, i) => (
                  <span
                    key={`near-firefly-${i}`}
                    className="title-firefly"
                    style={
                      {
                        left: `${f.x}%`,
                        top: `${f.y}%`,
                        "--dx": `${f.dx}px`,
                        "--dy": `${f.dy}px`,
                        "--dur": `${f.dur}s`,
                        "--delay": `${f.delay}s`,
                        "--fw": `${f.s}px`,
                      } as CSSProperties
                    }
                  />
                ))}
                {TITLE_EMBERS.map((e, i) => (
                  <span
                    key={`ember-${i}`}
                    className="ember"
                    style={
                      {
                        left: `${e.x}%`,
                        top: `${e.y}%`,
                        "--dx": `${e.dx}px`,
                        "--dur": `${e.dur}s`,
                        "--delay": `${e.delay}s`,
                        "--s": `${e.s}px`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="title-shade-top" />
        <div className="title-hero-tint-bottom" />
        <div className="title-vignette" />
      </div>

      {/* Foreground UI */}
      <div className="title-content">
        <header className="title-top">
          <div className="title-player-nav mr-auto flex min-w-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onOpen("profile")}
              className="title-profile-chip"
              aria-label={t("title.profile")}
              title={t("title.profile")}
            >
              <span
                className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border-2 bg-black/50"
                style={{ borderColor: titleFrame.accent }}
              >
                <Image
                  src={titleAvatar.art}
                  alt=""
                  fill
                  unoptimized
                  sizes="28px"
                  className="object-cover object-top"
                />
              </span>
              <span className="hidden min-w-0 flex-col text-left leading-none min-[520px]:flex">
                <span className="max-w-[112px] truncate text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#fff3d6]">
                  {t("title.profile")}
                </span>
                <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#f2c14e]/85">
                  {t("profile.level", { n: titleLevel.level })}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpen("settings")}
              className="btn-icon !h-9 !w-9"
              aria-label={t("title.settings")}
              title={t("title.settings")}
            >
              <SettingsIcon className="h-4 w-4" />
            </button>
          </div>
          <span className="hud-plaque">
            <span className="hud-plaque-inner">
              <CoinIcon className="h-4 w-4 text-[#f2c14e]" />
              <span className="font-condensed text-xl leading-none tracking-wider text-[#ffe6a3]">
                {profile.gold}
              </span>
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/65 sm:inline">
                {t("title.goldLabel")}
              </span>
            </span>
          </span>
          <span className="hidden sm:inline-flex">
            <span className="hud-plaque">
              <span className="hud-plaque-inner text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f4ead2]/70">
                {t("title.runsLine", {
                  runs: profile.totalRuns,
                  wins: profile.totalWins,
                })}
              </span>
            </span>
          </span>
          <span className="mx-0.5 hidden h-6 w-px bg-white/10 sm:block" />
          <LanguageToggle lang={lang} onChange={chrome.onSetLanguage} />
          <button
            type="button"
            onClick={chrome.onToggleMute}
            className="btn-icon"
            aria-label={profile.muted ? t("hud.unmute") : t("hud.mute")}
            title={profile.muted ? t("hud.unmute") : t("hud.mute")}
          >
            {profile.muted ? (
              <SoundOffIcon className="h-5 w-5" />
            ) : (
              <SoundOnIcon className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={chrome.onToggleFullscreen}
            className="btn-icon"
            aria-label={
              chrome.isFullscreen
                ? t("title.exitFullscreen")
                : t("title.fullscreen")
            }
            title={
              chrome.isFullscreen
                ? t("title.exitFullscreen")
                : t("title.fullscreen")
            }
          >
            {chrome.isFullscreen ? (
              <FullscreenExitIcon className="h-5 w-5" />
            ) : (
              <FullscreenIcon className="h-5 w-5" />
            )}
          </button>
        </header>

        <div
          className="title-logo-wrap title-rise"
          style={{ animationDelay: "0.05s" }}
        >
          <p className="title-eyebrow">
            <span className="eyebrow-star">✦</span>
            {t("title.eyebrow")}
          </p>
          <h1 className="title-logo">ANITO</h1>
          <div className="title-subrow">
            <span className="title-sub-line" />
            <p className="title-subtitle">Gabi ng Aswang</p>
            <span className="title-sub-line title-sub-line-r" />
          </div>
          <p className="title-tagline">{t("title.tagline")}</p>

          {/* Active hero nameplate — the hero itself is the full-screen backdrop */}
          <div className="title-hero-id">
            <p className="title-hero-id-eyebrow">
              <span className="title-hero-id-dot" />
              <span>{t("title.activeHero")}</span>
              <span className="title-hero-id-role">{activeHero.archetype}</span>
            </p>
            <div className="title-hero-id-row">
              <button
                type="button"
                onClick={() => cycleHero(-1)}
                disabled={unlockedHeroes.length < 2}
                aria-label={t("title.switchHero")}
                title={t("title.switchHero")}
                className="title-hero-arrow"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => onOpen("characters")}
                title={t("hero.changeInHall")}
                aria-label={t("hero.changeInHall")}
                className="title-hero-open"
              >
                <span className="title-hero-name">
                  {loc(activeHero.nameL, lang)}
                </span>
                <span className="title-hero-sub">
                  <span className="title-hero-level">
                    {t("title.heroLevel", { n: activeHeroLevel })}
                  </span>
                  <span className="title-hero-region">
                    {loc(activeHeroRegion?.nameL, lang)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => cycleHero(1)}
                disabled={unlockedHeroes.length < 2}
                aria-label={t("title.switchHero")}
                title={t("title.switchHero")}
                className="title-hero-arrow"
              >
                ›
              </button>
            </div>
          </div>
        </div>

        <div className="title-spacer" />

        <div className="title-dock">
          <div key={activeItem.id} className="title-caption">
            <span className="title-caption-inner">
              <span className="title-caption-star" aria-hidden="true">
                ✦
              </span>
              <p className="title-caption-text">{activeItem.desc}</p>
            </span>
          </div>

          <nav aria-label={t("title.menuLabel")} className="title-cmdbar">
            {items.map((item, i) => {
              const primary = i === 0;
              return (
                <div
                  key={item.id}
                  className={`plaque-slot${primary ? " plaque-slot-primary" : ""}`}
                  data-active={active === i}
                  data-mode={item.id}
                  style={{ "--i": i } as CSSProperties}
                >
                  <button
                    ref={(el) => {
                      menuRefs.current[i] = el;
                    }}
                    type="button"
                    className={`plaque${primary ? " plaque-primary" : ""}`}
                    aria-label={`${item.label} — ${item.sub}`}
                    onPointerEnter={() => choose(i)}
                    onFocus={() => choose(i)}
                    onClick={() => onOpen(item.id)}
                  >
                    <span className="plaque-art" aria-hidden="true">
                      <Image
                        src={item.art}
                        alt=""
                        fill
                        unoptimized
                        draggable={false}
                        sizes={
                          primary
                            ? "(max-width: 960px) 60vw, 460px"
                            : "(max-width: 960px) 45vw, 240px"
                        }
                        className="plaque-art-img"
                      />
                    </span>
                    {primary ? (
                      <span className="plaque-star" aria-hidden="true">
                        <ParolStar />
                      </span>
                    ) : (
                      <span className="plaque-veil" aria-hidden="true" />
                    )}
                    <span className="plaque-text">
                      <span className="plaque-eyebrow">{item.sub}</span>
                      {primary ? (
                        <span className="plaque-bottomline">
                          <span className="plaque-label">{item.label}</span>
                          <span className="plaque-pips" aria-hidden="true">
                            {CHAPTER_ORDER.map((id) => (
                              <i
                                key={id}
                                data-done={profile.completedChapters.includes(id)}
                              />
                            ))}
                          </span>
                        </span>
                      ) : (
                        <span className="plaque-label">{item.label}</span>
                      )}
                    </span>
                    {primary && (
                      <span className="plaque-shine" aria-hidden="true" />
                    )}
                    <span className="plaque-key" aria-hidden="true">
                      <span>{i + 1}</span>
                    </span>
                    <PlaqueCorners />
                    <span className="plaque-sparks" aria-hidden="true">
                      <i>✦</i>
                      <i>✦</i>
                      <i>✦</i>
                    </span>
                    <span className="plaque-glowline" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </nav>

          <div className="title-hint-row">
            <span className="title-foot-hint">
              <kbd className="kbd">◀</kbd>
              <kbd className="kbd">▶</kbd>
              <span>{t("title.hintNav")}</span>
            </span>
            <span className="title-foot-footer">{t("title.footer")}</span>
          </div>
          <p className="title-mobile-foot">{t("title.footer")}</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  ENDLESS SCREEN                                                     */
/* ------------------------------------------------------------------ */

export function EndlessScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    selectedMap: MapId;
    onSelectMap: (id: MapId) => void;
    activeChar: CharacterId;
    onStart: (mapId: MapId, charId: CharacterId) => void;
  },
) {
  const {
    t,
    lang,
    profile,
    onBack,
    selectedMap,
    onSelectMap,
    activeChar,
    onStart,
    ...chrome
  } = props;
  const selMap: MapId = isMapUnlocked(selectedMap, profile) ? selectedMap : "baryo";
  const chosenChar: CharacterId =
    CHARACTERS[activeChar] && isCharacterUnlocked(activeChar, profile)
      ? activeChar
      : "babaylan";
  const best = profile.bestTimes[bestKeyForEndless(selMap)] ?? 0;
  const map = MAPS[selMap];
  const bosses = ENDLESS_BOSSES[selMap] ?? [map.bossId];

  return (
    <MenuFrame bg={map.art}>
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <div className="flex shrink-0 items-center gap-2">
        <h1 className="menu-title text-xl sm:text-2xl">{t("endless.title")}</h1>
        <span className="hidden text-[9px] font-bold uppercase tracking-[0.22em] text-[#8bead8]/85 md:inline">
          {t("endless.eyebrow")}
        </span>
        <span className="ml-auto hidden max-w-md truncate text-[10px] text-[#f4ead2]/55 lg:block">
          {t("endless.sub")}
        </span>
      </div>

      <div className="mt-2 grid min-h-0 flex-1 grid-cols-[minmax(0,1.3fr)_minmax(230px,0.7fr)] gap-2.5">
        {/* Map grid — 6 themed maps, bounded inside its own pane */}
        <div className="pane thin-scroll pane-scroll grid grid-cols-2 content-start gap-2 p-2 sm:grid-cols-3">
          {MAP_ORDER.map((id) => {
            const m = MAPS[id];
            const open = isMapUnlocked(id, profile);
            const active = id === selMap;
            const mapBest = profile.bestTimes[bestKeyForEndless(id)] ?? 0;
            const req = mapUnlockHint(id);
            const reqCh = req && req !== "story" ? CHAPTERS[req] : undefined;
            const mapBosses = ENDLESS_BOSSES[id] ?? [m.bossId];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMap(id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                  active
                    ? "border-[#8bead8]/80 bg-[#8bead8]/[0.07] shadow-[0_0_22px_rgba(143,242,224,0.12)]"
                    : open
                      ? "border-white/10 bg-black/35 hover:border-[#8bead8]/50"
                      : "border-white/5 bg-black/40"
                }`}
              >
                <div className="relative h-16 w-full overflow-hidden sm:h-20">
                  <Image
                    src={m.art}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width:640px) 50vw, 240px"
                    className={`object-cover transition duration-500 ${
                      open ? "group-hover:scale-105" : "opacity-40 grayscale"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-[#07120f]/25 to-transparent" />
                  <h3 className="absolute inset-x-2 bottom-1 truncate font-display text-sm font-extrabold text-[#fff3d6] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                    {loc(m.nameL, lang)}
                  </h3>
                  {!open && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#f4ead2]/85">
                        <LockIcon className="h-4 w-4" />
                      </span>
                    </span>
                  )}
                  {active && open && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#8bead8] text-[#062220]">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-2">
                  <p className="line-clamp-2 text-[10px] leading-snug text-[#f4ead2]/65">
                    {loc(m.descL, lang)}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-1 text-[8px] font-bold uppercase tracking-[0.1em]">
                    <span className="truncate text-[#8ff2e0]/80">
                      {t("endless.best")}:{" "}
                      <span className="font-condensed text-[11px] tracking-wider text-[#c9fff5]">
                        {mapBest > 0 ? fmtTime(mapBest) : "—"}
                      </span>
                    </span>
                    <span className="shrink-0 text-[#ffd9a8]/80">★ {mapBosses.length}</span>
                  </div>
                  {!open && (
                    <p className="mt-1 text-[9px] leading-snug text-[#ffe6a3]/80">
                      {reqCh
                        ? t("endless.lockedMap", {
                            chapter: `${t("story.chapterLabel", { n: reqCh.index })} · ${loc(reqCh.titleL, lang)}`,
                          })
                        : t("endless.mapLocked")}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected map summary + active hero + start (no hero picker) */}
        <div className="pane flex min-h-0 flex-col">
          <div className="thin-scroll pane-scroll flex-1 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8bead8]/85">
                {t("endless.map")}
              </p>
              <ActiveHeroChip
                t={t}
                lang={lang}
                profile={profile}
                activeChar={chosenChar}
                compact
              />
            </div>
            <div className="relative mt-2 h-20 w-full overflow-hidden rounded-xl border border-white/10 sm:h-24">
              <Image
                src={map.art}
                alt=""
                fill
                unoptimized
                sizes="360px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#04100d] via-transparent to-transparent" />
              <div className="absolute bottom-1.5 left-2 right-2">
                <p className="font-display text-base font-extrabold leading-tight text-[#fff3d6] drop-shadow">
                  {loc(map.nameL, lang)}
                </p>
                <p className="text-[10px] text-[#ffe6a3]/80">{loc(map.tagL, lang)}</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-[#f4ead2]/70">
              {loc(map.descL, lang)}
            </p>
            <p className="mt-2 text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#8bead8]/80">
              {t("endless.bosses")}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {bosses.map((b) => (
                <span
                  key={b}
                  className="rounded-full border border-[#ff8a3d]/35 bg-[#ff8a3d]/10 px-2 py-0.5 text-[10px] font-semibold text-[#ffd9a8]"
                >
                  ★ {enemyName(b, lang)}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[10px] leading-snug text-[#f4ead2]/50">
              {t("endless.desc")}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 border-t border-[#8bead8]/15 bg-black/35 p-2">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-[10px] text-[#f4ead2]/65">
              <span className="truncate">{loc(map.nameL, lang)}</span>
              <span className="font-condensed text-sm tracking-wider text-[#8ff2e0]">
                {best > 0 ? fmtTime(best) : t("endless.noBest")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onStart(selMap, chosenChar)}
              className="btn-xs-gold w-full !py-2 !text-base"
            >
              <InfinityIcon className="h-4 w-4" />
              {t("endless.start")}
            </button>
          </div>
        </div>
      </div>
    </MenuFrame>
  );
}

/* ------------------------------------------------------------------ */
/*  SHOP SCREEN                                                        */
/* ------------------------------------------------------------------ */

type DropdownOption<T extends string> = {
  value: T;
  label: string;
  hint?: string;
};

/** Custom accessible dropdown (no native <select>) used for sorting & filters. */
export function ShopDropdown<T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
  menuAlign = "right",
  menuDir = "down",
}: {
  value: T;
  options: DropdownOption<T>[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
  menuAlign?: "left" | "right";
  menuDir?: "down" | "up";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`shop-dd relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.label}`}
        className={`shop-dd-btn flex items-center gap-1 rounded-lg border px-2 py-1 text-left transition ${
          open ? "shop-dd-btn-open" : ""
        }`}
      >
        <span className="shop-dd-caption text-[8px] font-bold uppercase tracking-[0.12em] text-[#f4ead2]/40">
          {label}
        </span>
        <span className="min-w-0 flex-1 truncate text-[10px] font-semibold text-[#fff3d6]">
          {current.label}
        </span>
        <svg
          viewBox="0 0 12 12"
          className={`h-2.5 w-2.5 shrink-0 text-[#f2c14e] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 4.5 L6 8 L9.5 4.5" />
        </svg>
      </button>
      {open && (
        <div
          role="listbox"
          aria-label={label}
          className={`shop-dd-menu thin-scroll absolute z-40 max-h-64 w-48 max-w-[72vw] overflow-y-auto rounded-xl border border-[#f2c14e]/30 bg-[#071511]/98 p-1 shadow-[0_18px_46px_rgba(0,0,0,0.65)] backdrop-blur-md ${
            menuDir === "up" ? "bottom-[calc(100%+4px)]" : "top-[calc(100%+4px)]"
          } ${menuAlign === "right" ? "right-0" : "left-0"}`}
        >
          {options.map((o) => {
            const active = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={`shop-dd-opt flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[10.5px] font-semibold transition ${
                  active ? "shop-dd-opt-active" : ""
                }`}
              >
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.hint && (
                  <span className="shrink-0 text-[8.5px] font-bold uppercase tracking-[0.08em] opacity-55">
                    {o.hint}
                  </span>
                )}
                {active && <CheckIcon className="h-3 w-3 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const SHOP_RARITY_COLOR: Record<number, string> = {
  1: "#c3ced2",
  2: "#86e6a8",
  3: "#72bcff",
  4: "#c99bff",
  5: "#ffd166",
  6: "#ffb347",
};

function shopRarityColor(r: number): string {
  return SHOP_RARITY_COLOR[r] ?? SHOP_RARITY_COLOR[1];
}

export function ShopScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    onBuy: (id: ItemId) => boolean;
    onRecruit: (id: CharacterId) => boolean;
    onForge: (opts?: ForgeOptions) => { ok: boolean; gear?: GearInstance };
    onOpenCharacters?: () => void;
  },
) {
  const {
    t,
    lang,
    profile,
    onBack,
    onBuy,
    onRecruit,
    onForge,
    onOpenCharacters,
    ...chrome
  } = props;
  const [tab, setTab] = useState<"relics" | "heroes" | "forge">("relics");
  const [slotFilter, setSlotFilter] = useState<
    "all" | "talisman" | "weapon" | "charm" | "herb"
  >("all");
  const [ownFilter, setOwnFilter] = useState<"all" | "owned" | "shop">("all");
  const [query, setQuery] = useState("");
  const [selItem, setSelItem] = useState<ItemId>("anting");
  const [selHero, setSelHero] = useState<CharacterId>("bagani");
  const [itemFlash, setItemFlash] = useState<{
    id: ItemId;
    kind: "ok" | "bad";
    msg: string;
    stamp: number;
  } | null>(null);
  const [heroFlash, setHeroFlash] = useState<{
    id: CharacterId;
    kind: "ok" | "bad";
    msg: string;
    stamp: number;
  } | null>(null);
  const [forgeResult, setForgeResult] = useState<GearInstance | null>(null);
  const [forgeFailed, setForgeFailed] = useState(false);
  const [forging, setForging] = useState(false);
  const [forgeAttempt, setForgeAttempt] = useState(0);
  const [forgeStamp, setForgeStamp] = useState(0);
  const [forgeSlot, setForgeSlot] = useState<GearSlot | "random">("random");
  const [forgeTier, setForgeTier] = useState<ForgeTierId>("basic");
  const [itemSort, setItemSort] = useState<
    "default" | "priceAsc" | "priceDesc" | "rarityDesc" | "ownedFirst" | "nameAsc"
  >("default");
  const [heroSort, setHeroSort] = useState<
    "default" | "priceAsc" | "priceDesc" | "ownedFirst" | "nameAsc"
  >("default");
  const [masteryFlash, setMasteryFlash] = useState<{
    id: WeaponId;
    ok: boolean;
    stamp: number;
  } | null>(null);

  const itemTimer = useRef<number | null>(null);
  const heroTimer = useRef<number | null>(null);
  const forgeTimer = useRef<number | null>(null);
  const masteryTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (itemTimer.current) window.clearTimeout(itemTimer.current);
      if (heroTimer.current) window.clearTimeout(heroTimer.current);
      if (forgeTimer.current) window.clearTimeout(forgeTimer.current);
      if (masteryTimer.current) window.clearTimeout(masteryTimer.current);
    };
  }, []);

  const flashSeq = useRef(0);
  const flashItem = (id: ItemId, kind: "ok" | "bad", msg: string) => {
    setItemFlash({ id, kind, msg, stamp: ++flashSeq.current });
    if (itemTimer.current) window.clearTimeout(itemTimer.current);
    itemTimer.current = window.setTimeout(() => {
      setItemFlash((f) => (f && f.id === id ? null : f));
    }, 1900);
  };

  const flashHero = (id: CharacterId, kind: "ok" | "bad", msg: string) => {
    setHeroFlash({ id, kind, msg, stamp: ++flashSeq.current });
    if (heroTimer.current) window.clearTimeout(heroTimer.current);
    heroTimer.current = window.setTimeout(() => {
      setHeroFlash((f) => (f && f.id === id ? null : f));
    }, 1900);
  };

  const selectItem = (id: ItemId) => {
    setSelItem(id);
    setItemFlash(null);
  };

  const selectHero = (id: CharacterId) => {
    setSelHero(id);
    setHeroFlash(null);
  };

  const changeTab = (next: "relics" | "heroes" | "forge") => {
    if (next === tab) return;
    setItemFlash(null);
    setHeroFlash(null);
    setForgeFailed(false);
    setMasteryFlash(null);
    setTab(next);
  };

  const clearFilters = () => {
    setSlotFilter("all");
    setOwnFilter("all");
    setQuery("");
  };

  const tallies = { talisman: 0, weapon: 0, charm: 0, herb: 0, all: 0 };
  for (const id of profile.ownedItems) {
    const def = ITEMS[id];
    if (def) {
      tallies[def.slot] += 1;
      tallies.all += 1;
    }
  }
  const worn = new Set(loadoutItemIds(profile));
  const activeSets = activeItemSets(profile);
  const filteredItems = ITEM_ORDER.filter((id) => {
    const it = ITEMS[id];
    if (!it) return false;
    if (slotFilter !== "all" && it.slot !== slotFilter) return false;
    const owned = profile.ownedItems.includes(id);
    if (ownFilter === "owned" && !owned) return false;
    if (ownFilter === "shop" && owned) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      it.nameL.en.toLowerCase().includes(q) ||
      (it.nameL.tl ?? "").toLowerCase().includes(q) ||
      (it.loreL.en ?? "").toLowerCase().includes(q) ||
      (it.descL.en ?? "").toLowerCase().includes(q)
    );
  });
  const sortedItems = [...filteredItems].sort((a, b) => {
    const ia = ITEMS[a];
    const ib = ITEMS[b];
    if (!ia || !ib) return 0;
    switch (itemSort) {
      case "priceAsc":
        return ia.cost - ib.cost || ia.rarity - ib.rarity;
      case "priceDesc":
        return ib.cost - ia.cost || ib.rarity - ia.rarity;
      case "rarityDesc":
        return ib.rarity - ia.rarity || ib.cost - ia.cost;
      case "ownedFirst": {
        const oa = profile.ownedItems.includes(a) ? 0 : 1;
        const ob = profile.ownedItems.includes(b) ? 0 : 1;
        return oa - ob || ia.rarity - ib.rarity;
      }
      case "nameAsc":
        return loc(ia.nameL, lang).localeCompare(loc(ib.nameL, lang));
      default:
        return 0;
    }
  });
  const sortedHeroes = [...CHARACTER_ORDER].sort((a, b) => {
    const ca = CHARACTERS[a];
    const cb = CHARACTERS[b];
    if (!ca || !cb) return 0;
    switch (heroSort) {
      case "priceAsc":
        return ca.price - cb.price;
      case "priceDesc":
        return cb.price - ca.price;
      case "ownedFirst": {
        const oa = isCharacterUnlocked(a, profile) ? 0 : 1;
        const ob = isCharacterUnlocked(b, profile) ? 0 : 1;
        return oa - ob || ca.price - cb.price;
      }
      case "nameAsc":
        return loc(ca.nameL, lang).localeCompare(loc(cb.nameL, lang));
      default:
        return 0;
    }
  });
  const itemSortOptions: DropdownOption<typeof itemSort>[] = [
    { value: "default", label: t("shop.sortDefault") },
    { value: "priceAsc", label: t("shop.sortPriceAsc") },
    { value: "priceDesc", label: t("shop.sortPriceDesc") },
    { value: "rarityDesc", label: t("shop.sortRarity") },
    { value: "ownedFirst", label: t("shop.sortOwned") },
    { value: "nameAsc", label: t("shop.sortName") },
  ];
  const heroSortOptions: DropdownOption<typeof heroSort>[] = [
    { value: "default", label: t("shop.sortDefault") },
    { value: "priceAsc", label: t("shop.sortPriceAsc") },
    { value: "priceDesc", label: t("shop.sortPriceDesc") },
    { value: "ownedFirst", label: t("shop.sortOwned") },
    { value: "nameAsc", label: t("shop.sortName") },
  ];
  const filtersActive =
    slotFilter !== "all" || ownFilter !== "all" || query.trim().length > 0;
  const item = ITEMS[selItem];
  const itemOwned = profile.ownedItems.includes(selItem);
  const itemLevel = itemOwned ? getItemLevel(profile, selItem) : 1;
  const itemUpCost = nextItemUpgradeCost(profile, selItem);
  const itemIsWorn = worn.has(selItem);
  const itemSet = item?.setId
    ? ITEM_SETS.find((s) => s.id === item.setId)
    : undefined;
  const itemSetOwned = itemSet
    ? itemSet.pieceIds.filter((p) => worn.has(p)).length
    : 0;
  const itemRarityColor = item ? shopRarityColor(item.rarity) : "#c3ced2";
  const itemToast =
    itemFlash && itemFlash.id === selItem ? itemFlash : null;

  const hero = CHARACTERS[selHero] ?? CHARACTERS["bagani"];
  const heroUnlocked = isCharacterUnlocked(hero.id, profile);
  const heroUnlockChapter = hero.unlockChapter
    ? getChapterDef(hero.unlockChapter)
    : undefined;
  const heroToast = heroFlash && heroFlash.id === selHero ? heroFlash : null;

  const unlockedHeroCount = CHARACTER_ORDER.filter((id) =>
    isCharacterUnlocked(id, profile),
  ).length;
  const masteredCount = WEAPON_ORDER.filter(
    (wid) => getWeaponMastery(profile, wid) >= WEAPON_MAX_LEVEL,
  ).length;
  const forgeTierDef = FORGE_TIERS[forgeTier];
  const forgeTierCost = forgeTierDef.cost;
  const forgeTierOdds = forgeRarityOdds(forgeTierDef.minRarity);
  const forgePool = GEAR_ORDER.filter(
    (id) => forgeSlot === "random" || GEARS[id].slot === forgeSlot,
  );
  const canForge = profile.gold >= forgeTierCost;
  const forgeSlotOptions: (GearSlot | "random")[] = [
    "random",
    ...GEAR_SLOT_ORDER,
  ];

  const handleBuy = () => {
    const ok = onBuy(selItem);
    flashItem(
      selItem,
      ok ? "ok" : "bad",
      ok ? t("shop.bought") : t("shop.notEnough"),
    );
  };

  const handleEquip = () => {
    const ok = equipItem(selItem);
    flashItem(
      selItem,
      ok ? "ok" : "bad",
      ok ? t("shop.equippedToast") : t("shop.notEnough"),
    );
  };

  const handleUnequip = (slot: typeof ITEM_SLOT_ORDER[number], id: ItemId) => {
    unequipItem(slot);
    if (tab === "relics") flashItem(id, "ok", t("shop.removedToast"));
  };

  const handleUpgrade = () => {
    const ok = upgradeItem(selItem);
    flashItem(
      selItem,
      ok ? "ok" : "bad",
      ok ? t("shop.upgraded") : t("shop.notEnough"),
    );
  };

  const handleRecruit = () => {
    const ok = onRecruit(hero.id);
    flashHero(
      hero.id,
      ok ? "ok" : "bad",
      ok ? t("shop.recruited") : t("shop.notEnough"),
    );
  };

  const handleForge = () => {
    if (forging) return;
    if (forgeTimer.current) window.clearTimeout(forgeTimer.current);
    setForgeFailed(false);
    setForging(true);
    setForgeAttempt((n) => n + 1);
    const res = onForge({ slot: forgeSlot, tier: forgeTier });
    forgeTimer.current = window.setTimeout(
      () => {
        setForging(false);
        if (res.ok && res.gear) {
          setForgeResult(res.gear);
          setForgeStamp((n) => n + 1);
        } else {
          setForgeFailed(true);
        }
      },
      res.ok ? 950 : 420,
    );
  };

  const trainWeapon = (wid: WeaponId) => {
    const ok = upgradeWeapon(wid);
    setMasteryFlash({ id: wid, ok, stamp: ++flashSeq.current });
    if (masteryTimer.current) window.clearTimeout(masteryTimer.current);
    masteryTimer.current = window.setTimeout(() => {
      setMasteryFlash((f) => (f && f.id === wid ? null : f));
    }, 1700);
  };

  const tabs = [
    {
      id: "relics" as const,
      label: t("shop.tabRelics"),
      sub: t("shop.tabRelicsSub"),
      icon: <BagIcon className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      id: "heroes" as const,
      label: t("shop.tabHeroes"),
      sub: t("shop.tabHeroesSub"),
      icon: <SwordsIcon className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      id: "forge" as const,
      label: t("shop.tabForge"),
      sub: t("shop.tabForgeSub"),
      icon: <FlameIcon className="h-3.5 w-3.5 shrink-0" />,
    },
  ];

  return (
    <MenuFrame bg="/art/shop-header.svg">
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold={false}
      />

      {/* Store header: title + wallet on top, full-width tabs below */}
      <div className="mb-1 flex shrink-0 items-center gap-2">
        <h1 className="menu-title min-w-0 truncate text-base sm:text-xl lg:text-2xl">
          {t("shop.title")}
        </h1>
        <span className="hidden text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75 lg:inline">
          {t("shop.eyebrow")}
        </span>
        <span
          key={profile.gold}
          className="shop-gold-pop ml-auto flex shrink-0 items-center gap-1.5 rounded-full border border-[#f2c14e]/40 bg-[#f2c14e]/10 px-2.5 py-1 sm:px-3"
        >
          <CoinIcon className="h-3.5 w-3.5 text-[#f2c14e]" />
          <span className="font-condensed text-lg leading-none tracking-wider text-[#ffe6a3] sm:text-xl">
            {profile.gold}
          </span>
          <span className="hidden text-[8px] font-bold uppercase tracking-[0.16em] text-[#f2c14e]/70 md:inline">
            {t("common.gold")}
          </span>
        </span>
      </div>
      <div
        className="shop-tabs mb-1.5 flex shrink-0 items-stretch gap-1 rounded-2xl border border-white/10 bg-black/45 p-1"
        role="tablist"
        aria-label={t("shop.title")}
      >
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            role="tab"
            aria-selected={tab === tb.id}
            onClick={() => changeTab(tb.id)}
            className={`shop-tab flex flex-1 items-center justify-center gap-2 rounded-xl px-2 py-1.5 text-left font-condensed leading-none tracking-[0.06em] transition sm:px-3 ${
              tab === tb.id ? "shop-tab-active" : ""
            }`}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-black/10">
              {tb.icon}
            </span>
            <span className="flex min-w-0 flex-col items-start">
              <span className="text-[13px] uppercase sm:text-base">{tb.label}</span>
              <span className="shop-tab-sub hidden text-[8px] font-sans font-bold normal-case tracking-[0.04em] opacity-75 sm:inline">
                {tb.sub}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* ============================ RELICS TAB ============================ */}
      {tab === "relics" && (
        <div className="shop-panel flex min-h-0 flex-1 flex-col gap-1.5">
          {/* Loadout strip: click an equipped relic to inspect it */}
          <div className="shop-loadout grid shrink-0 grid-cols-4 gap-1.5">
            {ITEM_SLOT_ORDER.map((slot) => {
              const id = profile.loadout[slot];
              const def = id ? ITEMS[id] : undefined;
              return (
                <div
                  key={slot}
                  className={`relative flex min-w-0 items-center gap-1 rounded-xl border px-1.5 py-1 transition ${
                    def
                      ? "border-[#f2c14e]/30 bg-[#f2c14e]/[0.07] hover:border-[#f2c14e]/65"
                      : "border-dashed border-white/15 bg-black/20"
                  }`}
                >
                  <button
                    key={id ?? "empty"}
                    type="button"
                    onClick={() => {
                      if (def && id) selectItem(id);
                    }}
                    disabled={!def}
                    className="shop-slot-in flex min-w-0 flex-1 items-center gap-1.5 text-left disabled:cursor-default"
                  >
                    {def && id ? (
                      <>
                        <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-white/15">
                          <Image
                            src={def.art}
                            alt=""
                            fill
                            unoptimized
                            sizes="36px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[7.5px] font-bold uppercase tracking-[0.14em] text-[#f2c14e]/75">
                            {itemSlotName(slot, lang)}
                          </span>
                          <span className="block truncate text-[11px] font-extrabold leading-tight text-[#fff3d6]">
                            {loc(def.nameL, lang)}
                          </span>
                          <span className="shop-slot-meta flex items-center gap-1 text-[9px]">
                            <span
                              className={`font-condensed tracking-wider rarity-t${def.rarity}`}
                            >
                              {itemRarityLabel(def.rarity, lang)}
                            </span>
                            <span className="text-[#f4ead2]/45">
                              · Lv {getItemLevel(profile, id)}
                            </span>
                          </span>
                        </span>
                      </>
                    ) : (
                      <span className="min-w-0 flex-1">
                        <span className="block text-[7.5px] font-bold uppercase tracking-[0.14em] text-[#f2c14e]/75">
                          {itemSlotName(slot, lang)}
                        </span>
                        <span className="block truncate text-[10px] italic text-[#f4ead2]/35">
                          {t("shop.loadoutEmpty")}
                        </span>
                      </span>
                    )}
                  </button>
                  {def && id && (
                    <button
                      type="button"
                      onClick={() => handleUnequip(slot, id)}
                      aria-label={t("shop.unequip")}
                      title={t("shop.unequip")}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/10 text-[11px] leading-none text-[#ffb3a8]/80 transition hover:border-[#ffb3a8]/60 hover:bg-[#ffb3a8]/10"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-2.5">
            {/* Browse panel */}
            <div className="pane flex min-h-0 flex-col overflow-hidden">
              <div className="flex shrink-0 flex-col gap-1.5 border-b border-white/10 p-2">
                <div className="flex items-center gap-1.5">
                  <label className="relative min-w-0 flex-1">
                    <svg
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#f4ead2]/35"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                    >
                      <circle cx="7" cy="7" r="4.4" />
                      <path d="M10.4 10.4 L14 14" strokeLinecap="round" />
                    </svg>
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t("shop.searchItems")}
                      className="field !py-1 !pl-7 !pr-2 !text-[11px]"
                    />
                  </label>
                  <div
                    className="shop-seg flex shrink-0 items-center rounded-full border border-white/10 bg-black/35 p-0.5"
                    role="group"
                  >
                    {(["all", "owned", "shop"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setOwnFilter(f)}
                        aria-pressed={ownFilter === f}
                        className={`rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-[0.05em] transition ${
                          ownFilter === f
                            ? "bg-[#8bead8] text-[#062220]"
                            : "text-[#f4ead2]/55 hover:text-[#c9fff5]"
                        }`}
                      >
                        {f === "all"
                          ? t("shop.filterAll")
                          : f === "owned"
                            ? t("shop.filterOwned")
                            : t("shop.filterUnowned")}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="thin-scroll chip-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
                    {(
                      ["all", "talisman", "weapon", "charm", "herb"] as const
                    ).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSlotFilter(slot)}
                        aria-pressed={slotFilter === slot}
                        className={`shop-chip shrink-0 ${
                          slotFilter === slot ? "shop-chip-active" : ""
                        }`}
                      >
                        {slot === "all"
                          ? t("shop.filterAll")
                          : itemSlotName(slot, lang)}
                        <span className="ml-1 opacity-60">
                          {tallies[slot]}
                        </span>
                      </button>
                    ))}
                  </div>
                  <span className="hidden shrink-0 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#f4ead2]/40 xl:inline">
                    {t("shop.filterResults", { n: filteredItems.length })}
                  </span>
                  <ShopDropdown
                    value={itemSort}
                    options={itemSortOptions}
                    onChange={setItemSort}
                    label={t("shop.sortLabel")}
                    className="max-w-[48%]"
                  />
                </div>
              </div>

              <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-3 content-start gap-1.5 p-1.5 lg:grid-cols-4 xl:grid-cols-5">
                {filteredItems.length === 0 ? (
                  <div className="col-span-full flex flex-col items-center justify-center gap-2 px-3 py-8 text-center">
                    <p className="text-xs text-[#f4ead2]/55">
                      {t("shop.noResults")}
                    </p>
                    {filtersActive && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="btn-xs-ghost"
                      >
                        {t("shop.clearFilters")}
                      </button>
                    )}
                  </div>
                ) : (
                  sortedItems.map((id) => {
                    const it = ITEMS[id];
                    const owned = profile.ownedItems.includes(id);
                    const isWorn = worn.has(id);
                    const active = id === selItem;
                    const justBought =
                      itemFlash &&
                      itemFlash.id === id &&
                      itemFlash.kind === "ok";
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => selectItem(id)}
                        title={loc(it.nameL, lang)}
                        className={`shop-card group relative flex min-w-0 flex-col overflow-hidden rounded-xl border text-left ${
                          active
                            ? "shop-card-active"
                            : owned
                              ? "border-[#7ee0a8]/30 bg-black/35"
                              : "border-white/10 bg-black/35"
                        } ${justBought ? "shop-card-flash" : ""}`}
                      >
                        <div className="relative aspect-square w-full overflow-hidden">
                          <Image
                            src={it.art}
                            alt=""
                            fill
                            unoptimized
                            sizes="120px"
                            className="object-cover transition duration-500 group-hover:scale-110"
                          />
                          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                          <span
                            className={`absolute left-1 top-1 rounded-full border border-white/15 bg-black/70 px-1.5 py-px font-condensed text-[8.5px] leading-none tracking-wider rarity-t${it.rarity}`}
                          >
                            {itemRarityLabel(it.rarity, lang)}
                          </span>
                          {isWorn ? (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#f2c14e] text-[#1a0e03]">
                              <CheckIcon className="h-2.5 w-2.5" />
                            </span>
                          ) : owned ? (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2f8a62] text-[#eafff2]">
                              <CheckIcon className="h-2.5 w-2.5" />
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-1">
                          <p className="truncate text-[10.5px] font-extrabold leading-tight text-[#fff3d6]">
                            {loc(it.nameL, lang)}
                          </p>
                          <p className="truncate text-[7.5px] font-semibold uppercase tracking-[0.1em] text-[#f4ead2]/45">
                            {itemSlotName(it.slot, lang)}
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-1 border-t border-white/5 pt-1">
                            {owned ? (
                              <span
                                className={`truncate text-[8px] font-extrabold uppercase tracking-[0.08em] ${
                                  isWorn
                                    ? "text-[#ffe6a3]"
                                    : "text-[#a9f2c8]"
                                }`}
                              >
                                {isWorn
                                  ? t("shop.equipped")
                                  : t("shop.owned")}
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-0.5 font-condensed text-[12px] leading-none tracking-wider ${
                                  profile.gold >= it.cost
                                    ? "text-[#ffe6a3]"
                                    : "text-[#ff9a8a]/80"
                                }`}
                              >
                                <CoinIcon className="h-2.5 w-2.5" />
                                {it.cost}
                              </span>
                            )}
                            {owned && (
                              <span className="shrink-0 font-condensed text-[10px] leading-none tracking-wider text-[#f4ead2]/45">
                                Lv {getItemLevel(profile, id)}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Inline item detail */}
            <div className="pane relative flex min-h-0 flex-col overflow-hidden">
              {item ? (
                <>
                  {itemToast && (
                    <div
                      key={`${itemToast.id}-${itemToast.stamp}`}
                      className={`shop-toast pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 ${
                        itemToast.kind === "ok"
                          ? "shop-toast-ok"
                          : "shop-toast-bad"
                      }`}
                    >
                      {itemToast.msg}
                    </div>
                  )}
                  <div
                    key={selItem}
                    className="shop-detail-in thin-scroll pane-scroll flex-1 p-2.5"
                  >
                    <div
                      className="shop-detail-hero relative flex items-start gap-2.5 overflow-hidden rounded-2xl border p-2.5"
                      style={{
                        borderColor: `${itemRarityColor}55`,
                        background: `linear-gradient(140deg, ${itemRarityColor}26 0%, rgba(0,0,0,0.28) 55%, transparent 100%)`,
                      }}
                    >
                      <div
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-black/40 sm:h-24 sm:w-24"
                        style={{
                          borderColor: itemRarityColor,
                          boxShadow: `0 0 22px ${itemRarityColor}40`,
                        }}
                      >
                        <Image
                          src={item.art}
                          alt={loc(item.nameL, lang)}
                          fill
                          unoptimized
                          sizes="120px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/80">
                          {itemSlotName(item.slot, lang)} ·{" "}
                          <span className={`rarity-t${item.rarity}`}>
                            {itemRarityLabel(item.rarity, lang)}
                          </span>
                        </p>
                        <h2 className="mt-0.5 font-display text-base font-black leading-tight text-[#fff3c4] sm:text-lg lg:text-xl">
                          {loc(item.nameL, lang)}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                          {itemOwned ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/35 px-2 py-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <span
                                  key={i}
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    i < itemLevel
                                      ? "bg-[#f2c14e]"
                                      : "bg-white/12"
                                  }`}
                                />
                              ))}
                              <span className="ml-0.5 font-condensed tracking-wider text-[#ffe6a3]">
                                {t("shop.levelShort", { n: itemLevel })}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#f2c14e]/30 bg-black/35 px-2 py-0.5 font-condensed text-sm tracking-wider text-[#ffe6a3]">
                              <CoinIcon className="h-3 w-3" />
                              {item.cost}
                            </span>
                          )}
                          {itemIsWorn && (
                            <span className="rounded-full bg-[#f2c14e] px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-[#1a0e03]">
                              {t("shop.equipped")}
                            </span>
                          )}
                          {itemSet && (
                            <span className="rounded-full border border-[#c79bff]/30 bg-[#c79bff]/10 px-2 py-0.5 text-[9px] font-semibold text-[#e2ccff]">
                              ✦ {loc(itemSet.nameL, lang)} ·{" "}
                              {itemSetOwned}/{itemSet.pieceIds.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 space-y-1.5">
                      <div className="rounded-xl border border-white/10 bg-black/25 p-2">
                        <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/70">
                          {t("shop.effect")}
                        </p>
                        <p className="mt-0.5 text-[12px] font-semibold leading-snug text-[#ffe6a3]">
                          {itemOwned
                            ? describeItem(item, itemLevel, lang)
                            : loc(item.descL, lang)}
                        </p>
                        {(item.passiveL || item.activeL) && (
                          <p className="mt-1.5 rounded-lg border border-[#8bead8]/20 bg-[#8bead8]/[0.06] px-2 py-1.5 text-[10.5px] leading-snug text-[#c9fff5]/85">
                            <span className="mb-0.5 block text-[8px] font-bold uppercase tracking-[0.16em] text-[#8bead8]/80">
                              {t("shop.special")}
                            </span>
                            {loc(item.passiveL ?? item.activeL, lang)}
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl border border-white/10 bg-black/20 p-2">
                        <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/70">
                          {t("shop.lore")}
                        </p>
                        <p className="mt-0.5 text-[11px] italic leading-relaxed text-[#f4ead2]/60">
                          “{loc(item.loreL, lang)}”
                        </p>
                      </div>

                      {itemSet && (
                        <div className="rounded-xl border border-[#c79bff]/25 bg-[#c79bff]/[0.07] p-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#e2ccff]">
                              {t("shop.setBonus")} ·{" "}
                              {loc(itemSet.nameL, lang)}
                            </p>
                            <span className="shrink-0 font-condensed text-[11px] tracking-wider text-[#e2ccff]">
                              {t("shop.setPieces", {
                                n: itemSetOwned,
                                total: itemSet.pieceIds.length,
                              })}
                            </span>
                          </div>
                          <div className="mt-1 flex gap-1">
                            {itemSet.pieceIds.map((pid) => (
                              <span
                                key={pid}
                                className={`h-1.5 flex-1 rounded-full transition ${
                                  worn.has(pid)
                                    ? "bg-[#e2ccff]"
                                    : "bg-white/10"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="mt-1 text-[10.5px] leading-snug text-[#f4ead2]/80">
                            {loc(itemSet.bonusL, lang)}
                          </p>
                        </div>
                      )}

                      {activeSets.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {activeSets.map(({ set }) => (
                            <span
                              key={set.id}
                              className="inline-flex items-center gap-1 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-2 py-0.5 text-[9px] font-bold text-[#a9f2c8]"
                              title={loc(set.bonusL, lang)}
                            >
                              <CheckIcon className="h-2.5 w-2.5" />
                              {loc(set.nameL, lang)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action bar: one clear primary action depending on state */}
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-[#f2c14e]/15 bg-black/45 p-2">
                    {itemOwned ? (
                      <>
                        {itemIsWorn ? (
                          <button
                            type="button"
                            onClick={() => {
                              unequipItem(item.slot);
                              flashItem(selItem, "ok", t("shop.removedToast"));
                            }}
                            className="btn-xs-ghost"
                          >
                            {t("shop.unequip")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleEquip}
                            className="btn-xs-gold"
                          >
                            {t("shop.equip")}
                          </button>
                        )}
                        {itemUpCost > 0 ? (
                          <button
                            type="button"
                            onClick={handleUpgrade}
                            className={`flex-1 ${
                              profile.gold >= itemUpCost
                                ? itemIsWorn
                                  ? "btn-xs-gold"
                                  : "btn-xs-ghost !border-[#f2c14e]/50 !text-[#ffe6a3]"
                                : "btn-xs-ghost opacity-60"
                            }`}
                          >
                            <CoinIcon className="h-3.5 w-3.5" />
                            {t("shop.upgrade", { cost: itemUpCost })}
                          </button>
                        ) : (
                          <span className="flex-1 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-3 py-1.5 text-center font-condensed text-sm uppercase tracking-[0.1em] text-[#a9f2c8]">
                            {t("shop.maxLevel")} · Lv 5
                          </span>
                        )}
                        {itemUpCost > 0 && profile.gold < itemUpCost && (
                          <span className="w-full text-center text-[9px] font-semibold text-[#ff9a8a] sm:w-auto">
                            {t("shop.notEnough")}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleBuy}
                          className={`flex-1 ${
                            profile.gold >= item.cost
                              ? "btn-xs-gold shop-forge-btn"
                              : "btn-xs-ghost opacity-80"
                          }`}
                        >
                          <CoinIcon className="h-3.5 w-3.5" />
                          {t("shop.buy", { cost: item.cost })}
                        </button>
                        <span className="hidden shrink-0 text-[9px] text-[#f4ead2]/45 lg:inline">
                          {profile.gold >= item.cost
                            ? t("shop.buyHint")
                            : t("shop.notEnough")}
                        </span>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <p className="p-4 text-center text-xs text-[#f4ead2]/55">
                  {t("shop.selectItem")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================ HEROES TAB ============================ */}
      {tab === "heroes" && (
        <div className="shop-panel grid min-h-0 flex-1 grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-2.5">
          <div className="pane flex min-h-0 flex-col overflow-hidden">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-2.5 py-1.5">
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/80">
                  {t("shop.tabHeroes")}
                </p>
                <p className="short-hide hidden truncate text-[10px] text-[#f4ead2]/50 md:block">
                  {t("shop.heroesIntro")}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <ShopDropdown
                  value={heroSort}
                  options={heroSortOptions}
                  onChange={setHeroSort}
                  label={t("shop.sortLabel")}
                  className="max-w-[130px]"
                />
                <span className="shrink-0 rounded-full border border-[#7ee0a8]/25 bg-[#7ee0a8]/10 px-2 py-0.5 font-condensed text-[11px] tracking-wider text-[#a9f2c8]">
                  {unlockedHeroCount}/{CHARACTER_ORDER.length}
                </span>
              </div>
            </div>
            <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-3 content-start gap-1.5 p-1.5 lg:grid-cols-4 xl:grid-cols-5">
              {sortedHeroes.map((id) => {
                const c = CHARACTERS[id];
                const unlocked = isCharacterUnlocked(id, profile);
                const active = id === selHero;
                const justRecruited =
                  heroFlash &&
                  heroFlash.id === id &&
                  heroFlash.kind === "ok";
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectHero(id)}
                    className={`shop-card group relative flex min-w-0 flex-col overflow-hidden rounded-xl border text-left ${
                      active
                        ? "shop-card-active"
                        : unlocked
                          ? "border-[#7ee0a8]/25 bg-black/35"
                          : "border-white/10 bg-black/35"
                    } ${justRecruited ? "shop-card-flash" : ""}`}
                  >
                    <div className="relative aspect-[4/4.3] w-full overflow-hidden">
                      <Image
                        src={c.art}
                        alt=""
                        fill
                        unoptimized
                        sizes="120px"
                        className={`object-cover object-top transition duration-500 group-hover:scale-110 ${
                          unlocked ? "" : "saturate-[0.85]"
                        }`}
                      />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                      {unlocked ? (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2f8a62] text-[#eafff2]">
                          <CheckIcon className="h-2.5 w-2.5" />
                        </span>
                      ) : (
                        <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#f4ead2]/80">
                          <LockIcon className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-1">
                      <p className="truncate text-[10.5px] font-extrabold leading-tight text-[#fff3d6]">
                        {loc(c.nameL, lang)}
                      </p>
                      <p className="truncate text-[7.5px] font-semibold uppercase tracking-[0.1em] text-[#f2c14e]/65">
                        {c.archetype}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-1 border-t border-white/5 pt-1">
                        {unlocked ? (
                          <span className="truncate text-[8px] font-extrabold uppercase tracking-[0.08em] text-[#a9f2c8]">
                            {t("shop.owned")}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-0.5 font-condensed text-[12px] leading-none tracking-wider ${
                              profile.gold >= c.price
                                ? "text-[#ffe6a3]"
                                : "text-[#ff9a8a]/80"
                            }`}
                          >
                            <CoinIcon className="h-2.5 w-2.5" />
                            {c.price}
                          </span>
                        )}
                        {unlocked && (
                          <span className="shrink-0 font-condensed text-[10px] leading-none tracking-wider text-[#f4ead2]/45">
                            Lv {getHeroLevel(profile, id)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hero detail + recruit */}
          <div className="pane relative flex min-h-0 flex-col overflow-hidden">
            {heroToast && (
              <div
                key={`${heroToast.id}-${heroToast.stamp}`}
                className={`shop-toast pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 ${
                  heroToast.kind === "ok"
                    ? "shop-toast-ok"
                    : "shop-toast-bad"
                }`}
              >
                {heroToast.msg}
              </div>
            )}
            <div
              key={selHero}
              className="shop-detail-in thin-scroll pane-scroll flex-1 p-2.5"
            >
              <div
                className="shop-detail-hero relative flex items-start gap-2.5 overflow-hidden rounded-2xl border p-2.5"
                style={{
                  borderColor: `${hero.castColor}55`,
                  background: `linear-gradient(140deg, ${hero.castColor}26 0%, rgba(0,0,0,0.28) 55%, transparent 100%)`,
                }}
              >
                <div
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-black/40 sm:h-28 sm:w-24"
                  style={{
                    borderColor: hero.castColor,
                    boxShadow: `0 0 22px ${hero.castColor}40`,
                  }}
                >
                  <Image
                    src={hero.art}
                    alt={loc(hero.nameL, lang)}
                    fill
                    unoptimized
                    sizes="120px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/80">
                    {loc(hero.titleL, lang)} · {hero.archetype}
                  </p>
                  <h2 className="mt-0.5 font-display text-base font-black leading-tight text-[#fff3c4] sm:text-lg lg:text-xl">
                    {loc(hero.nameL, lang)}
                  </h2>
                  <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#f4ead2]/50">
                    {loc(REGIONS[hero.regionId]?.nameL, lang)} ·{" "}
                    {hero.culturalGroup}
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#f4ead2]/75">
                    {loc(hero.descL, lang)}
                  </p>
                </div>
              </div>

              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-black/25 p-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/75">
                    {t("shop.special")}
                  </p>
                  <p className="mt-0.5 font-display text-[12px] font-extrabold leading-tight text-[#fff3d6]">
                    {loc(hero.passiveNameL, lang)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#f4ead2]/80">
                    {loc(hero.perkL, lang)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-2">
                  <div className="flex flex-wrap gap-1">
                    <span className="rounded-full border border-[#8bead8]/25 bg-[#8bead8]/10 px-2 py-0.5 text-[9.5px] text-[#c9fff5]">
                      E · {loc(hero.active.nameL, lang)}
                    </span>
                    <span className="rounded-full border border-[#ffd166]/25 bg-[#ffd166]/10 px-2 py-0.5 text-[9.5px] text-[#ffe6a3]">
                      Q · {loc(hero.ultimate.nameL, lang)}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-snug text-[#f4ead2]/70">
                    {loc(hero.active.descL, lang)}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[#f4ead2]/55">
                    {loc(hero.ultimate.descL, lang)}
                  </p>
                </div>
              </div>

              {heroUnlockChapter && !heroUnlocked && (
                <p className="mt-2 rounded-xl border border-[#8bead8]/25 bg-[#8bead8]/[0.06] px-2.5 py-1.5 text-[10.5px] leading-snug text-[#c9fff5]/85">
                  {t("shop.storyUnlock", {
                    title: heroUnlockChapter.isStory
                      ? `#${heroUnlockChapter.index} · ${loc(heroUnlockChapter.titleL, lang)}`
                      : `${t("story.chapterLabel", { n: heroUnlockChapter.index })} · ${loc(heroUnlockChapter.titleL, lang)}`,
                  })}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 border-t border-[#f2c14e]/15 bg-black/45 p-2">
              {heroUnlocked ? (
                <>
                  <div className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-3 py-1.5 font-condensed text-sm uppercase tracking-[0.12em] text-[#a9f2c8]">
                    <CheckIcon className="h-3.5 w-3.5" />
                    {t("shop.owned")}
                  </div>
                  {onOpenCharacters && (
                    <button
                      type="button"
                      onClick={onOpenCharacters}
                      className="btn-xs-ghost shrink-0"
                    >
                      <SwordsIcon className="h-3 w-3" />
                      <span className="hidden lg:inline">
                        {t("shop.openHall")}
                      </span>
                    </button>
                  )}
                </>
              ) : hero.price <= 0 ? (
                <div className="flex-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-center font-condensed text-sm uppercase tracking-[0.12em] text-[#f4ead2]/60">
                  {t("shop.freeStarter")}
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleRecruit}
                    className={`flex-1 ${
                      profile.gold >= hero.price
                        ? "btn-xs-gold shop-forge-btn"
                        : "btn-xs-ghost opacity-80"
                    }`}
                  >
                    <CoinIcon className="h-3.5 w-3.5" />
                    {t("shop.recruit", { cost: hero.price })}
                  </button>
                  {profile.gold < hero.price && (
                    <span className="shrink-0 text-[9px] font-semibold text-[#ff9a8a]">
                      {t("shop.notEnough")}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================ PANDAY TAB ============================ */}
      {tab === "forge" && (
        <div className="shop-panel grid min-h-0 flex-1 grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-2.5">
          {/* Forge stage */}
          <div className="pane flex min-h-0 flex-col overflow-hidden">
            <div className="flex shrink-0 flex-col gap-1.5 px-2.5 pb-1 pt-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="min-w-0 truncate font-display text-base font-black leading-tight text-[#fff3c4] sm:text-xl">
                  {t("shop.forgeTitle")}
                </h2>
                <span className="shrink-0 rounded-full border border-[#ffb347]/30 bg-[#ffb347]/10 px-2 py-0.5 font-condensed text-[10px] uppercase tracking-[0.08em] text-[#ffd9a8]">
                  {t(
                    forgeTier === "basic"
                      ? "shop.forgeTierBasicSub"
                      : forgeTier === "tempered"
                        ? "shop.forgeTierTemperedSub"
                        : "shop.forgeTierMasterSub",
                  )}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="shop-ctl-label shrink-0">
                  {t("shop.forgeSlot")}
                </span>
                <div className="thin-scroll chip-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
                  {forgeSlotOptions.map((sl) => (
                    <button
                      key={sl}
                      type="button"
                      disabled={forging}
                      onClick={() => {
                        setForgeSlot(sl);
                        setForgeFailed(false);
                      }}
                      aria-pressed={forgeSlot === sl}
                      className={`shop-chip shrink-0 ${
                        forgeSlot === sl ? "shop-chip-active" : ""
                      }`}
                    >
                      {sl === "random"
                        ? t("shop.forgeSlotRandom")
                        : gearSlotName(sl, lang)}
                    </button>
                  ))}
                </div>
              </div>
              <div
                className="grid grid-cols-3 gap-1"
                role="group"
                aria-label={t("shop.forgeTierLabel")}
              >
                {FORGE_TIER_ORDER.map((tid) => {
                  const tr = FORGE_TIERS[tid];
                  const active = forgeTier === tid;
                  const afford = profile.gold >= tr.cost;
                  return (
                    <button
                      key={tid}
                      type="button"
                      disabled={forging}
                      onClick={() => {
                        setForgeTier(tid);
                        setForgeFailed(false);
                      }}
                      aria-pressed={active}
                      className={`shop-tier flex flex-col items-center justify-center rounded-lg border px-1 py-1 text-center transition ${
                        active ? "shop-tier-active" : ""
                      } ${afford ? "" : "opacity-70"}`}
                    >
                      <span className="flex items-center gap-1 leading-none">
                        <span className="font-condensed text-[12px] uppercase tracking-[0.05em] sm:text-[13px]">
                          {t(
                            tid === "basic"
                              ? "shop.forgeTierBasic"
                              : tid === "tempered"
                                ? "shop.forgeTierTempered"
                                : "shop.forgeTierMaster",
                          )}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 font-condensed text-[10px] tracking-wider ${
                            afford ? "opacity-75" : "text-[#ff9a8a]"
                          }`}
                        >
                          <CoinIcon className="h-2.5 w-2.5" />
                          {tr.cost}
                        </span>
                      </span>
                      <span className="shop-tier-sub mt-0.5 text-[8px] font-semibold uppercase tracking-[0.05em] opacity-70">
                        {t(
                          tid === "basic"
                            ? "shop.forgeTierBasicSub"
                            : tid === "tempered"
                              ? "shop.forgeTierTemperedSub"
                              : "shop.forgeTierMasterSub",
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`forge-stage relative mx-2.5 mb-1.5 mt-1.5 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border transition ${
                forging
                  ? "forge-stage-active border-[#ffb347]/60"
                  : "border-[#ff9d3c]/25"
              }`}
            >
              <div className="forge-glow" />
              <div className="short-hide pointer-events-none absolute inset-x-2 top-2 z-10 flex flex-wrap items-center justify-center gap-1">
                <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#f4ead2]/40">
                  {t("shop.forgeOdds")}
                </span>
                {RARITY_KEYS.filter((r) => forgeTierOdds[r] > 0).map((r) => (
                  <span
                    key={r}
                    className={`rounded-full border border-white/10 bg-black/55 px-1.5 py-0.5 font-condensed text-[10px] leading-none tracking-wider ${rarityTextClass(r)}`}
                  >
                    {rarityLabel(r, lang)}{" "}
                    <span className="text-[#fff3d6]/85">{forgeTierOdds[r]}%</span>
                  </span>
                ))}
              </div>
              <div className="forge-embers" aria-hidden="true">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    style={
                      {
                        "--x": `${8 + i * 10.5}%`,
                        "--dl": `${i * 0.5}s`,
                        "--dur": `${2.8 + (i % 3) * 0.9}s`,
                        "--s": `${3 + (i % 3)}px`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
              <svg
                className="forge-anvil-svg"
                viewBox="0 0 120 80"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 26 C26 20 44 20 60 20 C76 20 94 20 112 26 L112 36 C94 40 84 42 78 48 L86 72 H34 L42 48 C36 42 26 40 8 36 Z"
                  fill="#1c1714"
                  stroke="#ff9d3c"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                />
                <path
                  d="M20 22 C36 16 84 16 100 22"
                  stroke="#ffb347"
                  strokeOpacity="0.5"
                  strokeWidth="2"
                />
              </svg>
              <svg
                className="forge-hammer-svg"
                viewBox="0 0 80 100"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="36"
                  y="26"
                  width="10"
                  height="66"
                  rx="4"
                  fill="#8a5a2b"
                  stroke="#ffd9a8"
                  strokeOpacity="0.5"
                  strokeWidth="1.6"
                />
                <rect
                  x="16"
                  y="10"
                  width="50"
                  height="24"
                  rx="4"
                  fill="#3a3f4a"
                  stroke="#ffb347"
                  strokeOpacity="0.55"
                  strokeWidth="2"
                />
              </svg>

              {forging && (
                <div
                  key={`sparks-${forgeAttempt}`}
                  className="forge-sparks"
                  aria-hidden="true"
                >
                  {Array.from({ length: 11 }).map((_, i) => (
                    <span
                      key={i}
                      style={
                        {
                          "--a": `${-165 + i * 15}deg`,
                          "--d": `${44 + (i % 3) * 20}px`,
                          "--dl": `${(i % 4) * 45}ms`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
              )}

              <div className="relative z-10 flex w-full items-center justify-center px-3">
                {forging ? (
                  <div className="text-center">
                    <FlameIcon className="mx-auto h-7 w-7 animate-pulse text-[#ffb347]" />
                    <p className="mt-1 font-display text-sm font-extrabold text-[#ffe6a3] sm:text-base">
                      {t("shop.forging")}
                    </p>
                  </div>
                ) : forgeResult ? (
                  <div
                    key={`forge-res-${forgeStamp}`}
                    className="anim-forge-reveal flex w-full max-w-md items-center gap-3 text-left"
                  >
                    <div
                      className={`gear-frame relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 sm:h-20 sm:w-20 xl:h-24 xl:w-24 ${gearFrameClass(forgeResult.rarity)}`}
                      style={{
                        boxShadow: `0 0 28px ${shopRarityColor(forgeResult.rarity)}66`,
                      }}
                    >
                      <Image
                        src={GEARS[forgeResult.defId].art}
                        alt=""
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/85">
                        {t("shop.forgeResult")} ·{" "}
                        {gearSlotName(GEARS[forgeResult.defId].slot, lang)}
                      </p>
                      <p className="truncate font-display text-sm font-extrabold leading-tight text-[#fff3d6] sm:text-base">
                        {loc(GEARS[forgeResult.defId].nameL, lang)}
                      </p>
                      <p
                        className={`font-condensed text-base leading-none tracking-[0.12em] ${rarityTextClass(forgeResult.rarity)}`}
                      >
                        {rarityLabel(forgeResult.rarity, lang)}
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#f4ead2]/80 sm:text-[10.5px]">
                        {describeGear(forgeResult, lang)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-xs text-center">
                    <div className="forge-emblem relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#ffb347]/50 bg-[#2a130a]/85">
                      <FlameIcon className="forge-idle-icon h-6 w-6 text-[#ffb347]" />
                    </div>
                    <p className="mt-2 font-display text-[13px] font-extrabold leading-snug text-[#fff3d6] sm:text-[15px]">
                      {t("shop.forgeIdle")}
                    </p>
                    <p className="forge-subline mt-0.5 text-[9.5px] leading-snug text-[#f4ead2]/55">
                      {forgeSlot === "random"
                        ? t("shop.forgeSlotRandom")
                        : gearSlotName(forgeSlot, lang)}{" "}
                      ·{" "}
                      {t(
                        forgeTier === "basic"
                          ? "shop.forgeTierBasicSub"
                          : forgeTier === "tempered"
                            ? "shop.forgeTierTemperedSub"
                            : "shop.forgeTierMasterSub",
                      )}
                    </p>
                    <div className="forge-pool short-hide mt-2.5 flex flex-wrap items-center justify-center gap-1">
                      <span className="mr-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#f4ead2]/40">
                        {t("shop.forgePool")}
                      </span>
                      {forgePool.map((gid) => (
                        <span
                          key={gid}
                          title={loc(GEARS[gid].nameL, lang)}
                          className="relative h-6 w-6 overflow-hidden rounded-md border border-white/15 bg-black/45"
                        >
                          <Image
                            src={GEARS[gid].art}
                            alt=""
                            fill
                            unoptimized
                            sizes="28px"
                            className="object-cover"
                          />
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {forgeFailed && !forging && (
                <div className="shop-toast shop-toast-bad pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2">
                  {t("shop.forgeFail")}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 border-t border-[#f2c14e]/15 bg-black/45 p-2">
              <button
                type="button"
                onClick={handleForge}
                disabled={forging}
                className={`flex-1 ${
                  canForge && !forging
                    ? "btn-xs-gold shop-forge-btn"
                    : "btn-xs-ghost opacity-70"
                }`}
              >
                <FlameIcon className="h-4 w-4" />
                {forging
                  ? t("shop.forging")
                  : forgeResult
                    ? `${t("shop.forgeAgain")} · ${forgeTierCost} ${t("common.gold")}`
                    : t("shop.forgeBtn", { cost: forgeTierCost })}
              </button>
              {onOpenCharacters && forgeResult && !forging && (
                <button
                  type="button"
                  onClick={onOpenCharacters}
                  title={t("shop.forgeDropHint")}
                  className="btn-xs-ghost shrink-0"
                >
                  <SwordsIcon className="h-3 w-3" />
                  <span className="hidden lg:inline">{t("shop.openHall")}</span>
                </button>
              )}
            </div>
            {!canForge && !forging && (
              <p className="shrink-0 pb-1 text-center text-[9.5px] font-semibold text-[#ff9a8a]">
                {t("shop.notEnough")}
              </p>
            )}
          </div>

          {/* Weapon mastery */}
          <div className="pane flex min-h-0 flex-col overflow-hidden">
            <div className="flex shrink-0 items-start justify-between gap-2 border-b border-white/10 px-2.5 py-2">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/80">
                  {t("shop.tabForge")}
                </p>
                <h2 className="font-display text-base font-black leading-tight text-[#fff3c4] sm:text-lg">
                  {t("shop.masteryTitle")}
                </h2>
                <p className="short-hide hidden text-[10px] leading-snug text-[#f4ead2]/55 sm:block">
                  {t("shop.masterySub")}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="rounded-full border border-white/10 bg-black/35 px-2 py-0.5 font-condensed text-[10px] tracking-wider text-[#ffe6a3]">
                  <span className="md:hidden">
                    {masteredCount}/{WEAPON_ORDER.length}
                  </span>
                  <span className="hidden md:inline">
                    {t("shop.masteryProgress", {
                      done: masteredCount,
                      total: WEAPON_ORDER.length,
                    })}
                  </span>
                </span>
                {masteryFlash && (
                  <span
                    key={masteryFlash.stamp}
                    className={`shop-inline-toast text-[9px] font-bold uppercase tracking-[0.1em] ${
                      masteryFlash.ok ? "text-[#a9f2c8]" : "text-[#ff9a8a]"
                    }`}
                  >
                    {masteryFlash.ok
                      ? t("shop.upgraded")
                      : t("shop.notEnough")}
                  </span>
                )}
              </div>
            </div>
            <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-1 content-start gap-1.5 p-1.5 lg:grid-cols-2">
              {WEAPON_ORDER.map((wid) => {
                const def = WEAPONS[wid];
                const lv = getWeaponMastery(profile, wid);
                const maxed = lv >= WEAPON_MAX_LEVEL;
                const cost = weaponUpgradeCost(lv);
                const pct = Math.round((weaponMasteryMul(profile, wid) - 1) * 100);
                const flash = masteryFlash?.id === wid ? masteryFlash : null;
                return (
                  <div
                    key={wid}
                    className={`mastery-card flex items-center gap-2 rounded-xl border p-1.5 transition ${
                      flash
                        ? flash.ok
                          ? "shop-mastery-flash border-[#f2c14e]/65"
                          : "border-[#ff7a5c]/45"
                        : "border-white/10 bg-black/30 hover:border-[#f2c14e]/45"
                    }`}
                  >
                    <Image
                      src={def.art}
                      alt=""
                      width={44}
                      height={44}
                      unoptimized
                      className="h-11 w-11 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate text-[11px] font-extrabold text-[#fff3d6]">
                          {loc(def.nameL, lang)}
                        </p>
                        <span className="shrink-0 font-condensed text-[10px] tracking-wider text-[#ffe6a3]">
                          Lv {lv}
                          <span className="text-[#f4ead2]/35">
                            /{WEAPON_MAX_LEVEL}
                          </span>
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-0.5">
                        {Array.from({ length: WEAPON_MAX_LEVEL }).map((_, i) => (
                          <span
                            key={i}
                            className={`h-1.5 flex-1 rounded-sm transition ${
                              i < lv
                                ? "bg-gradient-to-r from-[#f2c14e] to-[#ffe6a3]"
                                : "bg-white/10"
                            } ${
                              flash && flash.ok && i === lv - 1
                                ? "mastery-seg-pop"
                                : ""
                            }`}
                          />
                        ))}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-1">
                        <span className="font-condensed text-[10px] tracking-wider text-[#ffe6a3]/85">
                          {t("shop.masteryBonus", { pct })}
                        </span>
                        {maxed ? (
                          <span className="inline-flex items-center gap-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#a9f2c8]">
                            <CheckIcon className="h-2.5 w-2.5" />
                            {t("shop.masteryMax")}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => trainWeapon(wid)}
                            disabled={profile.gold < cost}
                            className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 font-condensed text-[10.5px] uppercase leading-none tracking-[0.05em] transition ${
                              profile.gold >= cost
                                ? "border-[#ffe6a3]/50 bg-[#f2c14e]/15 text-[#ffe6a3] hover:bg-[#f2c14e] hover:text-[#1a0e03]"
                                : "cursor-not-allowed border-white/10 text-[#f4ead2]/35"
                            }`}
                          >
                            <CoinIcon className="h-2.5 w-2.5" />
                            {t("shop.masteryUpgrade", { cost })}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </MenuFrame>
  );
}

/* ------------------------------------------------------------------ */
/*  CHARACTER HALL                                                     */
/* ------------------------------------------------------------------ */

export function CharacterScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    onSound: (kind: "equip" | "upgrade" | "sell" | "deny") => void;
    activeChar: CharacterId;
    onSelectChar: (id: CharacterId) => void;
  },
) {
  const { t, lang, profile, onBack, onSound, activeChar, onSelectChar, ...chrome } = props;
  const [selectedId, setSelectedId] = useState<CharacterId>(
    CHARACTERS[activeChar] ? activeChar : "babaylan",
  );
  const [pickSlot, setPickSlot] = useState<GearSlot | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [gearSort, setGearSort] = useState<
    "rarity" | "newest" | "slot" | "name"
  >("rarity");

  const sel = CHARACTERS[selectedId] ?? CHARACTERS["babaylan"];
  const unlocked = isCharacterUnlocked(selectedId, profile);
  const isActive = activeChar === selectedId;
  const level = getHeroLevel(profile, selectedId);
  const maxed = level >= MAX_HERO_LEVEL;
  const cost = heroUpgradeCost(level);
  const affordable = profile.gold >= cost;
  const bonuses = getHeroBonuses(selectedId, profile);

  const statHp = Math.round(sel.maxHp + bonuses.hpBonus);
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const regen = (sel.regen + bonuses.regen).toFixed(1);
  const dmgMul = sel.damageMul * bonuses.damageMul;
  const spdMul = sel.speedMul * bonuses.speedMul;
  const cdMul = sel.cdMul * bonuses.cdMul;
  const resMul = sel.dmgTakenMul * bonuses.dmgTakenMul;
  const pickMul = sel.pickupMul * bonuses.pickupMul;
  const xpMul = sel.xpMul * bonuses.xpMul;

  const handleUpgrade = () => {
    if (!unlocked) {
      onSound("deny");
      return;
    }
    const ok = upgradeHero(selectedId);
    if (ok) {
      onSound("upgrade");
      setFlash(null);
    } else {
      onSound("deny");
      setFlash(t("char.notEnough"));
    }
  };

  const handleSell = (g: GearInstance) => {
    if (isGearEquipped(profile, g.id)) {
      onSound("deny");
      return;
    }
    const v = sellGear(g.id);
    if (v > 0) onSound("sell");
  };

  const sortedGear = [...profile.gear].sort((a, b) => {
    const da = GEARS[a.defId];
    const db = GEARS[b.defId];
    switch (gearSort) {
      case "newest":
        return (
          (parseInt(b.id.replace(/\D/g, ""), 10) || 0) -
          (parseInt(a.id.replace(/\D/g, ""), 10) || 0)
        );
      case "slot":
        return (
          GEAR_SLOT_ORDER.indexOf(da.slot) - GEAR_SLOT_ORDER.indexOf(db.slot) ||
          b.rarity - a.rarity
        );
      case "name":
        return loc(da.nameL, lang).localeCompare(loc(db.nameL, lang));
      default:
        return b.rarity - a.rarity || loc(da.nameL, lang).localeCompare(loc(db.nameL, lang));
    }
  });
  const gearSortOptions: DropdownOption<typeof gearSort>[] = [
    { value: "rarity", label: t("shop.sortRarity") },
    { value: "newest", label: t("shop.sortNewest") },
    { value: "slot", label: t("shop.sortSlot") },
    { value: "name", label: t("shop.sortName") },
  ];

  const pickerOptions = pickSlot
    ? profile.gear.filter((g) => {
        if (GEARS[g.defId].slot !== pickSlot) return false;
        const owner = equippedBy(profile, g.id);
        return !owner || owner === selectedId;
      })
    : [];

  const statCells: [string, string][] = [
    [t("char.statHp"), `${statHp}`],
    [t("char.statDamage"), pct(dmgMul)],
    [t("char.statSpeed"), pct(spdMul)],
    [t("char.statCooldown"), pct(cdMul)],
    [t("char.statResist"), pct(resMul)],
    [t("char.statPickup"), pct(pickMul)],
    [t("char.statXp"), pct(xpMul)],
    [t("char.statRegen"), `${regen}/s`],
  ];

  return (
    <MenuFrame bg={sel.art}>
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <div className="mb-1.5 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="menu-title text-xl sm:text-2xl">{t("char.title")}</h1>
        <span className="rounded-full border border-[#f2c14e]/25 bg-black/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffe6a3]">
          {t("char.count", {
            unlocked: CHARACTER_ORDER.filter((id) => isCharacterUnlocked(id, profile)).length,
            total: CHARACTER_ORDER.length,
          })}
        </span>
        <span className="ml-auto hidden items-center gap-1.5 text-[10px] text-[#f4ead2]/55 sm:flex">
          <SwordsIcon className="h-3.5 w-3.5 text-[#f2c14e]/70" />
          {t("hero.activeNamed", {
            name: loc((CHARACTERS[activeChar] ?? CHARACTERS["babaylan"]).nameL, lang),
          })}
        </span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(160px,0.62fr)_minmax(0,1.6fr)] gap-2.5">
        {/* Roster */}
        <div className="pane flex min-h-0 flex-col">
          <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-2 content-start gap-1.5 p-1.5 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
            {CHARACTER_ORDER.map((id) => {
              const c = CHARACTERS[id];
              const open = isCharacterUnlocked(id, profile);
              const lv = getHeroLevel(profile, id);
              const active = id === selectedId;
              const isCurrent = activeChar === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSelectedId(id);
                    setPickSlot(null);
                    setFlash(null);
                    if (open && id !== activeChar) onSelectChar(id);
                  }}
                  className={`group relative flex min-w-0 flex-col overflow-hidden rounded-xl border text-left transition ${
                    active
                      ? "border-[#f2c14e] bg-[#f2c14e]/[0.1] shadow-[0_0_16px_rgba(242,193,78,0.16)]"
                      : "border-white/8 bg-black/30 hover:border-[#f2c14e]/45"
                  }`}
                >
                  <div className="relative aspect-[4/3.7] w-full overflow-hidden">
                    <Image
                      src={c.art}
                      alt=""
                      fill
                      unoptimized
                      sizes="120px"
                      className={`object-cover object-top transition duration-300 ${
                        open ? "group-hover:scale-105" : "opacity-70 grayscale"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                    {isCurrent && (
                      <span className="absolute left-1 top-1 rounded-full bg-[#f2c14e] px-1.5 py-px text-[7px] font-extrabold uppercase tracking-[0.08em] text-[#1a0e03]">
                        {t("char.isActive")}
                      </span>
                    )}
                    {!open && (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#f4ead2]/80">
                        <LockIcon className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="px-1.5 pb-1 pt-0.5">
                    <p className="truncate text-[10.5px] font-extrabold leading-tight text-[#fff3d6]">
                      {loc(c.nameL, lang)}
                    </p>
                    <p className="truncate text-[8px] font-semibold uppercase tracking-[0.1em] text-[#f2c14e]/65">
                      {open ? t("char.lvlShort", { n: lv }) : t("story.heroLocked")}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail pane */}
        <div className="pane flex min-h-0 flex-col">
          <div className="thin-scroll pane-scroll flex-1 p-2.5">
            <div className="grid gap-2.5 lg:grid-cols-[minmax(0,0.64fr)_minmax(0,1.36fr)]">
              {/* Left: identity, level, stats */}
              <div className="min-w-0">
                <div className="flex items-start gap-2.5">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#f2c14e]/40 sm:h-28 sm:w-24">
                    <Image
                      src={sel.art}
                      alt=""
                      fill
                      unoptimized
                      sizes="120px"
                      className={`object-cover object-top ${unlocked ? "" : "opacity-70 grayscale"}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/80">
                      {loc(sel.titleL, lang)}
                    </p>
                    <h2 className="font-display text-lg font-black leading-tight text-[#fff3c4] sm:text-xl">
                      {loc(sel.nameL, lang)}
                    </h2>
                    <div className="mt-1 flex flex-wrap gap-1 text-[8.5px] font-bold uppercase tracking-[0.1em]">
                      <span className="rounded-full border border-[#f2c14e]/25 bg-[#f2c14e]/10 px-1.5 py-0.5 text-[#ffe6a3]">
                        {sel.archetype}
                      </span>
                      <span className="rounded-full border border-white/10 bg-black/30 px-1.5 py-0.5 text-[#f4ead2]/65">
                        {loc(REGIONS[sel.regionId]?.nameL, lang)}
                      </span>
                      <span className="rounded-full border border-white/10 bg-black/30 px-1.5 py-0.5 text-[#f4ead2]/65">
                        {t("char.lvlShort", { n: level })}
                      </span>
                    </div>
                    {isActive ? (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#f2c14e]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#ffe6a3]">
                        <CheckIcon className="h-2.5 w-2.5" />
                        {t("char.isActive")}
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectChar(selectedId)}
                        className="btn-xs-gold mt-1.5 !px-2.5 !py-1 !text-[10px]"
                      >
                        {t("char.tapToActivate")}
                      </button>
                    ) : null}
                  </div>
                </div>

                {unlocked ? (
                  <div className="mt-2">
                    <div className="h-1.5 overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#f2c14e] to-[#ffe6a3]"
                        style={{ width: `${(level / MAX_HERO_LEVEL) * 100}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={maxed}
                      onClick={handleUpgrade}
                      className={`mt-1.5 w-full ${
                        maxed
                          ? "btn-xs-ghost cursor-default opacity-60"
                          : affordable
                            ? "btn-xs-gold"
                            : "btn-xs-ghost"
                      }`}
                    >
                      {maxed ? t("char.maxLevel") : t("char.levelUp", { cost })}
                    </button>
                    {flash && (
                      <p className="mt-1 text-center text-[10px] font-semibold text-[#ff9a8a]">
                        {flash}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 rounded-lg border border-[#f2c14e]/20 bg-[#f2c14e]/[0.06] px-2 py-1.5 text-[10px] leading-snug text-[#ffe6a3]/85">
                    {t("char.heroLocked")} {loc(sel.unlockL, lang)}
                  </p>
                )}

                <div className="mt-2 grid grid-cols-4 gap-1">
                  {statCells.map(([label, val]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-white/10 bg-black/30 px-1.5 py-1"
                    >
                      <div className="truncate text-[7px] font-bold uppercase tracking-[0.08em] text-[#f4ead2]/50">
                        {label}
                      </div>
                      <div className="font-condensed text-sm leading-tight tracking-wide text-[#fff3d6]">
                        {val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: kit + lore + equipment */}
              <div className="min-w-0 space-y-1.5">
                <div className="grid gap-1.5 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#f2c14e]/20 bg-black/25 p-2">
                    <p className="text-[7.5px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/75">
                      {t("char.passive")}
                    </p>
                    <p className="mt-0.5 font-display text-[12.5px] font-extrabold leading-tight text-[#fff3d6]">
                      {loc(sel.passiveNameL, lang)}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#f4ead2]/70">
                      {loc(sel.perkL, lang)}
                    </p>
                    <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#f4ead2]/45">
                      {loc(WEAPONS[sel.startWeapon].nameL, lang)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#8bead8]/25 bg-black/25 p-2">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-[7.5px] font-bold uppercase tracking-[0.18em] text-[#8bead8]/85">
                        {t("char.active")}
                      </p>
                      <span className="font-condensed text-[10px] tracking-wider text-[#c9fff5]">
                        {t("char.cooldown", { s: sel.active.cooldown })}
                      </span>
                    </div>
                    <p className="mt-0.5 font-display text-[12.5px] font-extrabold leading-tight text-[#fff3d6]">
                      {loc(sel.active.nameL, lang)}
                    </p>
                    <p className="mt-0.5 line-clamp-3 text-[10px] leading-snug text-[#f4ead2]/70">
                      {loc(sel.active.descL, lang)}
                    </p>
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#f4ead2]/40">
                      E · {sel.active.kind}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#ffd166]/25 bg-black/25 p-2">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-[7.5px] font-bold uppercase tracking-[0.18em] text-[#ffd166]/90">
                        {t("char.ultimate")}
                      </p>
                      <span className="font-condensed text-[10px] tracking-wider text-[#ffe6a3]">
                        {t("char.charge", { s: sel.ultimate.cooldown })}
                      </span>
                    </div>
                    <p className="mt-0.5 font-display text-[12.5px] font-extrabold leading-tight text-[#fff3d6]">
                      {loc(sel.ultimate.nameL, lang)}
                    </p>
                    <p className="mt-0.5 line-clamp-3 text-[10px] leading-snug text-[#f4ead2]/70">
                      {loc(sel.ultimate.descL, lang)}
                    </p>
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#f4ead2]/40">
                      Q · {sel.ultimate.kind}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/25 p-2">
                  <p className="text-[10.5px] leading-snug text-[#f4ead2]/80">
                    {loc(sel.backgroundL, lang)}
                  </p>
                  <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                    <p className="rounded-lg border border-[#7ee0a8]/20 bg-[#7ee0a8]/[0.05] px-2 py-1 text-[9.5px] leading-snug text-[#f4ead2]/80">
                      <span className="font-bold uppercase tracking-[0.1em] text-[#a9f2c8]">
                        +{" "}
                      </span>
                      {loc(sel.strengthsL, lang)}
                    </p>
                    <p className="rounded-lg border border-[#ff9a8a]/20 bg-[#ff9a8a]/[0.05] px-2 py-1 text-[9.5px] leading-snug text-[#f4ead2]/80">
                      <span className="font-bold uppercase tracking-[0.1em] text-[#ffb3a8]">
                        −{" "}
                      </span>
                      {loc(sel.weaknessesL, lang)}
                    </p>
                  </div>
                </div>

                {/* Equipment slots */}
                <div>
                  <p className="mb-1 text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/75">
                    {t("char.slots")}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {GEAR_SLOT_ORDER.map((slot) => {
                      const g = equippedGearForSlot(profile, selectedId, slot);
                      return (
                        <div
                          key={slot}
                          className={`relative min-w-0 overflow-hidden rounded-xl border p-1.5 ${
                            g
                              ? `gear-frame ${gearFrameClass(g.rarity)}`
                              : "border-dashed border-white/15 bg-black/20"
                          }`}
                        >
                          {g ? (
                            <>
                              <div className="flex items-center gap-1.5">
                                <Image
                                  src={GEARS[g.defId].art}
                                  alt=""
                                  width={40}
                                  height={40}
                                  unoptimized
                                  className="h-9 w-9 shrink-0 rounded-lg object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="text-[7px] font-bold uppercase tracking-[0.14em] text-[#f4ead2]/45">
                                    {gearSlotName(slot, lang)}
                                  </p>
                                  <p className="truncate text-[10.5px] font-extrabold text-[#fff3d6]">
                                    {loc(GEARS[g.defId].nameL, lang)}
                                  </p>
                                  <p
                                    className={`font-condensed text-[10px] leading-none tracking-wider ${rarityTextClass(g.rarity)}`}
                                  >
                                    {rarityLabel(g.rarity, lang)}
                                  </p>
                                </div>
                              </div>
                              <p className="mt-1 line-clamp-2 text-[8.5px] leading-snug text-[#f4ead2]/60">
                                {describeGear(g, lang)}
                              </p>
                              <div className="mt-1 flex gap-1">
                                <button
                                  type="button"
                                  disabled={!unlocked}
                                  onClick={() => setPickSlot(slot)}
                                  className="btn-xs-ghost flex-1 !px-2 !py-0.5 !text-[9px]"
                                >
                                  {t("char.equip")}
                                </button>
                                <button
                                  type="button"
                                  disabled={!unlocked}
                                  onClick={() => {
                                    unequipGear(selectedId, slot);
                                    onSound("equip");
                                  }}
                                  className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase text-[#f4ead2]/55 hover:text-[#ffb3a8] disabled:opacity-40"
                                >
                                  ×
                                </button>
                              </div>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={!unlocked}
                              onClick={() => setPickSlot(slot)}
                              className="flex h-full min-h-[58px] w-full flex-col items-center justify-center gap-0.5 text-center disabled:opacity-45"
                            >
                              <span className="text-base leading-none text-[#f2c14e]/70">+</span>
                              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#f4ead2]/55">
                                {gearSlotName(slot, lang)}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inventory / slot picker */}
                <div className="rounded-xl border border-white/10 bg-black/25 p-2">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/75">
                      {pickSlot
                        ? t("char.pickForSlot", { slot: gearSlotName(pickSlot, lang) })
                        : `${t("char.inventory")} (${profile.gear.length})`}
                    </p>
                    {pickSlot ? (
                      <button
                        type="button"
                        onClick={() => setPickSlot(null)}
                        className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#8bead8] hover:underline"
                      >
                        {t("char.close")}
                      </button>
                    ) : profile.gear.length > 0 ? (
                      <ShopDropdown
                        value={gearSort}
                        options={gearSortOptions}
                        onChange={setGearSort}
                        label={t("shop.sortLabel")}
                        menuDir="up"
                        className="max-w-[160px]"
                      />
                    ) : null}
                  </div>
                  {pickSlot ? (
                    pickerOptions.length > 0 ? (
                      <div className="thin-scroll grid max-h-32 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
                        {pickerOptions.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => {
                              equipGear(selectedId, g.id);
                              setPickSlot(null);
                              onSound("equip");
                            }}
                            className={`flex items-center gap-1.5 rounded-lg border p-1 text-left transition hover:border-[#f2c14e]/60 ${gearFrameClass(g.rarity)}`}
                          >
                            <Image
                              src={GEARS[g.defId].art}
                              alt=""
                              width={32}
                              height={32}
                              unoptimized
                              className="h-8 w-8 shrink-0 rounded-md object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[10px] font-extrabold text-[#fff3d6]">
                                {loc(GEARS[g.defId].nameL, lang)}
                              </p>
                              <p
                                className={`font-condensed text-[9.5px] leading-none tracking-wider ${rarityTextClass(g.rarity)}`}
                              >
                                {rarityLabel(g.rarity, lang)} · {describeGear(g, lang)}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[10px] italic text-[#f4ead2]/40">{t("char.noGear")}</p>
                    )
                  ) : profile.gear.length > 0 ? (
                    <div className="thin-scroll grid max-h-28 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
                      {sortedGear.map((g) => {
                        const owner = equippedBy(profile, g.id);
                        return (
                          <div
                            key={g.id}
                            className={`flex items-center gap-1.5 rounded-lg border p-1 ${gearFrameClass(g.rarity)}`}
                          >
                            <Image
                              src={GEARS[g.defId].art}
                              alt=""
                              width={30}
                              height={30}
                              unoptimized
                              className="h-7 w-7 shrink-0 rounded-md object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[9.5px] font-extrabold text-[#fff3d6]">
                                {loc(GEARS[g.defId].nameL, lang)}{" "}
                                <span className={rarityTextClass(g.rarity)}>
                                  {rarityLabel(g.rarity, lang)}
                                </span>
                              </p>
                              <p className="truncate text-[8px] text-[#f4ead2]/50">
                                {owner
                                  ? t("char.equippedBy", {
                                      name: loc(CHARACTERS[owner].nameL, lang),
                                    })
                                  : t("char.unequipped")}
                              </p>
                            </div>
                            {!owner && (
                              <button
                                type="button"
                                onClick={() => handleSell(g)}
                                className="shrink-0 rounded-full border border-white/10 px-1.5 py-0.5 text-[8px] uppercase text-[#a9f2c8] hover:border-[#7ee0a8]/50"
                              >
                                +{RARITY_SELL[g.rarity]}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[10px] italic leading-snug text-[#f4ead2]/40">
                      {t("char.noGear")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MenuFrame>
  );
}

/* ------------------------------------------------------------------ */
/*  CODEX SCREEN                                                       */
/* ------------------------------------------------------------------ */

const CLASS_TONE: Record<string, string> = {
  common: "border-white/15 bg-white/[0.06] text-[#f4ead2]/80",
  elite: "border-[#c79bff]/40 bg-[#c79bff]/10 text-[#e2ccff]",
  ambush: "border-[#ffb347]/40 bg-[#ffb347]/10 text-[#ffd9a8]",
  ranged: "border-[#8bead8]/40 bg-[#8bead8]/10 text-[#c9fff5]",
  flying: "border-[#9fc7ff]/40 bg-[#9fc7ff]/10 text-[#d4e6ff]",
  boss: "border-[#ff8a3d]/50 bg-[#ff8a3d]/15 text-[#ffd9a8]",
  legendary: "border-[#ffd166]/60 bg-[#ffd166]/15 text-[#ffe6a3]",
};

const CLASS_KEY: Record<string, UIKey> = {
  common: "codex.class.common",
  elite: "codex.class.elite",
  ambush: "codex.class.ambush",
  ranged: "codex.class.ranged",
  flying: "codex.class.flying",
  boss: "codex.class.boss",
  legendary: "codex.class.legendary",
};

const ACH_CATS = [
  ["all", "codex.achCategoryAll"],
  ["combat", "codex.achCategoryCombat"],
  ["story", "codex.achCategoryStory"],
  ["exploration", "codex.achCategoryExploration"],
  ["collection", "codex.achCategoryCollection"],
  ["mastery", "codex.achCategoryMastery"],
] as const;

export function CodexScreen(
  props: MenuChromeProps & { onBack: () => void },
) {
  const { t, lang, profile, onBack, ...chrome } = props;
  const [tab, setTab] = useState<"bestiary" | "achievements">("bestiary");
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("all");
  const [region, setRegion] = useState("all");
  const [seenFilter, setSeenFilter] = useState<"all" | "seen" | "unseen">("all");
  const [selected, setSelected] = useState<string>(ENEMY_ORDER[0]);
  const [achCat, setAchCat] = useState<string>("all");

  const seenSet = new Set(profile.seenEnemies);
  const seenCount = ENEMY_ORDER.filter((id) => seenSet.has(id)).length;

  const filtered = ENEMY_ORDER.filter((id) => {
    const e = ENEMIES[id];
    if (!e) return false;
    if (cls !== "all" && e.classification !== cls) return false;
    if (region !== "all" && e.regionId !== region) return false;
    const seen = seenSet.has(id);
    if (seenFilter === "seen" && !seen) return false;
    if (seenFilter === "unseen" && seen) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const reg = loc(REGIONS[e.regionId]?.nameL, lang).toLowerCase();
    const base =
      e.nameL.en.toLowerCase() +
      " " +
      (e.nameL.tl ?? "").toLowerCase() +
      " " +
      reg +
      " " +
      e.culturalGroup.toLowerCase() +
      " " +
      (seen ? e.loreL.en.toLowerCase() : "");
    return base.includes(q);
  });

  const doneAch = ACHIEVEMENTS.filter((a) => profile.claimedAchievements.includes(a.id)).length;
  const achList = ACHIEVEMENTS.filter((a) => achCat === "all" || a.category === achCat).sort((a, b) => {
    const ad = profile.claimedAchievements.includes(a.id) ? 1 : 0;
    const bd = profile.claimedAchievements.includes(b.id) ? 1 : 0;
    return ad - bd;
  });

  const detail = selected;
  const detailEnemy = detail ? ENEMIES[detail] : null;
  const detailSeen = detail ? seenSet.has(detail) : false;

  return (
    <MenuFrame bg="/art/map-gubat.svg">
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <div className="mb-1.5 flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
        <MapIcon className="h-5 w-5 text-[#ffb38a]" />
        <h1 className="menu-title text-xl sm:text-2xl">{t("codex.title")}</h1>
        <span className="short-hide rounded-full border border-[#ffb38a]/30 bg-black/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffd9a8]">
          {t("codex.encountered", { seen: seenCount, total: ENEMY_ORDER.length })}
        </span>
        <span className="short-hide hidden rounded-full border border-[#f2c14e]/30 bg-black/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffe6a3] sm:inline">
          {t("codex.achSummary", { done: doneAch, total: ACHIEVEMENTS.length })}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          {(
            [
              ["bestiary", t("codex.tabBestiary"), <MapIcon key="i" className="h-3.5 w-3.5" />],
              ["achievements", t("codex.tabAchievements"), <TrophyIcon key="i" className="h-3.5 w-3.5" />],
            ] as const
          ).map(([key, label, icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-condensed text-sm uppercase leading-none tracking-[0.1em] transition ${
                tab === key
                  ? "border-[#ffe6a3]/70 bg-gradient-to-b from-[#f7cf68] to-[#c98826] text-[#1a0e03] shadow-[0_6px_18px_rgba(242,193,78,0.25)]"
                  : "border-white/12 bg-black/35 text-[#f4ead2]/75 hover:border-[#f2c14e]/50 hover:text-[#ffe6a3]"
              }`}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "bestiary" && (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
          {/* Filters — one slim row */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("codex.searchPlaceholder")}
              className="field !w-[150px] !py-1 !text-[11px] sm:!w-[210px]"
            />
            <select
              value={cls}
              onChange={(e) => setCls(e.target.value)}
              aria-label={t("codex.classLabel")}
              className="field !w-auto !py-1 !text-[11px]"
            >
              <option value="all">{t("codex.allClasses")}</option>
              {Object.keys(CLASS_KEY).map((c) => (
                <option key={c} value={c}>
                  {t(CLASS_KEY[c])}
                </option>
              ))}
            </select>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label={t("codex.region")}
              className="field hidden !w-auto !py-1 !text-[11px] sm:block"
            >
              <option value="all">{t("codex.allRegions")}</option>
              {REGION_ORDER.map((rid) => (
                <option key={rid} value={rid}>
                  {loc(REGIONS[rid].nameL, lang)}
                </option>
              ))}
            </select>
            <div className="short-hide flex items-center gap-1.5">
              {(["all", "seen", "unseen"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSeenFilter(f)}
                  className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] transition ${
                    seenFilter === f
                      ? "border-[#8bead8] bg-[#8bead8]/15 text-[#c9fff5]"
                      : "border-white/12 bg-black/30 text-[#f4ead2]/55 hover:border-[#8bead8]/50"
                  }`}
                >
                  {f === "all" ? t("codex.all") : f === "seen" ? t("codex.seenOnly") : t("codex.unseenOnly")}
                </button>
              ))}
            </div>
            <span className="short-hide ml-auto text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f4ead2]/45">
              {t("codex.count", { shown: filtered.length, total: ENEMY_ORDER.length })}
            </span>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] gap-2.5">
            {/* Bestiary grid */}
            <div className="pane thin-scroll pane-scroll grid auto-rows-min grid-cols-2 content-start gap-1.5 p-1.5 sm:grid-cols-3">
              {filtered.map((id) => {
                const e = ENEMIES[id];
                if (!e) return null;
                const seen = seenSet.has(id);
                const active = id === detail;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelected(id)}
                    className={`group relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-gradient-to-b from-[#10231d] to-[#07120f] text-left transition hover:-translate-y-0.5 ${
                      active
                        ? "border-[#ffb38a] shadow-[0_0_18px_rgba(255,156,120,0.18)]"
                        : e.classification === "boss" || e.classification === "legendary"
                          ? "border-[#ff8a3d]/40 hover:border-[#ffb38a]/60"
                          : "border-white/10 hover:border-[#ffb38a]/50"
                    }`}
                  >
                    <div className="relative aspect-[4/3.1] w-full overflow-hidden">
                      <Image
                        src={enemyArt(id)}
                        alt={seen ? loc(e.nameL, lang) : ""}
                        fill
                        unoptimized
                        sizes="160px"
                        className={`object-cover object-center transition duration-500 group-hover:scale-105 ${
                          seen ? "" : "opacity-45 grayscale"
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                      <span
                        className={`absolute left-1 top-1 rounded-full border px-1.5 py-px text-[7.5px] font-extrabold uppercase tracking-[0.08em] backdrop-blur-sm ${CLASS_TONE[e.classification] ?? CLASS_TONE.common}`}
                      >
                        {t(CLASS_KEY[e.classification] ?? "codex.class.common")}
                      </span>
                      {!seen && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/70 text-[#f4ead2]/65">
                          <LockIcon className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="px-1.5 pb-1.5 pt-1">
                      <p className="truncate text-[10.5px] font-extrabold leading-tight text-[#fff3d6]">
                        {loc(e.nameL, lang)}
                      </p>
                      <p className="truncate text-[7.5px] font-semibold uppercase tracking-[0.08em] text-[#f4ead2]/45">
                        {loc(REGIONS[e.regionId]?.nameL, lang)}
                        {seen ? ` · ${"★".repeat(e.difficulty)}` : ""}
                      </p>
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="col-span-full px-3 py-8 text-center text-xs text-[#f4ead2]/55">
                  {t("alamat.noResults")}
                </p>
              )}
            </div>

            {/* Inline detail — no modal */}
            <div className="pane thin-scroll pane-scroll flex flex-col">
              {detailEnemy ? (
                <>
                  <div className="relative h-28 w-full shrink-0 overflow-hidden sm:h-32">
                    <Image
                      src={enemyArt(detail)}
                      alt={detailSeen ? loc(detailEnemy.nameL, lang) : ""}
                      fill
                      unoptimized
                      sizes="(max-width:768px) 50vw, 520px"
                      className={`object-cover object-center ${detailSeen ? "" : "opacity-45 grayscale"}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a15] via-[#0b1a15]/25 to-transparent" />
                    <div className="absolute bottom-2 left-3 right-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.1em] ${CLASS_TONE[detailEnemy.classification] ?? CLASS_TONE.common}`}
                        >
                          {t(CLASS_KEY[detailEnemy.classification] ?? "codex.class.common")}
                        </span>
                        {detailSeen && (
                          <span className="rounded-full border border-white/15 bg-black/60 px-2 py-0.5 text-[10px] font-bold leading-none text-[#ffd166]">
                            {"★".repeat(detailEnemy.difficulty)}
                            <span className="text-white/20">{"★".repeat(5 - detailEnemy.difficulty)}</span>
                          </span>
                        )}
                        <span className="rounded-full border border-white/15 bg-black/60 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#f4ead2]/75">
                          {loc(REGIONS[detailEnemy.regionId]?.nameL, lang)}
                        </span>
                      </div>
                      <h2 className="mt-0.5 font-display text-xl font-black leading-tight text-[#fff3c4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-2xl">
                        {loc(detailEnemy.nameL, lang)}
                      </h2>
                      {detailEnemy.altNames && detailEnemy.altNames.length > 0 && (
                        <p className="text-[10px] italic text-[#ffe6a3]/75">
                          {detailEnemy.altNames.join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>

                  {detailSeen ? (
                    <div className="space-y-2 p-3">
                      <p className="text-[12px] leading-relaxed text-[#f4ead2]/85">
                        {loc(detailEnemy.loreL, lang)}
                      </p>
                      <div className="grid grid-cols-4 gap-1 text-center">
                        {[
                          [t("codex.hp"), detailEnemy.hp],
                          [t("codex.dmg"), detailEnemy.dmg],
                          [t("codex.xp"), detailEnemy.xp],
                          [t("codex.group"), detailEnemy.culturalGroup],
                        ].map(([label, val]) => (
                          <div
                            key={String(label)}
                            className="min-w-0 rounded-lg border border-white/10 bg-black/30 px-1.5 py-1"
                          >
                            <div className="truncate text-[7.5px] font-bold uppercase tracking-[0.1em] text-[#f4ead2]/45">
                              {label}
                            </div>
                            <div className="truncate font-condensed text-[13px] leading-tight tracking-wide text-[#ffe6a3]">
                              {val}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ffb38a]/85">
                            {t("codex.attacks")}
                          </p>
                          <ul className="mt-1 space-y-0.5 text-[10.5px] leading-snug text-[#f4ead2]/80">
                            {detailEnemy.attacksL.map((a, i) => (
                              <li key={i}>• {loc(a, lang)}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ffb38a]/85">
                            {t("codex.abilities")}
                          </p>
                          <ul className="mt-1 space-y-0.5 text-[10.5px] leading-snug text-[#f4ead2]/80">
                            {detailEnemy.abilitiesL.map((a, i) => (
                              <li key={i}>• {loc(a, lang)}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ffb38a]/85">
                            {t("codex.ai")}
                          </p>
                          <p className="mt-1 text-[10.5px] leading-snug text-[#f4ead2]/80">
                            {loc(detailEnemy.aiL, lang)}
                          </p>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#ffb38a]/85">
                            {t("codex.spawn")}
                          </p>
                          <p className="mt-1 text-[10.5px] leading-snug text-[#f4ead2]/80">
                            {loc(detailEnemy.spawnL, lang)}
                          </p>
                          {detailEnemy.loot?.noteL && (
                            <p className="mt-1 text-[10px] italic text-[#ffe6a3]/70">
                              {t("codex.loot")}: {loc(detailEnemy.loot.noteL, lang)}
                            </p>
                          )}
                        </div>
                      </div>
                      {detailEnemy.sources && detailEnemy.sources.length > 0 && (
                        <details className="rounded-lg border border-white/10 bg-black/25 p-2">
                          <summary className="cursor-pointer text-[8px] font-bold uppercase tracking-[0.2em] text-[#ffb38a]/85">
                            {t("codex.sources")}
                          </summary>
                          <ul className="mt-1 space-y-0.5 text-[10px] leading-snug text-[#f4ead2]/60">
                            {detailEnemy.sources.map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-5 text-center">
                      <LockIcon className="h-6 w-6 text-[#f4ead2]/35" />
                      <p className="max-w-xs text-xs leading-relaxed text-[#f4ead2]/65">
                        {t("codex.lockedLore")}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <p className="p-4 text-center text-xs text-[#f4ead2]/55">
                  {t("codex.selectEnemy")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "achievements" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="pane flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-white/10 p-2">
              {ACH_CATS.map(([key, labelKey]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAchCat(key)}
                  className={`btn-xs-ghost !px-2.5 !py-1 !text-[10px] ${
                    achCat === key ? "!border-[#f2c14e] !bg-[#f2c14e] !text-[#1a0e03]" : ""
                  }`}
                >
                  {t(labelKey)}
                </button>
              ))}
              <span className="short-hide hidden text-[10px] text-[#f4ead2]/50 md:inline">
                {t("codex.achNoModal")}
              </span>
              <span className="ml-auto text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffe6a3]">
                {t("codex.achSummary", { done: doneAch, total: ACHIEVEMENTS.length })}
              </span>
            </div>
            <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-1 content-start gap-1.5 p-1.5 sm:grid-cols-2 xl:grid-cols-3">
              {achList.map((a) => {
                const p = achievementProgress(a, profile);
                return (
                  <div
                    key={a.id}
                    className={`rounded-xl border p-2.5 ${
                      p.claimed
                        ? "border-[#7ee0a8]/40 bg-gradient-to-b from-[#12301f] to-[#07120f]"
                        : "border-white/10 bg-gradient-to-b from-[#10231d] to-[#07120f]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/75">
                        {t(
                          (`codex.achCategory${a.category.charAt(0).toUpperCase()}${a.category.slice(1)}`) as UIKey,
                        )}
                      </p>
                      {p.claimed ? (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#2f8a62]/40 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-[#a9f2c8]">
                          <CheckIcon className="h-2.5 w-2.5" />
                          {t("codex.achDone", { gold: a.rewardGold })}
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full border border-[#ffd166]/30 bg-[#ffd166]/10 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-[#ffe6a3]">
                          {t("codex.achReward", { gold: a.rewardGold })}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-sm font-extrabold leading-tight text-[#fff3d6]">
                      {loc(a.nameL, lang)}
                    </h3>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-[#f4ead2]/65">
                      {loc(a.descL, lang)}
                    </p>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[9px] font-bold tracking-wider text-[#f4ead2]/55">
                        <span>{p.claimed ? t("alamat.completed") : t("codex.achInProgress")}</span>
                        <span className="font-condensed text-xs text-[#ffe6a3]">
                          {t("codex.achProgressLabel", { value: p.value, goal: p.goal })}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/60">
                        <div
                          className={`h-full rounded-full ${
                            p.claimed
                              ? "bg-gradient-to-r from-[#2f8a62] to-[#a9f2c8]"
                              : "bg-gradient-to-r from-[#b3261e] via-[#f2c14e] to-[#ffe6a3]"
                          }`}
                          style={{ width: `${Math.min(100, (p.value / Math.max(1, p.goal)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </MenuFrame>
  );
}
