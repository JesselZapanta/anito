"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  CHARACTERS,
  GEARS,
  ITEMS,
  MAPS,
  REGIONS,
  WEAPONS,
  WEAPON_ORDER,
  describeGear,
  enemyArt,
  enemyName,
  gearSlotName,
  getChapterDef,
  loc,
  rarityLabel,
} from "@/game/content";
import { AnitoEngine } from "@/game/engine";
import { buildShareText, makeT, type TFunc } from "@/game/i18n";
import type { MusicScene } from "@/game/music";
import {
  buyCharacter,
  buyItem,
  forgeGear,
  type ForgeOptions,
  getHeroBonuses,
  getHeroLevel,
  getItemLevel,
  getProfile,
  getServerProfile,
  getWeaponMastery,
  loadoutItemIds,
  recordRun,
  setActiveCharacter,
  setLanguage as setProfileLanguage,
  setMuted as setProfileMuted,
  subscribeProfile,
  type Profile,
} from "@/game/profile";
import {
  applyUpdate,
  getPwaState,
  getServerPwaState,
  initPwa,
  subscribePwa,
} from "@/game/pwa";
import type {
  CharacterId,
  HudState,
  ItemId,
  Language,
  MapId,
  Phase,
  RunConfig,
  RunResult,
  RunRewards,
  UpgradeChoice,
  UpgradeId,
} from "@/game/types";
import {
  ArrowRightIcon,
  BoltIcon,
  CheckIcon,
  FlameIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  MoonIcon,
  PauseIcon,
  RestartIcon,
  ShareIcon,
  ShieldIcon,
  SoundOffIcon,
  SoundOnIcon,
  SwordsIcon,
  UpgradeIcon,
} from "./icons";
import {
  CharacterScreen,
  CodexScreen,
  EndlessScreen,
  ShopScreen,
  TitleScreen,
} from "./Menus";
import { ProfileScreen } from "./Profile";
import { SettingsScreen } from "./Settings";
import { StoryLibraryScreen } from "./StoryLibrary";
import { WorldMapScreen } from "./WorldMap";

type Screen =
  | "title"
  | "story"
  | "mapa"
  | "endless"
  | "characters"
  | "shop"
  | "codex"
  | "profile"
  | "settings";

const noopSubscribe = () => () => {};
const getTouchClient = () =>
  window.matchMedia("(pointer: coarse)").matches ||
  navigator.maxTouchPoints > 0 ||
  new URLSearchParams(window.location.search).get("touch") === "1";
