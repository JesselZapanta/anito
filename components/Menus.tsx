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
  CHAPTERS,
  CHAPTER_ORDER,
  CHARACTERS,
  CHARACTER_ORDER,
  ENEMIES,
  ENEMY_ORDER,
  GEARS,
  GEAR_FORGE_COST,
  GEAR_SLOT_ORDER,
  ITEMS,
  ITEM_ORDER,
  MAPS,
  MAP_ORDER,
  MAX_HERO_LEVEL,
  RARITY_SELL,
  RARITY_WEIGHTS,
  WEAPONS,
  describeGear,
  enemyArt,
  gearSlotName,
  heroUpgradeCost,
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
import type { TFunc } from "@/game/i18n";
import {
  MAX_PLAYER_NAME,
  bestKeyForEndless,
  bestKeyForStory,
  canPersistLocally,
  equipGear,
  equippedBy,
  equippedGearForSlot,
  getHeroBonuses,
  getHeroLevel,
  isChapterUnlocked,
  isCharacterUnlocked,
  isGearEquipped,
  isMapUnlocked,
  sanitizePlayerName,
  setPlayerName,
  sellGear,
  unequipGear,
  upgradeHero,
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
  SoundOffIcon,
  SoundOnIcon,
  SwordsIcon,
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
      className="flex items-center rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-sm"
      role="group"
      aria-label="Language"
    >
      {(["en", "tl"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => onChange(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-3 py-1 font-condensed text-base leading-none tracking-[0.14em] transition ${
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

function TopBar({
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
    <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        {onBack && (
          <button type="button" onClick={onBack} className="btn-ghost-sm">
            <ArrowLeftIcon className="h-4 w-4" />
            {t("common.back")}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {showGold && (
          <span className="flex items-center gap-2 rounded-full border border-[#f2c14e]/35 bg-[#f2c14e]/10 px-3.5 py-1.5 font-condensed text-lg leading-none tracking-wider text-[#ffe6a3]">
            <CoinIcon className="h-4 w-4 text-[#f2c14e]" />
            {profile.gold}
          </span>
        )}
        <LanguageToggle lang={lang} onChange={onSetLanguage} />
        <button
          type="button"
          onClick={onToggleMute}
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
          onClick={onToggleFullscreen}
          className="btn-icon"
          aria-label={
            isFullscreen ? t("title.exitFullscreen") : t("title.fullscreen")
          }
          title={isFullscreen ? t("title.exitFullscreen") : t("title.fullscreen")}
        >
          {isFullscreen ? (
            <FullscreenExitIcon className="h-5 w-5" />
          ) : (
            <FullscreenIcon className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
}

function MenuFrame({
  bg,
  children,
}: {
  bg?: string;
  children: ReactNode;
}) {
  return (
    <section className="thin-scroll absolute inset-0 z-30 overflow-y-auto bg-[#04100d]">
      {bg && (
        <div className="pointer-events-none fixed inset-0">
          <Image
            src={bg}
            alt=""
            fill
            unoptimized
            sizes="100vw"
            className="object-cover object-center opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#04100d]/80 via-[#04100d]/88 to-[#04100d]" />
        </div>
      )}
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-4 sm:px-8 sm:pt-6">
        {children}
      </div>
    </section>
  );
}

function HeroPicker({
  t,
  lang,
  profile,
  selected,
  onSelect,
}: {
  t: TFunc;
  lang: Language;
  profile: Profile;
  selected: CharacterId;
  onSelect: (id: CharacterId) => void;
}) {
  return (
    <div className="thin-scroll flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
      {CHARACTER_ORDER.map((id) => {
        const ch = CHARACTERS[id];
        const unlocked = isCharacterUnlocked(id, profile);
        const active = id === selected && unlocked;
        return (
          <button
            key={id}
            type="button"
            disabled={!unlocked}
            onClick={() => onSelect(id)}
            className={`group relative flex min-w-[158px] flex-1 flex-col overflow-hidden rounded-2xl border text-left transition sm:min-w-0 ${
              active
                ? "border-[#f2c14e] bg-[#f2c14e]/10 shadow-[0_0_30px_rgba(242,193,78,0.18)]"
                : unlocked
                  ? "border-white/10 bg-black/30 hover:border-[#f2c14e]/50"
                  : "cursor-not-allowed border-white/5 bg-black/40 opacity-75"
            }`}
          >
            <div className="relative h-24 w-full overflow-hidden sm:h-28">
              <Image
                src={ch.art}
                alt=""
                fill
                unoptimized
                sizes="(max-width:640px) 180px, 240px"
                className={`object-cover object-top transition duration-500 ${
                  unlocked ? "group-hover:scale-105" : "grayscale"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
              {active && (
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#f2c14e] text-[#1a0e03]">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
              )}
              {!unlocked && (
                <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#f4ead2]/80">
                  <LockIcon className="h-4 w-4" />
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-3">
              <p className="font-condensed text-[10px] uppercase tracking-[0.2em] text-[#f2c14e]/80">
                {loc(ch.titleL, lang)}
              </p>
              <h4 className="font-display text-base font-extrabold text-[#fff3d6]">
                {loc(ch.nameL, lang)}
              </h4>
              <p className="mt-1 text-[12px] leading-snug text-[#f4ead2]/70">
                {unlocked
                  ? loc(ch.perkL, lang)
                  : `${t("story.heroLocked")} — ${loc(ch.unlockL, lang)}`}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  TITLE SCREEN                                                       */
/* ------------------------------------------------------------------ */

type TitleScreenId = "story" | "endless" | "characters" | "shop" | "codex";

const TITLE_ORDER: readonly TitleScreenId[] = [
  "story",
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
  },
) {
  const { t, lang, profile, onOpen, ...chrome } = props;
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

  const done = profile.completedChapters.length;
  const nextId = CHAPTER_ORDER.find(
    (id) => !profile.completedChapters.includes(id),
  );
  const nextChapter = nextId ? CHAPTERS[nextId] : undefined;
  const endlessBest = profile.bestTimes[bestKeyForEndless("baryo")] ?? 0;
  const heroesUnlocked = CHARACTER_ORDER.filter((id) =>
    isCharacterUnlocked(id, profile),
  ).length;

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
        : t("story.completed"),
      desc: t("title.storyDesc"),
      art: "/art/map-baryo.svg",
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
      if (/^[1-5]$/.test(e.key)) {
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
                            {CHAPTER_ORDER.map((id, pi) => (
                              <i key={id} data-done={pi < done} />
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
/*  STORY SCREEN                                                       */
/* ------------------------------------------------------------------ */

export function StoryScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    selectedChapter: string;
    onSelectChapter: (id: string) => void;
    selectedChar: CharacterId;
    onSelectChar: (id: CharacterId) => void;
    onStart: (chapterId: string, charId: CharacterId) => void;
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
    ...chrome
  } = props;
  const sel = CHAPTERS[selectedChapter] ?? CHAPTERS[CHAPTER_ORDER[0]];
  const unlocked = isChapterUnlocked(sel.id, profile);
  const chosenChar: CharacterId = isCharacterUnlocked(selectedChar, profile)
    ? selectedChar
    : "babaylan";
  const done = profile.completedChapters.includes(sel.id);

  return (
    <MenuFrame bg={MAPS[sel.mapId].art}>
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <header className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#f2c14e]/85">
          {t("story.eyebrow")}
        </p>
        <h1 className="mt-1 font-display text-3xl font-black text-[#fff3c4] sm:text-4xl">
          {t("story.title")}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#f4ead2]/65">
          {t("story.sub")}
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        {CHAPTER_ORDER.map((id) => {
          const ch = CHAPTERS[id];
          const open = isChapterUnlocked(id, profile);
          const complete = profile.completedChapters.includes(id);
          const active = id === sel.id;
          const best = profile.bestTimes[bestKeyForStory(id)] ?? 0;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectChapter(id)}
              className={`group relative flex overflow-hidden rounded-2xl border text-left transition ${
                active
                  ? "border-[#f2c14e] bg-[#f2c14e]/[0.07] shadow-[0_0_36px_rgba(242,193,78,0.14)]"
                  : "border-white/10 bg-black/35 hover:border-[#f2c14e]/45"
              }`}
            >
              <div className="relative h-auto w-28 shrink-0 overflow-hidden sm:w-44">
                <Image
                  src={MAPS[ch.mapId].art}
                  alt=""
                  fill
                  unoptimized
                  sizes="200px"
                  className={`object-cover transition duration-500 ${
                    open ? "group-hover:scale-105" : "opacity-50 grayscale"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#04100d]/75" />
              </div>
              <div className="flex min-h-[118px] flex-1 flex-col p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                  <span className="text-[#f2c14e]/85">
                    {t("story.chapterLabel", { n: ch.index })}
                  </span>
                  {complete ? (
                    <span className="rounded-full bg-[#2f8a62]/30 px-2 py-0.5 text-[#a9f2c8]">
                      {t("story.completed")}
                    </span>
                  ) : !open ? (
                    <span className="flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[#f4ead2]/55">
                      <LockIcon className="h-3 w-3" />
                      {t("story.locked")}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-1 font-display text-lg font-extrabold text-[#fff3d6] sm:text-xl">
                  {loc(ch.titleL, lang)}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#f4ead2]/65">
                  {loc(ch.objectiveL, lang)}
                </p>
                {best > 0 && (
                  <p className="mt-auto pt-2 font-condensed text-sm tracking-wider text-[#f2c14e]/75">
                    {t("story.best")}: {fmtTime(best)}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-3xl border border-white/10 bg-black/40 p-5 backdrop-blur-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#f2c14e]/80">
            {t("story.prologue")}
          </p>
          <h3 className="mt-1 font-display text-xl font-extrabold text-[#fff3d6]">
            {loc(sel.titleL, lang)}
          </h3>
          <div className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-[#f4ead2]/80 sm:text-sm">
            {sel.introL.map((p, i) => (
              <p key={i}>{loc(p, lang)}</p>
            ))}
          </div>

          <div className="mt-4 border-t border-white/10 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/75">
              {t("story.rewards")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-2.5 pr-3 text-xs text-[#fff3d6]">
                <CoinIcon className="h-4 w-4 text-[#f2c14e]" />
                {t("story.rewardGold", { gold: sel.rewards.gold })}
              </span>
              {sel.rewards.itemId && (
                <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-1.5 pr-3 text-xs text-[#fff3d6]">
                  <Image
                    src={ITEMS[sel.rewards.itemId].art}
                    alt=""
                    width={28}
                    height={28}
                    unoptimized
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span>
                    {t("story.rewardItem")}:{" "}
                    {loc(ITEMS[sel.rewards.itemId].nameL, lang)}
                  </span>
                </span>
              )}
              {sel.rewards.characterId && (
                <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-1.5 pr-3 text-xs text-[#fff3d6]">
                  <Image
                    src={CHARACTERS[sel.rewards.characterId].art}
                    alt=""
                    width={28}
                    height={28}
                    unoptimized
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span>
                    {t("story.rewardHero")}:{" "}
                    {loc(CHARACTERS[sel.rewards.characterId].nameL, lang)}
                  </span>
                </span>
              )}
              {sel.rewards.gearReward && (
                <span className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 py-1.5 pl-1.5 pr-3 text-xs text-[#fff3d6]">
                  <Image
                    src="/art/gear-korona.svg"
                    alt=""
                    width={28}
                    height={28}
                    unoptimized
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span>
                    {t("story.rewardGear", {
                      rarity: rarityLabel(sel.rewards.gearReward, lang),
                    })}
                  </span>
                </span>
              )}
            </div>
          </div>

          {!unlocked && (
            <p className="mt-4 rounded-xl border border-[#f2c14e]/20 bg-[#f2c14e]/[0.06] px-3 py-2 text-xs text-[#ffe6a3]/85">
              {t("story.lockedHint")}
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-white/10 bg-black/40 p-5 backdrop-blur-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#f2c14e]/80">
            {t("story.chooseHero")}
          </p>
          <div className="mt-3">
            <HeroPicker
              t={t}
              lang={lang}
              profile={profile}
              selected={chosenChar}
              onSelect={onSelectChar}
            />
          </div>
          <button
            type="button"
            disabled={!unlocked}
            onClick={() => onStart(sel.id, chosenChar)}
            className={`mt-4 w-full ${
              unlocked ? "btn-gold-sm" : "btn-ghost-sm cursor-not-allowed opacity-50"
            }`}
          >
            <SwordsIcon className="h-4 w-4" />
            {done ? t("story.replay") : t("story.start")}
          </button>
        </div>
      </div>
    </MenuFrame>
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
    selectedChar: CharacterId;
    onSelectChar: (id: CharacterId) => void;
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
    selectedChar,
    onSelectChar,
    onStart,
    ...chrome
  } = props;
  const selMap: MapId = isMapUnlocked(selectedMap, profile)
    ? selectedMap
    : "baryo";
  const chosenChar: CharacterId = isCharacterUnlocked(selectedChar, profile)
    ? selectedChar
    : "babaylan";
  const best = profile.bestTimes[bestKeyForEndless(selMap)] ?? 0;

  return (
    <MenuFrame bg={MAPS[selMap].art}>
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <header className="mb-5">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.32em] text-[#8ff2e0]/90">
          <InfinityIcon className="h-4 w-4" />
          {t("endless.eyebrow")}
        </p>
        <h1 className="mt-1 font-display text-3xl font-black text-[#fff3c4] sm:text-4xl">
          {t("endless.title")}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#f4ead2]/65">
          {t("endless.sub")}
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#f2c14e]/80">
            {t("endless.map")}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {MAP_ORDER.map((id) => {
              const map = MAPS[id];
              const open = isMapUnlocked(id, profile);
              const active = id === selMap;
              const mapBest = profile.bestTimes[bestKeyForEndless(id)] ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectMap(id)}
                  className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                    active
                      ? "border-[#8ff2e0]/80 bg-[#8ff2e0]/[0.06] shadow-[0_0_34px_rgba(143,242,224,0.14)]"
                      : open
                        ? "border-white/10 bg-black/35 hover:border-[#8ff2e0]/45"
                        : "border-white/5 bg-black/40"
                  }`}
                >
                  <div className="relative h-32 w-full overflow-hidden sm:h-36">
                    <Image
                      src={map.art}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width:640px) 100vw, 380px"
                      className={`object-cover transition duration-500 ${
                        open ? "group-hover:scale-105" : "opacity-50 grayscale"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                    {!open && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-[#f4ead2]/85">
                          <LockIcon className="h-5 w-5" />
                        </span>
                      </span>
                    )}
                    {active && open && (
                      <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#8ff2e0] text-[#062220]">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div className="absolute bottom-2 left-3 right-3">
                      <h3 className="font-display text-lg font-extrabold text-[#fff3d6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                        {loc(map.nameL, lang)}
                      </h3>
                      <p className="text-[11px] text-[#ffe6a3]/80">
                        {loc(map.tagL, lang)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="text-xs leading-relaxed text-[#f4ead2]/70">
                      {loc(map.descL, lang)}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em]">
                      <span className="text-[#8ff2e0]/80">
                        {t("endless.best")}:{" "}
                        <span className="font-condensed text-sm tracking-wider text-[#c9fff5]">
                          {mapBest > 0 ? fmtTime(mapBest) : t("endless.noBest")}
                        </span>
                      </span>
                    </div>
                    {!open && (
                      <p className="mt-2 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-[11px] text-[#ffe6a3]/80">
                        {t("endless.mapLocked")}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-xs leading-relaxed text-[#f4ead2]/65">
            {t("endless.desc")}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-black/40 p-5 backdrop-blur-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#f2c14e]/80">
            {t("endless.chooseHero")}
          </p>
          <div className="mt-3">
            <HeroPicker
              t={t}
              lang={lang}
              profile={profile}
              selected={chosenChar}
              onSelect={onSelectChar}
            />
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs text-[#f4ead2]/65">
            <span>
              {loc(MAPS[selMap].nameL, lang)} · {loc(CHARACTERS[chosenChar].nameL, lang)}
            </span>
            <span className="font-condensed text-base tracking-wider text-[#8ff2e0]">
              {best > 0 ? fmtTime(best) : t("endless.noBest")}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onStart(selMap, chosenChar)}
            className="btn-gold-sm mt-4 w-full"
          >
            <InfinityIcon className="h-5 w-5" />
            {t("endless.start")}
          </button>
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
  const [failedId, setFailedId] = useState<ItemId | null>(null);
  const [failedRecruit, setFailedRecruit] = useState<CharacterId | null>(null);
  const [forgeResult, setForgeResult] = useState<GearInstance | null>(null);
  const [forgeFailed, setForgeFailed] = useState(false);

  return (
    <MenuFrame>
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
        showGold
      />

      <div className="relative mb-4 overflow-hidden rounded-3xl border border-[#f2c14e]/25 shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
        <div className="relative h-44 w-full sm:h-56">
          <Image
            src="/art/shop-header.svg"
            alt=""
            fill
            unoptimized
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#04100d] via-[#04100d]/90 to-[#04100d]/15" />
          <div className="absolute inset-0 flex flex-col justify-center px-5 sm:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#f2c14e]/90">
              {t("shop.eyebrow")}
            </p>
            <h1 className="mt-1 font-display text-2xl font-black text-[#fff3c4] drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)] sm:text-4xl">
              {t("shop.title")}
            </h1>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#f4ead2]/80 sm:text-sm">
              {t("shop.sub")}
            </p>
          </div>
        </div>
      </div>

      {/* Shop tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            ["relics", t("shop.tabRelics"), <BagIcon key="i" className="h-4 w-4" />],
            ["heroes", t("shop.tabHeroes"), <SwordsIcon key="i" className="h-4 w-4" />],
            ["forge", t("shop.tabForge"), <FlameIcon key="i" className="h-4 w-4" />],
          ] as const
        ).map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-condensed text-lg uppercase tracking-[0.14em] transition ${
              tab === key
                ? "border-[#ffe6a3]/70 bg-gradient-to-b from-[#f7cf68] to-[#c98826] text-[#1a0e03] shadow-[0_8px_26px_rgba(242,193,78,0.28)]"
                : "border-white/12 bg-black/35 text-[#f4ead2]/75 hover:border-[#f2c14e]/50 hover:text-[#ffe6a3]"
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {tab === "relics" && (
        <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm italic text-[#ffe6a3]/80">{t("shop.keeper")}</p>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f4ead2]/50">
          {t("shop.itemsOwned", {
            owned: profile.ownedItems.length,
            total: ITEM_ORDER.length,
          })}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ITEM_ORDER.map((id) => {
          const item = ITEMS[id];
          const owned = profile.ownedItems.includes(id);
          const affordable = profile.gold >= item.cost;
          const failed = failedId === id;
          return (
            <div
              key={id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-[#10231d] to-[#07120f] transition ${
                owned
                  ? "border-[#7ee0a8]/40"
                  : "border-[#f2c14e]/20 hover:border-[#f2c14e]/50"
              }`}
            >
              <div className="relative h-40 w-full overflow-hidden">
                <Image
                  src={item.art}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width:640px) 100vw, 340px"
                  className="object-cover object-center transition duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                {owned && (
                  <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[#2f8a62] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#eafff2]">
                    <CheckIcon className="h-3 w-3" />
                    {t("shop.owned")}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-lg font-extrabold leading-tight text-[#fff3d6]">
                  {loc(item.nameL, lang)}
                </h3>
                <p className="mt-1.5 text-sm font-semibold text-[#ffe6a3]">
                  {loc(item.descL, lang)}
                </p>
                <p className="mt-2 text-[12px] italic leading-relaxed text-[#f4ead2]/55">
                  “{loc(item.loreL, lang)}”
                </p>
                <div className="mt-auto pt-4">
                  {owned ? (
                    <div className="flex items-center justify-center gap-2 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-4 py-2.5 font-condensed text-base uppercase tracking-[0.14em] text-[#a9f2c8]">
                      <CheckIcon className="h-4 w-4" />
                      {t("shop.owned")}
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setFailedId(null);
                          const ok = onBuy(id);
                          if (!ok) setFailedId(id);
                        }}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-condensed text-lg uppercase tracking-[0.1em] transition ${
                          affordable
                            ? "border-[#ffe6a3]/60 bg-gradient-to-b from-[#f7cf68] via-[#e0a133] to-[#a65c12] text-[#1a0e03] shadow-[0_8px_26px_rgba(242,193,78,0.25)] hover:brightness-105 active:scale-[0.98]"
                            : "border-white/10 bg-white/[0.04] text-[#f4ead2]/45 hover:border-white/25"
                        }`}
                      >
                        <CoinIcon className="h-4 w-4" />
                        {t("shop.buy", { cost: item.cost })}
                      </button>
                      {failed && (
                        <p className="mt-2 text-center text-xs font-semibold text-[#ff9a8a]">
                          {t("shop.notEnough")}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-[#f4ead2]/50">{t("shop.note")}</p>
        </>
      )}

      {tab === "heroes" && (
        <div>
          <p className="mb-4 max-w-2xl text-sm text-[#f4ead2]/70">
            {t("shop.heroesIntro")}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CHARACTER_ORDER.map((id) => {
              const c = CHARACTERS[id];
              const unlocked = isCharacterUnlocked(id, profile);
              const affordable = profile.gold >= c.price;
              const failed = failedRecruit === id;
              return (
                <div
                  key={id}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-[#10231d] to-[#07120f] ${
                    unlocked
                      ? "border-[#7ee0a8]/35"
                      : "border-[#f2c14e]/20"
                  }`}
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <Image
                      src={c.art}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width:640px) 100vw, 340px"
                      className="object-cover object-top transition duration-500 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                    {unlocked && (
                      <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[#2f8a62] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#eafff2]">
                        <CheckIcon className="h-3 w-3" />
                        {t("shop.owned")}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.2em] text-[#f2c14e]/80">
                      {loc(c.titleL, lang)}
                    </p>
                    <h3 className="font-display text-xl font-extrabold text-[#fff3d6]">
                      {loc(c.nameL, lang)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f4ead2]/65">
                      {loc(c.descL, lang)}
                    </p>
                    <div className="mt-3 rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f2c14e]/80">
                        {loc(c.passiveNameL, lang)}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/75">
                        {loc(c.perkL, lang)}
                      </p>
                    </div>
                    <div className="mt-auto pt-4">
                      {unlocked ? (
                        <div className="flex items-center justify-center gap-2 rounded-full border border-[#7ee0a8]/30 bg-[#7ee0a8]/10 px-4 py-2.5 font-condensed text-base uppercase tracking-[0.14em] text-[#a9f2c8]">
                          <CheckIcon className="h-4 w-4" />
                          {t("shop.owned")}
                        </div>
                      ) : c.price <= 0 ? (
                        <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-center font-condensed text-sm uppercase tracking-[0.14em] text-[#f4ead2]/60">
                          {t("shop.freeStarter")}
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setFailedRecruit(null);
                              const ok = onRecruit(id);
                              if (!ok) setFailedRecruit(id);
                            }}
                            className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-condensed text-lg uppercase tracking-[0.06em] transition ${
                              affordable
                                ? "border-[#ffe6a3]/60 bg-gradient-to-b from-[#f7cf68] via-[#e0a133] to-[#a65c12] text-[#1a0e03] shadow-[0_8px_26px_rgba(242,193,78,0.25)] hover:brightness-105 active:scale-[0.98]"
                                : "border-white/10 bg-white/[0.04] text-[#f4ead2]/45 hover:border-white/25"
                            }`}
                          >
                            <CoinIcon className="h-4 w-4" />
                            {t("shop.recruit", { cost: c.price })}
                          </button>
                          <p className="mt-1.5 text-center text-[10px] leading-snug text-[#f4ead2]/45">
                            {loc(c.unlockL, lang)}
                          </p>
                          {failed && (
                            <p className="mt-1 text-center text-xs font-semibold text-[#ff9a8a]">
                              {t("shop.notEnough")}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "forge" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-black/40 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#f2c14e]/80">
              {t("shop.eyebrow")}
            </p>
            <h2 className="mt-1 font-display text-2xl font-black text-[#fff3c4]">
              {t("shop.forgeTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#f4ead2]/70">
              {t("shop.forgeSub")}
            </p>
            <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/75">
                {t("shop.forgeRates")}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RARITY_KEYS.map((r) => (
                  <span
                    key={r}
                    className={`rounded-full border border-white/10 bg-black/30 px-2.5 py-1 font-condensed text-sm tracking-wider ${rarityTextClass(r)}`}
                  >
                    {rarityLabel(r, lang)}{" "}
                    <span className="text-[#f4ead2]/55">
                      {RARITY_WEIGHTS[r]}%
                    </span>
                  </span>
                ))}
              </div>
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
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 font-condensed text-xl uppercase tracking-[0.1em] transition ${
                profile.gold >= GEAR_FORGE_COST
                  ? "border-[#ffe6a3]/60 bg-gradient-to-b from-[#f7cf68] via-[#e0a133] to-[#a65c12] text-[#1a0e03] shadow-[0_10px_34px_rgba(242,193,78,0.28)] hover:brightness-105 active:scale-[0.98]"
                  : "border-white/10 bg-white/[0.04] text-[#f4ead2]/45 hover:border-white/25"
              }`}
            >
              <FlameIcon className="h-5 w-5" />
              {t("shop.forgeBtn", { cost: GEAR_FORGE_COST })}
            </button>
            {forgeFailed && (
              <p className="mt-2 text-center text-xs font-semibold text-[#ff9a8a]">
                {t("shop.forgeFail")}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center rounded-3xl border border-white/10 bg-black/30 p-4">
            {forgeResult ? (
              <div
                key={forgeResult.id}
                className={`anim-forge-reveal gear-frame w-full max-w-sm rounded-2xl p-5 text-center ${gearFrameClass(forgeResult.rarity)}`}
              >
                <p className="font-condensed text-base uppercase tracking-[0.34em] text-[#f2c14e]/85">
                  {t("shop.forgeResult")}
                </p>
                <div className="anim-float mx-auto mt-3 w-44">
                  <Image
                    src={GEARS[forgeResult.defId].art}
                    alt=""
                    width={176}
                    height={176}
                    unoptimized
                    className="h-44 w-44 rounded-2xl object-cover"
                  />
                </div>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f4ead2]/50">
                  {gearSlotName(GEARS[forgeResult.defId].slot, lang)}
                </p>
                <h3 className="font-display text-xl font-extrabold text-[#fff3d6]">
                  {loc(GEARS[forgeResult.defId].nameL, lang)}
                </h3>
                <p
                  className={`mt-1 font-condensed text-2xl leading-none tracking-[0.14em] ${rarityTextClass(forgeResult.rarity)}`}
                >
                  {rarityLabel(forgeResult.rarity, lang)}
                </p>
                <p className="mt-2 text-sm text-[#f4ead2]/80">
                  {describeGear(forgeResult, lang)}
                </p>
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
                  className="btn-ghost-sm mt-4 w-full"
                >
                  <FlameIcon className="h-4 w-4" />
                  {t("shop.forgeAgain")}
                </button>
              </div>
            ) : (
              <div className="max-w-xs text-center">
                <Image
                  src="/art/gear-korona.svg"
                  alt=""
                  width={144}
                  height={144}
                  unoptimized
                  className="anim-float mx-auto h-36 w-36 rounded-2xl object-cover opacity-80"
                />
                <p className="mt-3 text-sm leading-relaxed text-[#f4ead2]/60">
                  {t("shop.forgeSub")}
                </p>
              </div>
            )}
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
  },
) {
  const { t, lang, profile, onBack, onSound, ...chrome } = props;
  const [selectedId, setSelectedId] = useState<CharacterId>("babaylan");
  const [pickSlot, setPickSlot] = useState<GearSlot | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const sel = CHARACTERS[selectedId];
  const unlocked = isCharacterUnlocked(selectedId, profile);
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

  const statCells: [string, string, string][] = [
    [t("char.statHp"), `${statHp}`, "♥"],
    [t("char.statDamage"), pct(dmgMul), "⚔"],
    [t("char.statSpeed"), pct(spdMul), "➤"],
    [t("char.statCooldown"), pct(cdMul), "⏱"],
    [t("char.statResist"), pct(resMul), "🛡"],
    [t("char.statPickup"), pct(pickMul), "✦"],
    [t("char.statXp"), pct(xpMul), "★"],
    [t("char.statRegen"), `${regen}/s`, "❋"],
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

      <header className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#f2c14e]/85">
          {t("char.eyebrow")}
        </p>
        <h1 className="mt-1 font-display text-3xl font-black text-[#fff3c4] sm:text-4xl">
          {t("char.title")}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#f4ead2]/65">
          {t("char.sub")}
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[290px_1fr]">
        {/* Left column: hero list + card */}
        <aside className="flex flex-col gap-3">
          <div className="rounded-3xl border border-white/10 bg-black/40 p-3 backdrop-blur-sm">
            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#f2c14e]/80">
              {t("char.choose")}
            </p>
            <div className="thin-scroll flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {CHARACTER_ORDER.map((id) => {
                const c = CHARACTERS[id];
                const open = isCharacterUnlocked(id, profile);
                const lv = getHeroLevel(profile, id);
                const active = id === selectedId;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedId(id);
                      setPickSlot(null);
                      setFlash(null);
                    }}
                    className={`flex min-w-[166px] shrink-0 items-center gap-2.5 rounded-2xl border p-2 text-left transition lg:min-w-0 ${
                      active
                        ? "border-[#f2c14e] bg-[#f2c14e]/10"
                        : "border-white/5 bg-black/20 hover:border-[#f2c14e]/40"
                    }`}
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={c.art}
                        alt=""
                        fill
                        unoptimized
                        sizes="44px"
                        className={`object-cover object-top ${
                          open ? "" : "opacity-50 grayscale"
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-extrabold text-[#fff3d6]">
                        {loc(c.nameL, lang)}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f2c14e]/75">
                        {open ? t("char.lvlShort", { n: lv }) : t("story.heroLocked")}
                      </p>
                    </div>
                    {!open && (
                      <LockIcon className="h-4 w-4 shrink-0 text-[#f4ead2]/50" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#f2c14e]/25 bg-gradient-to-b from-[#10231d] to-[#07120f]">
            <div className="relative h-52 w-full overflow-hidden">
              <Image
                src={sel.art}
                alt=""
                fill
                unoptimized
                sizes="320px"
                className={`object-cover object-top ${
                  unlocked ? "anim-float" : "opacity-60 grayscale"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
              {!unlocked && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="rounded-full border border-white/20 bg-black/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#f4ead2]/85">
                    {t("story.heroLocked")}
                  </span>
                </div>
              )}
            </div>
            <div className="p-4">
              <p className="font-condensed text-[11px] uppercase tracking-[0.2em] text-[#f2c14e]/85">
                {loc(sel.titleL, lang)}
              </p>
              <div className="flex items-end justify-between gap-2">
                <h2 className="font-display text-2xl font-black text-[#fff3d6]">
                  {loc(sel.nameL, lang)}
                </h2>
                <span className="rounded-full border border-[#f2c14e]/30 bg-[#f2c14e]/10 px-2.5 py-1 font-condensed text-sm tracking-wider text-[#ffe6a3]">
                  {t("char.lvlShort", { n: level })}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#f4ead2]/70">
                {unlocked ? loc(sel.descL, lang) : loc(sel.unlockL, lang)}
              </p>
              {unlocked ? (
                <div className="mt-3">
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
                    className={`mt-3 w-full ${
                      maxed
                        ? "btn-ghost-sm cursor-default opacity-60"
                        : affordable
                          ? "btn-gold-sm"
                          : "btn-ghost-sm"
                    }`}
                  >
                    {maxed ? t("char.maxLevel") : t("char.levelUp", { cost })}
                  </button>
                  {flash && (
                    <p className="mt-2 text-center text-xs font-semibold text-[#ff9a8a]">
                      {flash}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-[#f2c14e]/20 bg-[#f2c14e]/[0.06] px-3 py-2 text-[11px] leading-snug text-[#ffe6a3]/85">
                  {t("char.heroLocked")}
                </p>
              )}
            </div>
          </div>
        </aside>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80">
                {t("char.passive")}
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-[#fff3d6]">
                {loc(sel.passiveNameL, lang)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#f4ead2]/70">
                {loc(sel.perkL, lang)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80">
                {t("char.attackLabel")}
              </p>
              <p className="mt-1 flex items-center gap-2 font-display text-base font-extrabold text-[#fff3d6]">
                <span
                  className="inline-block h-3 w-3 shrink-0 rounded-full"
                  style={{
                    background: sel.castColor,
                    boxShadow: `0 0 12px ${sel.castColor}`,
                  }}
                />
                {loc(sel.attackNameL, lang)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#f4ead2]/70">
                {t("char.attack")}: {loc(WEAPONS[sel.startWeapon].nameL, lang)}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80">
              {t("char.stats")}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {statCells.map(([label, val, icon]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#f4ead2]/55">
                    <span>{label}</span>
                    <span className="text-[#f2c14e]/70">{icon}</span>
                  </div>
                  <div className="mt-0.5 font-condensed text-xl leading-none tracking-wide text-[#fff3d6]">
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Equipped slots */}
          <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80">
              {t("char.slots")}
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {GEAR_SLOT_ORDER.map((slot) => {
                const g = equippedGearForSlot(profile, selectedId, slot);
                return (
                  <div
                    key={slot}
                    className={`relative overflow-hidden rounded-2xl border p-2.5 ${
                      g
                        ? `gear-frame ${gearFrameClass(g.rarity)}`
                        : "border-dashed border-white/15 bg-black/20"
                    }`}
                  >
                    {g ? (
                      <>
                        <div className="flex items-center gap-3">
                          <Image
                            src={GEARS[g.defId].art}
                            alt=""
                            width={56}
                            height={56}
                            unoptimized
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#f4ead2]/50">
                              {gearSlotName(slot, lang)}
                            </p>
                            <p className="truncate font-display text-sm font-extrabold text-[#fff3d6]">
                              {loc(GEARS[g.defId].nameL, lang)}
                            </p>
                            <p
                              className={`font-condensed text-sm leading-none tracking-wider ${rarityTextClass(g.rarity)}`}
                            >
                              {rarityLabel(g.rarity, lang)}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2 text-[11px] leading-snug text-[#f4ead2]/65">
                          {describeGear(g, lang)}
                        </p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            disabled={!unlocked}
                            onClick={() => setPickSlot(slot)}
                            className="flex-1 rounded-full border border-white/15 bg-white/5 px-2 py-1.5 font-condensed text-xs uppercase tracking-[0.14em] text-[#f4ead2]/85 transition hover:border-[#f2c14e]/60 disabled:opacity-40"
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
                            className="rounded-full border border-white/10 px-2.5 py-1.5 font-condensed text-xs uppercase tracking-[0.12em] text-[#f4ead2]/55 transition hover:text-[#ffb3a8] disabled:opacity-40"
                          >
                            {t("char.unequip")}
                          </button>
                        </div>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => setPickSlot(slot)}
                        className="flex h-full min-h-[132px] w-full flex-col items-center justify-center gap-1.5 text-center disabled:opacity-50"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-xl leading-none text-[#f2c14e]/70">
                          +
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f4ead2]/60">
                          {gearSlotName(slot, lang)}
                        </span>
                        <span className="px-3 text-[10px] leading-snug text-[#f4ead2]/40">
                          {t("char.emptySlot")}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inventory */}
          <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80">
                {t("char.inventory")}
              </p>
              <span className="font-condensed text-sm tracking-wider text-[#f4ead2]/50">
                {profile.gear.length}
              </span>
            </div>
            {profile.gear.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 bg-black/20 p-4 text-center text-xs leading-relaxed text-[#f4ead2]/50">
                {t("char.noGear")}
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {profile.gear.map((g) => {
                  const owner = equippedBy(profile, g.id);
                  const mine = owner === selectedId;
                  const def = GEARS[g.defId];
                  return (
                    <div
                      key={g.id}
                      className={`gear-frame flex flex-col rounded-2xl bg-[#081410] p-2.5 ${gearFrameClass(g.rarity)}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <Image
                          src={def.art}
                          alt=""
                          width={56}
                          height={56}
                          unoptimized
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#f4ead2]/45">
                            {gearSlotName(def.slot, lang)}
                          </p>
                          <p className="truncate font-display text-[13px] font-extrabold leading-tight text-[#fff3d6]">
                            {loc(def.nameL, lang)}
                          </p>
                          <p
                            className={`font-condensed text-sm leading-none tracking-wider ${rarityTextClass(g.rarity)}`}
                          >
                            {rarityLabel(g.rarity, lang)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-[11px] leading-snug text-[#f4ead2]/65">
                        {describeGear(g, lang)}
                      </p>
                      <div className="mt-2.5 flex gap-1.5">
                        {owner ? (
                          mine ? (
                            <button
                              type="button"
                              onClick={() => {
                                unequipGear(selectedId, def.slot);
                                onSound("equip");
                              }}
                              className="flex-1 rounded-full border border-white/15 bg-white/5 px-2 py-1.5 font-condensed text-xs uppercase tracking-[0.12em] text-[#f4ead2]/80 hover:border-[#f2c14e]/50"
                            >
                              {t("char.unequip")}
                            </button>
                          ) : (
                            <span className="flex-1 rounded-full border border-white/10 bg-black/30 px-2 py-1.5 text-center text-[10px] font-semibold leading-tight text-[#f4ead2]/55">
                              {t("char.equippedBy", {
                                name: loc(CHARACTERS[owner].nameL, lang),
                              })}
                            </span>
                          )
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={!unlocked}
                              onClick={() => {
                                equipGear(selectedId, g.id);
                                onSound("equip");
                              }}
                              className="flex-1 rounded-full border border-[#f2c14e]/50 bg-[#f2c14e]/10 px-2 py-1.5 font-condensed text-xs uppercase tracking-[0.12em] text-[#ffe6a3] transition hover:bg-[#f2c14e]/20 disabled:opacity-40"
                            >
                              {t("char.equip")}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSell(g)}
                              className="rounded-full border border-white/10 px-2.5 py-1.5 font-condensed text-xs uppercase tracking-[0.08em] text-[#f4ead2]/55 transition hover:border-[#ff9a8a]/50 hover:text-[#ffb3a8]"
                            >
                              {t("char.sell", { gold: RARITY_SELL[g.rarity] })}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gear picker modal */}
      {pickSlot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setPickSlot(null)}
        >
          <div
            className="thin-scroll max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#f2c14e]/30 bg-gradient-to-b from-[#10231d] to-[#06100d] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-[#fff3d6]">
                {t("char.pickForSlot", {
                  slot: gearSlotName(pickSlot, lang),
                })}
              </h3>
              <button
                type="button"
                onClick={() => setPickSlot(null)}
                className="btn-icon"
                aria-label={t("char.close")}
              >
                <span className="text-xl leading-none">×</span>
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              {pickerOptions.length === 0 && (
                <p className="rounded-xl border border-dashed border-white/10 bg-black/25 p-4 text-center text-xs text-[#f4ead2]/55">
                  {t("char.noGear")}
                </p>
              )}
              {pickerOptions.map((g) => {
                const def = GEARS[g.defId];
                const cur = profile.equipped[selectedId]?.[pickSlot] === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    disabled={cur}
                    onClick={() => {
                      equipGear(selectedId, g.id);
                      onSound("equip");
                      setPickSlot(null);
                    }}
                    className={`gear-frame flex items-center gap-3 rounded-2xl p-3 text-left transition ${gearFrameClass(g.rarity)} ${
                      cur ? "opacity-60" : "hover:brightness-110"
                    }`}
                  >
                    <Image
                      src={def.art}
                      alt=""
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-extrabold text-[#fff3d6]">
                        {loc(def.nameL, lang)}
                      </p>
                      <p
                        className={`font-condensed text-sm leading-none tracking-wider ${rarityTextClass(g.rarity)}`}
                      >
                        {rarityLabel(g.rarity, lang)}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-[#f4ead2]/65">
                        {describeGear(g, lang)}
                      </p>
                    </div>
                    <span className="shrink-0 font-condensed text-xs uppercase tracking-[0.14em] text-[#ffe6a3]">
                      {cur ? t("common.owned") : t("char.equip")}
                    </span>
                  </button>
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
/*  CODEX SCREEN                                                       */
/* ------------------------------------------------------------------ */

export function CodexScreen(
  props: MenuChromeProps & { onBack: () => void },
) {
  const { t, lang, profile, onBack, ...chrome } = props;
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

      <header className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#ffb38a]/90">
          {t("codex.eyebrow")}
        </p>
        <h1 className="mt-1 font-display text-3xl font-black text-[#fff3c4] sm:text-4xl">
          {t("codex.title")}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#f4ead2]/65">
          {t("codex.sub")}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ENEMY_ORDER.map((id) => {
          const e = ENEMIES[id];
          return (
            <article
              key={id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-[#10231d] to-[#07120f] ${
                e.boss ? "border-[#ff8a3d]/45" : "border-white/10"
              }`}
            >
              <div className="relative h-44 w-full overflow-hidden">
                <Image
                  src={enemyArt(id)}
                  alt={loc(e.nameL, lang)}
                  fill
                  unoptimized
                  sizes="(max-width:640px) 100vw, 340px"
                  className="object-cover object-center transition duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07120f] via-transparent to-transparent" />
                {e.boss && (
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-[#ff7a36] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1a0903]">
                    {t("codex.boss")}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-lg font-extrabold text-[#fff3d6]">
                  {loc(e.nameL, lang)}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#f4ead2]/70">
                  {loc(e.loreL, lang)}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#f4ead2]/55">
                  <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1">
                    {t("codex.hp")}{" "}
                    <span className="font-condensed text-sm tracking-wider text-[#ffe6a3]">
                      {e.hp}
                    </span>
                  </span>
                  <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1">
                    {t("codex.dmg")}{" "}
                    <span className="font-condensed text-sm tracking-wider text-[#ffe6a3]">
                      {e.dmg}
                    </span>
                  </span>
                  <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1">
                    {t("codex.xp")}{" "}
                    <span className="font-condensed text-sm tracking-wider text-[#ffe6a3]">
                      {e.xp}
                    </span>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </MenuFrame>
  );
}
