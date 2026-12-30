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
  GEAR_FORGE_COST,
  GEAR_SLOT_ORDER,
  ITEMS,
  ITEM_ORDER,
  ITEM_SETS,
  ITEM_SLOT_ORDER,
  MAPS,
  MAP_ORDER,
  MAX_HERO_LEVEL,
  RARITY_SELL,
  RARITY_WEIGHTS,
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
} from "@/game/types";
import type { TFunc, UIKey } from "@/game/i18n";
import {
  MAX_PLAYER_NAME,
  WEAPON_MAX_LEVEL,
  activeItemSets,
  achievementProgress,
  bestKeyForEndless,
  canPersistLocally,
  equipGear,
  equipItem,
  equippedBy,
  equippedGearForSlot,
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
  sanitizePlayerName,
  setPlayerName,
  sellGear,
  unequipGear,
  unequipItem,
  upgradeHero,
  upgradeItem,
  upgradeWeapon,
  weaponMasteryMul,
  weaponUpgradeCost,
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
  | "codex";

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
 * Scene overlays live in the 16:9 key-art coordinate space (0–100% of the
 * "stage" element), so every glow, eye and ember stays glued to the artwork
 * at any viewport size.
 */
const PAROL_GLOWS = [
  { x: 9.375, y: 13.56, dur: 2.6, delay: 0 },
  { x: 23.75, y: 16.22, dur: 3.1, delay: 0.5 },
  { x: 38.125, y: 12.44, dur: 2.4, delay: 1.1 },
  { x: 52.5, y: 15.56, dur: 2.9, delay: 0.2 },
  { x: 65, y: 11.33, dur: 3.3, delay: 0.8 },
];

const KAPRE_EYES = [
  { x: 73.25, y: 47.6, delay: 0 },
  { x: 78, y: 47.6, delay: 0.35 },
];

const SMOKE_PUFFS = [0, 1.85, 3.7, 5.55];

const TITLE_STARS = Array.from({ length: 30 }, (_, i) => ({
  x: +(2 + titleRand(i + 1) * 66).toFixed(2),
  y: +(2 + titleRand(i + 101) * 40).toFixed(2),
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

const HERO_SPARKLES = [
  { x: 40.5, y: 48.5, s: 13, dur: 2.8, delay: 0.2 },
  { x: 47.5, y: 56, s: 10, dur: 3.4, delay: 1.1 },
  { x: 50.5, y: 66, s: 15, dur: 3.0, delay: 0.6 },
  { x: 38.2, y: 44.5, s: 9, dur: 2.6, delay: 1.6 },
  { x: 27.6, y: 57, s: 11, dur: 3.6, delay: 0.9 },
  { x: 46.5, y: 76, s: 12, dur: 3.1, delay: 2.0 },
  { x: 26.5, y: 70, s: 10, dur: 2.9, delay: 0.4 },
  { x: 53.5, y: 74.5, s: 9, dur: 3.3, delay: 1.4 },
  { x: 41.5, y: 86, s: 11, dur: 2.7, delay: 2.4 },
  { x: 30.5, y: 84.5, s: 9, dur: 3.5, delay: 0.7 },
];

const BUSH_EYES = [
  {
    x: 7.5,
    y: 84.5,
    eye: "#ff5a36",
    glow: "rgba(255, 90, 54, 0.78)",
    delay: 1.2,
    dur: 11,
  },
  {
    x: 91.5,
    y: 85.5,
    eye: "#ffd35e",
    glow: "rgba(255, 200, 80, 0.78)",
    delay: 5.4,
    dur: 12,
  },
];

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

  // Player name (saved locally on this device via the profile store).
  // `nameDraft === null` means "show the saved name"; while typing we keep the
  // raw draft so spaces/caret never jump, then persist after a short pause.
  const savedName = profile.playerName;
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "off">("idle");
  const nameTimer = useRef<number | null>(null);
  const saveTimer = useRef<number | null>(null);
  const skipBlurRef = useRef(false);

  useEffect(() => {
    return () => {
      if (nameTimer.current) window.clearTimeout(nameTimer.current);
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, []);

  const flashSaved = () => {
    const ok = canPersistLocally();
    setSaveState(ok ? "saved" : "off");
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSaveState("idle"), 2000);
  };

  const commitName = (value: string) => {
    if (nameTimer.current) {
      window.clearTimeout(nameTimer.current);
      nameTimer.current = null;
    }
    setPlayerName(value);
    setNameDraft(null);
    flashSaved();
  };

  const onNameChange = (value: string) => {
    // Cap at the limit while typing so the caret never jumps.
    const next = value.slice(0, MAX_PLAYER_NAME);
    setNameDraft(next);
    if (saveState !== "idle") setSaveState("idle");
    if (nameTimer.current) window.clearTimeout(nameTimer.current);
    nameTimer.current = window.setTimeout(() => {
      nameTimer.current = null;
      setPlayerName(sanitizePlayerName(next));
      flashSaved();
    }, 550);
  };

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
  const activeHeroIdx = Math.max(0, unlockedHeroes.indexOf(activeHero.id));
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
      {/* Animated key-art scene */}
      <div
        ref={sceneRef}
        className="title-scene pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="title-parallax">
          {/* FAR — the illustration itself */}
          <div className="title-layer title-layer-far">
            <div className="title-cam">
              <div className="title-stage">
                <Image
                  src="/art/title-key.svg"
                  alt=""
                  fill
                  priority
                  unoptimized
                  draggable={false}
                  sizes="100vw"
                  className="title-art"
                />
              </div>
            </div>
          </div>

          {/* MID — lights, smoke, runes, mist and fireflies */}
          <div className="title-layer title-layer-mid">
            <div className="title-cam">
              <div className="title-stage">
                <div className="moon-halo" />
                {PAROL_GLOWS.map((p, i) => (
                  <span
                    key={`parol-${i}`}
                    className="parol-glow"
                    style={
                      {
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        "--dur": `${p.dur}s`,
                        "--delay": `${p.delay}s`,
                      } as CSSProperties
                    }
                  />
                ))}

                {KAPRE_EYES.map((e, i) => (
                  <span
                    key={`kapre-eye-${i}`}
                    className="kapre-eye"
                    style={
                      {
                        left: `${e.x}%`,
                        top: `${e.y}%`,
                        animationDelay: `${e.delay}s`,
                      } as CSSProperties
                    }
                  />
                ))}
                <span
                  className="cigar-ember"
                  style={{ left: "84.5%", top: "53.8%" }}
                />
                {SMOKE_PUFFS.map((delay, i) => (
                  <span
                    key={`smoke-${i}`}
                    className="smoke-puff"
                    style={
                      {
                        left: "85.2%",
                        top: "49.5%",
                        "--delay": `${delay}s`,
                      } as CSSProperties
                    }
                  />
                ))}

                {/* Magic circle beneath the babaylan */}
                <svg className="title-runes" viewBox="0 0 1600 900">
                  <ellipse
                    className="rune-flow rune-flow-a"
                    cx="560"
                    cy="812"
                    rx="336"
                    ry="56"
                  />
                  <ellipse
                    className="rune-flow rune-flow-b"
                    cx="560"
                    cy="812"
                    rx="398"
                    ry="68"
                  />
                </svg>
                <div className="hero-halo" />
                <div className="orb-ring orb-ring-a" />
                <div className="orb-ring orb-ring-b" />
                <div className="orb-glow" />
                {HERO_SPARKLES.map((s, i) => (
                  <span
                    key={`sparkle-${i}`}
                    className="sparkle"
                    style={
                      {
                        left: `${s.x}%`,
                        top: `${s.y}%`,
                        "--s": `${s.s}px`,
                        "--dur": `${s.dur}s`,
                        "--delay": `${s.delay}s`,
                      } as CSSProperties
                    }
                  >
                    ✦
                  </span>
                ))}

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

                {BUSH_EYES.map((b, i) => (
                  <span
                    key={`bush-eyes-${i}`}
                    className="bush-eyes"
                    style={
                      {
                        left: `${b.x}%`,
                        top: `${b.y}%`,
                        "--eye": b.eye,
                        "--eye-glow": b.glow,
                        "--delay": `${b.delay}s`,
                        "--dur": `${b.dur}s`,
                      } as CSSProperties
                    }
                  >
                    <i />
                    <i />
                  </span>
                ))}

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

          {/* NEAR — foreground embers and big fireflies */}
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
        <div className="title-mobile-fade" />
        <div className="title-shade-bottom" />
        <div className="title-vignette" />
      </div>

      {/* Foreground UI */}
      <div className="title-content">
        <header className="title-top">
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

          <div className="title-nameplate">
            <label className="title-name-label" htmlFor="anito-player-name">
              <span className="title-name-label-star" aria-hidden="true">
                ✦
              </span>
              {t("title.nameLabel")}
            </label>
            <span className="title-name-box">
              <input
                id="anito-player-name"
                className="title-name-input"
                type="text"
                value={nameDraft ?? savedName}
                onChange={(e) => onNameChange(e.target.value)}
                onBlur={(e) => {
                  if (skipBlurRef.current) {
                    skipBlurRef.current = false;
                    return;
                  }
                  commitName(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.currentTarget.blur();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    skipBlurRef.current = true;
                    setNameDraft(null);
                    e.currentTarget.blur();
                  }
                }}
                maxLength={MAX_PLAYER_NAME}
                placeholder={t("title.namePlaceholder")}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="words"
                spellCheck={false}
                enterKeyHint="done"
                aria-describedby="anito-player-save"
              />
            </span>
            <span
              id="anito-player-save"
              className="title-name-saved"
              data-flash={saveState === "saved"}
              data-off={saveState === "off"}
              aria-live="polite"
            >
              <span className="title-name-saved-star" aria-hidden="true">
                ✦
              </span>
              {saveState === "off"
                ? t("title.localSaveOff")
                : t("title.localSave")}
            </span>
          </div>

          {/* Current hero (persisted) — switch inline with the arrows, no per-game picking */}
          <div className="title-active flex w-fit max-w-full items-center gap-2 rounded-2xl border border-[#f2c14e]/30 bg-[#03100d]/75 px-2.5 py-1.5 text-left backdrop-blur-md">
            <button
              type="button"
              onClick={() => cycleHero(-1)}
              disabled={unlockedHeroes.length < 2}
              aria-label={t("title.switchHero")}
              title={t("title.switchHero")}
              className="title-switch flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-lg leading-none text-[#ffe6a3] transition hover:border-[#f2c14e] disabled:opacity-30"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => onOpen("characters")}
              title={t("hero.changeInHall")}
              aria-label={t("hero.changeInHall")}
              className="title-active-art-btn"
            >
              <Image
                src={activeHero.art}
                alt=""
                width={44}
                height={44}
                unoptimized
                className="title-active-art h-10 w-10 rounded-xl border border-[#f2c14e]/45 object-cover object-top"
              />
            </button>
            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/80">
                {t("title.activeHero")}
              </p>
              <p className="truncate font-display text-sm font-extrabold leading-tight text-[#fff3d6]">
                {loc(activeHero.nameL, lang)}
                <span className="ml-1 font-condensed text-[11px] font-normal tracking-wider text-[#ffe6a3]/75">
                  · {t("title.heroLevel", { n: getHeroLevel(profile, activeHero.id) })}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => cycleHero(1)}
              disabled={unlockedHeroes.length < 2}
              aria-label={t("title.switchHero")}
              title={t("title.switchHero")}
              className="title-switch flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-lg leading-none text-[#ffe6a3] transition hover:border-[#f2c14e] disabled:opacity-30"
            >
              ›
            </button>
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

export function ShopScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    onBuy: (id: ItemId) => boolean;
    onRecruit: (id: CharacterId) => boolean;
    onForge: () => { ok: boolean; gear?: GearInstance };
  },
) {
  const { t, lang, profile, onBack, onBuy, onRecruit, onForge, ...chrome } = props;
  const [tab, setTab] = useState<"relics" | "heroes" | "forge">("relics");
  const [slotFilter, setSlotFilter] = useState<"all" | "talisman" | "weapon" | "charm" | "herb">("all");
  const [ownFilter, setOwnFilter] = useState<"all" | "owned" | "shop">("all");
  const [query, setQuery] = useState("");
  const [selItem, setSelItem] = useState<ItemId>("anting");
  const [selHero, setSelHero] = useState<CharacterId>("bagani");
  const [itemFlash, setItemFlash] = useState<{ id: ItemId; kind: "ok" | "bad" } | null>(null);
  const [failedRecruit, setFailedRecruit] = useState<CharacterId | null>(null);
  const [forgeResult, setForgeResult] = useState<GearInstance | null>(null);
  const [forgeFailed, setForgeFailed] = useState(false);

  const tallies = { talisman: 0, weapon: 0, charm: 0, herb: 0 };
  for (const id of profile.ownedItems) {
    const def = ITEMS[id];
    if (def) tallies[def.slot] += 1;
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
  const item = ITEMS[selItem];
  const itemOwned = profile.ownedItems.includes(selItem);
  const itemLevel = itemOwned ? getItemLevel(profile, selItem) : 1;
  const itemUpCost = nextItemUpgradeCost(profile, selItem);
  const itemIsWorn = worn.has(selItem);
  const itemSet = item?.setId ? ITEM_SETS.find((s) => s.id === item.setId) : undefined;
  const itemFlashState = itemFlash?.id === selItem ? itemFlash.kind : null;

  const hero = CHARACTERS[selHero] ?? CHARACTERS["bagani"];
  const heroUnlocked = isCharacterUnlocked(hero.id, profile);

  const flashItem = (id: ItemId, kind: "ok" | "bad") => {
    setItemFlash({ id, kind });
    window.setTimeout(
      () => setItemFlash((f) => (f && f.id === id && f.kind === kind ? null : f)),
      1700,
    );
  };

  return (
    <MenuFrame bg="/art/shop-header.svg">
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      {/* Slim header + tabs */}
      <div className="mb-1.5 flex shrink-0 flex-wrap items-center gap-2">
        <h1 className="menu-title text-xl sm:text-2xl">{t("shop.title")}</h1>
        <span className="hidden text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/80 lg:inline">
          {t("shop.eyebrow")}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          {(
            [
              ["relics", t("shop.tabRelics"), <BagIcon key="i" className="h-3.5 w-3.5" />],
              ["heroes", t("shop.tabHeroes"), <SwordsIcon key="i" className="h-3.5 w-3.5" />],
              ["forge", t("shop.tabForge"), <FlameIcon key="i" className="h-3.5 w-3.5" />],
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

      {/* ============================ ITEMS TAB ============================ */}
      {tab === "relics" && (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
          {/* Loadout strip: 4 slots */}
          <div className="grid shrink-0 grid-cols-4 gap-1.5">
            {ITEM_SLOT_ORDER.map((slot) => {
              const id = profile.loadout[slot];
              const def = id ? ITEMS[id] : undefined;
              return (
                <div
                  key={slot}
                  className={`flex min-w-0 items-center gap-1.5 rounded-xl border px-1.5 py-1 ${
                    def
                      ? "border-[#f2c14e]/30 bg-[#f2c14e]/[0.06]"
                      : "border-dashed border-white/15 bg-black/20"
                  }`}
                >
                  {def && id ? (
                    <>
                      <Image
                        src={def.art}
                        alt=""
                        width={34}
                        height={34}
                        unoptimized
                        className="h-8 w-8 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[7.5px] font-bold uppercase tracking-[0.16em] text-[#f2c14e]/75">
                          {itemSlotName(slot, lang)}
                        </p>
                        <p className="truncate text-[11px] font-extrabold leading-tight text-[#fff3d6]">
                          {loc(def.nameL, lang)}
                        </p>
                        <div className="flex items-center gap-1 text-[9px]">
                          <span className={`font-condensed tracking-wider rarity-t${def.rarity}`}>
                            {itemRarityLabel(def.rarity, lang)}
                          </span>
                          <span className="text-[#f4ead2]/45">· Lv {getItemLevel(profile, id)}</span>
                          <button
                            type="button"
                            onClick={() => {
                              unequipItem(slot);
                              flashItem(id, "ok");
                            }}
                            className="ml-auto rounded-full border border-white/10 px-1.5 text-[8px] uppercase text-[#ffb3a8]/80 hover:border-[#ffb3a8]/50"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <p className="text-[7.5px] font-bold uppercase tracking-[0.16em] text-[#f2c14e]/75">
                        {itemSlotName(slot, lang)}
                      </p>
                      <p className="truncate text-[10px] italic text-[#f4ead2]/35">
                        {t("shop.loadoutEmpty")}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] gap-2.5">
            {/* Item picker */}
            <div className="pane flex min-h-0 flex-col">
              <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-white/10 p-1.5">
                <div className="thin-scroll chip-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
                  {(["all", "talisman", "weapon", "charm", "herb"] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSlotFilter(slot)}
                      className={`btn-xs-ghost shrink-0 !px-2 !py-1 !text-[9.5px] ${
                        slotFilter === slot ? "!border-[#f2c14e] !bg-[#f2c14e] !text-[#1a0e03]" : ""
                      }`}
                    >
                      {slot === "all" ? t("shop.filterAll") : itemSlotName(slot, lang)}
                      {slot !== "all" && <span className="opacity-60">{tallies[slot]}</span>}
                    </button>
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {(["all", "owned", "shop"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setOwnFilter(f)}
                      className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] transition ${
                        ownFilter === f
                          ? "border-[#8bead8] bg-[#8bead8]/15 text-[#c9fff5]"
                          : "border-white/12 bg-black/30 text-[#f4ead2]/55 hover:border-[#8bead8]/50"
                      }`}
                    >
                      {f === "all" ? t("shop.filterAll") : f === "owned" ? t("shop.filterOwned") : t("shop.filterUnowned")}
                    </button>
                  ))}
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("shop.searchItems")}
                    className="field !w-[100px] !py-1 !text-[10px] sm:!w-[130px]"
                  />
                </div>
              </div>
              <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-3 content-start gap-1.5 p-1.5 sm:grid-cols-4 xl:grid-cols-5">
                {filteredItems.map((id) => {
                  const it = ITEMS[id];
                  const owned = profile.ownedItems.includes(id);
                  const isWorn = worn.has(id);
                  const active = id === selItem;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSelItem(id);
                        setItemFlash(null);
                      }}
                      title={loc(it.nameL, lang)}
                      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-xl border text-left transition ${
                        active
                          ? "border-[#f2c14e] bg-[#f2c14e]/[0.1] shadow-[0_0_16px_rgba(242,193,78,0.16)]"
                          : owned
                            ? "border-[#7ee0a8]/30 bg-black/35 hover:border-[#7ee0a8]/60"
                            : "border-white/10 bg-black/35 hover:border-[#f2c14e]/50"
                      }`}
                    >
                      <div className="relative aspect-square w-full overflow-hidden">
                        <Image
                          src={it.art}
                          alt=""
                          fill
                          unoptimized
                          sizes="120px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span
                          className={`absolute left-1 top-1 rounded-full border border-white/15 bg-black/70 px-1.5 py-px font-condensed text-[9px] leading-none tracking-wider rarity-t${it.rarity}`}
                        >
                          {itemRarityLabel(it.rarity, lang)}
                        </span>
                        {isWorn && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#f2c14e] text-[#1a0e03]">
                            <CheckIcon className="h-2.5 w-2.5" />
                          </span>
                        )}
                        {owned && !isWorn && (
                          <span className="absolute right-1 top-1 rounded-full bg-[#2f8a62]/90 px-1.5 py-px text-[7.5px] font-extrabold uppercase tracking-[0.08em] text-[#eafff2]">
                            {t("shop.owned")}
                          </span>
                        )}
                      </div>
                      <div className="px-1.5 pb-1.5 pt-1">
                        <p className="truncate text-[10.5px] font-extrabold leading-tight text-[#fff3d6]">
                          {loc(it.nameL, lang)}
                        </p>
                        <p className="truncate text-[8px] font-semibold uppercase tracking-[0.1em] text-[#f4ead2]/45">
                          {itemSlotName(it.slot, lang)}
                          {owned ? ` · Lv ${getItemLevel(profile, id)}` : ` · ${it.cost} ${t("common.gold")}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inline item detail (no modal) */}
            <div className="pane flex min-h-0 flex-col">
              {item ? (
                <>
                  <div className="thin-scroll pane-scroll flex-1 p-2.5">
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 sm:h-24 sm:w-24 ${
                          item.rarity >= 5
                            ? "border-[#ffd166]"
                            : item.rarity === 4
                              ? "border-[#c99bff]"
                              : item.rarity === 3
                                ? "border-[#72bcff]"
                                : item.rarity === 2
                                  ? "border-[#86e6a8]"
                                  : "border-[#c3ced2]"
                        }`}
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
                        <h2 className="mt-0.5 font-display text-lg font-black leading-tight text-[#fff3c4] sm:text-xl">
                          {loc(item.nameL, lang)}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                          {itemOwned ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/35 px-2 py-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <span
                                  key={i}
                                  className={`h-1.5 w-1.5 rounded-full ${i < itemLevel ? "bg-[#f2c14e]" : "bg-white/12"}`}
                                />
                              ))}
                              <span className="ml-0.5 font-condensed tracking-wider text-[#ffe6a3]">
                                {t("shop.levelShort", { n: itemLevel })}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#f2c14e]/25 bg-black/35 px-2 py-0.5 font-condensed tracking-wider text-[#ffe6a3]">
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
                              {itemSet.pieceIds.filter((p) => worn.has(p)).length}/{itemSet.pieceIds.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-[12.5px] font-semibold leading-snug text-[#ffe6a3]">
                      {itemOwned ? describeItem(item, itemLevel, lang) : loc(item.descL, lang)}
                    </p>
                    {(item.passiveL || item.activeL) && (
                      <p className="mt-1.5 rounded-lg border border-[#8bead8]/20 bg-[#8bead8]/[0.06] px-2 py-1.5 text-[11px] leading-snug text-[#c9fff5]/85">
                        {loc(item.passiveL ?? item.activeL, lang)}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] italic leading-relaxed text-[#f4ead2]/55">
                      “{loc(item.loreL, lang)}”
                    </p>
                    {itemSet && (
                      <div className="mt-2 rounded-lg border border-[#c79bff]/25 bg-[#c79bff]/[0.07] p-2">
                        <p className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#e2ccff]">
                          {t("shop.setBonus")} · {loc(itemSet.nameL, lang)}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/80">
                          {loc(itemSet.bonusL, lang)}
                        </p>
                      </div>
                    )}
                    {activeSets.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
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
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-[#f2c14e]/15 bg-black/40 p-2">
                    {itemOwned ? (
                      <>
                        {itemIsWorn ? (
                          <button
                            type="button"
                            onClick={() => {
                              unequipItem(item.slot);
                              flashItem(selItem, "ok");
                            }}
                            className="btn-xs-ghost"
                          >
                            {t("shop.unequip")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              equipItem(selItem);
                              flashItem(selItem, "ok");
                            }}
                            className="btn-xs-gold"
                          >
                            {t("shop.equip")}
                          </button>
                        )}
                        {itemUpCost > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              const ok = upgradeItem(selItem);
                              flashItem(selItem, ok ? "ok" : "bad");
                            }}
                            className={`flex-1 ${profile.gold >= itemUpCost ? "btn-xs-gold" : "btn-xs-ghost opacity-60"}`}
                          >
                            <CoinIcon className="h-3.5 w-3.5" />
                            {t("shop.upgrade", { cost: itemUpCost })}
                          </button>
                        ) : (
                          <span className="flex-1 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-3 py-1.5 text-center font-condensed text-sm uppercase tracking-[0.1em] text-[#a9f2c8]">
                            {t("shop.maxLevel")} · Lv 5
                          </span>
                        )}
                        {itemFlashState === "bad" && (
                          <span className="text-[10px] font-semibold text-[#ff9a8a]">
                            {t("shop.notEnough")}
                          </span>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const ok = onBuy(selItem);
                          flashItem(selItem, ok ? "ok" : "bad");
                        }}
                        className={`flex-1 ${profile.gold >= item.cost ? "btn-xs-gold" : "btn-xs-ghost opacity-70"}`}
                      >
                        <CoinIcon className="h-3.5 w-3.5" />
                        {t("shop.buy", { cost: item.cost })}
                      </button>
                    )}
                    {itemFlashState === "bad" && itemOwned && (
                      <span className="text-[10px] font-semibold text-[#ff9a8a]">
                        {t("shop.notEnough")}
                      </span>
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
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-2.5">
          <div className="pane flex min-h-0 flex-col">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-2 py-1.5">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/80">
                {t("shop.tabHeroes")}
              </p>
              <span className="text-[10px] text-[#f4ead2]/50">
                {CHARACTER_ORDER.filter((id) => isCharacterUnlocked(id, profile)).length}/{CHARACTER_ORDER.length}
              </span>
            </div>
            <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-3 content-start gap-1.5 p-1.5 sm:grid-cols-4 xl:grid-cols-5">
              {CHARACTER_ORDER.map((id) => {
                const c = CHARACTERS[id];
                const unlocked = isCharacterUnlocked(id, profile);
                const active = id === selHero;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelHero(id);
                      setFailedRecruit(null);
                    }}
                    className={`group relative flex min-w-0 flex-col overflow-hidden rounded-xl border text-left transition ${
                      active
                        ? "border-[#f2c14e] bg-[#f2c14e]/[0.1] shadow-[0_0_16px_rgba(242,193,78,0.16)]"
                        : unlocked
                          ? "border-[#7ee0a8]/25 bg-black/35 hover:border-[#7ee0a8]/55"
                          : "border-white/10 bg-black/35 hover:border-[#f2c14e]/45"
                    }`}
                  >
                    <div className="relative aspect-[4/4.2] w-full overflow-hidden">
                      <Image
                        src={c.art}
                        alt=""
                        fill
                        unoptimized
                        sizes="120px"
                        className={`object-cover object-top transition duration-300 group-hover:scale-105 ${
                          unlocked ? "" : "opacity-80 saturate-[0.75]"
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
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
                    <div className="px-1.5 pb-1.5 pt-1">
                      <p className="truncate text-[10.5px] font-extrabold leading-tight text-[#fff3d6]">
                        {loc(c.nameL, lang)}
                      </p>
                      <p className="truncate text-[8px] font-semibold uppercase tracking-[0.1em] text-[#f2c14e]/65">
                        {c.archetype}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected hero detail + recruit (inline) */}
          <div className="pane flex min-h-0 flex-col">
            <div className="thin-scroll pane-scroll flex-1 p-2.5">
              <div className="flex items-start gap-2.5">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#f2c14e]/45 sm:h-28 sm:w-24">
                  <Image
                    src={hero.art}
                    alt=""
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
                  <h2 className="mt-0.5 font-display text-lg font-black leading-tight text-[#fff3c4] sm:text-xl">
                    {loc(hero.nameL, lang)}
                  </h2>
                  <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#f4ead2]/50">
                    {loc(REGIONS[hero.regionId]?.nameL, lang)} · {hero.culturalGroup}
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#f4ead2]/75">
                    {loc(hero.descL, lang)}
                  </p>
                </div>
              </div>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/75">
                    {loc(hero.passiveNameL, lang)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#f4ead2]/80">
                    {loc(hero.perkL, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <div className="flex flex-wrap gap-1">
                    <span className="rounded-full border border-[#8bead8]/25 bg-[#8bead8]/10 px-2 py-0.5 text-[9.5px] text-[#c9fff5]">
                      E · {loc(hero.active.nameL, lang)}
                    </span>
                    <span className="rounded-full border border-[#ffd166]/25 bg-[#ffd166]/10 px-2 py-0.5 text-[9.5px] text-[#ffe6a3]">
                      Q · {loc(hero.ultimate.nameL, lang)}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-snug text-[#f4ead2]/65">
                    {loc(hero.active.descL, lang)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 border-t border-[#f2c14e]/15 bg-black/40 p-2">
              {heroUnlocked ? (
                <div className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-3 py-1.5 font-condensed text-base uppercase tracking-[0.12em] text-[#a9f2c8]">
                  <CheckIcon className="h-4 w-4" />
                  {t("shop.owned")}
                </div>
              ) : hero.price <= 0 ? (
                <div className="flex-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-center font-condensed text-sm uppercase tracking-[0.12em] text-[#f4ead2]/60">
                  {t("shop.freeStarter")}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFailedRecruit(null);
                    const ok = onRecruit(hero.id);
                    if (!ok) setFailedRecruit(hero.id);
                  }}
                  className={`flex-1 ${profile.gold >= hero.price ? "btn-xs-gold" : "btn-xs-ghost opacity-70"}`}
                >
                  <CoinIcon className="h-3.5 w-3.5" />
                  {t("shop.recruit", { cost: hero.price })}
                </button>
              )}
              {failedRecruit === hero.id && (
                <span className="text-[10px] font-semibold text-[#ff9a8a]">
                  {t("shop.notEnough")}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================ PANDAY TAB ============================ */}
      {tab === "forge" && (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-2.5">
          {/* Forge */}
          <div className="pane flex min-h-0 flex-col">
            <div className="thin-scroll pane-scroll flex-1 p-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/80">
                {t("shop.eyebrow")}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-black text-[#fff3c4]">
                {t("shop.forgeTitle")}
              </h2>
              <p className="mt-1 text-[11px] leading-snug text-[#f4ead2]/65">
                {t("shop.forgeSub")}
              </p>
              <div className="mt-2 rounded-xl border border-white/10 bg-black/25 p-2">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/70">
                  {t("shop.forgeRates")}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {RARITY_KEYS.map((r) => (
                    <span
                      key={r}
                      className={`rounded-full border border-white/10 bg-black/30 px-2 py-0.5 font-condensed text-[12px] tracking-wider ${rarityTextClass(r)}`}
                    >
                      {rarityLabel(r, lang)}{" "}
                      <span className="text-[#f4ead2]/50">{RARITY_WEIGHTS[r]}%</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/25 p-2">
                {forgeResult ? (
                  <>
                    <Image
                      src={GEARS[forgeResult.defId].art}
                      alt=""
                      width={84}
                      height={84}
                      unoptimized
                      className={`h-20 w-20 shrink-0 rounded-xl object-cover gear-frame ${gearFrameClass(forgeResult.rarity)}`}
                    />
                    <div className="min-w-0">
                      <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/80">
                        {t("shop.forgeResult")} · {gearSlotName(GEARS[forgeResult.defId].slot, lang)}
                      </p>
                      <p className="truncate font-display text-base font-extrabold text-[#fff3d6]">
                        {loc(GEARS[forgeResult.defId].nameL, lang)}
                      </p>
                      <p
                        className={`font-condensed text-lg leading-none tracking-[0.12em] ${rarityTextClass(forgeResult.rarity)}`}
                      >
                        {rarityLabel(forgeResult.rarity, lang)}
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-[#f4ead2]/75">
                        {describeGear(forgeResult, lang)}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Image
                      src="/art/gear-korona.svg"
                      alt=""
                      width={84}
                      height={84}
                      unoptimized
                      className="anim-float h-20 w-20 shrink-0 rounded-xl object-cover opacity-85"
                    />
                    <p className="text-[11px] leading-snug text-[#f4ead2]/55">
                      {t("shop.forgeSub")}
                    </p>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = onForge();
                  if (res.ok && res.gear) {
                    setForgeResult(res.gear);
                    setForgeFailed(false);
                  } else {
                    setForgeFailed(true);
                  }
                }}
                className={`mt-2.5 w-full !py-2 !text-base ${profile.gold >= GEAR_FORGE_COST ? "btn-xs-gold" : "btn-xs-ghost opacity-70"}`}
              >
                <FlameIcon className="h-4 w-4" />
                {t("shop.forgeBtn", { cost: GEAR_FORGE_COST })}
              </button>
              {forgeFailed && (
                <p className="mt-1 text-center text-[11px] font-semibold text-[#ff9a8a]">
                  {t("shop.forgeFail")}
                </p>
              )}
            </div>
          </div>

          {/* Weapon mastery */}
          <div className="pane flex min-h-0 flex-col">
            <div className="shrink-0 border-b border-white/10 px-3 py-2">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/80">
                {t("shop.tabForge")}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-black text-[#fff3c4]">
                {t("shop.masteryTitle")}
              </h2>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[#f4ead2]/60">
                {t("shop.masterySub")}
              </p>
            </div>
            <div className="thin-scroll pane-scroll grid flex-1 auto-rows-min grid-cols-1 content-start gap-1.5 p-1.5 sm:grid-cols-2">
              {WEAPON_ORDER.map((wid) => {
                const def = WEAPONS[wid];
                const lv = getWeaponMastery(profile, wid);
                const maxed = lv >= WEAPON_MAX_LEVEL;
                const cost = weaponUpgradeCost(lv);
                const pct = Math.round((weaponMasteryMul(profile, wid) - 1) * 100);
                return (
                  <div
                    key={wid}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-1.5"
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
                      <p className="truncate text-[11px] font-extrabold text-[#fff3d6]">
                        {loc(def.nameL, lang)}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <div className="flex gap-px">
                          {Array.from({ length: WEAPON_MAX_LEVEL }).map((_, i) => (
                            <span
                              key={i}
                              className={`h-1.5 w-1 rounded-sm ${i < lv ? "bg-[#f2c14e]" : "bg-white/12"}`}
                            />
                          ))}
                        </div>
                        <span className="font-condensed text-[10px] tracking-wider text-[#ffe6a3]">
                          {t("shop.masteryBonus", { pct })}
                        </span>
                      </div>
                      {maxed ? (
                        <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a9f2c8]">
                          {t("shop.masteryMax")} · Lv {lv}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => upgradeWeapon(wid)}
                          disabled={profile.gold < cost}
                          className={`mt-0.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-condensed text-[11px] uppercase leading-none tracking-[0.06em] transition ${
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
                    <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#f2c14e]/75">
                      {pickSlot
                        ? t("char.pickForSlot", { slot: gearSlotName(pickSlot, lang) })
                        : `${t("char.inventory")} (${profile.gear.length})`}
                    </p>
                    {pickSlot && (
                      <button
                        type="button"
                        onClick={() => setPickSlot(null)}
                        className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#8bead8] hover:underline"
                      >
                        {t("char.close")}
                      </button>
                    )}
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
                      {profile.gear.map((g) => {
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