const getTouchServer = () => false;

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function formatCompact(n: number): string {
  if (n >= 100000) return `${(n / 1000).toFixed(0)}k`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString("en-US");
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/*  ROOT COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function AnitoGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<AnitoEngine | null>(null);
  const runConfigRef = useRef<RunConfig | null>(null);

  const [screen, setScreen] = useState<Screen>("title");
  const [phase, setPhase] = useState<Phase>("title");
  const [hud, setHud] = useState<HudState | null>(null);
  const [choices, setChoices] = useState<UpgradeChoice[]>([]);
  const [levelUpNumber, setLevelUpNumber] = useState(1);
  const [result, setResult] = useState<RunResult | null>(null);
  const [rewards, setRewards] = useState<RunRewards | null>(null);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<string>("ch1");
  const [selectedMap, setSelectedMap] = useState<MapId>("baryo");
  const [subtitle, setSubtitle] = useState<{
    text: string;
    kind: "hero" | "boss";
    key: number;
  } | null>(null);

  const profile = useSyncExternalStore(
    subscribeProfile,
    getProfile,
    getServerProfile,
  );
  const isTouch = useSyncExternalStore(
    noopSubscribe,
    getTouchClient,
    getTouchServer,
  );
  const pwaState = useSyncExternalStore(
    subscribePwa,
    getPwaState,
    getServerPwaState,
  );
  const lang = profile.language;
  const t = makeT(lang);
  // The active hero is persisted in the profile — no hero picking before each game.
  const activeChar: CharacterId = isCharUnlocked(profile.activeCharacter, profile)
    ? profile.activeCharacter
    : "babaylan";
  const selectCharacter = useCallback((id: CharacterId) => {
    if (setActiveCharacter(id)) engineRef.current?.uiSound("equip");
  }, []);

  // Boot the engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new AnitoEngine(canvas, {
      onHud: (h) => setHud(h),
      onPhase: (p) => setPhase(p),
      onLevelUp: (c, lvl) => {
        setChoices(c);
        setLevelUpNumber(lvl);
      },
      onResult: (res) => {
        const rw = recordRun(res);
        setRewards(rw);
        setResult(res);
        setCopied(false);
      },
      onVoice: (text, kind) => {
        setSubtitle({ text, kind, key: Date.now() });
      },
    });
    engineRef.current = engine;
    // Apply the saved audio mix and effects quality before the first interaction.
    const saved = getProfile();
    engine.setMuted(saved.muted);
    engine.setMusicVolume(saved.musicVolume);
    engine.setSfxVolume(saved.sfxVolume);
    engine.setQuality(saved.quality);

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // PWA: register the service worker (production), capture install prompt, track updates.
  useEffect(() => {
    initPwa();
  }, []);

  // Fullscreen tracking
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    onChange();
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Browsers only allow audio after a gesture: unlock on the first tap/key so
  // the menu soundtrack starts as soon as the player interacts with the title.
  useEffect(() => {
    const unlock = () => {
      engineRef.current?.unlockAudio();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Each menu screen gets its own soundtrack variation.
  useEffect(() => {
    if (phase !== "title") return;
    const scene: MusicScene =
      screen === "characters" || screen === "codex" || screen === "profile"
        ? "hall"
        : screen === "story" || screen === "endless" || screen === "mapa"
          ? "story"
          : screen === "shop"
            ? "shop"
            : "menu";
    engineRef.current?.setMenuScene(scene);
  }, [screen, phase]);

  // Soft click for every enabled button (canvas / joystick are not buttons).
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest("button");
      if (!el || (el as HTMLButtonElement).disabled) return;
      engineRef.current?.uiSound("tap");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  // Screen transition whooshes.
  const prevScreen = useRef<Screen>(screen);
  useEffect(() => {
    if (prevScreen.current !== screen) {
      engineRef.current?.uiSound(screen === "title" ? "back" : "open");
      prevScreen.current = screen;
    }
  }, [screen]);

  // Keep engine mute, audio mix and effects quality in sync with the profile.
  useEffect(() => {
    engineRef.current?.setMuted(profile.muted);
  }, [profile.muted]);
  useEffect(() => {
    engineRef.current?.setMusicVolume(profile.musicVolume);
  }, [profile.musicVolume]);
  useEffect(() => {
    engineRef.current?.setSfxVolume(profile.sfxVolume);
  }, [profile.sfxVolume]);
  useEffect(() => {
    engineRef.current?.setQuality(profile.quality);
    document.documentElement.dataset.quality = profile.quality;
  }, [profile.quality]);

  // Stop movement input whenever we leave the action
  useEffect(() => {
    if (phase !== "playing") engineRef.current?.setJoystick(0, 0);
  }, [phase]);

  // Multi-touch action buttons: native touchstart (non-passive) fires Dodge /
  // Active / Ultimate for every new finger, even while the joystick is being
  // dragged. Pointer events alone are unreliable for a second touch on some
  // mobile browsers; this path keeps the two thumbs fully independent.
  useEffect(() => {
    if (phase !== "playing") return;
    const onTouchStart = (e: TouchEvent) => {
      let acted = false;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        let el = (touch.target as Element | null)?.closest?.(
          "[data-hud-action]",
        ) as HTMLElement | null;
        if (!el) {
          const at = document.elementFromPoint(touch.clientX, touch.clientY);
          el = at?.closest?.("[data-hud-action]") as HTMLElement | null;
        }
        if (!el) continue;
        const action = el.dataset.hudAction;
        if (action === "dodge") engineRef.current?.tryDodge();
        else if (action === "active") engineRef.current?.useActive();
        else if (action === "ultimate") engineRef.current?.useUltimate();
        else continue;
        acted = true;
      }
      if (acted) e.preventDefault();
    };
    document.addEventListener("touchstart", onTouchStart, { passive: false });
    return () => document.removeEventListener("touchstart", onTouchStart);
  }, [phase]);

  const launchRun = useCallback((cfg: RunConfig) => {
    const eng = engineRef.current;
    if (!eng) return;
    runConfigRef.current = cfg;
    eng.unlockAudio();
    setChoices([]);
    setResult(null);
    setRewards(null);
    setCopied(false);
    eng.startRun(cfg);
  }, []);

  const buildConfig = useCallback(
    (
      mode: RunConfig["mode"],
      mapId: MapId,
      characterId: CharacterId,
      chapterId?: string,
    ): RunConfig => {
      const p = getProfile();
      const relics = loadoutItemIds(p);
      const itemLevels: Record<string, number> = {};
      for (const id of relics) itemLevels[id] = getItemLevel(p, id);
      const weaponMastery: Record<string, number> = {};
      for (const wid of WEAPON_ORDER) weaponMastery[wid] = getWeaponMastery(p, wid);
      return {
        mode,
        mapId,
        characterId,
        chapterId,
        language: p.language,
        relics,
        itemLevels,
        weaponMastery,
        heroLevel: getHeroLevel(p, characterId),
        bonuses: getHeroBonuses(characterId, p),
      };
    },
    [],
  );

  const startStory = useCallback(
    (chapterId: string, charId: CharacterId) => {
      const ch = getChapterDef(chapterId);
      if (!ch) return;
      launchRun(buildConfig("story", ch.mapId, charId, chapterId));
    },
    [buildConfig, launchRun],
  );

  const startEndless = useCallback(
    (mapId: MapId, charId: CharacterId) => {
      launchRun(buildConfig("endless", mapId, charId));
    },
    [buildConfig, launchRun],
  );

  const retryRun = useCallback(() => {
    if (!result) return;
    launchRun(
      buildConfig(result.mode, result.mapId, result.characterId, result.chapterId),
    );
  }, [buildConfig, launchRun, result]);

  const nextChapter = useCallback(() => {
    const nextId = rewards?.nextChapterId;
    if (!nextId) return;
    const ch = getChapterDef(nextId);
    if (!ch) return;
    const p = getProfile();
    const char: CharacterId =
      result && isCharUnlocked(result.characterId, p)
        ? result.characterId
        : "babaylan";
    setSelectedChapter(nextId);
    launchRun(buildConfig("story", ch.mapId, char, nextId));
  }, [buildConfig, launchRun, result, rewards]);

  const goHome = useCallback(() => {
    engineRef.current?.toTitle();
    setResult(null);
    setRewards(null);
    setScreen("title");
  }, []);

  const retryRunRef = useRef<() => void>(() => {});
  useEffect(() => {
    retryRunRef.current = retryRun;
  }, [retryRun]);

  // Global hotkeys: M = mute, Enter = retry on result screens
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyM" && !e.repeat) {
        setProfileMuted(!getProfile().muted);
      }
      if (
        e.code === "Enter" &&
        !e.repeat &&
        (phase === "gameover" || phase === "victory")
      ) {
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag !== "BUTTON") retryRunRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const handleCopy = useCallback(async () => {
    if (!result) return;
    const text = buildShareText(lang, result.victory, {
      time: formatTime(result.time),
      level: result.level,
      kills: result.kills,
      weapons: result.weapons
        .map((w) => {
          const name = loc(WEAPONS[w.id].nameL, lang);
          return w.level > 1 ? `${name} Lv${w.level}` : name;
        })
        .join(", "),
    });
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }, [lang, result]);

  const handleBuy = useCallback((id: ItemId) => {
    const ok = buyItem(id);
    if (ok) engineRef.current?.uiSound("select");
    return ok;
  }, []);

  const handleRecruit = useCallback((id: CharacterId) => {
    const ok = buyCharacter(id);
    engineRef.current?.uiSound(ok ? "recruit" : "deny");
    return ok;
  }, []);

  const handleForge = useCallback((opts?: ForgeOptions) => {
    const res = forgeGear(opts);
    if (res.ok) {
      engineRef.current?.uiSound("forge");
      if (res.gear?.rarity === 6) {
        engineRef.current?.uiSound("legendary");
      } else {
        engineRef.current?.uiSound("star");
      }
    } else {
      engineRef.current?.uiSound("deny");
    }
    return res;
  }, []);

  const handleCharSound = useCallback(
    (kind: "equip" | "upgrade" | "sell" | "deny") => {
      const map = {
        equip: "equip",
        upgrade: "star",
        sell: "star",
        deny: "deny",
      } as const;
      engineRef.current?.uiSound(map[kind]);
    },
    [],
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      /* fullscreen may be unavailable */
    }
  }, []);

  const toggleMute = useCallback(() => {
    setProfileMuted(!getProfile().muted);
  }, []);

  const chrome = {
    t,
    lang,
    profile,
    isFullscreen,
    onSetLanguage: (l: Language) => {
      engineRef.current?.uiSound("select");
      setProfileLanguage(l);
    },
    onToggleFullscreen: () => {
      void toggleFullscreen();
    },
    onToggleMute: toggleMute,
  };

  const inRun = phase !== "title";

  return (
    <main className="fixed inset-0 select-none overflow-hidden bg-[#04100d] font-sans text-[#f4ead2]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full touch-none"
        aria-label="ANITO: Gabi ng Aswang — game canvas"
      />
      <div className="film-grain pointer-events-none absolute inset-0 z-[5]" />

      {pwaState.updateReady && (
        <div
          role="status"
          className="fixed left-1/2 top-3 z-[70] flex max-w-[94vw] -translate-x-1/2 items-center gap-2 rounded-full border border-[#f2c14e]/50 bg-[#04100d]/95 px-3 py-1.5 text-[11px] font-semibold text-[#ffe6a3] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur"
        >
          <span className="truncate">{t("settings.updateReady")}</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="shrink-0 rounded-full bg-[#f2c14e] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1a0e03]"
          >
            {t("settings.reloadUpdate")}
          </button>
        </div>
      )}

      {inRun && hud && (
        <Hud
          hud={hud}
          phase={phase}
          t={t}
          lang={lang}
          muted={profile.muted}
          isFullscreen={isFullscreen}
          charId={activeChar}
          onPause={() => engineRef.current?.pause()}
          onToggleMute={toggleMute}
          onToggleFullscreen={() => {
            void toggleFullscreen();
          }}
          onActive={() => engineRef.current?.useActive()}
          onUltimate={() => engineRef.current?.useUltimate()}
          onDodge={() => engineRef.current?.tryDodge()}
        />
      )}

      {isTouch && phase === "playing" && (
        <div className="hud-zoom-layer hud-zoom-joystick">
          <div className="pointer-events-none absolute bottom-6 left-5">
            <TouchJoystick
              label={t("hud.joystick")}
              onMove={(x, y) => engineRef.current?.setJoystick(x, y)}
              onEnd={() => engineRef.current?.setJoystick(0, 0)}
            />
          </div>
        </div>
      )}

      {phase === "title" && screen === "title" && (
        <TitleScreen
          {...chrome}
          activeChar={activeChar}
          onSelectChar={selectCharacter}
          onOpen={(s) => {
            engineRef.current?.uiSound("select");
            setScreen(s);
          }}
        />
      )}

      {inRun && subtitle && (
        <div
          key={subtitle.key}
          style={{
            animationDuration: `${Math.min(6.2, Math.max(3.4, 2.0 + subtitle.text.length * 0.05))}s`,
          }}
          className={`voice-sub pointer-events-none absolute bottom-48 left-1/2 z-30 w-[min(92vw,560px)] rounded-2xl border bg-[#04100d]/85 px-4 py-2.5 text-center shadow-[0_10px_34px_rgba(0,0,0,0.5)] backdrop-blur-md sm:bottom-24 ${
            subtitle.kind === "boss"
              ? "border-[#ff8a5a]/45"
              : "border-[#f2c14e]/40"
          }`}
        >
          <p className="text-sm font-medium leading-snug text-[#fff3e0]">
            “{subtitle.text}”
          </p>
        </div>
      )}

      {phase === "title" && screen === "story" && (
        <StoryLibraryScreen
          {...chrome}
          onBack={() => setScreen("title")}
          selectedChapter={selectedChapter}
          onSelectChapter={setSelectedChapter}
          activeChar={activeChar}
          onStart={startStory}
          onOpenMap={() => setScreen("mapa")}
        />
      )}

      {phase === "title" && screen === "mapa" && (
        <WorldMapScreen
          {...chrome}
          onBack={() => setScreen("title")}
          activeChar={activeChar}
          onStart={startStory}
          onOpenStory={(storyId) => {
            setSelectedChapter(storyId);
            setScreen("story");
          }}
        />
      )}

      {phase === "title" && screen === "characters" && (
        <CharacterScreen
          {...chrome}
          onBack={() => setScreen("title")}
          onSound={handleCharSound}
          activeChar={activeChar}
          onSelectChar={selectCharacter}
        />
      )}

      {phase === "title" && screen === "endless" && (
        <EndlessScreen
          {...chrome}
          onBack={() => setScreen("title")}
          selectedMap={selectedMap}
          onSelectMap={setSelectedMap}
          activeChar={activeChar}
          onStart={startEndless}
        />
      )}

      {phase === "title" && screen === "shop" && (
        <ShopScreen
          {...chrome}
          onBack={() => setScreen("title")}
          onBuy={handleBuy}
          onRecruit={handleRecruit}
          onForge={handleForge}
          onOpenCharacters={() => setScreen("characters")}
        />
      )}

      {phase === "title" && screen === "codex" && (
        <CodexScreen {...chrome} onBack={() => setScreen("title")} />
      )}

      {phase === "title" && screen === "profile" && (
        <ProfileScreen
          {...chrome}
          onBack={() => setScreen("title")}
          activeChar={activeChar}
          onOpenCharacters={() => setScreen("characters")}
          onSound={(kind) => engineRef.current?.uiSound(kind)}
        />
      )}

      {phase === "title" && screen === "settings" && (
        <SettingsScreen
          {...chrome}
          onBack={() => setScreen("title")}
          pwaState={pwaState}
          onTestSfx={() => engineRef.current?.uiSound("select")}
        />
      )}

      {phase === "levelup" && choices.length > 0 && (
        <LevelUpOverlay
          choices={choices}
          level={levelUpNumber}
          t={t}
          onChoose={(id) => engineRef.current?.chooseUpgrade(id)}
        />
      )}

      {phase === "paused" && hud && (
        <PausedOverlay
          hud={hud}
          t={t}
          onResume={() => engineRef.current?.resume()}
          onRestart={() => {
            const cfg = runConfigRef.current;
            if (cfg) launchRun(buildConfig(cfg.mode, cfg.mapId, activeChar, cfg.chapterId));
          }}
          onTitle={goHome}
        />
      )}

      {(phase === "gameover" || phase === "victory") && result && rewards && (
        <ResultOverlay
          result={result}
          rewards={rewards}
          profile={profile}
          t={t}
          lang={lang}
          copied={copied}
          onRetry={retryRun}
          onNextChapter={nextChapter}
          onHome={goHome}
          onShare={() => {
            void handleCopy();
          }}
        />
      )}

      {/* Landscape-only: phones held upright see a rotate prompt instead of a cramped portrait UI */}
      <div className="rotate-overlay" role="alert">
        <div className="rotate-phone" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="21" y="6" width="22" height="52" rx="6" />
            <path d="M29 51h6" />
            <path d="M54 18a24 24 0 0 1 0 28" opacity="0.7" />
            <path d="M50 14l4 4 5-3" />
          </svg>
        </div>
        <p className="rotate-title">{t("rotate.title")}</p>
        <p className="rotate-sub">{t("rotate.sub")}</p>
      </div>
    </main>
  );
}

function isCharUnlocked(id: CharacterId, p: Profile): boolean {
  return CHARACTERS[id].defaultUnlocked || p.unlockedCharacters.includes(id);
}

/* ------------------------------------------------------------------ */
/*  HUD                                                                */
/* ------------------------------------------------------------------ */

function Hud({
  hud,
  phase,
  t,
  lang,
  muted,
  isFullscreen,
  charId,
  onPause,
  onToggleMute,
  onToggleFullscreen,
  onActive,
  onUltimate,
  onDodge,
}: {
  hud: HudState;
  phase: Phase;
  t: TFunc;
  lang: Language;
  muted: boolean;
  isFullscreen: boolean;
  charId: CharacterId;
  onPause: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onActive: () => void;
  onUltimate: () => void;
  onDodge: () => void;
}) {
  const xpPct = Math.min(100, (hud.xp / Math.max(1, hud.xpNext)) * 100);
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const bossPct = hud.boss
    ? Math.max(0, Math.min(100, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100))
    : 0;
  const lowHp = hpPct < 30;
  const hero = CHARACTERS[charId] ?? CHARACTERS["babaylan"];
  const activeCd = hud.activeCd ?? 0;
  const activeMax = Math.max(0.1, hud.activeMax ?? hero.active.cooldown);
  const activeReady = activeCd <= 0;
  const ultCharge = Math.max(0, Math.min(1, hud.ultCharge ?? 0));
  const ultReady = ultCharge >= 1;
  const stamina = hud.stamina ?? 100;
  const canDodge = stamina >= 28;
  const dodgePct = Math.max(0, Math.min(100, stamina));
  const accent = hero.castColor;

  return (
    <div className="hud-zoom-layer">
      {/* XP bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-2.5 bg-black/70">
        <div
          className="h-full bg-gradient-to-r from-[#b3261e] via-[#f2c14e] to-[#ffe6a3] shadow-[0_0_12px_rgba(242,193,78,0.85)] transition-[width] duration-100 ease-linear"
          style={{ width: `${xpPct}%` }}
        />
      </div>

      {/* Top-left: time, level, HP, stamina, shield */}
      <div className="pointer-events-none absolute left-3 top-4 z-30 flex flex-col items-start gap-2 sm:left-5 sm:top-5">
        <div className="flex items-center gap-2 rounded-2xl border border-[#f2c14e]/25 bg-[#04100d]/70 px-3 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <MoonIcon className="h-4 w-4 text-[#f2c14e] sm:h-5 sm:w-5" />
          <span className="font-condensed text-2xl leading-none tracking-wide text-[#fff3d6] sm:text-3xl">
            {formatTime(hud.time)}
          </span>
          <span className="ml-1 rounded-full border border-[#f2c14e]/30 bg-[#f2c14e]/10 px-2 py-0.5 font-condensed text-sm leading-none tracking-widest text-[#ffe6a3] sm:text-base">
            LV {hud.level}
          </span>
          <Image
            src={enemyArt(MAPS[hud.mapId].bossId)}
            alt=""
            width={26}
            height={26}
            unoptimized
            className="h-6 w-6 rounded-full border border-[#f2c14e]/40 object-cover"
          />
        </div>

        <div className="w-44 sm:w-56">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f4ead2]/70">
            <span className="flex items-center gap-1.5">
              <span
                className={`text-[12px] leading-none ${lowHp ? "text-[#ff5a36]" : "text-[#ff8f7a]"}`}
              >
                ♥
              </span>
              {t("hud.health")}
            </span>
            <span className="font-condensed text-sm tracking-wider text-[#fff3d6]">
              {hud.hp}/{hud.maxHp}
            </span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full border border-white/10 bg-black/65">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-out ${
                lowHp
                  ? "bg-gradient-to-r from-[#b3261e] to-[#ff5a36] shadow-[0_0_14px_rgba(255,90,54,0.9)]"
                  : "bg-gradient-to-r from-[#b3261e] via-[#ff5a36] to-[#ffb199] shadow-[0_0_10px_rgba(255,90,54,0.55)]"
              }`}
              style={{ width: `${hpPct}%` }}
            />
          </div>
          {/* Stamina (dodge) */}
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#8bead8]/70">
              {t("hud.stamina")}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full border border-white/10 bg-black/60">
              <div
                className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
                  canDodge
                    ? "bg-gradient-to-r from-[#2f8a8a] to-[#8bead8]"
                    : "bg-[#b76a3a]"
                }`}
                style={{ width: `${dodgePct}%` }}
              />
            </div>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {hud.shield !== undefined && hud.shield > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#8bead8]/40 bg-[#8bead8]/10 px-2 py-0.5 text-[10px] font-semibold text-[#c9fff5]">
                <ShieldIcon className="h-3 w-3" />
                {t("hud.shield")} {hud.shield}
              </span>
            )}
            {hud.reviveReady && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffe6a3]/30 bg-black/50 py-0.5 pl-1 pr-2.5 text-[10px] font-semibold text-[#ffe6a3]/90">
                <Image
                  src="/art/item-kandila.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="h-5 w-5 rounded-full object-cover"
                />
                {t("hud.reviveReady")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Top-right buttons */}
      <div className="pointer-events-auto absolute right-3 top-4 z-30 flex items-center gap-2 sm:right-5 sm:top-5">
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? t("title.exitFullscreen") : t("title.fullscreen")}
          title={isFullscreen ? t("title.exitFullscreen") : t("title.fullscreen")}
          className="btn-icon hidden sm:inline-flex"
        >
          {isFullscreen ? (
            <FullscreenExitIcon className="h-5 w-5" />
          ) : (
            <FullscreenIcon className="h-5 w-5" />
          )}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? t("hud.unmute") : t("hud.mute")}
          title={muted ? t("hud.unmute") : t("hud.mute")}
          className="btn-icon"
        >
          {muted ? (
            <SoundOffIcon className="h-5 w-5" />
          ) : (
            <SoundOnIcon className="h-5 w-5" />
          )}
        </button>
        {phase === "playing" && (
          <button
            type="button"
            onClick={onPause}
            aria-label={t("hud.pause")}
            title={`${t("hud.pause")} (P / Esc)`}
            className="btn-icon"
          >
            <PauseIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Kills counter under top-right buttons */}
      <div className="pointer-events-none absolute right-3 top-[64px] z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1 backdrop-blur-sm sm:right-5 sm:top-[68px]">
        <span className="font-condensed text-base leading-none text-[#ffe6a3]">
          {hud.kills}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#f4ead2]/60">
          {t("hud.foes")}
        </span>
      </div>

      {/* Boss health */}
      {hud.boss && (
        <div className="pointer-events-none absolute left-1/2 top-[122px] z-20 flex w-[min(90vw,540px)] -translate-x-1/2 items-center gap-2.5 lg:top-6 lg:w-[min(50vw,600px)]">
          <Image
            src={enemyArt(hud.boss.id)}
            alt=""
            width={56}
            height={56}
            unoptimized
            className="h-11 w-11 shrink-0 rounded-full border-2 border-[#f2c14e]/70 object-cover shadow-[0_0_20px_rgba(255,120,60,0.35)] sm:h-14 sm:w-14"
          />
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-end justify-between gap-2">
              <span className="truncate font-display text-[11px] font-black uppercase tracking-[0.18em] text-[#ffd9a8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-sm">
                {hud.boss.name ?? enemyName(hud.boss.id, lang)}
                {hud.bossesLeft > 1 ? ` ×${hud.bossesLeft}` : ""}
              </span>
              <span className="font-condensed text-sm tracking-wider text-[#ffd9a8]/85">
                {hud.boss.hp}
              </span>
            </div>
            <div className="h-3.5 overflow-hidden rounded-full border border-[#f2c14e]/35 bg-black/70 shadow-[0_0_24px_rgba(0,0,0,0.6)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7a1a12] via-[#e2502a] to-[#ffb347] shadow-[0_0_14px_rgba(255,120,60,0.7)] transition-[width] duration-150 ease-out"
                style={{ width: `${bossPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Weapon medallions (desktop) */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 items-end gap-2 md:flex">
        {hud.weapons.map((w) => (
          <div
            key={w.id}
            className="flex flex-col items-center gap-1"
            title={`${loc(WEAPONS[w.id].nameL, lang)} · Lv ${w.level}`}
          >
            <div className="overflow-hidden rounded-full border border-[#f2c14e]/45 shadow-[0_6px_20px_rgba(0,0,0,0.55)]">
              <Image
                src={WEAPONS[w.id].art}
                alt=""
                width={48}
                height={48}
                unoptimized
                className="h-11 w-11 object-cover"
              />
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: w.level }).map((_, i) => (
                <span key={i} className="h-1 w-1.5 rounded-full bg-[#f2c14e]" />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Skill & dodge controls: touch-friendly circles, also clickable on desktop */}
      {phase === "playing" && (
        <div className="pointer-events-none absolute bottom-5 right-3 z-30 flex items-end gap-2 sm:right-5 sm:gap-2.5">
          <button
            type="button"
            data-hud-action="dodge"
            onPointerDown={(e) => {
              if (e.pointerType === "touch" && "ontouchstart" in window) return;
              if (e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              onDodge();
            }}
            onClick={(e) => {
              if (e.detail === 0) onDodge();
            }}
            aria-label={t("hud.dodge")}
            title={`${t("hud.dodge")} (Space)`}
            className={`pointer-events-auto relative flex h-14 w-14 touch-none select-none flex-col items-center justify-center rounded-full border-2 shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md transition active:scale-95 ${
              canDodge
                ? "border-[#8bead8]/70 bg-[#04100d]/85 text-[#c9fff5] hover:border-[#c9fff5]"
                : "border-white/10 bg-black/60 text-white/30"
            }`}
          >
            <span className="text-lg leading-none">⟫</span>
            <span className="text-[7px] font-bold uppercase tracking-[0.12em]">
              {t("hud.dodge")}
            </span>
            <kbd className="absolute -top-2 right-0 hidden rounded border border-white/15 bg-black/85 px-1 text-[8px] font-semibold text-white/65 sm:block">
              Space
            </kbd>
          </button>
          <button
            type="button"
            data-hud-action="active"
            onPointerDown={(e) => {
              if (e.pointerType === "touch" && "ontouchstart" in window) return;
              if (e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              onActive();
            }}
            onClick={(e) => {
              if (e.detail === 0) onActive();
            }}
            aria-label={t("hud.active")}
            title={`${loc(hero.active?.nameL, lang)} (E)`}
            className={`pointer-events-auto relative flex h-16 w-16 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-full border-2 shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md transition active:scale-95 ${
              activeReady
                ? "bg-[#04100d]/85 hover:brightness-110"
                : "border-white/15 bg-black/65 text-white/55"
            }`}
            style={
              activeReady
                ? { borderColor: accent, color: accent, boxShadow: `0 0 24px ${accent}55` }
                : undefined
            }
          >
            <span className="relative z-10 flex flex-col items-center">
              {activeReady ? (
                <BoltIcon className="h-6 w-6" />
              ) : (
                <span className="font-condensed text-xl leading-none tracking-wide text-[#fff3d6]">
                  {activeCd.toFixed(1)}
                </span>
              )}
              <span className="text-[7px] font-bold uppercase tracking-[0.12em] text-[#f4ead2]/80">
                {t("hud.active")}
              </span>
            </span>
            {!activeReady && (
              <span
                className="absolute inset-0 z-0"
                style={{
                  background: `conic-gradient(rgba(0,0,0,0.72) ${Math.min(360, (activeCd / activeMax) * 360)}deg, transparent 0deg)`,
                }}
              />
            )}
            <kbd className="absolute right-1 top-0 z-10 hidden rounded border border-white/15 bg-black/85 px-1 text-[8px] font-semibold text-white/65 sm:block">
              E
            </kbd>
          </button>
          <button
            type="button"
            data-hud-action="ultimate"
            onPointerDown={(e) => {
              if (e.pointerType === "touch" && "ontouchstart" in window) return;
              if (e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              onUltimate();
            }}
            onClick={(e) => {
              if (e.detail === 0) onUltimate();
            }}
            aria-label={t("hud.ultimate")}
            title={`${loc(hero.ultimate?.nameL, lang)} (Q)`}
            className={`pointer-events-auto relative flex h-16 w-16 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-full border-2 shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md transition active:scale-95 ${
              ultReady
                ? "border-[#ffd166] bg-[#2a1f08]/90 text-[#ffe6a3] hover:brightness-110"
                : "border-white/15 bg-black/65 text-[#f4ead2]/70"
            }`}
            style={
              ultReady
                ? { boxShadow: "0 0 28px rgba(255,209,102,0.65), 0 8px 24px rgba(0,0,0,0.55)" }
                : undefined
            }
          >
            <span className="relative z-10 flex flex-col items-center">
              {ultReady ? (
                <FlameIcon className="h-6 w-6" />
              ) : (
                <span className="font-condensed text-lg leading-none tracking-wide">
                  {Math.floor(ultCharge * 100)}%
                </span>
              )}
              <span className="text-[7px] font-bold uppercase tracking-[0.12em]">
                {t("hud.ultimate")}
              </span>
            </span>
            {!ultReady && (
              <span
                className="absolute inset-0 z-0"
                style={{
                  background: `conic-gradient(rgba(0,0,0,0.72) ${(1 - ultCharge) * 360}deg, transparent 0deg)`,
                }}
              />
            )}
            {ultReady && (
              <span className="absolute inset-1 z-0 animate-ping rounded-full border border-[#ffd166]/50" />
            )}
            <kbd className="absolute right-1 top-0 z-10 hidden rounded border border-white/15 bg-black/85 px-1 text-[8px] font-semibold text-white/65 sm:block">
              Q
            </kbd>
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  TOUCH JOYSTICK                                                     */
/* ------------------------------------------------------------------ */

function TouchJoystick({
  label,
  onMove,
  onEnd,
}: {
  label: string;
  onMove: (x: number, y: number) => void;
  onEnd: () => void;
}) {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const activeId = useRef<number | null>(null);
  const onMoveRef = useRef(onMove);
  const onEndRef = useRef(onEnd);

  useEffect(() => {
    onMoveRef.current = onMove;
    onEndRef.current = onEnd;
  }, [onMove, onEnd]);

  const resetJoystick = useCallback(() => {
    activeId.current = null;
    if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
    onEndRef.current();
  }, []);

  const update = useCallback((clientX: number, clientY: number) => {
    const base = baseRef.current;
    const knob = knobRef.current;
    if (!base || !knob) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const max = rect.width / 2 - 20;
    const d = Math.hypot(dx, dy);
    if (d > max) {
      dx = (dx / d) * max;
      dy = (dy / d) * max;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    onMoveRef.current(dx / max, dy / max);
  }, []);

  // Track the joystick's pointer on window instead of using pointer capture, so
  // a second thumb on Dodge / Active / Ultimate is never affected and the
  // joystick keeps tracking even if the thumb slides outside the pad.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (activeId.current !== e.pointerId) return;
      if (e.cancelable) e.preventDefault();
      update(e.clientX, e.clientY);
    };
    const up = (e: PointerEvent) => {
      if (activeId.current !== e.pointerId) return;
      resetJoystick();
    };
    const blur = () => {
      if (activeId.current !== null) resetJoystick();
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", blur);
      if (activeId.current !== null) resetJoystick();
    };
  }, [resetJoystick, update]);

  const handleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activeId.current !== null) return;
    activeId.current = e.pointerId;
    if (e.cancelable) e.preventDefault();
    update(e.clientX, e.clientY);
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={handleDown}
      className="pointer-events-auto relative flex h-40 w-40 touch-none select-none items-center justify-center rounded-full border border-[#f2c14e]/35 bg-black/40 shadow-[inset_0_0_34px_rgba(0,0,0,0.65),0_8px_30px_rgba(0,0,0,0.4)] backdrop-blur-sm"
      aria-label="Movement joystick"
    >
      <span className="pointer-events-none absolute text-[9px] font-bold uppercase tracking-[0.3em] text-[#f2c14e]/45">
        {label}
      </span>
      {/* directional pips */}
      <span className="pointer-events-none absolute left-1/2 top-2.5 h-0 w-0 -translate-x-1/2 border-x-[5px] border-b-[7px] border-x-transparent border-b-[#f2c14e]/40" />
      <span className="pointer-events-none absolute bottom-2.5 left-1/2 h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#f2c14e]/40" />
      <span className="pointer-events-none absolute left-2.5 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[5px] border-r-[7px] border-y-transparent border-r-[#f2c14e]/40" />
      <span className="pointer-events-none absolute right-2.5 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[5px] border-l-[7px] border-y-transparent border-l-[#f2c14e]/40" />
      <div
        ref={knobRef}
        className="pointer-events-none absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#ffe6a3]/75 bg-gradient-to-b from-[#f2c14e]/55 to-[#b3261e]/55 shadow-[0_0_28px_rgba(242,193,78,0.45)] will-change-transform"
      >
        <div className="h-3.5 w-3.5 rounded-full bg-[#fff3d6] shadow-[0_0_12px_rgba(255,243,214,0.95)]" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  LEVEL UP OVERLAY                                                   */
/* ------------------------------------------------------------------ */

function LevelUpOverlay({
  choices,
  level,
  t,
  onChoose,
}: {
  choices: UpgradeChoice[];
  level: number;
  t: TFunc;
  onChoose: (id: UpgradeId) => void;
}) {
  return (
    <section className="overlay-zoom absolute inset-0 z-40 flex flex-col overflow-hidden bg-[#020908]/78 px-2 py-2 backdrop-blur-[3px] sm:px-4 sm:py-3">
      <div className="anim-pop-in mx-auto flex h-full min-h-0 w-full max-w-5xl flex-col">
        {/* Header stays slim; subtitle hides on short landscape */}
        <div className="flex shrink-0 flex-wrap items-baseline justify-center gap-x-3 gap-y-0.5 text-center">
          <p className="font-condensed text-sm uppercase leading-none tracking-[0.32em] text-[#f2c14e]/85 sm:text-base">
            {t("levelup.eyebrow", { n: level })}
          </p>
          <h2 className="font-display text-2xl font-black uppercase leading-none tracking-wide text-[#fff3c4] drop-shadow-[0_4px_20px_rgba(242,193,78,0.25)] sm:text-3xl">
            {t("levelup.title")}
          </h2>
        </div>
        <p className="levelup-sub mt-1 shrink-0 text-center text-xs text-[#e9dfc8]/65 sm:text-sm">
          {t("levelup.sub")}
        </p>

        {/* All three choices are visible at once and every card is a tap target */}
        <div className="mt-2 flex min-h-0 flex-1 items-center justify-center sm:mt-3">
        <div className="grid h-full max-h-[480px] w-full grid-cols-3 gap-2 sm:gap-3">
          {choices.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChoose(c.id)}
              style={{ animationDelay: `${i * 70}ms` }}
              className="anim-card-in group relative flex min-h-0 min-w-0 touch-manipulation flex-col overflow-hidden rounded-2xl border border-[#f2c14e]/25 bg-gradient-to-b from-[#10231d] to-[#07120f] text-left shadow-[0_20px_60px_rgba(0,0,0,0.55)] transition duration-200 hover:-translate-y-1 hover:border-[#f2c14e]/80 hover:shadow-[0_24px_70px_rgba(242,193,78,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2c14e]"
            >
              <div className="levelup-art relative h-[30%] max-h-24 min-h-[48px] w-full shrink-0 overflow-hidden sm:max-h-36">
                <Image
                  src={c.art}
                  alt=""
                  fill
                  unoptimized
                  sizes="33vw"
                  className="object-cover object-center transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c1b16] via-[#0c1b16]/15 to-transparent" />
                <span
                  className={`absolute right-1.5 top-1.5 rounded-full px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.1em] shadow-[0_4px_14px_rgba(0,0,0,0.5)] sm:right-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 sm:text-[10px] ${
                    c.isNew
                      ? "bg-[#f2c14e] text-[#1a0e03]"
                      : "border border-[#f2c14e]/45 bg-black/70 text-[#ffe6a3]"
                  }`}
                >
                  {c.isNew
                    ? c.kind === "weapon"
                      ? t("levelup.newWeapon")
                      : t("levelup.newBlessing")
                    : t("levelup.levelBadge", {
                        from: c.currentLevel,
                        to: c.nextLevel,
                      })}
                </span>
                <div className="levelup-icon absolute bottom-1.5 left-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f2c14e]/75 bg-[#07120f]/90 text-[#ffe6a3] shadow-[0_6px_18px_rgba(0,0,0,0.6)] sm:bottom-2 sm:left-3 sm:h-11 sm:w-11">
                  <UpgradeIcon icon={c.icon} className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </div>

              <div className="thin-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-2 pt-1.5 sm:p-4 sm:pt-3">
                <div className="flex items-start justify-between gap-1.5">
                  <h3 className="levelup-name font-display text-[15px] font-extrabold leading-tight text-[#fff3d6] sm:text-lg">
                    {c.name}
                  </h3>
                  <div className="mt-1 flex shrink-0 gap-0.5">
                    {Array.from({ length: c.maxLevel }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 w-1.5 rounded-full sm:w-2 ${
                          idx < c.currentLevel
                            ? "bg-[#f2c14e]/55"
                            : idx === c.currentLevel
                              ? "bg-[#ffe6a3] shadow-[0_0_8px_rgba(255,230,163,0.8)]"
                              : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="levelup-tagline mt-0.5 text-[10.5px] italic leading-snug text-[#f2c14e]/75 sm:text-[12px]">
                  “{c.tagline}”
                </p>
                <div className="levelup-divider my-1.5 h-px w-full shrink-0 bg-gradient-to-r from-white/15 via-white/5 to-transparent sm:my-2" />
                <p className="levelup-desc text-[12px] leading-snug text-[#f4ead2]/90 sm:text-[13.5px]">
                  {c.desc}
                </p>

                <div className="levelup-meta mt-auto flex shrink-0 items-center justify-between pt-1.5 text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#f4ead2]/45 sm:pt-3 sm:text-[10px]">
                  <span>
                    {c.kind === "weapon"
                      ? t("levelup.weapon")
                      : t("levelup.blessing")}
                  </span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-[10px] text-[#ffe6a3]/85 sm:h-6 sm:w-6 sm:text-[11px]">
                    {i + 1}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
        </div>
        <p className="levelup-hint mt-1.5 shrink-0 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f4ead2]/40">
          {t("levelup.hint")}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  PAUSED OVERLAY                                                     */
/* ------------------------------------------------------------------ */

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-2.5 py-2.5 text-center ${
        accent
          ? "border-[#f2c14e]/40 bg-[#f2c14e]/10"
          : "border-white/10 bg-black/25"
      }`}
    >
      <div className="font-condensed text-2xl leading-none tracking-wide text-[#fff3d6] sm:text-3xl">
        {value}
      </div>
      <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#f4ead2]/55 sm:text-[10px]">
        {label}
      </div>
    </div>
  );
}

function PausedOverlay({
  hud,
  t,
  onResume,
  onRestart,
  onTitle,
}: {
  hud: HudState;
  t: TFunc;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}) {
  return (
    <section className="overlay-zoom absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#020908]/72 px-3 py-2 backdrop-blur-sm">
      <div className="pause-panel anim-pop-in w-full max-w-md rounded-3xl border border-[#f2c14e]/25 bg-gradient-to-b from-[#10231d] to-[#06100d] p-4 text-center shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:p-6">
        <p className="font-condensed text-sm uppercase leading-none tracking-[0.36em] text-[#f2c14e]/85 sm:text-base">
          {t("pause.eyebrow")}
        </p>
        <h2 className="mt-1 font-display text-2xl font-black leading-none text-[#fff3c4] sm:text-3xl">
          {t("pause.title")}
        </h2>
        <p className="pause-sub mt-1.5 text-xs text-[#e9dfc8]/65 sm:text-sm">
          {t("pause.sub")}
        </p>

        <div className="pause-stats mt-3 grid grid-cols-3 gap-1.5 sm:mt-4 sm:gap-2">
          <Stat label={t("pause.time")} value={formatTime(hud.time)} accent />
          <Stat label={t("pause.level")} value={`Lv ${hud.level}`} />
          <Stat label={t("pause.foes")} value={String(hud.kills)} />
        </div>

        <div className="pause-actions mt-3 flex flex-col gap-1.5 sm:mt-5 sm:gap-2">
          <button type="button" onClick={onResume} className="btn-gold-sm w-full">
            {t("pause.resume")}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onRestart} className="btn-ghost-sm w-full">
              {t("pause.restart")}
            </button>
            <button type="button" onClick={onTitle} className="btn-ghost-sm w-full">
              {t("pause.home")}
            </button>
          </div>
        </div>
        <p className="pause-hint mt-2.5 text-[11px] text-[#f4ead2]/40 sm:mt-4">
          {t("pause.hint")}
        </p>
      </div>
    </section>
  );
}

function ResultOverlay({
  result,
  rewards,
  profile,
  t,
  lang,
  copied,
  onRetry,
  onNextChapter,
  onHome,
  onShare,
}: {
  result: RunResult;
  rewards: RunRewards;
  profile: Profile;
  t: TFunc;
  lang: Language;
  copied: boolean;
  onRetry: () => void;
  onNextChapter: () => void;
  onHome: () => void;
  onShare: () => void;
}) {
  const victory = result.victory;
  const endless = result.mode === "endless";
  const chapter = result.chapterId ? getChapterDef(result.chapterId) : undefined;
  const eyebrow = victory
    ? t("result.eyebrowVictory")
    : endless
      ? t("result.eyebrowEndless")
      : t("result.eyebrowDefeat");
  const title = victory
    ? t("result.titleVictory")
    : endless
      ? t("result.titleEndless")
      : t("result.titleDefeat");
  const text = victory
    ? t("result.textVictory")
    : endless
      ? t("result.textEndless")
      : t("result.textDefeat");
  const item = rewards.itemDrop ? ITEMS[rewards.itemDrop] : null;
  const gear = rewards.gearDrop;
  const gearDef = gear ? GEARS[gear.defId] : undefined;
  const hero = rewards.unlockedCharacter
    ? CHARACTERS[rewards.unlockedCharacter]
    : null;
  const nextCh = rewards.nextChapterId
    ? getChapterDef(rewards.nextChapterId)
    : undefined;
  const showNext = victory && result.mode === "story" && Boolean(nextCh);
  const best =
    profile.bestTimes[`${result.mode}:${result.chapterId ?? result.mapId}`] ?? 0;

  return (
    <section className="overlay-zoom absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#020908]/82 px-2 py-2 backdrop-blur-[3px] sm:px-4 sm:py-3">
      <div
        className={`result-panel anim-pop-in relative flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl border text-center shadow-[0_30px_90px_rgba(0,0,0,0.65)] sm:rounded-3xl ${
          victory
            ? "border-[#f2c14e]/50 bg-gradient-to-b from-[#2a2109] via-[#101b14] to-[#06100d]"
            : "border-[#b3261e]/40 bg-gradient-to-b from-[#1f0d0c] via-[#0d1613] to-[#050c0b]"
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${
            victory ? "via-[#ffe6a3]" : "via-[#ff7a5c]/70"
          }`}
        />

        {/* Header */}
        <div className="result-head relative shrink-0 px-3 pb-1.5 pt-2 sm:px-6 sm:pb-2 sm:pt-4">
          <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-0.5">
            <p className="font-condensed text-xs uppercase leading-none tracking-[0.34em] text-[#f2c14e]/85 sm:text-sm">
              {eyebrow}
            </p>
            <h2
              className={`font-display text-2xl font-black uppercase leading-none sm:text-4xl ${
                victory
                  ? "bg-gradient-to-b from-[#fff3c4] via-[#f2c14e] to-[#c47b1e] bg-clip-text text-transparent drop-shadow-[0_6px_24px_rgba(242,193,78,0.25)]"
                  : "text-[#ffd9c9]"
              }`}
            >
              {title}
            </h2>
          </div>
          {profile.playerName && (
            <p className="result-player mt-1 font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#ffe6a3]/85 sm:text-xs">
              — {profile.playerName} —
            </p>
          )}
          <p className="result-text mx-auto mt-1 max-w-xl text-[11.5px] leading-snug text-[#f4ead2]/75 sm:mt-1.5 sm:text-sm sm:leading-relaxed">
            {text}
          </p>
        </div>

        {/* Scrollable details — the CTA bar below never scrolls away */}
        <div className="thin-scroll result-body min-h-0 flex-1 overflow-y-auto px-3 pb-2 pt-1.5 sm:px-6 sm:pb-3">
          <div className="result-stats grid grid-cols-4 gap-1.5 sm:gap-2">
            <Stat label={t("result.statTime")} value={formatTime(result.time)} accent />
            <Stat label={t("result.statLevel")} value={`Lv ${result.level}`} />
            <Stat label={t("result.statKills")} value={String(result.kills)} />
            <Stat label={t("result.statDamage")} value={formatCompact(result.damageDealt)} />
          </div>

          {(result.revived || result.weapons.length > 0) && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              {result.revived && (
                <span className="rounded-full border border-[#ffe6a3]/30 bg-[#f2c14e]/10 px-2.5 py-1 text-[10px] font-semibold text-[#ffe6a3] sm:text-[11px]">
                  {t("result.revived")}
                </span>
              )}
              {result.weapons.map((w) => (
                <span
                  key={w.id}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-[#f4ead2]/80 sm:text-[11px]"
                >
                  {loc(WEAPONS[w.id].nameL, lang)}
                  {w.level > 1 ? ` · Lv ${w.level}` : ""}
                </span>
              ))}
            </div>
          )}

          {victory && chapter && (
            <div className="result-outro thin-scroll mx-auto mt-2 max-h-24 max-w-2xl overflow-y-auto rounded-xl border border-[#f2c14e]/20 bg-black/25 p-2.5 text-left sm:mt-2.5 sm:max-h-32 sm:p-3.5">
              <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80 sm:text-[10px]">
                {t("result.outroTitle")}
              </p>
              <div className="mt-1 space-y-1.5 text-[12px] leading-relaxed text-[#f4ead2]/80 sm:mt-1.5 sm:space-y-2 sm:text-[13px]">
                {chapter.outroL.map((p, i) => (
                  <p key={i}>{loc(p, lang)}</p>
                ))}
              </div>
            </div>
          )}

          {/* Rewards */}
          <div className="result-rewards mt-2 rounded-xl border border-[#f2c14e]/25 bg-black/30 p-2.5 text-left sm:mt-3 sm:rounded-2xl sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#f2c14e]/80 sm:text-[10px] sm:tracking-[0.26em]">
                {t("result.rewards")}
              </p>
              <p className="font-condensed text-xl leading-none tracking-wide text-[#ffe6a3] sm:text-2xl">
                +{rewards.totalGold}{" "}
                <span className="text-xs tracking-[0.14em] text-[#f4ead2]/60 sm:text-sm">
                  {t("common.gold")}
                </span>
              </p>
            </div>
            {(rewards.bonusGold > 0 || rewards.duplicateGold > 0) && (
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[10px] text-[#f4ead2]/60 sm:mt-1.5 sm:text-[11px]">
                <span>
                  {t("result.goldBase")}: +{rewards.baseGold}
                </span>
                {rewards.bonusGold > 0 && (
                  <span>
                    {t("result.goldBonus")}: +{rewards.bonusGold}
                  </span>
                )}
                {rewards.duplicateGold > 0 && (
                  <span>
                    {t("result.goldDuplicate")}: +{rewards.duplicateGold}
                  </span>
                )}
                {(rewards.lootGold ?? 0) > 0 && (
                  <span>
                    {t("result.lootGold")}: +{rewards.lootGold}
                  </span>
                )}
              </div>
            )}
            {rewards.chapterFirstClear && (
              <span className="mt-1.5 inline-flex rounded-full bg-[#f2c14e]/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#ffe6a3] sm:mt-2 sm:text-[10px]">
                {t("result.firstClear")}
              </span>
            )}
            {(rewards.discoveredRegions?.length ?? 0) > 0 && (
              <p className="mt-1.5 rounded-lg border border-[#8bead8]/30 bg-[#8bead8]/[0.07] px-2.5 py-1.5 text-left text-[11px] leading-snug text-[#c9fff5] sm:mt-2 sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs sm:leading-relaxed">
                {rewards
                  .discoveredRegions!.map((rid) =>
                    t("result.regionDiscovered", { name: loc(REGIONS[rid]?.nameL, lang) }),
                  )
                  .join(" ")}
              </p>
            )}
            {(rewards.newEnemies?.length ?? 0) > 0 && (
              <p className="mt-1.5 text-left text-[10.5px] font-semibold text-[#ffe6a3]/85 sm:mt-2 sm:text-[11px]">
                ✦ {t("result.newEnemies", { n: rewards.newEnemies!.length })}
              </p>
            )}
            {(rewards.newAchievements?.length ?? 0) > 0 && (
              <p className="mt-1 text-left text-[10.5px] font-semibold text-[#a9f2c8] sm:mt-1.5 sm:text-[11px]">
                ★{" "}
                {t("result.newAchievements", {
                  n: rewards.newAchievements!.length,
                  gold: rewards.achievementGold ?? 0,
                })}
              </p>
            )}

            {item && (
              <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-[#7ee0a8]/30 bg-[#7ee0a8]/[0.07] p-2 sm:mt-3 sm:rounded-xl sm:p-2.5">
                <Image
                  src={item.art}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-14 sm:w-14"
                />
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a9f2c8] sm:text-[10px] sm:tracking-[0.18em]">
                    {t("result.itemFound", { item: loc(item.nameL, lang) })}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/75 sm:text-xs">
                    {loc(item.descL, lang)}
                  </p>
                </div>
              </div>
            )}
            {gear && gearDef && (
              <div
                className={`gear-frame mt-2 flex items-center gap-2.5 rounded-lg bg-[#081410] p-2 sm:mt-3 sm:rounded-xl sm:p-2.5 ${
                  gear.rarity >= 6 ? "gear-r6" : `gear-r${gear.rarity}`
                }`}
              >
                <Image
                  src={gearDef.art}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-14 sm:w-14"
                />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#ffe6a3] sm:text-[10px] sm:tracking-[0.18em]">
                    {t("result.gearFound", { name: loc(gearDef.nameL, lang) })}
                  </p>
                  <p
                    className={`font-condensed text-sm leading-none tracking-wider rarity-t${gear.rarity} sm:text-base`}
                  >
                    {rarityLabel(gear.rarity, lang)} ·{" "}
                    {gearSlotName(gearDef.slot, lang)}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/75 sm:text-xs">
                    {describeGear(gear, lang)}
                  </p>
                </div>
              </div>
            )}
            {hero && (
              <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-[#f2c14e]/30 bg-[#f2c14e]/[0.07] p-2 sm:mt-2.5 sm:rounded-xl sm:p-2.5">
                <Image
                  src={hero.art}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-14 sm:w-14"
                />
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#ffe6a3] sm:text-[10px] sm:tracking-[0.18em]">
                    {t("result.heroUnlocked", { name: loc(hero.nameL, lang) })}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#f4ead2]/75 sm:text-xs">
                    {loc(hero.perkL, lang)}
                  </p>
                </div>
              </div>
            )}
            {nextCh && rewards.chapterFirstClear && (
              <p className="mt-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5 text-[11px] text-[#ffe6a3]/90 sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs">
                {t("result.chapterUnlocked", {
                  name: nextCh.isStory
                    ? `#${nextCh.index} · ${loc(nextCh.titleL, lang)}`
                    : `${t("story.chapterLabel", { n: nextCh.index })} · ${loc(nextCh.titleL, lang)}`,
                })}
              </p>
            )}
          </div>

          <p className="mt-2 text-[10px] text-[#f4ead2]/45 sm:mt-2.5 sm:text-[11px]">
            {t("result.bestLine", {
              best: formatTime(best),
              runs: profile.totalRuns,
              wins: profile.totalWins,
            })}
          </p>
        </div>

        {/* Pinned CTA bar: always visible, no scrolling required */}
        <div className="result-cta flex shrink-0 flex-wrap items-center justify-center gap-1.5 border-t border-white/10 bg-black/50 px-2.5 py-2 sm:gap-2.5 sm:px-5 sm:py-3">
          {showNext ? (
            <>
              <button
                type="button"
                onClick={onNextChapter}
                className="btn-gold-sm"
              >
                <SwordsIcon className="h-4 w-4" />
                {t("result.nextChapter")}
                <ArrowRightIcon className="h-4 w-4" />
              </button>
              <button type="button" onClick={onRetry} className="btn-ghost-sm">
                <RestartIcon className="h-4 w-4" />
                {t("result.replay")}
              </button>
            </>
          ) : (
            <button type="button" onClick={onRetry} className="btn-gold-sm">
              <RestartIcon className="h-4 w-4" />
              {victory ? t("result.replay") : t("result.retry")}
            </button>
          )}
          <button type="button" onClick={onShare} className="btn-ghost-sm">
            {copied ? (
              <CheckIcon className="h-4 w-4 text-[#7ee0a8]" />
            ) : (
              <ShareIcon className="h-4 w-4" />
            )}
            {copied ? t("result.copied") : t("result.share")}
          </button>
          <button type="button" onClick={onHome} className="btn-link">
            {t("result.home")}
          </button>
        </div>
      </div>
    </section>
  );
}
