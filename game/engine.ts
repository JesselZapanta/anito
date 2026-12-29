import { Sfx, type SoundName } from "./audio";
import type { MusicScene } from "./music";
import {
  BOSS_DOWN,
  BOSS_INTROS,
  BOSS_VOICE,
  CHAPTERS,
  CHARACTERS,
  ENEMIES,
  HERO_VOICE,
  INTRO_BANNER,
  MAPS,
  PASSIVES,
  PASSIVE_ORDER,
  REVIVE_BANNER,
  TAU,
  WEAPONS,
  WEAPON_ORDER,
  WORLD,
  isBossEnemy,
  loc,
  xpForLevel,
  type WaveEvent,
} from "./content";
import type {
  BossId,
  CharacterId,
  EnemyId,
  EngineCallbacks,
  GameMode,
  HeroBonuses,
  HeroVoiceKey,
  HudState,
  ItemId,
  Language,
  MapId,
  PassiveId,
  Phase,
  RunConfig,
  RunResult,
  UpgradeChoice,
  UpgradeId,
  WeaponId,
  WeaponLevelStats,
} from "./types";

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function rgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

const MAX_ENEMIES = 220;
const MAX_PARTICLES = 700;
const MAX_TEXTS = 90;
const ENDLESS_CYCLE = 140;

// Measured neural clip lengths (seconds) so following lines never cut a clip off.
const BOSS_TAUNT_SECONDS: Record<BossId, Record<Language, number>> = {
  kapre: { en: 2.9, tl: 4.3 },
  haring_tikbalang: { en: 4.6, tl: 5.3 },
};
const BOSS_DEATH_SECONDS: Record<BossId, Record<Language, number>> = {
  kapre: { en: 4.2, tl: 4.9 },
  haring_tikbalang: { en: 4.0, tl: 3.9 },
};
const VICTORY_BEAT_SECONDS = 2.1;

// Distinct signature-cast flourish per hero.
const CAST_SFX: Record<CharacterId, SoundName> = {
  babaylan: "castBabaylan",
  bagani: "castBagani",
  albularyo: "castAlbularyo",
  mandaragat: "castMandaragat",
  paraluman: "castParaluman",
};

const TORCHES: { x: number; y: number }[] = [
  { x: 70, y: 70 },
  { x: 1200, y: 54 },
  { x: 2330, y: 70 },
  { x: 56, y: 900 },
  { x: 2344, y: 900 },
  { x: 70, y: 1730 },
  { x: 1200, y: 1746 },
  { x: 2330, y: 1730 },
];

/* ------------------------------------------------------------------ */
/*  INTERNAL ENTITY TYPES                                              */
/* ------------------------------------------------------------------ */

interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpNext: number;
  facing: number;
  anim: number;
  moving: number;
  invuln: number;
  cast: number;
  damageMul: number;
  speedMul: number;
  cdMul: number;
  dmgTakenMul: number;
  pickupR: number;
  regen: number;
}

type EnemyState = "walk" | "windup" | "dash" | "charge";

interface Enemy {
  id: number;
  type: EnemyId;
  x: number;
  y: number;
  kx: number;
  ky: number;
  hp: number;
  maxHp: number;
  r: number;
  speed: number;
  dmg: number;
  xp: number;
  flash: number;
  touchCd: number;
  anim: number;
  seed: number;
  dead: boolean;
  state: EnemyState;
  timer: number;
  cd: number;
  cd2: number;
  dashX: number;
  dashY: number;
  cd3: number;
}

interface WeaponInst {
  id: WeaponId;
  level: number;
  cd: number;
  angle: number;
}

interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dmg: number;
  pierce: number;
  life: number;
  r: number;
  angle: number;
  hit: Set<number>;
}

interface EShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  life: number;
  kind: "blood" | "smoke" | "curse" | "thunder";
  anim: number;
}

interface Gem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  xp: number;
  r: number;
  age: number;
  pulled: boolean;
  dead: boolean;
}

interface Wave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  dmg: number;
  knock: number;
  life: number;
  maxLife: number;
  hit: Set<number>;
}

interface Bolt {
  pts: { x: number; y: number }[];
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  glow: boolean;
  drag: number;
}

interface FloatText {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  size: number;
}

interface Banner {
  text: string;
  sub: string;
  life: number;
  max: number;
}

interface Firefly {
  x: number;
  y: number;
  p1: number;
  p2: number;
  s1: number;
  s2: number;
  amp: number;
  blink: number;
}

/* ------------------------------------------------------------------ */
/*  ENGINE                                                             */
/* ------------------------------------------------------------------ */

export class AnitoEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: EngineCallbacks;
  private sfx = new Sfx();

  private raf = 0;
  private lastTs = 0;
  private destroyed = false;

  private w = 0;
  private h = 0;
  private dpr = 1;
  private zoom = 1;
  private bg: HTMLCanvasElement | null = null;
  private vignette: HTMLCanvasElement | null = null;
  private ro: ResizeObserver | null = null;

  private phase: Phase = "title";
  private ambient = 0;

  // Run configuration
  private lang: Language = "en";
  private mode: GameMode = "story";
  private mapId: MapId = "baryo";
  private chapterId?: string;
  private charId: CharacterId = "babaylan";
  private relics = new Set<ItemId>();
  private reviveReady = false;
  private revived = false;
  private xpMul = 1;
  private bonuses: HeroBonuses = {
    damageMul: 1,
    hpBonus: 0,
    speedMul: 1,
    cdMul: 1,
    dmgTakenMul: 1,
    pickupMul: 1,
    xpMul: 1,
    regen: 0,
  };
  private bossesPending = 0;
  private runToken = 0;
  private lastBossType: BossId | null = null;
  private castColor = "#ffd166";
  private castLock = 0;
  private runEvents: WaveEvent[] = [];
  private bgMap: MapId | null = null;

  // Input
  private keys = new Set<string>();
  private joy = { x: 0, y: 0, active: false };

  // Run state
  private time = 0;
  private kills = 0;
  private damageDealt = 0;
  private player: PlayerState;
  private enemies: Enemy[] = [];
  private weapons: WeaponInst[] = [];
  private passiveLevels: Record<PassiveId, number> = {
    tapang: 0,
    bilis: 0,
    buhay: 0,
    alipato: 0,
    galaw: 0,
    balat: 0,
    puso: 0,
  };
  private shots: Shot[] = [];
  private eshots: EShot[] = [];
  private gems: Gem[] = [];
  private waves: Wave[] = [];
  private bolts: Bolt[] = [];
  private particles: Particle[] = [];
  private texts: FloatText[] = [];
  private alibataHits = new Map<number, number>();

  private nextId = 1;
  private cam = { x: WORLD.w / 2, y: WORLD.h / 2 };
  private shake = 0;
  private redFlash = 0;
  private spawnTimer = 0.5;
  private hudTimer = 0;
  private pendingLevelUps = 0;
  private choices: UpgradeChoice[] = [];
  private firedEvents = new Set<number>();
  private bossId: number | null = null;
  private bossEnraged = false;
  private heartCd = 0;
  private footCd = 0;
  private ending: { kind: "victory" | "defeat"; t: number } | null = null;
  private banner: Banner | null = null;
  private fireflies: Firefly[] = [];

  constructor(canvas: HTMLCanvasElement, cb: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D is not supported in this browser.");
    this.ctx = ctx;
    this.cb = cb;

    this.player = this.freshPlayer();
    this.makeFireflies();
    this.buildBackground("baryo");
    this.bgMap = "baryo";

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement ?? canvas);
    this.resize();

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.lastTs = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  /* ---------------------------------------------------------------- */
  /*  PUBLIC API                                                      */
  /* ---------------------------------------------------------------- */

  startRun(config: RunConfig) {
    this.sfx.unlock();
    this.sfx.play("start");
    this.resetRun(config);
    this.phase = "playing";
    this.lastTs = performance.now();
    this.cb.onPhase("playing");
    this.emitHud();
    this.sfx.startAmbience(this.mapId);
    this.sfx.setMusicDuck(false);
    this.sfx.setMusicIntensity(0);
    this.sfx.setMusicScene(this.mapId === "gubat" ? "gubat" : "baryo");
    this.sayHero("start");
  }

  /** Switch the menu soundtrack while on the title/menu screens. */
  setMenuScene(scene: MusicScene) {
    if (this.phase !== "title") return;
    this.sfx.setMusicScene(scene);
  }

  toTitle() {
    this.phase = "title";
    this.ending = null;
    this.lang = "en";
    this.mapId = "baryo";
    this.runToken += 1;
    this.sfx.stopAmbience();
    this.sfx.stopVoice();
    this.sfx.setMusicDuck(false);
    this.sfx.setMusicIntensity(0);
    this.sfx.setMusicScene("menu");
    if (this.bgMap !== "baryo") {
      this.buildBackground("baryo");
      this.bgMap = "baryo";
    }
    this.player = this.freshPlayer();
    this.enemies = [];
    this.shots = [];
    this.eshots = [];
    this.gems = [];
    this.waves = [];
    this.particles = [];
    this.texts = [];
    this.bolts = [];
    this.banner = null;
    this.weapons = [];
    this.cam.x = WORLD.w / 2;
    this.cam.y = WORLD.h / 2;
    this.cb.onPhase("title");
  }

  pause() {
    if (this.phase !== "playing" || this.ending) return;
    this.phase = "paused";
    this.sfx.stopAmbience();
    this.sfx.setMusicDuck(true);
    this.sfx.play("back");
    this.cb.onPhase("paused");
  }

  resume() {
    if (this.phase !== "paused") return;
    this.phase = "playing";
    this.lastTs = performance.now();
    this.sfx.startAmbience(this.mapId);
    this.sfx.setMusicDuck(false);
    this.sfx.play("open");
    this.cb.onPhase("playing");
  }

  chooseUpgrade(id: UpgradeId) {
    if (this.phase !== "levelup") return;
    const choice = this.choices.find((c) => c.id === id);
    if (!choice) return;
    this.applyUpgrade(id);
    this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
    this.sfx.play("select");
    if (this.pendingLevelUps > 0) {
      this.choices = this.rollChoices();
      this.cb.onLevelUp(this.choices, this.player.level);
    } else {
      this.choices = [];
      this.phase = "playing";
      this.lastTs = performance.now();
      this.sfx.setMusicDuck(false);
      this.cb.onPhase("playing");
    }
    this.emitHud();
  }

  setMuted(muted: boolean) {
    this.sfx.setMuted(muted);
  }

  unlockAudio() {
    this.sfx.unlock();
  }

  uiSound(name: SoundName) {
    this.sfx.unlock();
    this.sfx.play(name);
  }

  setJoystick(x: number, y: number) {
    this.joy.x = x;
    this.joy.y = y;
    this.joy.active = Math.hypot(x, y) > 0.08;
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("visibilitychange", this.onVisibility);
  }

  /* ---------------------------------------------------------------- */
  /*  SETUP                                                           */
  /* ---------------------------------------------------------------- */

  private freshPlayer(): PlayerState {
    return {
      x: WORLD.w / 2,
      y: WORLD.h / 2,
      vx: 0,
      vy: 0,
      r: 16,
      hp: 100,
      maxHp: 100,
      level: 1,
      xp: 0,
      xpNext: xpForLevel(1),
      facing: 1,
      anim: 0,
      moving: 0,
      invuln: 0,
      cast: 0,
      damageMul: 1,
      speedMul: 1,
      cdMul: 1,
      dmgTakenMul: 1,
      pickupR: 100,
      regen: 0,
    };
  }

  private resetRun(config: RunConfig) {
    this.lang = config.language;
    this.mode = config.mode;
    this.mapId = config.mapId;
    this.chapterId = config.chapterId;
    this.charId = config.characterId;
    this.relics = new Set(config.relics);
    this.reviveReady = this.relics.has("kandila");
    this.revived = false;
    this.bonuses = config.bonuses ?? {
      damageMul: 1,
      hpBonus: 0,
      speedMul: 1,
      cdMul: 1,
      dmgTakenMul: 1,
      pickupMul: 1,
      xpMul: 1,
      regen: 0,
    };
    this.castColor = CHARACTERS[this.charId].castColor;
    this.castLock = 0;
    this.runToken += 1;

    if (this.bgMap !== config.mapId) {
      this.buildBackground(config.mapId);
      this.bgMap = config.mapId;
    }

    this.time = 0;
    this.kills = 0;
    this.damageDealt = 0;
    this.enemies = [];
    this.shots = [];
    this.eshots = [];
    this.gems = [];
    this.waves = [];
    this.bolts = [];
    this.particles = [];
    this.texts = [];
    this.alibataHits.clear();
    this.passiveLevels = {
      tapang: 0,
      bilis: 0,
      buhay: 0,
      alipato: 0,
      galaw: 0,
      balat: 0,
      puso: 0,
    };
    const hero = CHARACTERS[config.characterId];
    this.weapons = [
      { id: hero.startWeapon, level: 1, cd: 0.22, angle: 0 },
    ];
    this.player = this.freshPlayer();
    this.recalcStats();
    this.player.hp = this.player.maxHp;
    this.buildRunTimeline();
    this.bossesPending =
      this.mode === "story"
        ? this.runEvents.filter((e) => e.kind === "boss").length
        : 0;
    this.nextId = 1;
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.shake = 0;
    this.redFlash = 0;
    this.spawnTimer = 0.55;
    this.hudTimer = 0;
    this.pendingLevelUps = 0;
    this.choices = [];
    this.firedEvents.clear();
    this.bossId = null;
    this.bossEnraged = false;
    this.heartCd = 0;
    this.footCd = 0;
    this.ending = null;
    this.banner = {
      text: loc(INTRO_BANNER.textL, this.lang),
      sub: loc(INTRO_BANNER.subL, this.lang),
      life: 2.7,
      max: 2.7,
    };
  }

  private buildRunTimeline() {
    const events: WaveEvent[] = [];
    if (this.mode === "story") {
      const ch = this.chapterId ? CHAPTERS[this.chapterId] : undefined;
      if (ch) {
        for (const e of ch.timeline) {
          events.push({ ...e, enemies: { ...e.enemies } });
        }
      }
    } else {
      const map = MAPS[this.mapId];
      for (let c = 0; c < 10; c++) {
        const scale = 1 + c * 0.22;
        for (const w of map.waves) {
          const enemies: Partial<Record<EnemyId, number>> = {};
          for (const [k, v] of Object.entries(w.enemies)) {
            enemies[k as EnemyId] = Math.max(
              1,
              Math.round((v ?? 0) * scale),
            );
          }
          events.push({
            ...w,
            enemies,
            t: w.t + c * ENDLESS_CYCLE,
          });
        }
      }
      const otherBoss: BossId =
        map.bossId === "kapre" ? "haring_tikbalang" : "kapre";
      const order: BossId[] = [map.bossId, otherBoss];
      for (let k = 0; k < 12; k++) {
        const boss = order[k % 2];
        const intro = BOSS_INTROS[boss];
        events.push({
          t: 90 + k * 100,
          kind: "boss",
          nameL: intro.nameL,
          subL: intro.subL,
          enemies: { [boss]: 1 },
          hpMul: 1 + k * 0.35,
        });
      }
    }
    events.sort((a, b) => a.t - b.t);
    this.runEvents = events;
  }

  private makeFireflies() {
    this.fireflies = [];
    for (let i = 0; i < 46; i++) {
      this.fireflies.push({
        x: rand(90, WORLD.w - 90),
        y: rand(90, WORLD.h - 90),
        p1: rand(0, TAU),
        p2: rand(0, TAU),
        s1: rand(0.4, 1.1),
        s2: rand(0.5, 1.3),
        amp: rand(18, 52),
        blink: rand(0.6, 1.6),
      });
    }
  }

  private buildBackground(mapId: MapId) {
    const forest = mapId === "gubat";
    const th = forest
      ? {
          g0: "#173a45",
          g1: "#0c2730",
          g2: "#071a1f",
          g3: "#030c10",
          blotches: [
            "rgba(22,72,84,0.2)",
            "rgba(8,34,42,0.3)",
            "rgba(46,92,66,0.12)",
            "rgba(58,38,96,0.16)",
            "rgba(18,58,54,0.14)",
          ],
          clear0: "rgba(40,92,78,0.42)",
          clear1: "rgba(22,58,52,0.18)",
          clear2: "rgba(22,58,52,0)",
          patch: "rgba(3,12,13,0.28)",
          grassA: "rgba(62,150,124,0.45)",
          grassB: "rgba(26,92,82,0.5)",
          pebbleA: "rgba(86,120,116,0.45)",
          pebbleB: "rgba(40,66,72,0.55)",
          mandala: "rgba(143,242,224,0.08)",
          outside: "rgba(1,7,9,0.82)",
          fence: "#1b3a33",
          fenceHi: "rgba(110,190,170,0.3)",
          post: "#25473f",
          postHi: "rgba(150,220,200,0.32)",
          inner: "rgba(143,242,224,0.10)",
        }
      : {
          g0: "#12352a",
          g1: "#0c261f",
          g2: "#081b17",
          g3: "#05110f",
          blotches: [
            "rgba(36,88,62,0.16)",
            "rgba(10,42,34,0.28)",
            "rgba(58,92,50,0.10)",
            "rgba(22,62,74,0.16)",
            "rgba(76,64,38,0.10)",
          ],
          clear0: "rgba(64,52,34,0.45)",
          clear1: "rgba(42,38,26,0.18)",
          clear2: "rgba(42,38,26,0)",
          patch: "rgba(8,16,14,0.22)",
          grassA: "rgba(44,104,72,0.5)",
          grassB: "rgba(26,74,58,0.55)",
          pebbleA: "rgba(64,78,72,0.5)",
          pebbleB: "rgba(40,52,48,0.6)",
          mandala: "rgba(242,193,78,0.08)",
          outside: "rgba(2,8,7,0.8)",
          fence: "#1f2e1f",
          fenceHi: "rgba(120,150,96,0.32)",
          post: "#2c3f29",
          postHi: "rgba(160,190,130,0.35)",
          inner: "rgba(242,193,78,0.10)",
        };
    const c = document.createElement("canvas");
    c.width = WORLD.w;
    c.height = WORLD.h;
    const g = c.getContext("2d");
    if (!g) return;

    // Base earth
    let grad = g.createRadialGradient(
      WORLD.w / 2,
      WORLD.h / 2,
      80,
      WORLD.w / 2,
      WORLD.h / 2,
      1450,
    );
    grad.addColorStop(0, th.g0);
    grad.addColorStop(0.45, th.g1);
    grad.addColorStop(0.8, th.g2);
    grad.addColorStop(1, th.g3);
    g.fillStyle = grad;
    g.fillRect(0, 0, WORLD.w, WORLD.h);

    // Mossy tonal blotches
    const blotches = th.blotches;
    for (let i = 0; i < 280; i++) {
      g.fillStyle = blotches[i % blotches.length];
      g.beginPath();
      g.ellipse(
        rand(0, WORLD.w),
        rand(0, WORLD.h),
        rand(30, 160),
        rand(18, 95),
        rand(0, Math.PI),
        0,
        TAU,
      );
      g.fill();
    }

    // Central clearing
    grad = g.createRadialGradient(
      WORLD.w / 2,
      WORLD.h / 2,
      60,
      WORLD.w / 2,
      WORLD.h / 2,
      580,
    );
    grad.addColorStop(0, th.clear0);
    grad.addColorStop(0.7, th.clear1);
    grad.addColorStop(1, th.clear2);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(WORLD.w / 2, WORLD.h / 2, 600, 0, TAU);
    g.fill();

    // Scattered dark patches (worn footpaths)
    g.fillStyle = th.patch;
    for (const [px, py, rx, ry, rot] of [
      [600, 500, 260, 90, -0.4],
      [1750, 420, 240, 80, 0.35],
      [1850, 1320, 280, 95, -0.3],
      [560, 1300, 250, 85, 0.5],
      [1200, 1000, 620, 180, 0],
    ] as const) {
      g.beginPath();
      g.ellipse(px, py, rx, ry, rot, 0, TAU);
      g.fill();
    }

    // Grass tufts
    for (let i = 0; i < 950; i++) {
      const x = rand(34, WORLD.w - 34);
      const y = rand(34, WORLD.h - 34);
      g.strokeStyle = Math.random() < 0.5 ? th.grassA : th.grassB;
      g.lineWidth = rand(1, 1.8);
      const len = rand(4, 9);
      const lean = rand(-4, 4);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * 0.5, y - len * 0.6, x + lean, y - len);
      g.moveTo(x + 3, y);
      g.quadraticCurveTo(
        x + 3 + lean * 0.3,
        y - len * 0.5,
        x + 3 + lean * 0.8,
        y - len * 0.8,
      );
      g.stroke();
    }

    // Pebbles
    for (let i = 0; i < 150; i++) {
      g.fillStyle = Math.random() < 0.5 ? th.pebbleA : th.pebbleB;
      g.beginPath();
      g.ellipse(
        rand(80, WORLD.w - 80),
        rand(80, WORLD.h - 80),
        rand(2, 5.5),
        rand(1.5, 3.5),
        rand(0, Math.PI),
        0,
        TAU,
      );
      g.fill();
    }

    // Central talisman mandala (faint gold etching)
    g.save();
    g.translate(WORLD.w / 2, WORLD.h / 2);
    g.strokeStyle = th.mandala;
    g.fillStyle = th.mandala;
    for (const r of [120, 190, 320, 410]) {
      g.lineWidth = r === 320 ? 2.5 : 1.5;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
    }
    for (let i = 0; i < 24; i++) {
      g.save();
      g.rotate((i * TAU) / 24);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(196, 0);
      g.lineTo(i % 2 === 0 ? 245 : 222, 0);
      g.stroke();
      if (i % 2 === 0) {
        g.beginPath();
        g.arc(265, 0, 4, 0, TAU);
        g.fill();
      }
      g.restore();
    }
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate((i * TAU) / 8 + TAU / 16);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(360, 0, 14, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(360, 0, 5, 0, TAU);
      g.fill();
      g.restore();
    }
    // Center sun-eye
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(0, 0, 46, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 16, 0, TAU);
    g.fill();
    g.restore();

    // Dark outside the arena
    g.save();
    g.beginPath();
    g.rect(0, 0, WORLD.w, WORLD.h);
    g.rect(
      WORLD.pad,
      WORLD.pad,
      WORLD.w - WORLD.pad * 2,
      WORLD.h - WORLD.pad * 2,
    );
    g.fillStyle = th.outside;
    g.fill("evenodd");
    g.restore();

    // Fence / treeline border
    g.strokeStyle = th.fence;
    g.lineWidth = 16;
    g.strokeRect(
      WORLD.pad,
      WORLD.pad,
      WORLD.w - WORLD.pad * 2,
      WORLD.h - WORLD.pad * 2,
    );
    g.strokeStyle = th.fenceHi;
    g.lineWidth = 3;
    g.strokeRect(
      WORLD.pad - 5,
      WORLD.pad - 5,
      WORLD.w - WORLD.pad * 2 + 10,
      WORLD.h - WORLD.pad * 2 + 10,
    );
    const post = (x: number, y: number) => {
      g.fillStyle = th.post;
      rr(g, x - 10, y - 10, 20, 20, 5);
      g.fill();
      g.fillStyle = th.postHi;
      g.beginPath();
      g.arc(x - 3, y - 3, 4, 0, TAU);
      g.fill();
    };
    for (let x = WORLD.pad; x <= WORLD.w - WORLD.pad + 1; x += 96) {
      post(x, WORLD.pad);
      post(x, WORLD.h - WORLD.pad);
    }
    for (let y = WORLD.pad + 96; y <= WORLD.h - WORLD.pad - 1; y += 96) {
      post(WORLD.pad, y);
      post(WORLD.w - WORLD.pad, y);
    }
    g.strokeStyle = th.inner;
    g.lineWidth = 2;
    g.strokeRect(
      WORLD.pad + 18,
      WORLD.pad + 18,
      WORLD.w - WORLD.pad * 2 - 36,
      WORLD.h - WORLD.pad * 2 - 36,
    );

    if (forest) {
      // Gnarled root arcs creeping in from the forest edge
      g.lineCap = "round";
      for (let i = 0; i < 14; i++) {
        const side = i % 4;
        let sx = 0;
        let sy = 0;
        let cx1 = 0;
        let cy1 = 0;
        let cx2 = 0;
        let cy2 = 0;
        let ex = 0;
        let ey = 0;
        if (side === 0) {
          sx = rand(200, WORLD.w - 200);
          sy = WORLD.pad + 8;
          ex = sx + rand(-150, 150);
          ey = sy + rand(150, 300);
        } else if (side === 1) {
          sx = rand(200, WORLD.w - 200);
          sy = WORLD.h - WORLD.pad - 8;
          ex = sx + rand(-150, 150);
          ey = sy - rand(150, 300);
        } else if (side === 2) {
          sx = WORLD.pad + 8;
          sy = rand(200, WORLD.h - 200);
          ex = sx + rand(150, 300);
          ey = sy + rand(-120, 120);
        } else {
          sx = WORLD.w - WORLD.pad - 8;
          sy = rand(200, WORLD.h - 200);
          ex = sx - rand(150, 300);
          ey = sy + rand(-120, 120);
        }
        cx1 = (sx + ex) / 2 + rand(-90, 90);
        cy1 = (sy + ey) / 2 + rand(-70, 70);
        cx2 = ex + rand(-50, 50);
        cy2 = ey + rand(-40, 40);
        g.strokeStyle = "rgba(8,22,18,0.85)";
        g.lineWidth = rand(20, 34);
        g.beginPath();
        g.moveTo(sx, sy);
        g.bezierCurveTo(cx1, cy1, cx2, cy2, ex, ey);
        g.stroke();
        g.strokeStyle = "rgba(40,86,68,0.35)";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(sx, sy);
        g.bezierCurveTo(cx1, cy1, cx2, cy2, ex, ey);
        g.stroke();
      }
      // Glowing mushrooms
      for (let i = 0; i < 28; i++) {
        const mx = rand(120, WORLD.w - 120);
        const my = rand(120, WORLD.h - 120);
        if (Math.hypot(mx - WORLD.w / 2, my - WORLD.h / 2) < 240) continue;
        const mr = rand(16, 34);
        const glow = g.createRadialGradient(mx, my, 1, mx, my, mr * 2.4);
        glow.addColorStop(0, "rgba(120,240,220,0.28)");
        glow.addColorStop(1, "rgba(120,240,220,0)");
        g.fillStyle = glow;
        g.beginPath();
        g.arc(mx, my, mr * 2.4, 0, TAU);
        g.fill();
        g.fillStyle = "#8fe6d8";
        g.beginPath();
        g.ellipse(mx, my, mr * 0.5, mr * 0.26, 0, 0, TAU);
        g.fill();
        g.fillStyle = "rgba(220,255,248,0.7)";
        g.beginPath();
        g.arc(mx - mr * 0.14, my - mr * 0.08, mr * 0.12, 0, TAU);
        g.fill();
      }
      // Moss patches
      for (let i = 0; i < 40; i++) {
        g.fillStyle =
          i % 2 === 0 ? "rgba(56,124,84,0.16)" : "rgba(20,58,52,0.26)";
        g.beginPath();
        g.ellipse(
          rand(120, WORLD.w - 120),
          rand(120, WORLD.h - 120),
          rand(30, 110),
          rand(16, 60),
          rand(0, Math.PI),
          0,
          TAU,
        );
        g.fill();
      }
    }

    this.bg = c;
  }

  private buildVignette() {
    if (this.w <= 0 || this.h <= 0) return;
    const c = document.createElement("canvas");
    c.width = this.w;
    c.height = this.h;
    const g = c.getContext("2d");
    if (!g) return;
    const r = Math.hypot(this.w, this.h) / 2;
    const grad = g.createRadialGradient(
      this.w / 2,
      this.h / 2,
      r * 0.35,
      this.w / 2,
      this.h / 2,
      r,
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.62, "rgba(0,0,0,0.08)");
    grad.addColorStop(0.85, "rgba(2,8,12,0.48)");
    grad.addColorStop(1, "rgba(1,5,8,0.86)");
    g.fillStyle = grad;
    g.fillRect(0, 0, this.w, this.h);
    this.vignette = c;
  }

  private resize() {
    const parent = this.canvas.parentElement;
    const rect = parent
      ? parent.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(320, Math.floor(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.zoom = clamp(Math.min(w / 1180, h / 740), 0.55, 1.6);
    this.buildVignette();
  }

  /* ---------------------------------------------------------------- */
  /*  INPUT                                                           */
  /* ---------------------------------------------------------------- */

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight" ||
      code === "Space"
    ) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA") e.preventDefault();
    }
    if (e.repeat) return;

    if (code === "KeyP" || code === "Escape") {
      if (this.phase === "playing") this.pause();
      else if (this.phase === "paused") this.resume();
      return;
    }
    if (this.phase === "levelup" && this.choices.length > 0) {
      const idx = ["Digit1", "Digit2", "Digit3"].indexOf(code);
      if (idx >= 0 && this.choices[idx]) {
        this.chooseUpgrade(this.choices[idx].id);
        return;
      }
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onBlur = () => {
    this.keys.clear();
  };

  private onVisibility = () => {
    if (document.hidden && this.phase === "playing") this.pause();
  };

  /* ---------------------------------------------------------------- */
  /*  MAIN LOOP                                                       */
  /* ---------------------------------------------------------------- */

  private loop = (now: number) => {
    if (this.destroyed) return;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1000));
    this.lastTs = now;
    this.ambient += dt;

    if (this.phase === "playing") {
      this.update(dt);
    } else if (this.phase === "title") {
      this.updateTitle();
    }

    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  private updateTitle() {
    // On wide screens shift the view so the babaylan sits beside the title copy
    const off = this.w >= 900 ? (this.w / this.zoom) * 0.15 : 0;
    this.cam.x = WORLD.w / 2 - off + Math.sin(this.ambient * 0.1) * 55;
    this.cam.y = WORLD.h / 2 + Math.cos(this.ambient * 0.08) * 26;
  }

  /* ---------------------------------------------------------------- */
  /*  UPDATE                                                          */
  /* ---------------------------------------------------------------- */

  private update(dt: number) {
    this.shake = Math.max(0, this.shake - dt * 20);
    this.redFlash = Math.max(0, this.redFlash - dt * 2.2);
    this.updateBanner(dt);

    if (this.ending) {
      this.ending.t -= dt;
      this.updateParticles(dt);
      this.updateTexts(dt);
      this.updateBolts(dt);
      if (this.ending.t <= 0) this.finalizeEnding();
      return;
    }

    this.time += dt;
    this.updatePlayer(dt);
    this.updateWeapons(dt);
    this.updateWaves(dt);
    this.updateShots(dt);
    this.updateEnemies(dt);
    this.separateEnemies();
    this.updateDirector(dt);
    this.updateEShots(dt);
    this.updateGems(dt);
    this.updateParticles(dt);
    this.updateTexts(dt);
    this.updateBolts(dt);
    this.updateCamera(dt);

    // Low-health heartbeat (talks to the music's danger layer as well)
    this.heartCd -= dt;
    if (this.player.hp > 0 && this.player.hp / this.player.maxHp < 0.3) {
      if (this.heartCd <= 0) {
        this.sfx.play("heartbeat");
        this.heartCd = 0.85;
      }
    } else if (this.heartCd > 0.15) {
      this.heartCd = 0.15;
    }

    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.08;
      this.emitHud();
    }
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    let ix = 0;
    let iy = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) ix -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) ix += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) iy -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) iy += 1;
    if (this.joy.active) {
      ix = this.joy.x;
      iy = this.joy.y;
    }
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    const sp = 235 * p.speedMul;
    const k = 1 - Math.exp(-dt * 14);
    p.vx = lerp(p.vx, ix * sp, k);
    p.vy = lerp(p.vy, iy * sp, k);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const min = WORLD.pad + p.r + 8;
    p.x = clamp(p.x, min, WORLD.w - min);
    p.y = clamp(p.y, min, WORLD.h - min);
    if (Math.abs(ix) > 0.25) p.facing = ix > 0 ? 1 : -1;
    p.moving = clamp(Math.hypot(p.vx, p.vy) / sp, 0, 1);
    if (p.moving > 0.05) p.anim += dt;
    this.footCd -= dt;
    if (p.moving > 0.35 && this.footCd <= 0) {
      this.sfx.play("step");
      this.footCd = 0.3;
    }
    if (p.invuln > 0) p.invuln -= dt;
    if (p.cast > 0) p.cast = Math.max(0, p.cast - dt);
    if (this.castLock > 0) this.castLock = Math.max(0, this.castLock - dt);
    if (p.regen > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + p.regen * dt);
    }
  }

  /** Signature cast animation + hero-coloured burst whenever a weapon fires */
  private triggerCast() {
    if (this.castLock > 0 || this.ending) return;
    const ch = CHARACTERS[this.charId];
    this.castLock = 0.6;
    this.player.cast = 0.36;
    this.castColor = ch.castColor;
    this.spawnBurst(
      this.player.x,
      this.player.y - 4,
      6,
      [ch.castColor, "#fff6d6"],
      40,
      170,
      0.24,
      0.5,
      1.8,
      3.8,
      true,
    );
    this.sfx.play(CAST_SFX[this.charId]);
  }

  private sayHero(key: HeroVoiceKey) {
    const line = loc(HERO_VOICE[this.charId][key], this.lang);
    this.sfx.voiceHero(this.charId, key, this.lang);
    this.cb.onVoice?.(line, "hero");
  }

  private wStats(w: WeaponInst): WeaponLevelStats {
    return WEAPONS[w.id].levels[w.level - 1];
  }

  private nearestEnemy(
    x: number,
    y: number,
    maxDist = Infinity,
    exclude?: Set<number>,
  ): Enemy | null {
    let best: Enemy | null = null;
    let bestD = maxDist === Infinity ? Infinity : maxDist * maxDist;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (exclude && exclude.has(e.id)) continue;
      const dx = e.x - x;
      const dy = e.y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private updateWeapons(dt: number) {
    const p = this.player;
    for (const w of this.weapons) {
      const s = this.wStats(w);
      if (w.id === "alibata") {
        const speed = s.speed ?? 2.4;
        const radius = s.radius ?? 80;
        const n = s.glyphs ?? 2;
        w.angle += speed * dt;
        this.triggerCast();
        this.sfx.play("alibata");
        const dmg = s.dmg * p.damageMul;
        const hitR = 20;
        for (let k = 0; k < n; k++) {
          const a = w.angle + (k * TAU) / n;
          const gx = p.x + Math.cos(a) * radius;
          const gy = p.y + Math.sin(a) * radius;
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - gx;
            const dy = e.y - gy;
            const rr2 = e.r + hitR;
            if (dx * dx + dy * dy < rr2 * rr2) {
              const last = this.alibataHits.get(e.id) ?? -10;
              if (this.time - last > 0.36) {
                this.alibataHits.set(e.id, this.time);
                this.damageEnemy(e, dmg, "#ffd166", 13);
              }
            }
          }
        }
        if (this.alibataHits.size > 500) {
          for (const [id, t] of this.alibataHits) {
            if (this.time - t > 3) this.alibataHits.delete(id);
          }
        }
        continue;
      }

      w.cd -= dt;
      if (w.cd > 0) continue;

      switch (w.id) {
        case "sibat": {
          const target = this.nearestEnemy(p.x, p.y, 1000);
          if (!target) {
            w.cd = 0.08;
            break;
          }
          const base = Math.atan2(target.y - p.y, target.x - p.x);
          const count = s.count ?? 1;
          const speed = s.speed ?? 800;
          for (let k = 0; k < count; k++) {
            const a =
              base + (k - (count - 1) / 2) * 0.16 + rand(-0.035, 0.035);
            this.shots.push({
              x: p.x + Math.cos(a) * 20,
              y: p.y + Math.sin(a) * 20 - 6,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              dmg: s.dmg * p.damageMul,
              pierce: s.pierce ?? 1,
              life: 1.35,
              r: 9,
              angle: a,
              hit: new Set<number>(),
            });
          }
          w.cd = s.cd * p.cdMul;
          this.sfx.play("sibat");
          this.triggerCast();
          break;
        }
        case "kidlat": {
          const target = this.nearestEnemy(p.x, p.y, 1000);
          if (!target) {
            w.cd = 0.08;
            break;
          }
          const dmg = s.dmg * p.damageMul;
          const pts: { x: number; y: number }[] = [
            { x: p.x, y: p.y - 10 },
          ];
          const hit = new Set<number>([target.id]);
          let cur: Enemy | null = target;
          pts.push({ x: target.x, y: target.y });
          this.damageEnemy(target, dmg, "#a7e8ff", 15);
          const chains = s.chains ?? 0;
          for (let i = 0; i < chains; i++) {
            if (!cur) break;
            const next = this.nearestEnemy(cur.x, cur.y, 265, hit);
            if (!next) break;
            hit.add(next.id);
            pts.push({ x: next.x, y: next.y });
            this.damageEnemy(next, dmg, "#a7e8ff", 15);
            cur = next;
          }
          this.addBolt(pts);
          w.cd = s.cd * p.cdMul;
          this.sfx.play("lightning");
          this.triggerCast();
          break;
        }
        case "apoy": {
          w.cd = s.cd * p.cdMul;
          const radius = (s.radius ?? 85) + 4;
          const dmg = s.dmg * p.damageMul;
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const rr2 = radius + e.r;
            if (dx * dx + dy * dy < rr2 * rr2) {
              this.damageEnemy(e, dmg, "#ffb05c", 13);
            }
          }
          this.sfx.play("apoy");
          const a = rand(0, TAU);
          this.addParticle({
            x: p.x + Math.cos(a) * radius * rand(0.6, 0.95),
            y: p.y + Math.sin(a) * radius * rand(0.6, 0.95),
            vx: rand(-12, 12),
            vy: rand(-42, -16),
            life: rand(0.35, 0.6),
            size: rand(2, 3.6),
            color: pick(["#ff9a3d", "#ffcc66", "#ff6a2a"]),
            glow: true,
            drag: 1,
          });
          this.triggerCast();
          break;
        }
        case "kulintang": {
          const radius = s.radius ?? 150;
          let any = false;
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const rr2 = radius + e.r;
            if (dx * dx + dy * dy < rr2 * rr2) {
              any = true;
              break;
            }
          }
          if (!any) {
            w.cd = 0.12;
            break;
          }
          this.waves.push({
            x: p.x,
            y: p.y,
            r: 12,
            maxR: radius,
            dmg: s.dmg * p.damageMul,
            knock: s.knockback ?? 240,
            life: 0.55,
            maxLife: 0.55,
            hit: new Set<number>(),
          });
          w.cd = s.cd * p.cdMul;
          this.shake = Math.max(this.shake, 3.5);
          this.sfx.play("gong");
          this.triggerCast();
          break;
        }
      }
    }
  }

  private updateWaves(dt: number) {
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.life -= dt;
      const prog = 1 - Math.max(0, w.life) / w.maxLife;
      const e2 = 1 - Math.pow(1 - prog, 3);
      w.r = w.maxR * e2;
      for (const e of this.enemies) {
        if (e.dead || w.hit.has(e.id)) continue;
        const dx = e.x - w.x;
        const dy = e.y - w.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d <= w.r + e.r) {
          w.hit.add(e.id);
          this.damageEnemy(e, w.dmg, "#ffd166", 16);
          const resist =
            isBossEnemy(e.type) || e.type === "nuno" ? 0.3 : 1;
          e.kx += (dx / d) * w.knock * resist;
          e.ky += (dy / d) * w.knock * resist;
        }
      }
      if (w.life <= 0) this.waves.splice(i, 1);
    }
  }

  private updateShots(dt: number) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const sh = this.shots[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.life -= dt;
      let dead =
        sh.life <= 0 ||
        sh.x < 10 ||
        sh.y < 10 ||
        sh.x > WORLD.w - 10 ||
        sh.y > WORLD.h - 10;
      if (!dead) {
        for (const e of this.enemies) {
          if (e.dead || sh.hit.has(e.id)) continue;
          const dx = e.x - sh.x;
          const dy = e.y - sh.y;
          const rr2 = e.r + sh.r;
          if (dx * dx + dy * dy < rr2 * rr2) {
            sh.hit.add(e.id);
            this.damageEnemy(e, sh.dmg, "#ffe9b0", 13);
            this.spawnBurst(
              sh.x,
              sh.y,
              3,
              ["#ffe9b0", "#ffd166"],
              40,
              140,
              0.15,
              0.3,
              1.5,
              2.8,
              true,
            );
            this.sfx.play("hit");
            sh.pierce -= 1;
            if (sh.pierce < 0) {
              dead = true;
              break;
            }
          }
        }
      }
      if (dead) this.shots.splice(i, 1);
    }
  }

  private updateEnemies(dt: number) {
    const p = this.player;
    const list = this.enemies;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      if (e.touchCd > 0) e.touchCd -= dt;
      e.anim += dt;

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d;
      const uy = dy / d;
      let mvx = 0;
      let mvy = 0;

      switch (e.type) {
        case "tiyanak": {
          const wob = Math.sin(e.anim * 4 + e.seed * 9) * 0.45;
          const cs = Math.cos(wob);
          const sn = Math.sin(wob);
          mvx = (ux * cs - uy * sn) * e.speed;
          mvy = (ux * sn + uy * cs) * e.speed;
          break;
        }
        case "duwende": {
          const wob = Math.sin(e.anim * 9 + e.seed * 12) * 1.15;
          const cs = Math.cos(wob);
          const sn = Math.sin(wob);
          mvx = (ux * cs - uy * sn) * e.speed;
          mvy = (ux * sn + uy * cs) * e.speed;
          break;
        }
        case "nuno": {
          mvx = ux * e.speed;
          mvy = uy * e.speed;
          break;
        }
        case "sigbin":
        case "aswang": {
          const dashSpeed = e.type === "aswang" ? 590 : 540;
          const dashTime = e.type === "aswang" ? 0.34 : 0.3;
          const dashRange = e.type === "aswang" ? 330 : 360;
          const restCd = e.type === "aswang" ? 2.2 : 1.8;
          if (e.state === "windup") {
            e.timer -= dt;
            if (e.timer <= 0) {
              e.state = "dash";
              e.timer = dashTime;
              e.dashX = ux;
              e.dashY = uy;
              this.sfx.play("dash");
            }
          } else if (e.state === "dash") {
            e.timer -= dt;
            mvx = e.dashX * dashSpeed;
            mvy = e.dashY * dashSpeed;
            if (e.timer <= 0) {
              e.state = "walk";
              e.cd = restCd;
            }
          } else {
            mvx = ux * e.speed;
            mvy = uy * e.speed;
            e.cd -= dt;
            if (e.cd <= 0 && d < dashRange && !this.ending) {
              e.state = "windup";
              e.timer = e.type === "aswang" ? 0.34 : 0.32;
              this.sfx.creature(e.type);
            }
          }
          break;
        }
        case "mangkukulam": {
          const preferred = 250 + e.seed * 80;
          if (d > preferred + 40) {
            mvx = ux * e.speed;
            mvy = uy * e.speed;
          } else if (d < preferred - 60) {
            mvx = -ux * e.speed;
            mvy = -uy * e.speed;
          } else {
            const dir = e.seed > 0.5 ? 1 : -1;
            mvx = -uy * e.speed * 0.75 * dir;
            mvy = ux * e.speed * 0.75 * dir;
          }
          e.cd -= dt;
          if (e.cd <= 0 && d < 700 && !this.ending) {
            e.cd = rand(2.5, 3.2);
            this.sfx.creature("mangkukulam");
            this.sfx.play("curse");
            const base = Math.atan2(dy, dx);
            for (const off of [-0.22, 0, 0.22]) {
              const a = base + off + rand(-0.04, 0.04);
              this.eshots.push({
                x: e.x + Math.cos(a) * 16,
                y: e.y + Math.sin(a) * 16 - 6,
                vx: Math.cos(a) * 205,
                vy: Math.sin(a) * 205,
                r: 7,
                dmg: e.dmg,
                life: 4.4,
                kind: "curse",
                anim: rand(0, TAU),
              });
            }
          }
          break;
        }
        case "manananggal": {
          const preferred = 245 + e.seed * 70;
          if (d > preferred + 40) {
            mvx = ux * e.speed;
            mvy = uy * e.speed;
          } else if (d < preferred - 60) {
            mvx = -ux * e.speed;
            mvy = -uy * e.speed;
          } else {
            const dir = e.seed > 0.5 ? 1 : -1;
            mvx = -uy * e.speed * 0.8 * dir;
            mvy = ux * e.speed * 0.8 * dir;
          }
          e.cd -= dt;
          if (e.cd <= 0 && d < 680 && !this.ending) {
            e.cd = rand(2.2, 3.0);
            this.sfx.creature("manananggal");
            this.sfx.play("blood");
            const tx = p.x + p.vx * 0.25;
            const ty = p.y + p.vy * 0.25;
            const aim = Math.atan2(ty - e.y, tx - e.x) + rand(-0.07, 0.07);
            this.eshots.push({
              x: e.x + Math.cos(aim) * 14,
              y: e.y + Math.sin(aim) * 14 - 8,
              vx: Math.cos(aim) * 230,
              vy: Math.sin(aim) * 230,
              r: 7,
              dmg: e.dmg,
              life: 4,
              kind: "blood",
              anim: 0,
            });
          }
          break;
        }
        case "tikbalang": {
          if (e.state === "windup") {
            e.timer -= dt;
            if (e.timer <= 0) {
              e.state = "charge";
              e.timer = 0.52;
            }
          } else if (e.state === "charge") {
            e.timer -= dt;
            mvx = e.dashX * 680;
            mvy = e.dashY * 680;
            if (e.timer <= 0) {
              e.state = "walk";
              e.cd = 2.7;
            }
          } else {
            mvx = ux * e.speed;
            mvy = uy * e.speed;
            e.cd -= dt;
            if (e.cd <= 0 && d < 440 && !this.ending) {
              e.state = "windup";
              e.timer = 0.72;
              e.dashX = ux;
              e.dashY = uy;
              this.sfx.creature("tikbalang");
              this.sfx.play("charge");
            }
          }
          break;
        }
        case "kapre": {
          mvx = ux * e.speed;
          mvy = uy * e.speed;
          if (!this.ending) {
            e.cd -= dt;
            if (e.cd <= 0) {
              this.sfx.creature("kapre");
              if (e.cd2 === 0) {
                // Summon tiyanaks
                if (list.length < 235) {
                  for (let k = 0; k < 5; k++) {
                    const a = rand(0, TAU);
                    const rr2 = rand(78, 130);
                    this.spawnEnemy(
                      "tiyanak",
                      e.x + Math.cos(a) * rr2,
                      e.y + Math.sin(a) * rr2,
                    );
                  }
                }
                e.cd2 = 1;
                e.cd = 5.4;
                this.spawnBurst(
                  e.x,
                  e.y + 10,
                  14,
                  ["#574a38", "#3d3427", "#6d604b"],
                  30,
                  150,
                  0.4,
                  0.8,
                  3,
                  7,
                  false,
                );
                this.sfx.play("summon");
                this.sfx.play("swarm");
              } else {
                // Radial smoke burst
                const n = e.hp < e.maxHp * 0.5 ? 12 : 9;
                const base = Math.atan2(dy, dx);
                for (let k = 0; k < n; k++) {
                  const a = base + (k * TAU) / n + e.anim * 0.5;
                  this.eshots.push({
                    x: e.x + Math.cos(a) * 48,
                    y: e.y + Math.sin(a) * 48,
                    vx: Math.cos(a) * 250,
                    vy: Math.sin(a) * 250,
                    r: 9,
                    dmg: 12,
                    life: 4.5,
                    kind: "smoke",
                    anim: rand(0, TAU),
                  });
                }
                e.cd2 = 0;
                e.cd = 4.6;
                this.sfx.play("smoke");
                this.sfx.play("swarm");
              }
            }
          }
          // Ambient smoke puffs
          if (Math.random() < dt * 7) {
            this.addParticle({
              x: e.x + rand(-26, 26),
              y: e.y - rand(10, 52),
              vx: rand(-16, 16),
              vy: rand(-42, -18),
              life: rand(0.7, 1.3),
              size: rand(4, 8),
              color: pick(["#4b4234", "#3a3329", "#5b5040"]),
              glow: false,
              drag: 0.6,
            });
          }
          break;
        }
        case "haring_tikbalang": {
          if (e.state === "windup") {
            e.timer -= dt;
            if (e.timer <= 0) {
              e.state = "charge";
              e.timer = 0.55;
              this.sfx.play("dash");
            }
          } else if (e.state === "charge") {
            e.timer -= dt;
            mvx = e.dashX * 760;
            mvy = e.dashY * 760;
            if (e.timer <= 0) {
              e.state = "walk";
              e.cd3 = 4.8;
            }
          } else {
            mvx = ux * e.speed;
            mvy = uy * e.speed;
            if (!this.ending) {
              e.cd3 -= dt;
              e.cd -= dt;
              if (e.cd3 <= 0 && d < 580) {
                e.state = "windup";
                e.timer = 0.62;
                e.dashX = ux;
                e.dashY = uy;
                e.cd3 = 99;
                this.sfx.creature("haring_tikbalang");
                this.sfx.play("charge");
              }
              if (e.cd <= 0) {
                this.sfx.creature("haring_tikbalang");
                if (e.cd2 === 0) {
                  // Summon aswang
                  if (list.length < 235) {
                    for (let k = 0; k < 4; k++) {
                      const a = rand(0, TAU);
                      const rr2 = rand(84, 136);
                      this.spawnEnemy(
                        this.mapId === "gubat" ? "aswang" : "tiyanak",
                        e.x + Math.cos(a) * rr2,
                        e.y + Math.sin(a) * rr2,
                      );
                    }
                  }
                  e.cd2 = 1;
                  e.cd = 5.4;
                  this.sfx.play("summon");
                  this.sfx.play("swarm");
                } else {
                  const n = e.hp < e.maxHp * 0.5 ? 13 : 10;
                  const base = Math.atan2(dy, dx);
                  for (let k = 0; k < n; k++) {
                    const a = base + (k * TAU) / n + e.anim * 0.4;
                    this.eshots.push({
                      x: e.x + Math.cos(a) * 50,
                      y: e.y + Math.sin(a) * 50,
                      vx: Math.cos(a) * 265,
                      vy: Math.sin(a) * 265,
                      r: 9,
                      dmg: 12,
                      life: 4.6,
                      kind: "thunder",
                      anim: rand(0, TAU),
                    });
                  }
                  e.cd2 = 0;
                  e.cd = 4.6;
                  this.sfx.play("thunder");
                  this.sfx.play("swarm");
                }
              }
            }
            if (Math.random() < dt * 5) {
              this.addParticle({
                x: e.x + rand(-34, 34),
                y: e.y + rand(-40, 20),
                vx: rand(-24, 24),
                vy: rand(-50, -20),
                life: rand(0.25, 0.5),
                size: rand(2, 4),
                color: pick(["#ffe6a3", "#ffd166", "#fff6d6"]),
                glow: true,
                drag: 1,
              });
            }
          }
          break;
        }
      }

      e.x += (mvx + e.kx) * dt;
      e.y += (mvy + e.ky) * dt;
      const kd = Math.exp(-dt * 6);
      e.kx *= kd;
      e.ky *= kd;
      const min = WORLD.pad + e.r + 6;
      e.x = clamp(e.x, min, WORLD.w - min);
      e.y = clamp(e.y, min, WORLD.h - min);

      if (!this.ending && e.touchCd <= 0) {
        const cdx = e.x - p.x;
        const cdy = e.y - p.y;
        const rr2 = e.r + p.r * 0.72;
        if (cdx * cdx + cdy * cdy < rr2 * rr2) {
          const bonus =
            (e.type === "tikbalang" || e.type === "haring_tikbalang") &&
            e.state === "charge"
              ? 5
              : 0;
          this.damagePlayer(e.dmg + bonus);
          e.touchCd = 0.8;
        }
      }
    }
    if (this.enemies.some((e) => e.dead)) {
      this.enemies = this.enemies.filter((e) => !e.dead);
    }
  }

  private separateEnemies() {
    const list = this.enemies;
    const n = list.length;
    const skip = (e: Enemy) => {
      if (e.dead || isBossEnemy(e.type)) return true;
      if (e.type === "manananggal" || e.type === "mangkukulam") return true;
      if (
        (e.type === "sigbin" || e.type === "aswang") &&
        (e.state === "dash" || e.state === "windup")
      ) {
        return true;
      }
      if (
        e.type === "tikbalang" &&
        (e.state === "charge" || e.state === "windup")
      ) {
        return true;
      }
      return false;
    };
    for (let i = 0; i < n; i++) {
      const a = list[i];
      if (skip(a)) continue;
      for (let j = i + 1; j < n; j++) {
        const b = list[j];
        if (skip(b)) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minD = a.r + b.r - 3;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.0001 && d2 < minD * minD) {
          const d = Math.sqrt(d2);
          const push = ((minD - d) / d) * 0.5;
          const px = dx * push;
          const py = dy * push;
          a.x -= px;
          a.y -= py;
          b.x += px;
          b.y += py;
        }
      }
    }
  }

  private updateEShots(dt: number) {
    const p = this.player;
    for (let i = this.eshots.length - 1; i >= 0; i--) {
      const s = this.eshots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      s.anim += dt;
      let dead =
        s.life <= 0 ||
        s.x < 12 ||
        s.y < 12 ||
        s.x > WORLD.w - 12 ||
        s.y > WORLD.h - 12;
      if (!dead && !this.ending) {
        const dx = s.x - p.x;
        const dy = s.y - p.y;
        const rr2 = s.r + p.r * 0.7;
        if (dx * dx + dy * dy < rr2 * rr2) {
          this.damagePlayer(s.dmg);
          const hitColors: Record<EShot["kind"], string[]> = {
            blood: ["#ff4d6d", "#b91c4b"],
            smoke: ["#6d604b", "#8a7a5e"],
            curse: ["#8dff9a", "#2fc25a"],
            thunder: ["#ffe6a3", "#ffd166"],
          };
          this.spawnBurst(
            s.x,
            s.y,
            5,
            hitColors[s.kind],
            40,
            150,
            0.2,
            0.4,
            2,
            4,
            true,
          );
          dead = true;
        }
      }
      if (dead) this.eshots.splice(i, 1);
    }
  }

  private updateGems(dt: number) {
    const p = this.player;
    const magnet2 = p.pickupR * p.pickupR;
    for (let i = this.gems.length - 1; i >= 0; i--) {
      const g = this.gems[i];
      g.age += dt;
      const dx = p.x - g.x;
      const dy = p.y - g.y;
      const d2 = dx * dx + dy * dy;
      if (!g.pulled && d2 < magnet2) g.pulled = true;
      if (g.pulled) {
        const d = Math.sqrt(d2) || 1;
        const sp = Math.min(680, 300 + g.age * 320);
        g.vx = (dx / d) * sp;
        g.vy = (dy / d) * sp;
      } else if (g.age > 0.8) {
        // Unclaimed embers slowly drift home so no XP is ever lost forever
        const d = Math.sqrt(d2) || 1;
        const drift = Math.min(170, 60 + (g.age - 0.8) * 26);
        const k = 1 - Math.exp(-dt * 3);
        g.vx = lerp(g.vx, (dx / d) * drift, k);
        g.vy = lerp(g.vy, (dy / d) * drift, k);
      } else {
        const k = Math.exp(-dt * 5);
        g.vx *= k;
        g.vy *= k;
      }
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.pulled && d2 < (p.r + 12) * (p.r + 12)) {
        g.dead = true;
        this.addXp(g.xp);
        this.sfx.gemPickup();
        this.addParticle({
          x: g.x,
          y: g.y - 4,
          vx: rand(-20, 20),
          vy: rand(-50, -20),
          life: 0.3,
          size: 2.4,
          color: "#ffd166",
          glow: true,
          drag: 2,
        });
      }
      if (g.dead) this.gems.splice(i, 1);
    }
  }

  private updateParticles(dt: number) {
    for (const q of this.particles) {
      q.life -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const k = Math.exp(-q.drag * dt);
      q.vx *= k;
      q.vy *= k;
    }
    if (this.particles.length > 0) {
      let w = 0;
      for (let i = 0; i < this.particles.length; i++) {
        if (this.particles[i].life > 0) this.particles[w++] = this.particles[i];
      }
      this.particles.length = w;
    }
  }

  private updateTexts(dt: number) {
    for (const t of this.texts) {
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy *= Math.exp(-dt * 2.2);
    }
    if (this.texts.length > 0) {
      let w = 0;
      for (let i = 0; i < this.texts.length; i++) {
        if (this.texts[i].life > 0) this.texts[w++] = this.texts[i];
      }
      this.texts.length = w;
    }
  }

  private updateBolts(dt: number) {
    for (const b of this.bolts) b.life -= dt;
    if (this.bolts.length > 0) {
      let w = 0;
      for (let i = 0; i < this.bolts.length; i++) {
        if (this.bolts[i].life > 0) this.bolts[w++] = this.bolts[i];
      }
      this.bolts.length = w;
    }
  }

  private updateBanner(dt: number) {
    if (!this.banner) return;
    this.banner.life -= dt;
    if (this.banner.life <= 0) this.banner = null;
  }

  private updateCamera(dt: number) {
    const halfW = this.w / (2 * this.zoom);
    const halfH = this.h / (2 * this.zoom);
    let tx = this.player.x;
    let ty = this.player.y;
    tx = halfW * 2 >= WORLD.w ? WORLD.w / 2 : clamp(tx, halfW, WORLD.w - halfW);
    ty = halfH * 2 >= WORLD.h ? WORLD.h / 2 : clamp(ty, halfH, WORLD.h - halfH);
    const k = 1 - Math.exp(-dt * 6);
    this.cam.x = lerp(this.cam.x, tx, k);
    this.cam.y = lerp(this.cam.y, ty, k);
  }

  /* ---------------------------------------------------------------- */
  /*  DIRECTOR                                                        */
  /* ---------------------------------------------------------------- */

  private updateDirector(dt: number) {
    if (this.ending) return;

    for (let i = 0; i < this.runEvents.length; i++) {
      if (this.firedEvents.has(i)) continue;
      if (this.time >= this.runEvents[i].t) {
        this.firedEvents.add(i);
        this.runEvent(this.runEvents[i]);
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    if (this.enemies.length >= MAX_ENEMIES) {
      this.spawnTimer = 0.25;
      return;
    }
    const bossAlive = this.bossId !== null;
    const interval =
      Math.max(0.22, 0.85 - this.time * 0.0026) * (bossAlive ? 1.5 : 1);
    this.spawnTimer = interval * rand(0.8, 1.2);
    const batch = 1 + Math.min(2, Math.floor(this.time / 70));
    for (let k = 0; k < batch; k++) {
      if (this.enemies.length >= MAX_ENEMIES) break;
      const type = this.rollEnemyType();
      const pos = this.spawnRingPos(rand(0, TAU));
      this.spawnEnemy(type, pos.x, pos.y);
    }
  }

  private rollEnemyType(): EnemyId {
    const t = this.time;
    const weights: [EnemyId, number][] = [];
    if (this.mapId === "baryo") {
      weights.push(["tiyanak", 10]);
      if (t >= 16) weights.push(["sigbin", Math.min(7, 2 + t * 0.03)]);
      if (t >= 45) {
        weights.push(["manananggal", Math.min(4.5, 1 + (t - 45) * 0.025)]);
      }
      if (t >= 75) {
        weights.push(["tikbalang", Math.min(2.4, 0.8 + (t - 75) * 0.012)]);
      }
    } else {
      weights.push(["duwende", 10]);
      if (t >= 14) weights.push(["aswang", Math.min(7, 2 + t * 0.03)]);
      if (t >= 36) {
        weights.push(["mangkukulam", Math.min(4.2, 1 + (t - 36) * 0.025)]);
      }
      if (t >= 58) weights.push(["nuno", Math.min(3.4, 0.8 + (t - 58) * 0.015)]);
      if (t >= 95) {
        weights.push(["tikbalang", Math.min(1.8, 0.6 + (t - 95) * 0.01)]);
      }
    }
    let total = 0;
    for (const [, w] of weights) total += w;
    let r = Math.random() * total;
    for (const [type, w] of weights) {
      r -= w;
      if (r <= 0) return type;
    }
    return weights[0][0];
  }

  private spawnRingPos(angle: number): { x: number; y: number } {
    const R = 0.5 * Math.hypot(this.w / this.zoom, this.h / this.zoom) + 70;
    const p = this.player;
    for (let tries = 0; tries < 3; tries++) {
      const a = angle + (tries * Math.PI) / 2;
      let x = p.x + Math.cos(a) * R;
      let y = p.y + Math.sin(a) * R;
      x = clamp(x, WORLD.pad + 40, WORLD.w - WORLD.pad - 40);
      y = clamp(y, WORLD.pad + 40, WORLD.h - WORLD.pad - 40);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d > Math.min(320, R * 0.55)) return { x, y };
    }
    // Farthest arena corner
    const corners = [
      { x: WORLD.pad + 50, y: WORLD.pad + 50 },
      { x: WORLD.w - WORLD.pad - 50, y: WORLD.pad + 50 },
      { x: WORLD.pad + 50, y: WORLD.h - WORLD.pad - 50 },
      { x: WORLD.w - WORLD.pad - 50, y: WORLD.h - WORLD.pad - 50 },
    ];
    let best = corners[0];
    let bestD = -1;
    for (const c of corners) {
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d > bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  private spawnEnemy(
    type: EnemyId,
    x: number,
    y: number,
    hpMul = 1,
  ): Enemy {
    const def = ENEMIES[type];
    const isBoss = isBossEnemy(type);
    const scale = isBoss ? hpMul : 1 + this.time * 0.005;
    const hp = Math.round(def.hp * scale);
    const e: Enemy = {
      id: this.nextId++,
      type,
      x: clamp(x, WORLD.pad + def.r + 8, WORLD.w - WORLD.pad - def.r - 8),
      y: clamp(y, WORLD.pad + def.r + 8, WORLD.h - WORLD.pad - def.r - 8),
      kx: 0,
      ky: 0,
      hp,
      maxHp: hp,
      r: def.r,
      speed: def.speed,
      dmg: isBoss
        ? def.dmg
        : Math.round(def.dmg * (1 + this.time * 0.0015)),
      xp: def.xp,
      flash: 0,
      touchCd: 0,
      anim: Math.random() * 10,
      seed: Math.random(),
      dead: false,
      state: "walk",
      timer: 0,
      cd:
        type === "manananggal"
          ? rand(1.2, 2.4)
          : type === "sigbin"
            ? rand(0.5, 1.5)
            : type === "tikbalang" || type === "aswang"
              ? rand(0.9, 1.8)
              : type === "mangkukulam"
                ? rand(1.4, 2.4)
                : type === "kapre" || type === "haring_tikbalang"
                  ? 2.5
                  : 0,
      cd2: isBoss ? 1 : 0,
      cd3: type === "haring_tikbalang" ? 3.2 : 0,
      dashX: 0,
      dashY: 0,
    };
    this.enemies.push(e);
    if (isBoss) {
      this.bossId = e.id;
    } else if (Math.random() < 0.14) {
      this.sfx.creature(type);
    }
    return e;
  }

  private runEvent(ev: WaveEvent) {
    this.banner = {
      text: loc(ev.nameL, this.lang),
      sub: loc(ev.subL, this.lang),
      life: 3.0,
      max: 3.0,
    };

    if (ev.kind === "boss") {
      const bossType =
        (Object.keys(ev.enemies) as EnemyId[]).find(isBossEnemy) ??
        MAPS[this.mapId].bossId;
      const pos = this.spawnRingPos(rand(0, TAU));
      this.spawnEnemy(bossType, pos.x, pos.y, ev.hpMul ?? 1);
      this.shake = 16;
      this.sfx.play("boss");
      this.sfx.creature(bossType);
      if (bossType === "haring_tikbalang") this.sfx.play("thunder");
      this.sfx.setMusicScene("boss");
      const bossId = bossType as BossId;
      const introLine = loc(BOSS_VOICE[bossId].intro, this.lang);
      this.sfx.voiceBoss(bossId, "intro", this.lang);
      this.cb.onVoice?.(introLine, "boss");
      const token = this.runToken;
      const tauntMs = Math.round(
        (BOSS_TAUNT_SECONDS[bossId][this.lang] + 0.25) * 1000,
      );
      // Let the boss finish its taunt, then the hero answers with a battle cry.
      window.setTimeout(() => {
        if (
          this.runToken === token &&
          (this.phase === "playing" || this.phase === "levelup") &&
          this.bossId !== null &&
          !this.ending
        ) {
          this.sayHero("boss");
        }
      }, tauntMs);
      this.spawnBurst(
        pos.x,
        pos.y,
        30,
        ["#ff8a3d", "#6b5a45", "#ffd166"],
        60,
        320,
        0.5,
        1.1,
        3,
        7,
        true,
      );
      return;
    }

    const list: EnemyId[] = [];
    for (const [type, count] of Object.entries(ev.enemies)) {
      const n = count ?? 0;
      for (let i = 0; i < n; i++) list.push(type as EnemyId);
    }
    if (ev.kind === "ring") {
      const n = list.length;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-0.08, 0.08);
        const pos = this.spawnRingPos(a);
        this.spawnEnemy(list[i], pos.x, pos.y);
      }
    } else {
      const base = rand(0, TAU);
      const n = list.length;
      for (let i = 0; i < n; i++) {
        const a = base + (n === 1 ? 0 : lerp(-0.6, 0.6, i / (n - 1)));
        const pos = this.spawnRingPos(a);
        this.spawnEnemy(list[i], pos.x, pos.y);
      }
    }
    this.sfx.play("horn");
    this.sfx.play("swarm");
    this.shake = Math.max(this.shake, 5);
  }

  /* ---------------------------------------------------------------- */
  /*  COMBAT                                                          */
  /* ---------------------------------------------------------------- */

  private damageEnemy(e: Enemy, raw: number, color: string, size: number) {
    if (e.dead) return;
    const dmg = Math.max(1, Math.round(raw));
    e.hp -= dmg;
    e.flash = 0.09;
    this.damageDealt += dmg;
    this.addText(
      e.x + rand(-7, 7),
      e.y - e.r - 4,
      String(dmg),
      color,
      e.type === "kapre" ? 20 : size,
    );
    if (
      e.type === "nuno" ||
      e.type === "kapre" ||
      e.type === "haring_tikbalang"
    ) {
      this.sfx.play("hitArmor");
    }
    if (e.hp <= 0) this.killEnemy(e);
  }

  private dropGems(x: number, y: number, xp: number) {
    const pieces = Math.min(6, Math.max(1, Math.ceil(xp / 2)));
    for (let i = 0; i < pieces; i++) {
      const a = rand(0, TAU);
      const sp = pieces === 1 ? rand(30, 110) : rand(60, 170);
      this.gems.push({
        x: x + rand(-6, 6),
        y: y + rand(-6, 6),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        xp: Math.max(1, Math.round(xp / pieces)),
        r: clamp(5 + xp * 0.25, 5, 9),
        age: rand(0, 2),
        pulled: false,
        dead: false,
      });
    }
  }

  private killEnemy(e: Enemy, drop = true) {
    if (e.dead) return;
    e.dead = true;

    if (isBossEnemy(e.type)) {
      const bossType = e.type as BossId;
      this.lastBossType = bossType;
      this.bossId = null;
      this.bossEnraged = false;
      this.kills += 1;
      this.spawnBurst(
        e.x,
        e.y,
        70,
        ["#ffd166", "#ff8a3d", "#fff0b8", "#6b5a45"],
        80,
        520,
        0.5,
        1.3,
        3,
        9,
        true,
      );
      this.shake = 22;
      this.sfx.play("victory");
      this.sfx.deathCry(bossType);
      if (bossType === "haring_tikbalang") this.sfx.play("thunder");
      const deathLine = loc(BOSS_VOICE[bossType].death, this.lang);
      this.sfx.voiceBoss(bossType, "death", this.lang);
      this.cb.onVoice?.(deathLine, "boss");
      if (this.mode === "story") {
        this.bossesPending = Math.max(0, this.bossesPending - 1);
        if (this.bossesPending <= 0) {
          this.startEnding("victory");
          return;
        }
        // More boss events remain in this chapter
        this.sfx.setMusicScene(this.mapId === "gubat" ? "gubat" : "baryo");
        this.banner = {
          text: loc(BOSS_DOWN.titleL, this.lang),
          sub: loc(BOSS_DOWN.subL, this.lang),
          life: 2.8,
          max: 2.8,
        };
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
        if (drop) this.dropGems(e.x, e.y, e.xp);
        return;
      }
      // Endless: bosses drop a big shower of embers and keep the night going
      this.sfx.setMusicScene(this.mapId === "gubat" ? "gubat" : "baryo");
      this.banner = {
        text: loc(BOSS_DOWN.titleL, this.lang),
        sub: loc(BOSS_DOWN.subL, this.lang),
        life: 2.8,
        max: 2.8,
      };
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
      if (drop) this.dropGems(e.x, e.y, e.xp);
      // little bonus embers
      if (drop) this.dropGems(e.x, e.y, 12);
      return;
    }

    this.kills += 1;
    const colors: Record<EnemyId, string[]> = {
      tiyanak: ["#3fe0c5", "#1e6a64", "#a7fff0"],
      sigbin: ["#ff7a3d", "#7a2f22", "#ffd166"],
      manananggal: ["#c084fc", "#5b2a7a", "#ff4d6d"],
      tikbalang: ["#ffb020", "#6b4f24", "#ffe9b0"],
      kapre: ["#ffd166", "#ff8a3d"],
      duwende: ["#8ff27e", "#2f8a4a", "#d4ffc8"],
      nuno: ["#8fd8ff", "#4a6a78", "#d4f2ff"],
      aswang: ["#ff4d4d", "#7a1c1c", "#ffb3a8"],
      mangkukulam: ["#7dff9b", "#2a5a36", "#d4ffc8"],
      haring_tikbalang: ["#ffd166", "#ff9a2a", "#fff6d6"],
    };
    this.spawnBurst(
      e.x,
      e.y,
      8,
      colors[e.type],
      50,
      210,
      0.25,
      0.55,
      2,
      4.5,
      true,
    );
    this.sfx.play("kill");
    this.sfx.deathCry(e.type);

    if (drop) this.dropGems(e.x, e.y, e.xp);
  }

  private damagePlayer(raw: number) {
    if (this.ending) return;
    const p = this.player;
    if (p.invuln > 0) return;
    const dmg = Math.max(1, Math.round(raw * p.dmgTakenMul));
    p.hp -= dmg;
    p.invuln = 0.65;
    this.redFlash = 1;
    this.shake = Math.max(this.shake, 7);
    this.sfx.play("hurt");
    if (p.hp <= 0) {
      if (this.reviveReady) {
        this.reviveReady = false;
        this.revived = true;
        p.hp = Math.ceil(p.maxHp * 0.5);
        p.invuln = 2.2;
        this.redFlash = 0.6;
        this.shake = 12;
        this.banner = {
          text: loc(REVIVE_BANNER.titleL, this.lang),
          sub: loc(REVIVE_BANNER.subL, this.lang),
          life: 3,
          max: 3,
        };
        for (const e of this.enemies) {
          if (e.dead || isBossEnemy(e.type)) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          e.kx += (dx / d) * 420;
          e.ky += (dy / d) * 420;
        }
        this.eshots = [];
        this.spawnBurst(
          p.x,
          p.y,
          34,
          ["#fff6d6", "#ffd166", "#ffb347"],
          60,
          300,
          0.4,
          1.0,
          2,
          6,
          true,
        );
        this.sfx.play("revive");
        this.emitHud();
        return;
      }
      p.hp = 0;
      this.startEnding("defeat");
    }
  }

  private startEnding(kind: "victory" | "defeat") {
    if (this.ending) return;
    this.ending = { kind, t: kind === "victory" ? VICTORY_BEAT_SECONDS : 1.15 };
    this.sfx.stopAmbience();
    this.sfx.setMusicDuck(false);
    this.sfx.setMusicIntensity(0);
    this.sfx.setMusicScene(kind === "victory" ? "victory" : "defeat");
    if (kind === "victory") {
      // Dawn breaks: everything else dissolves
      for (const e of this.enemies) {
        if (e.dead) continue;
        e.dead = true;
        this.spawnBurst(
          e.x,
          e.y,
          6,
          ["#ffd166", "#fff0b8"],
          40,
          160,
          0.3,
          0.7,
          2,
          4,
          true,
        );
      }
      this.eshots = [];
      this.shots = [];
    } else {
      this.spawnBurst(
        this.player.x,
        this.player.y,
        30,
        ["#ffd166", "#b3261e", "#fff0b8"],
        60,
        280,
        0.4,
        1.0,
        2,
        6,
        true,
      );
      this.sfx.play("gameover");
    }
    this.emitHud();
  }

  private finalizeEnding() {
    const victory = this.ending?.kind === "victory";
    this.ending = null;
    this.choices = [];
    this.sfx.stopAmbience();
    // Wait for the boss's death line to finish before the hero reacts.
    const token = this.runToken;
    const voiceKey: HeroVoiceKey = victory ? "victory" : "defeat";
    const deathSec =
      victory && this.lastBossType
        ? BOSS_DEATH_SECONDS[this.lastBossType][this.lang]
        : 0;
    const voiceDelayMs = victory
      ? Math.max(400, deathSec * 1000 - VICTORY_BEAT_SECONDS * 1000 + 300)
      : 300;
    window.setTimeout(() => {
      if (
        this.runToken === token &&
        (this.phase === "victory" || this.phase === "gameover")
      ) {
        this.sayHero(voiceKey);
      }
    }, voiceDelayMs);
    const result: RunResult = {
      victory,
      mode: this.mode,
      mapId: this.mapId,
      characterId: this.charId,
      chapterId: this.chapterId,
      time: this.time,
      level: this.player.level,
      kills: this.kills,
      damageDealt: Math.round(this.damageDealt),
      weapons: this.weapons.map((w) => ({ id: w.id, level: w.level })),
      revived: this.revived,
    };
    this.phase = victory ? "victory" : "gameover";
    this.emitHud();
    this.cb.onResult(result);
    this.cb.onPhase(this.phase);
  }

  /* ---------------------------------------------------------------- */
  /*  PROGRESSION                                                     */
  /* ---------------------------------------------------------------- */

  private addXp(amount: number) {
    const p = this.player;
    p.xp += amount * this.xpMul;
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level += 1;
      p.xpNext = xpForLevel(p.level);
      this.pendingLevelUps += 1;
    }
    if (this.pendingLevelUps > 0 && this.phase === "playing" && !this.ending) {
      this.openLevelUp();
    }
  }

  private openLevelUp() {
    if (this.pendingLevelUps <= 0) return;
    this.phase = "levelup";
    this.choices = this.rollChoices();
    this.sfx.play("levelup");
    this.sfx.setMusicDuck(true);
    if (this.player.level % 2 === 0) this.sayHero("levelup");
    this.cb.onPhase("levelup");
    this.cb.onLevelUp(this.choices, this.player.level);
  }

  private rollChoices(): UpgradeChoice[] {
    const owned = new Map<WeaponId, number>();
    for (const w of this.weapons) owned.set(w.id, w.level);

    const cands: { id: UpgradeId; weight: number }[] = [];
    for (const id of WEAPON_ORDER) {
      const lvl = owned.get(id) ?? 0;
      const def = WEAPONS[id];
      if (lvl === 0) {
        if (this.weapons.length < 5) cands.push({ id, weight: 1.0 });
      } else if (lvl < def.maxLevel) {
        cands.push({ id, weight: 1.35 });
      }
    }
    for (const id of PASSIVE_ORDER) {
      if (this.passiveLevels[id] < PASSIVES[id].maxLevel) {
        cands.push({ id, weight: 1.0 });
      }
    }

    const picks: UpgradeId[] = [];
    while (picks.length < 3 && cands.length > 0) {
      let total = 0;
      for (const c of cands) total += c.weight;
      let r = Math.random() * total;
      let idx = 0;
      for (; idx < cands.length; idx++) {
        r -= cands[idx].weight;
        if (r <= 0) break;
      }
      if (idx >= cands.length) idx = cands.length - 1;
      picks.push(cands[idx].id);
      cands.splice(idx, 1);
    }
    return picks.map((id) => this.describeChoice(id));
  }

  private currentLevelOf(id: UpgradeId): number {
    if (id in WEAPONS) {
      return this.weapons.find((w) => w.id === id)?.level ?? 0;
    }
    return this.passiveLevels[id as PassiveId];
  }

  private describeChoice(id: UpgradeId): UpgradeChoice {
    const current = this.currentLevelOf(id);
    const next = current + 1;
    if (id in WEAPONS) {
      const wid = id as WeaponId;
      const def = WEAPONS[wid];
      return {
        id,
        kind: "weapon",
        name: loc(def.nameL, this.lang),
        tagline: loc(def.taglineL, this.lang),
        desc: def.describe(def.levels[next - 1], this.lang),
        icon: def.icon,
        art: def.art,
        currentLevel: current,
        nextLevel: next,
        maxLevel: def.maxLevel,
        isNew: current === 0,
      };
    }
    const pid = id as PassiveId;
    const def = PASSIVES[pid];
    return {
      id,
      kind: "passive",
      name: loc(def.nameL, this.lang),
      tagline: loc(def.taglineL, this.lang),
      desc: def.describe(next, this.lang),
      icon: def.icon,
      art: def.art,
      currentLevel: current,
      nextLevel: next,
      maxLevel: def.maxLevel,
      isNew: current === 0,
    };
  }

  private applyUpgrade(id: UpgradeId) {
    if (id in WEAPONS) {
      const wid = id as WeaponId;
      const inst = this.weapons.find((w) => w.id === wid);
      if (inst) {
        inst.level = Math.min(WEAPONS[wid].maxLevel, inst.level + 1);
      } else {
        this.weapons.push({
          id: wid,
          level: 1,
          cd: 0.18,
          angle: Math.random() * TAU,
        });
      }
    } else {
      const pid = id as PassiveId;
      this.passiveLevels[pid] = Math.min(
        PASSIVES[pid].maxLevel,
        this.passiveLevels[pid] + 1,
      );
      if (pid === "buhay") {
        this.recalcStats();
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
      }
    }
    this.recalcStats();
  }

  private recalcStats() {
    const p = this.player;
    const pl = this.passiveLevels;
    const ch = CHARACTERS[this.charId];
    const b = this.bonuses;
    const has = (id: ItemId) => this.relics.has(id);
    p.damageMul =
      ch.damageMul *
      b.damageMul *
      (has("anting") ? 1.1 : 1) *
      (1 + 0.15 * pl.tapang);
    p.speedMul =
      ch.speedMul *
      b.speedMul *
      (has("bakya") ? 1.08 : 1) *
      (1 + 0.08 * pl.bilis);
    p.cdMul =
      ch.cdMul * b.cdMul * Math.max(0.5, 1 - 0.1 * pl.galaw);
    p.dmgTakenMul =
      ch.dmgTakenMul *
      b.dmgTakenMul *
      Math.max(0.6, 1 - 0.1 * pl.balat);
    p.maxHp =
      ch.maxHp + b.hpBonus + (has("salakot") ? 20 : 0) + 20 * pl.buhay;
    p.pickupR =
      100 *
      ch.pickupMul *
      b.pickupMul *
      (has("bayong") ? 1.25 : 1) *
      (1 + 0.35 * pl.alipato);
    p.regen =
      ch.regen +
      b.regen +
      (has("puso") ? 0.6 : 0) +
      0.7 * pl.puso;
    this.xpMul = ch.xpMul * b.xpMul * (has("bayong") ? 1.1 : 1);
    if (p.hp > p.maxHp) p.hp = p.maxHp;
  }

  /** Music reacts to the fight: boss present = danger, half HP = enraged, low HP = danger. */
  private updateMusicIntensity() {
    if (this.ending) {
      this.sfx.setMusicIntensity(0);
      return;
    }
    let level: 0 | 1 | 2 = 0;
    let boss: Enemy | null = null;
    if (this.bossId !== null) {
      const b = this.enemies.find((e) => e.id === this.bossId && !e.dead);
      if (b && isBossEnemy(b.type)) boss = b;
    }
    if (boss) {
      level = boss.hp < boss.maxHp * 0.5 ? 2 : 1;
      if (level === 2 && !this.bossEnraged) {
        // Boss enters its enraged phase — the soundtrack shifts up a gear.
        this.bossEnraged = true;
        this.shake = Math.max(this.shake, 12);
        this.sfx.play("thunder");
        this.sfx.creature(boss.type);
      }
    } else if (
      (this.phase === "playing" || this.phase === "levelup") &&
      this.player.hp > 0 &&
      this.player.hp / this.player.maxHp < 0.3
    ) {
      level = 1;
    }
    this.sfx.setMusicIntensity(level);
  }

  private emitHud() {
    this.updateMusicIntensity();
    const p = this.player;
    let boss: HudState["boss"] = null;
    if (this.bossId !== null) {
      const b = this.enemies.find((e) => e.id === this.bossId && !e.dead);
      if (b && isBossEnemy(b.type)) {
        boss = {
          id: b.type as BossId,
          hp: Math.max(0, Math.ceil(b.hp)),
          maxHp: Math.round(b.maxHp),
        };
      }
    }
    this.cb.onHud({
      hp: Math.max(0, Math.ceil(p.hp)),
      maxHp: Math.round(p.maxHp),
      level: p.level,
      xp: Math.max(0, Math.floor(p.xp)),
      xpNext: p.xpNext,
      time: this.time,
      kills: this.kills,
      weapons: this.weapons.map((w) => ({
        id: w.id,
        level: w.level,
      })),
      boss,
      bossesLeft: this.bossesPending,
      reviveReady: this.reviveReady,
      mode: this.mode,
      mapId: this.mapId,
    });
  }

  /* ---------------------------------------------------------------- */
  /*  FX HELPERS                                                      */
  /* ---------------------------------------------------------------- */

  private addText(
    x: number,
    y: number,
    text: string,
    color: string,
    size: number,
  ) {
    if (this.texts.length >= MAX_TEXTS) this.texts.shift();
    this.texts.push({
      x,
      y,
      vy: -48,
      life: 0.62,
      maxLife: 0.62,
      text,
      color,
      size,
    });
  }

  private addParticle(opts: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
    color: string;
    glow: boolean;
    drag: number;
  }) {
    if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
    this.particles.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx,
      vy: opts.vy,
      life: opts.life,
      maxLife: opts.life,
      size: opts.size,
      color: opts.color,
      glow: opts.glow,
      drag: opts.drag,
    });
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    sMin: number,
    sMax: number,
    lifeMin: number,
    lifeMax: number,
    sizeMin: number,
    sizeMax: number,
    glow: boolean,
  ) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU);
      const sp = rand(sMin, sMax);
      this.addParticle({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: rand(lifeMin, lifeMax),
        size: rand(sizeMin, sizeMax),
        color: pick(colors),
        glow,
        drag: rand(2.5, 4.5),
      });
    }
  }

  private addBolt(pts: { x: number; y: number }[]) {
    const path: { x: number; y: number }[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      if (i === 0) path.push({ x: a.x, y: a.y });
      const steps = 5;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const jitter = k === steps ? 0 : rand(-13, 13);
        path.push({
          x: lerp(a.x, b.x, t) + nx * jitter,
          y: lerp(a.y, b.y, t) + ny * jitter,
        });
      }
    }
    this.bolts.push({ pts: path, life: 0.22, maxLife: 0.22 });
  }

  /* ---------------------------------------------------------------- */
  /*  RENDER                                                          */
  /* ---------------------------------------------------------------- */

  private render() {
    const ctx = this.ctx;
    const { w, h, dpr, zoom } = this;
    if (w === 0 || h === 0) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#04100d";
    ctx.fillRect(0, 0, w, h);

    let camX = this.cam.x;
    let camY = this.cam.y;
    if (this.shake > 0) {
      camX += rand(-1, 1) * this.shake;
      camY += rand(-1, 1) * this.shake;
    }
    const halfW = w / (2 * zoom);
    const halfH = h / (2 * zoom);
    const view = {
      l: camX - halfW,
      r: camX + halfW,
      t: camY - halfH,
      b: camY + halfH,
    };

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    if (this.bg) ctx.drawImage(this.bg, 0, 0);
    this.drawAmbient(ctx, view);

    if (this.phase === "title") {
      this.drawMenuScene(ctx);
    } else {
      this.drawWorld(ctx, view);
    }
    ctx.restore();

    if (this.vignette) ctx.drawImage(this.vignette, 0, 0, w, h);

    if (this.redFlash > 0 && this.phase !== "title") {
      ctx.fillStyle = `rgba(170, 20, 18, ${0.3 * this.redFlash})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (this.phase !== "title") this.drawBanner(ctx);
  }

  private drawAmbient(
    ctx: CanvasRenderingContext2D,
    view: { l: number; r: number; t: number; b: number },
  ) {
    // Torch glows
    for (let i = 0; i < TORCHES.length; i++) {
      const t = TORCHES[i];
      if (
        t.x + 200 < view.l ||
        t.x - 200 > view.r ||
        t.y + 200 < view.t ||
        t.y - 200 > view.b
      ) {
        continue;
      }
      const flicker =
        0.84 +
        0.16 * Math.sin(this.ambient * 9 + i * 1.7) +
        0.06 * Math.sin(this.ambient * 23 + i * 3.1);
      const forest = this.mapId === "gubat";
      const glowRGB = forest ? "150,240,225" : "255,176,80";
      const glowRGB2 = forest ? "110,220,210" : "255,140,50";
      const g = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, 175);
      g.addColorStop(0, `rgba(${glowRGB},${0.26 * flicker})`);
      g.addColorStop(0.4, `rgba(${glowRGB2},${0.1 * flicker})`);
      g.addColorStop(1, `rgba(${glowRGB2},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 175, 0, TAU);
      ctx.fill();
      // flame
      ctx.fillStyle = "#1b140c";
      rr(ctx, t.x - 5, t.y - 8, 10, 18, 3);
      ctx.fill();
      ctx.fillStyle = forest
        ? `rgba(130,245,225,${0.85 * flicker})`
        : `rgba(255,170,70,${0.85 * flicker})`;
      ctx.beginPath();
      ctx.ellipse(
        t.x,
        t.y - 14,
        5,
        8 + Math.sin(this.ambient * 11 + i) * 1.5,
        0,
        0,
        TAU,
      );
      ctx.fill();
      ctx.fillStyle = forest
        ? "rgba(230,255,248,0.9)"
        : "rgba(255,236,180,0.9)";
      ctx.beginPath();
      ctx.ellipse(t.x, t.y - 13, 2.2, 4, 0, 0, TAU);
      ctx.fill();
    }

    // Fireflies
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const f of this.fireflies) {
      const x = f.x + Math.sin(this.ambient * f.s1 + f.p1) * f.amp;
      const y = f.y + Math.cos(this.ambient * f.s2 + f.p2) * f.amp * 0.7;
      if (x < view.l - 20 || x > view.r + 20 || y < view.t - 20 || y > view.b + 20) {
        continue;
      }
      const blink = Math.pow(
        0.5 + 0.5 * Math.sin(this.ambient * f.blink + f.p1 * 2),
        2,
      );
      if (blink < 0.05) continue;
      ctx.fillStyle = `rgba(214,255,130,${0.22 * blink})`;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(240,255,190,${0.9 * blink})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMenuScene(ctx: CanvasRenderingContext2D) {
    const p = this.player;
    // Lurking eyes around the clearing
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.35;
      const r = 270 + (i % 3) * 70;
      const ex = p.x + Math.cos(a) * r;
      const ey = p.y + Math.sin(a) * r * 0.72;
      const blink = Math.pow(
        Math.max(0, Math.sin(this.ambient * 0.9 + i * 1.31)),
        8,
      );
      if (blink < 0.02) continue;
      const col = i % 2 === 0 ? "255,96,52" : "255,210,90";
      ctx.fillStyle = `rgba(${col},${0.18 * blink})`;
      ctx.beginPath();
      ctx.arc(ex - 7, ey, 9, 0, TAU);
      ctx.arc(ex + 7, ey, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(${col},${0.9 * blink})`;
      ctx.beginPath();
      ctx.arc(ex - 7, ey, 2.6, 0, TAU);
      ctx.arc(ex + 7, ey, 2.6, 0, TAU);
      ctx.fill();
    }

    // Decorative orbiting runes
    for (let k = 0; k < 4; k++) {
      const a = this.ambient * 0.55 + (k * TAU) / 4;
      const gx = p.x + Math.cos(a) * 104;
      const gy = p.y + Math.sin(a) * 104;
      this.drawGlyph(ctx, gx, gy, k, a);
    }

    this.drawPlayerSprite(
      ctx,
      p.x,
      p.y,
      p.facing,
      0,
      this.ambient,
      1,
      0,
    );
  }

  private visible(
    e: { x: number; y: number },
    view: { l: number; r: number; t: number; b: number },
    m = 60,
  ) {
    return (
      e.x > view.l - m && e.x < view.r + m && e.y > view.t - m && e.y < view.b + m
    );
  }

  private drawWorld(
    ctx: CanvasRenderingContext2D,
    view: { l: number; r: number; t: number; b: number },
  ) {
    const p = this.player;

    // 1. Apoy aura under everything
    const apoy = this.weapons.find((w) => w.id === "apoy");
    if (apoy) {
      const s = this.wStats(apoy);
      const R = s.radius ?? 85;
      const pulse = 0.5 + 0.5 * Math.sin(this.ambient * 7);
      const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, R);
      g.addColorStop(0, `rgba(255,140,50,${0.16 + 0.05 * pulse})`);
      g.addColorStop(0.72, "rgba(255,100,35,0.08)");
      g.addColorStop(1, "rgba(255,90,30,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,150,60,${0.25 + 0.15 * pulse})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([9, 15]);
      ctx.lineDashOffset = -this.ambient * 30;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. Enemy charge telegraphs
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (
        (e.type === "tikbalang" || e.type === "haring_tikbalang") &&
        e.state === "windup"
      ) {
        const alpha = 0.22 + 0.16 * Math.sin(this.ambient * 26);
        const len = 560;
        ctx.strokeStyle = `rgba(255,80,50,${alpha})`;
        ctx.lineWidth = 28;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + e.dashX * len, e.y + e.dashY * len);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,220,190,${alpha * 0.7})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 12]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + e.dashX * len, e.y + e.dashY * len);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 3. Kulintang shockwaves
    for (const w of this.waves) {
      const alpha = clamp(w.life / w.maxLife, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255,214,120,${alpha * 0.85})`;
      ctx.lineWidth = 3 + 9 * alpha;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r * 0.94, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Gems (alipato)
    for (const g of this.gems) {
      if (!this.visible(g, view, 30)) continue;
      const bob = Math.sin(g.age * 5 + g.x * 0.05) * 2;
      const y = g.y + bob;
      const glow = ctx.createRadialGradient(g.x, y, 1, g.x, y, g.r * 4.2);
      glow.addColorStop(0, "rgba(255,200,80,0.45)");
      glow.addColorStop(1, "rgba(255,200,80,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(g.x, y, g.r * 4.2, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.translate(g.x, y);
      ctx.rotate(Math.PI / 4 + g.age * 1.2);
      const s = g.r * 1.35;
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(-s / 4, -s / 4, s / 2, s / 2);
      ctx.restore();
    }

    // 5. Enemies sorted by depth
    const vis = this.enemies.filter((e) => !e.dead && this.visible(e, view, 90));
    vis.sort((a, b) => a.y - b.y);
    for (const e of vis) this.drawEnemy(ctx, e, p.x, p.y);

    // 6. Player
    if (!(this.ending && this.ending.kind === "defeat")) {
      this.drawHeroActor(ctx);
    }

    // 7. Alibata orbiting glyphs (above player)
    const alibata = this.weapons.find((w) => w.id === "alibata");
    if (alibata) {
      const s = this.wStats(alibata);
      const n = s.glyphs ?? 2;
      const radius = s.radius ?? 80;
      for (let k = 0; k < n; k++) {
        const a = alibata.angle + (k * TAU) / n;
        const gx = p.x + Math.cos(a) * radius;
        const gy = p.y + Math.sin(a) * radius;
        this.drawGlyph(ctx, gx, gy, k, a);
      }
    }

    // 8. Shots
    for (const sh of this.shots) {
      if (!this.visible(sh, view, 40)) continue;
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.angle);
      const trail = ctx.createLinearGradient(-26, 0, 12, 0);
      trail.addColorStop(0, "rgba(255,220,140,0)");
      trail.addColorStop(1, "rgba(255,220,140,0.55)");
      ctx.strokeStyle = trail;
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      // shaft
      ctx.strokeStyle = "#e8c06a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(16, 0);
      ctx.stroke();
      // tip
      ctx.fillStyle = "#fff3d0";
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(15, -3.6);
      ctx.lineTo(17.5, 0);
      ctx.lineTo(15, 3.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (const s of this.eshots) {
      if (!this.visible(s, view, 30)) continue;
      const style: Record<
        EShot["kind"],
        { glow: string; core: string; hi: string; rMul: number; glowOp: number }
      > = {
        blood: { glow: "255,70,110", core: "#ff4d6d", hi: "#ffd0dc", rMul: 0.72, glowOp: 0.5 },
        smoke: { glow: "130,100,170", core: "#3f3352", hi: "#a08cbe", rMul: 1, glowOp: 0.35 },
        curse: { glow: "120,255,150", core: "#3fbf5a", hi: "#eafff0", rMul: 0.76, glowOp: 0.5 },
        thunder: { glow: "255,214,110", core: "#ffd166", hi: "#fffbe6", rMul: 0.8, glowOp: 0.55 },
      };
      const st = style[s.kind];
      const pulse = 0.85 + 0.15 * Math.sin(s.anim * 14);
      const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r * 2.8);
      g.addColorStop(0, `rgba(${st.glow},${st.glowOp})`);
      g.addColorStop(1, `rgba(${st.glow},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 2.8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = st.core;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * st.rMul * pulse, 0, TAU);
      ctx.fill();
      ctx.fillStyle = st.hi;
      ctx.beginPath();
      ctx.arc(s.x - s.r * 0.22, s.y - s.r * 0.22, s.r * 0.28, 0, TAU);
      ctx.fill();
      if (s.kind === "thunder") {
        ctx.strokeStyle = `rgba(255,230,163,${0.7 * pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 1.5, s.anim * 3, s.anim * 3 + 1.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 1.5, s.anim * 3 + Math.PI, s.anim * 3 + Math.PI + 1.8);
        ctx.stroke();
      }
    }

    // 9. Lightning bolts
    if (this.bolts.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const b of this.bolts) {
        const alpha = clamp(b.life / b.maxLife, 0, 1);
        ctx.beginPath();
        for (let i = 0; i < b.pts.length; i++) {
          const pt = b.pts[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = `rgba(110,220,255,${alpha * 0.45})`;
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 10. Particles
    this.drawParticles(ctx);

    // 11. Floating damage numbers
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const t of this.texts) {
      const a = clamp(t.life / t.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = `700 ${t.size}px "Bebas Neue", "Arial Narrow", sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(8,10,10,0.7)";
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  private drawParticles(ctx: CanvasRenderingContext2D) {
    // Non-glow
    for (const q of this.particles) {
      if (q.glow) continue;
      const a = clamp(q.life / q.maxLife, 0, 1);
      ctx.globalAlpha = a * 0.75;
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size * (0.6 + 0.4 * a), 0, TAU);
      ctx.fill();
    }
    // Glow additive
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const q of this.particles) {
      if (!q.glow) continue;
      const a = clamp(q.life / q.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size * (0.5 + 0.5 * a), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  private drawGlyph(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    variant: number,
    rot: number,
  ) {
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 24);
    glow.addColorStop(0, "rgba(255,214,120,0.28)");
    glow.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(rot) * 0.35 + variant * 0.7);
    ctx.strokeStyle = "#ffe6a3";
    ctx.fillStyle = "#ffe6a3";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    switch (variant % 4) {
      case 0:
        ctx.moveTo(0, -9);
        ctx.lineTo(0, 9);
        ctx.moveTo(0, -2);
        ctx.lineTo(7, -2);
        ctx.moveTo(-5, 8);
        ctx.lineTo(5, 8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 5, 1.7, 0, TAU);
        ctx.fill();
        break;
      case 1:
        ctx.arc(0, -2, 7, 0, Math.PI);
        ctx.moveTo(0, -9);
        ctx.lineTo(0, -2);
        ctx.moveTo(-4, 8);
        ctx.lineTo(4, 8);
        ctx.stroke();
        break;
      case 2:
        ctx.moveTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.moveTo(0, -9);
        ctx.lineTo(0, 9);
        ctx.moveTo(-6, -7);
        ctx.lineTo(6, 7);
        ctx.stroke();
        break;
      default:
        ctx.arc(0, 2, 5.5, 0, TAU);
        ctx.moveTo(0, -10);
        ctx.lineTo(0, -4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 2, 1.8, 0, TAU);
        ctx.fill();
        break;
    }
    ctx.restore();
  }

  /** Draws the active hero with signature cast VFX, dispatching per character. */
  private drawHeroActor(ctx: CanvasRenderingContext2D) {
    const p = this.player;
    const ch = CHARACTERS[this.charId];
    const col = ch.castColor;
    const blink =
      p.invuln > 0 && !this.ending
        ? Math.sin(this.ambient * 45) > 0
          ? 0.4
          : 1
        : 1;

    // Signature cast ring
    if (p.cast > 0 && !this.ending) {
      const cp = Math.sin((1 - p.cast / 0.36) * Math.PI);
      const R = 42 + cp * 28;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(col, 0.6 * cp * blink);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, R, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = rgba("#fff6d6", 0.55 * cp * blink);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, R * 0.82, 0, TAU);
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const a = this.ambient * 6 + (k * TAU) / 4;
        ctx.fillStyle = rgba("#fff6d6", 0.9 * cp * blink);
        ctx.beginPath();
        ctx.arc(
          p.x + Math.cos(a) * R,
          p.y + 2 + Math.sin(a) * R,
          3.2 * cp,
          0,
          TAU,
        );
        ctx.fill();
      }
      ctx.restore();
    }

    if (this.charId === "babaylan") {
      this.drawPlayerSprite(
        ctx,
        p.x,
        p.y,
        p.facing,
        p.anim,
        this.ambient,
        blink,
        p.moving,
      );
      return;
    }
    this.drawHeroBody(ctx, p, ch, blink);
  }

  private drawHeroBody(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    ch: (typeof CHARACTERS)[CharacterId],
    blink: number,
  ) {
    const col = ch.castColor;
    const t = this.ambient;
    const hero = ch.id;
    const castPose = p.cast > 0 ? Math.sin((1 - p.cast / 0.36) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha = blink;
    ctx.translate(p.x, p.y);

    // Coloured ground aura
    const glow = ctx.createRadialGradient(0, 5, 2, 0, 5, 58);
    glow.addColorStop(0, rgba(col, 0.32));
    glow.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 5, 58, 0, TAU);
    ctx.fill();

    // Soft shadow
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 17, 6, 0, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.scale(p.facing, 1);
    const stride = Math.sin(p.anim * 11) * 3.2 * p.moving;
    const bob =
      -Math.abs(Math.sin(p.anim * 11)) * 1.8 * p.moving +
      Math.sin(t * 2.2) * 0.8;
    ctx.translate(0, bob - castPose * 2);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (hero === "bagani") {
      // Red sash tails behind
      const fl = Math.sin(t * 3.2) * 2;
      ctx.fillStyle = "#a8231b";
      ctx.beginPath();
      ctx.moveTo(-6, 2);
      ctx.quadraticCurveTo(-22 - fl, 8, -24 - fl, 20);
      ctx.quadraticCurveTo(-14, 16, -4, 10);
      ctx.closePath();
      ctx.fill();
      // Shield on back arm
      ctx.fillStyle = "#6f4420";
      ctx.beginPath();
      ctx.arc(-16, 3, 10.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.arc(-16, 3, 3.4, 0, TAU);
      ctx.fill();
      // Legs
      ctx.fillStyle = "#241a14";
      rr(ctx, -9, 8 + stride * 0.4, 8, 13, 3);
      ctx.fill();
      rr(ctx, 1, 8 - stride * 0.4, 8, 13, 3);
      ctx.fill();
      ctx.fillStyle = "#120c08";
      ctx.beginPath();
      ctx.ellipse(-5, 22 + stride * 0.4, 5.6, 2.8, 0, 0, TAU);
      ctx.ellipse(5, 22 - stride * 0.4, 5.6, 2.8, 0, 0, TAU);
      ctx.fill();
      // Torso (bare-chested warrior)
      const torso = ctx.createLinearGradient(0, -10, 0, 14);
      torso.addColorStop(0, "#d9a06b");
      torso.addColorStop(1, "#9c6238");
      ctx.fillStyle = torso;
      ctx.beginPath();
      ctx.moveTo(-13, -6);
      ctx.quadraticCurveTo(-16, 4, -11, 12);
      ctx.lineTo(11, 12);
      ctx.quadraticCurveTo(16, 4, 13, -6);
      ctx.quadraticCurveTo(0, -12, -13, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(70,40,20,0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(0, 11);
      ctx.moveTo(-6, -1);
      ctx.quadraticCurveTo(0, 2, 6, -1);
      ctx.stroke();
      // Tattoo curls
      ctx.strokeStyle = "rgba(40,24,16,0.55)";
      ctx.beginPath();
      ctx.arc(-8, 2, 3, 0.2, 2.4);
      ctx.stroke();
      // Red bahag sash
      ctx.strokeStyle = "#a8231b";
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(-11, -6);
      ctx.lineTo(7, 12);
      ctx.stroke();
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -4.5);
      ctx.lineTo(8, 13.2);
      ctx.stroke();
      // Back arm
      ctx.strokeStyle = "#b3763f";
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(-11, -4);
      ctx.lineTo(-16, 5);
      ctx.stroke();
      // Kampilan sword arm
      ctx.save();
      ctx.translate(11, -3);
      ctx.rotate(-0.45 - castPose * 0.8);
      ctx.strokeStyle = "#d9a06b";
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(7, -3);
      ctx.stroke();
      ctx.strokeStyle = "#ffe9c4";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(5, -5);
      ctx.lineTo(11, -8);
      ctx.stroke();
      ctx.save();
      ctx.translate(11, -8);
      // Blade
      const blade = ctx.createLinearGradient(-4, -30, 4, 0);
      blade.addColorStop(0, "#fff8e6");
      blade.addColorStop(0.5, "#cdd6d6");
      blade.addColorStop(1, "#7f8d92");
      ctx.fillStyle = blade;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(3.6, -8);
      ctx.quadraticCurveTo(6.5, -24, 4.5, -38);
      ctx.quadraticCurveTo(0, -32, -2.4, -20);
      ctx.quadraticCurveTo(-4.6, -10, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2f3a3e";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0.4, -3);
      ctx.lineTo(2, -30);
      ctx.stroke();
      // Guard + grip
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(-5, -2, 10, 2.8);
      ctx.fillStyle = "#5d350c";
      ctx.fillRect(-1.6, 0.6, 3.4, 6.4);
      ctx.restore();
      ctx.restore();
      // Head
      ctx.fillStyle = "#10121c";
      ctx.beginPath();
      ctx.ellipse(-2, -19, 9.5, 8, 0, 0, TAU);
      ctx.fill();
      rr(ctx, -10, -21, 5, 12, 2.5);
      ctx.fill();
      ctx.fillStyle = "#d9a06b";
      ctx.beginPath();
      ctx.arc(0, -18, 8.2, 0, TAU);
      ctx.fill();
      // Headband + tail
      ctx.fillStyle = "#a8231b";
      ctx.beginPath();
      ctx.moveTo(-9, -23);
      ctx.quadraticCurveTo(0, -26, 9, -23);
      ctx.lineTo(9, -20);
      ctx.quadraticCurveTo(0, -23, -9, -20);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, -22);
      ctx.quadraticCurveTo(-17, -24 - Math.sin(t * 5) * 2, -21, -17);
      ctx.quadraticCurveTo(-13, -18, -9, -19);
      ctx.closePath();
      ctx.fill();
      // Face
      ctx.fillStyle = "#1a1420";
      ctx.beginPath();
      ctx.arc(3, -18.4, 1.2, 0, TAU);
      ctx.arc(6.8, -18.4, 1.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#1a1420";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(1.2, -21);
      ctx.lineTo(4.6, -20);
      ctx.moveTo(8.6, -21);
      ctx.lineTo(5.8, -20);
      ctx.stroke();
      ctx.strokeStyle = "#5c2a1b";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(3.4, -13.4);
      ctx.lineTo(7, -13.6);
      ctx.stroke();
      // earring
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.arc(-7.4, -12.6, 1.6, 0, TAU);
      ctx.fill();
      // War paint
      ctx.strokeStyle = "rgba(168,35,27,0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1, -14.8);
      ctx.lineTo(4, -14.2);
      ctx.stroke();
    } else if (hero === "albularyo") {
      // Green sash tails
      ctx.fillStyle = "#2f8a52";
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.quadraticCurveTo(-14, 10, -13, 19);
      ctx.quadraticCurveTo(-6, 14, -2, 9);
      ctx.closePath();
      ctx.fill();
      // Legs
      ctx.fillStyle = "#d9cfb4";
      rr(ctx, -8, 8 + stride * 0.4, 7.4, 13, 3);
      ctx.fill();
      rr(ctx, 1, 8 - stride * 0.4, 7.4, 13, 3);
      ctx.fill();
      ctx.fillStyle = "#5a4028";
      ctx.beginPath();
      ctx.ellipse(-4.4, 22 + stride * 0.4, 5.2, 2.6, 0, 0, TAU);
      ctx.ellipse(4.8, 22 - stride * 0.4, 5.2, 2.6, 0, 0, TAU);
      ctx.fill();
      // Barong coat
      const coat = ctx.createLinearGradient(0, -10, 0, 14);
      coat.addColorStop(0, "#f4ecd8");
      coat.addColorStop(1, "#c9b992");
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(-12, -7);
      ctx.quadraticCurveTo(-16, 4, -14, 14);
      ctx.lineTo(14, 14);
      ctx.quadraticCurveTo(16, 4, 12, -7);
      ctx.quadraticCurveTo(0, -12, -12, -7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(122,104,64,0.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.fillStyle = "rgba(150,130,80,0.7)";
      for (const yy of [-2, 3, 8]) {
        ctx.beginPath();
        ctx.arc(-5, yy, 1.1, 0, TAU);
        ctx.arc(5, yy, 1.1, 0, TAU);
        ctx.fill();
      }
      // Green sash
      ctx.strokeStyle = "#2f8a52";
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-11, -5);
      ctx.lineTo(7, 13);
      ctx.stroke();
      // Back arm + clay pot
      ctx.strokeStyle = "#e4d9bf";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-15, 4);
      ctx.stroke();
      ctx.fillStyle = "#d9a06b";
      ctx.beginPath();
      ctx.arc(-16, 5, 3.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#8a5a34";
      ctx.beginPath();
      ctx.arc(-19, 8, 4.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#b9f27c";
      ctx.beginPath();
      ctx.arc(-19, 7, 1.8, 0, TAU);
      ctx.fill();
      // Front arm + glowing herbs
      ctx.strokeStyle = "#efe4c8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(16, 2);
      ctx.stroke();
      const pulse = 0.8 + 0.2 * Math.sin(t * 5) + castPose * 0.3;
      const herb = ctx.createRadialGradient(19, 0, 1, 19, 0, 17);
      herb.addColorStop(0, `rgba(160,255,170,${0.6 * pulse})`);
      herb.addColorStop(1, "rgba(160,255,170,0)");
      ctx.fillStyle = herb;
      ctx.beginPath();
      ctx.arc(19, 0, 17, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#8fe6a4";
      ctx.beginPath();
      ctx.ellipse(19, 0, 3.4, 6.4, 0.5, 0, TAU);
      ctx.ellipse(22.4, 1.6, 2.6, 5, -0.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#d9a06b";
      ctx.beginPath();
      ctx.arc(17.4, 3.4, 3, 0, TAU);
      ctx.fill();
      // Head
      ctx.fillStyle = "#e8eaec";
      ctx.beginPath();
      ctx.arc(-7, -18, 4.4, 0, TAU);
      ctx.arc(8, -18, 4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#e0b48a";
      ctx.beginPath();
      ctx.arc(0, -17, 8.2, 0, TAU);
      ctx.fill();
      // White beard / mustache
      ctx.fillStyle = "#f2f4ef";
      ctx.beginPath();
      ctx.moveTo(-4, -11);
      ctx.quadraticCurveTo(0, -9, 4, -11);
      ctx.quadraticCurveTo(6, -4, 1, -1);
      ctx.quadraticCurveTo(-4, -4, -4, -11);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f2f4ef";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(1, -13.4);
      ctx.quadraticCurveTo(5, -14.6, 8, -12.6);
      ctx.stroke();
      // Kind eyes
      ctx.strokeStyle = "#1a1420";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(3.2, -18, 1.8, 0.15, Math.PI - 0.15);
      ctx.arc(7.4, -18, 1.6, 0.15, Math.PI - 0.15);
      ctx.stroke();
      // Straw hat
      ctx.fillStyle = "#b3854a";
      ctx.beginPath();
      ctx.ellipse(0, -23.6, 19, 5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#d9b77c";
      ctx.beginPath();
      ctx.moveTo(0, -37);
      ctx.quadraticCurveTo(-8, -28, -15, -24);
      ctx.quadraticCurveTo(0, -19, 15, -24);
      ctx.quadraticCurveTo(8, -28, 0, -37);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#7c4e1e";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-13, -25.4);
      ctx.quadraticCurveTo(0, -20.6, 13, -25.4);
      ctx.stroke();
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.arc(0, -37.4, 2, 0, TAU);
      ctx.fill();
    } else if (hero === "mandaragat") {
      // Wave cape strip
      ctx.fillStyle = "#1f8aa8";
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.quadraticCurveTo(-22, 2 + Math.sin(t * 4) * 2, -24, 16);
      ctx.quadraticCurveTo(-14, 12, -4, 10);
      ctx.closePath();
      ctx.fill();
      // Legs
      ctx.fillStyle = "#17333e";
      rr(ctx, -9, 8 + stride * 0.4, 8, 12, 3);
      ctx.fill();
      rr(ctx, 1, 8 - stride * 0.4, 8, 12, 3);
      ctx.fill();
      ctx.fillStyle = "#d9a06b";
      ctx.beginPath();
      ctx.ellipse(-5, 21.6 + stride * 0.4, 5.6, 2.8, 0, 0, TAU);
      ctx.ellipse(5, 21.6 - stride * 0.4, 5.6, 2.8, 0, 0, TAU);
      ctx.fill();
      // Torso: teal vest open over tanned chest
      const skin = ctx.createLinearGradient(0, -10, 0, 13);
      skin.addColorStop(0, "#d9a06b");
      skin.addColorStop(1, "#a86a40");
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.quadraticCurveTo(-15, 4, -11, 12);
      ctx.lineTo(11, 12);
      ctx.quadraticCurveTo(15, 4, 12, -6);
      ctx.quadraticCurveTo(0, -12, -12, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1f7e8e";
      ctx.beginPath();
      ctx.moveTo(-13, -6);
      ctx.quadraticCurveTo(-10, 2, -7, 12);
      ctx.lineTo(-14, 12);
      ctx.quadraticCurveTo(-17, 2, -13, -6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(13, -6);
      ctx.quadraticCurveTo(10, 2, 7, 12);
      ctx.lineTo(14, 12);
      ctx.quadraticCurveTo(17, 2, 13, -6);
      ctx.closePath();
      ctx.fill();
      // Shell necklace
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -6, 6, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.fillStyle = "#ffe6a3";
      ctx.beginPath();
      ctx.arc(0, 0.5, 2, 0, TAU);
      ctx.fill();
      // Back arm
      ctx.strokeStyle = "#b3763f";
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(-11, -4);
      ctx.lineTo(-16, 5);
      ctx.stroke();
      // Paddle arm (sweeps during cast)
      ctx.save();
      ctx.translate(13, -3);
      ctx.rotate(-0.3 - castPose * 1.15);
      ctx.strokeStyle = "#d9a06b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(8, -2);
      ctx.stroke();
      ctx.fillStyle = "#b9834a";
      ctx.fillRect(7, -30, 3.6, 38);
      ctx.beginPath();
      ctx.moveTo(4, -30);
      ctx.quadraticCurveTo(8.8, -46, 13.6, -30);
      ctx.quadraticCurveTo(8.8, -24, 4, -30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#5c3a18";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#d9a06b";
      ctx.beginPath();
      ctx.arc(8.8, -1.4, 3.2, 0, TAU);
      ctx.fill();
      ctx.restore();
      // Cyan wave slash on cast
      if (castPose > 0.05) {
        ctx.strokeStyle = rgba("#5fd8ff", 0.85 * castPose);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(4, 0, 28, -1.05 + castPose * 0.3, 0.25 + castPose * 0.3);
        ctx.stroke();
        ctx.strokeStyle = rgba("#d4f6ff", 0.6 * castPose);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(4, 0, 22, -1.0 + castPose * 0.3, 0.2 + castPose * 0.3);
        ctx.stroke();
      }
      // Head
      ctx.fillStyle = "#141a20";
      ctx.beginPath();
      ctx.ellipse(-2, -19, 9, 7.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#d9a06b";
      ctx.beginPath();
      ctx.arc(0, -17.4, 8.2, 0, TAU);
      ctx.fill();
      // Spiky hair top
      ctx.fillStyle = "#141a20";
      ctx.beginPath();
      ctx.moveTo(-9, -20);
      ctx.lineTo(-11, -27);
      ctx.lineTo(-4, -24);
      ctx.lineTo(0, -28);
      ctx.lineTo(4, -24);
      ctx.lineTo(10, -26);
      ctx.lineTo(8, -20);
      ctx.quadraticCurveTo(0, -24, -9, -20);
      ctx.closePath();
      ctx.fill();
      // Red bandana band with tail
      ctx.fillStyle = "#d9432e";
      ctx.beginPath();
      ctx.moveTo(-9, -22);
      ctx.quadraticCurveTo(0, -25.4, 9, -22);
      ctx.lineTo(9, -19.4);
      ctx.quadraticCurveTo(0, -22.4, -9, -19.4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, -21);
      ctx.quadraticCurveTo(-17, -22 - Math.sin(t * 4.5) * 2, -20, -15);
      ctx.quadraticCurveTo(-13, -17, -9, -18);
      ctx.closePath();
      ctx.fill();
      // Face: grin & eyes
      ctx.fillStyle = "#1a1420";
      ctx.beginPath();
      ctx.arc(3, -17.6, 1.25, 0, TAU);
      ctx.arc(7, -17.6, 1.25, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#1a1420";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1.6, -20.2);
      ctx.lineTo(4.8, -19.6);
      ctx.moveTo(8.4, -20.2);
      ctx.lineTo(5.8, -19.6);
      ctx.stroke();
      ctx.strokeStyle = "#7a3b2e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(3.2, -13.4);
      ctx.quadraticCurveTo(5.6, -11.6, 8, -13.6);
      ctx.stroke();
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.arc(-7.4, -12.4, 1.5, 0, TAU);
      ctx.fill();
    } else {
      // PARALUMAN — star dancer
      const float = Math.sin(t * 2.6) * 1.6;
      ctx.translate(0, float);
      // Star cape behind
      ctx.fillStyle = "rgba(255,154,213,0.75)";
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.quadraticCurveTo(-24, -2 + Math.sin(t * 3.5) * 2, -26, 14);
      ctx.quadraticCurveTo(-16, 8, -6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(138,92,255,0.8)";
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.quadraticCurveTo(-22, 12, -20, 22);
      ctx.quadraticCurveTo(-12, 16, -6, 12);
      ctx.closePath();
      ctx.fill();
      // Flowing gown
      const gown = ctx.createLinearGradient(0, -10, 0, 22);
      gown.addColorStop(0, "#8a5cd6");
      gown.addColorStop(0.6, "#5a36a8");
      gown.addColorStop(1, "#2a1a5e");
      ctx.fillStyle = gown;
      ctx.beginPath();
      ctx.moveTo(-11, -8);
      ctx.quadraticCurveTo(-15, 2, -17, 19);
      ctx.quadraticCurveTo(-8, 23, 0, 20);
      ctx.quadraticCurveTo(8, 23, 17, 19);
      ctx.quadraticCurveTo(15, 2, 11, -8);
      ctx.quadraticCurveTo(0, -13, -11, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-16, 18.4);
      ctx.quadraticCurveTo(0, 23, 16, 18.4);
      ctx.stroke();
      ctx.fillStyle = "#ffe6a3";
      for (const [sx, sy] of [
        [-9, 10],
        [9, 11],
        [0, 14],
      ] as const) {
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3, 0, TAU);
        ctx.fill();
      }
      // Sash
      ctx.strokeStyle = "rgba(255,154,213,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.quadraticCurveTo(0, 0, 10, -4);
      ctx.stroke();
      // Long violet hair behind
      ctx.fillStyle = "#1c1236";
      ctx.beginPath();
      ctx.ellipse(-2, -17, 12, 10, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, -16);
      ctx.quadraticCurveTo(-19, 0, -15 + Math.sin(t * 3) * 2, 16);
      ctx.quadraticCurveTo(-8, 8, -4, -6);
      ctx.closePath();
      ctx.fill();
      // Back arm
      ctx.strokeStyle = "#c58a66";
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-15, 4);
      ctx.stroke();
      // Front arm raised with star orb
      ctx.strokeStyle = "#f2c9a8";
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(17, -8 - castPose * 4);
      ctx.stroke();
      const orbX = 20;
      const orbY = -12 - castPose * 5;
      const starPulse = 0.85 + 0.15 * Math.sin(t * 5) + castPose * 0.25;
      const halo = ctx.createRadialGradient(orbX, orbY, 1, orbX, orbY, 20);
      halo.addColorStop(0, `rgba(255,240,250,${0.75 * starPulse})`);
      halo.addColorStop(0.5, `rgba(255,179,240,${0.4 * starPulse})`);
      halo.addColorStop(1, "rgba(255,179,240,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 20, 0, TAU);
      ctx.fill();
      // 4-point star
      ctx.fillStyle = "#fff6d6";
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8 + t * 1.2;
        const rr2 = k % 2 === 0 ? 6.4 : 2.4;
        const px = orbX + Math.cos(a) * rr2;
        const py = orbY + Math.sin(a) * rr2;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f2c9a8";
      ctx.beginPath();
      ctx.arc(16, -6, 2.8, 0, TAU);
      ctx.fill();
      // Head
      ctx.fillStyle = "#f2c9a8";
      ctx.beginPath();
      ctx.arc(0, -18, 8.2, 0, TAU);
      ctx.fill();
      // Hair fringe
      ctx.fillStyle = "#1c1236";
      ctx.beginPath();
      ctx.moveTo(-9, -20);
      ctx.quadraticCurveTo(-8, -28, 0, -27);
      ctx.quadraticCurveTo(8, -28, 9, -20);
      ctx.quadraticCurveTo(4, -23, 1, -21);
      ctx.quadraticCurveTo(-4, -23, -9, -20);
      ctx.closePath();
      ctx.fill();
      // Star tiara
      ctx.fillStyle = "#ffe6a3";
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8 - Math.PI / 2;
        const rr2 = k % 2 === 0 ? 5.6 : 2.2;
        const px = 1 + Math.cos(a) * rr2;
        const py = -28 + Math.sin(a) * rr2;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffb3f0";
      ctx.beginPath();
      ctx.arc(-7.6, -23.2, 1.4, 0, TAU);
      ctx.arc(9.4, -23.2, 1.4, 0, TAU);
      ctx.fill();
      // Face: big violet eyes with highlight, gentle smile
      ctx.fillStyle = "#3f2a86";
      ctx.beginPath();
      ctx.ellipse(3.4, -17.6, 1.9, 2.4, 0, 0, TAU);
      ctx.ellipse(7.8, -17.6, 1.9, 2.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(2.8, -18.4, 0.8, 0, TAU);
      ctx.arc(7.2, -18.4, 0.8, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#1c1236";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0.6, -21);
      ctx.lineTo(5, -20.2);
      ctx.moveTo(10.6, -21);
      ctx.lineTo(6.4, -20.2);
      ctx.stroke();
      ctx.strokeStyle = "#a8445a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(3.8, -13.4);
      ctx.quadraticCurveTo(5.6, -12.2, 7.4, -13.4);
      ctx.stroke();
      // Tears/star cheeks shimmer when casting
      if (castPose > 0.1) {
        ctx.fillStyle = rgba("#ffb3f0", 0.85 * castPose);
        for (let k = 0; k < 3; k++) {
          const a = k * 2.1 + t * 2;
          const sx = Math.cos(a) * 22;
          const sy = -14 + Math.sin(a) * 12;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8 * castPose, 0, TAU);
          ctx.fill();
        }
      }
    }

    // Cast flash overlay
    if (castPose > 0.05) {
      const flash = ctx.createRadialGradient(0, -6, 2, 0, -6, 34);
      flash.addColorStop(0, rgba(col, 0.34 * castPose));
      flash.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = flash;
      ctx.beginPath();
      ctx.arc(0, -6, 34, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  private drawPlayerSprite(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    facing: number,
    anim: number,
    t: number,
    alpha: number,
    moving: number,
  ) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    // Ground aura
    const glow = ctx.createRadialGradient(0, 4, 2, 0, 4, 54);
    glow.addColorStop(0, "rgba(255,210,110,0.26)");
    glow.addColorStop(1, "rgba(255,210,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 4, 54, 0, TAU);
    ctx.fill();

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 17, 6, 0, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.scale(facing, 1);

    const stride = Math.sin(anim * 11) * 3.2 * moving;
    const bob =
      -Math.abs(Math.sin(anim * 11)) * 1.8 * moving + Math.sin(t * 2.2) * 0.8;
    ctx.translate(0, bob);

    // Flowing cape (behind)
    const flap = Math.sin(t * 3.5) * 2.5 + moving * Math.sin(anim * 11) * 2;
    ctx.fillStyle = "#6e1b1b";
    ctx.beginPath();
    ctx.moveTo(-8, -9);
    ctx.quadraticCurveTo(-22 - flap, 0, -16 - flap, 17);
    ctx.quadraticCurveTo(-8, 12, -2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Legs
    ctx.fillStyle = "#161f38";
    rr(ctx, -9, 8 + stride * 0.4, 7.5, 12, 3);
    ctx.fill();
    rr(ctx, 1.5, 8 - stride * 0.4, 7.5, 12, 3);
    ctx.fill();
    ctx.fillStyle = "#0c1120";
    ctx.beginPath();
    ctx.ellipse(-5.5, 21 + stride * 0.4, 6, 3, 0, 0, TAU);
    ctx.ellipse(5.5, 21 - stride * 0.4, 6, 3, 0, 0, TAU);
    ctx.fill();

    // Robe / torso
    const robe = ctx.createLinearGradient(-12, -10, 12, 16);
    robe.addColorStop(0, "#31447a");
    robe.addColorStop(1, "#1b2748");
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(-12, -7);
    ctx.quadraticCurveTo(-15, 2, -12, 11);
    ctx.lineTo(12, 11);
    ctx.quadraticCurveTo(15, 2, 12, -7);
    ctx.quadraticCurveTo(0, -13, -12, -7);
    ctx.closePath();
    ctx.fill();
    // Gold hem
    ctx.strokeStyle = "#e8b949";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, 10.5);
    ctx.lineTo(12, 10.5);
    ctx.stroke();
    // Red sash
    ctx.strokeStyle = "#b3261e";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(8, 10);
    ctx.stroke();
    // Chest emblem
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(3, -3, 2.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(242,193,78,0.7)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(3, -3, 5.2, 0, TAU);
    ctx.stroke();

    // Back arm
    ctx.strokeStyle = "#24335c";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-16, 4);
    ctx.stroke();

    // Hair back
    ctx.fillStyle = "#121420";
    ctx.beginPath();
    ctx.ellipse(-2, -15, 11, 10, 0, 0, TAU);
    ctx.fill();
    rr(ctx, -11, -15, 7, 18, 3);
    ctx.fill();

    // Head
    ctx.fillStyle = "#d9a06b";
    ctx.beginPath();
    ctx.arc(1, -15, 8.2, 0, TAU);
    ctx.fill();
    // Face (facing right)
    ctx.fillStyle = "#1a1420";
    ctx.beginPath();
    ctx.arc(3.2, -16, 1.2, 0, TAU);
    ctx.arc(6.8, -16, 1.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#1a1420";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(1.8, -18.6);
    ctx.lineTo(4.6, -18);
    ctx.moveTo(8.2, -18.6);
    ctx.lineTo(5.6, -18);
    ctx.stroke();
    ctx.strokeStyle = "#7a3b2e";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4.4, -12.2);
    ctx.lineTo(7, -12.2);
    ctx.stroke();

    // Salakot hat
    const hat = ctx.createLinearGradient(0, -38, 0, -18);
    hat.addColorStop(0, "#f7df9c");
    hat.addColorStop(1, "#c28d45");
    ctx.fillStyle = hat;
    ctx.beginPath();
    ctx.moveTo(-20, -19);
    ctx.quadraticCurveTo(-10, -22, 0, -37);
    ctx.quadraticCurveTo(10, -22, 20, -19);
    ctx.quadraticCurveTo(0, -14, -20, -19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#7c4a1a";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "rgba(138,90,36,0.85)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -20.5, 14, 5, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.arc(0, -37, 2.6, 0, TAU);
    ctx.fill();

    // Front arm holding the anting-anting
    ctx.strokeStyle = "#2c3d6e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(9, -5);
    ctx.lineTo(17, 3);
    ctx.stroke();
    ctx.fillStyle = "#d9a06b";
    ctx.beginPath();
    ctx.arc(18, 4, 3.4, 0, TAU);
    ctx.fill();

    // Glowing charm
    const pulse = 0.8 + 0.2 * Math.sin(t * 5);
    const cg = ctx.createRadialGradient(20, 0, 1, 20, 0, 17);
    cg.addColorStop(0, `rgba(255,220,130,${0.6 * pulse})`);
    cg.addColorStop(1, "rgba(255,220,130,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(20, 0, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff0b8";
    ctx.beginPath();
    ctx.arc(20, 0, 4.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,230,160,0.75)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(20, 0, 9, 3.4, t * 2, 0, TAU);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  private drawEnemy(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    px: number,
    py: number,
  ) {
    // Soft contact shadow for a grounded, 3D-like feel
    {
      const sh = ctx.createRadialGradient(
        e.x,
        e.y + e.r * 0.86,
        1,
        e.x,
        e.y + e.r * 0.86,
        e.r * 1.5,
      );
      sh.addColorStop(0, "rgba(0,0,0,0.48)");
      sh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.translate(e.x, e.y + e.r * 0.86);
      ctx.scale(1, 0.42);
      ctx.translate(-e.x, -(e.y + e.r * 0.86));
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.arc(e.x, e.y + e.r * 0.86, e.r * 1.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    switch (e.type) {
      case "tiyanak":
        this.drawTiyanak(ctx, e);
        break;
      case "sigbin":
        this.drawSigbin(ctx, e, px, py);
        break;
      case "manananggal":
        this.drawManananggal(ctx, e);
        break;
      case "tikbalang":
        this.drawTikbalang(ctx, e, px, py, 1, false);
        break;
      case "haring_tikbalang":
        this.drawTikbalang(ctx, e, px, py, 1.72, true);
        break;
      case "kapre":
        this.drawKapre(ctx, e);
        break;
      case "duwende":
        this.drawDuwende(ctx, e);
        break;
      case "nuno":
        this.drawNuno(ctx, e);
        break;
      case "aswang":
        this.drawAswang(ctx, e, px);
        break;
      case "mangkukulam":
        this.drawMangkukulam(ctx, e);
        break;
    }
    if (e.flash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, e.flash / 0.09) * 0.5;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawTiyanak(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, e.r * 0.85, e.r * 0.9, 4.2, 0, 0, TAU);
    ctx.fill();
    const hop = Math.abs(Math.sin(e.anim * 8 + e.seed * 6)) * 3;
    ctx.translate(0, -hop);
    // Ears
    ctx.fillStyle = "#1a3a42";
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-15, -15);
    ctx.lineTo(-4, -10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(15, -15);
    ctx.lineTo(4, -10);
    ctx.closePath();
    ctx.fill();
    // Body
    const g = ctx.createRadialGradient(-3, -4, 1, 0, 0, 13);
    g.addColorStop(0, "#2a565e");
    g.addColorStop(1, "#10262d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.ellipse(-4.5, -5.6, 4.4, 2.3, -0.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(90,230,200,0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
    // Eyes
    ctx.fillStyle = `rgba(255,225,110,${0.2 + 0.1 * Math.sin(e.anim * 6)})`;
    ctx.beginPath();
    ctx.arc(-4, -2, 7.4, 0, TAU);
    ctx.arc(4, -2, 7.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,225,110,0.25)";
    ctx.beginPath();
    ctx.arc(-4, -2, 4.6, 0, TAU);
    ctx.arc(4, -2, 4.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffe36e";
    ctx.beginPath();
    ctx.arc(-4, -2, 2.1, 0, TAU);
    ctx.arc(4, -2, 2.1, 0, TAU);
    ctx.fill();
    // Mouth + fangs
    ctx.strokeStyle = "#0a1418";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 3.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#f4ead2";
    ctx.beginPath();
    ctx.moveTo(-2.4, 4.6);
    ctx.lineTo(-1.6, 7);
    ctx.lineTo(-0.8, 4.9);
    ctx.closePath();
    ctx.moveTo(2.4, 4.6);
    ctx.lineTo(1.6, 7);
    ctx.lineTo(0.8, 4.9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawSigbin(ctx: CanvasRenderingContext2D, e: Enemy, px: number, py: number) {
    const ang =
      e.state === "dash"
        ? Math.atan2(e.dashY, e.dashX)
        : Math.atan2(py - e.y, px - e.x);
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 11, 18, 5, 0, 0, TAU);
    ctx.fill();
    const windup = e.state === "windup";
    ctx.rotate(ang);
    ctx.translate(0, Math.sin(e.anim * 14) * 1.3);
    if (windup) ctx.translate(Math.sin(e.anim * 60) * 1.6, 0);
    // Legs
    ctx.strokeStyle = "#2a0f0d";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    const legs: [number, number][] = [
      [-8, 0],
      [-3, Math.PI],
      [5, Math.PI],
      [10, 0],
    ];
    for (const [lx, phase] of legs) {
      const sw =
        Math.sin(e.anim * 18 + phase + e.seed * 9) *
        (e.state === "dash" ? 0.5 : 3);
      ctx.beginPath();
      ctx.moveTo(lx, 4);
      ctx.lineTo(lx + sw, 11);
      ctx.stroke();
    }
    // Tail
    ctx.strokeStyle = "#4a1a15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(
      -23,
      -4 + Math.sin(e.anim * 10 + e.seed * 5) * 4,
      -28,
      3 + Math.sin(e.anim * 12) * 3,
    );
    ctx.stroke();
    // Body
    const g = ctx.createLinearGradient(0, -9, 0, 9);
    g.addColorStop(0, "#5a231b");
    g.addColorStop(1, "#2a0e0c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 9.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,180,130,0.18)";
    ctx.beginPath();
    ctx.ellipse(-3, -3.6, 10.5, 3.2, 0, 0, TAU);
    ctx.fill();
    // Back ridges
    ctx.fillStyle = "#7a2f22";
    for (let i = -8; i <= 6; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i - 2, -8);
      ctx.lineTo(i, -13);
      ctx.lineTo(i + 2, -8);
      ctx.closePath();
      ctx.fill();
    }
    // Head
    ctx.fillStyle = "#4a1c16";
    ctx.beginPath();
    ctx.ellipse(14, 1, 8, 7, 0, 0, TAU);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.moveTo(10, -5);
    ctx.lineTo(8, -14);
    ctx.lineTo(14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15, -5);
    ctx.lineTo(17, -13);
    ctx.lineTo(20, -5);
    ctx.closePath();
    ctx.fill();
    // Snout
    ctx.fillStyle = "#2a0e0c";
    ctx.beginPath();
    ctx.ellipse(21, 3, 4, 3, 0, 0, TAU);
    ctx.fill();
    // Eye
    ctx.fillStyle = "rgba(255,90,50,0.35)";
    ctx.beginPath();
    ctx.arc(16, -1, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ff6a3d";
    ctx.beginPath();
    ctx.arc(16, -1, 1.9, 0, TAU);
    ctx.fill();
    if (windup) {
      ctx.strokeStyle = "rgba(255,90,60,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 9, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawManananggal(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(Math.sin(e.anim * 2.4 + e.seed * 4) * 0.07);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 18, 11, 4, 0, 0, TAU);
    ctx.fill();
    const hy = -8 + Math.sin(e.anim * 3.2 + e.seed * 5) * 4;
    const flap = Math.sin(e.anim * 15 + e.seed * 6) * 12;
    // Wings
    for (const dir of [-1, 1] as const) {
      ctx.save();
      ctx.scale(dir, 1);
      const wg = ctx.createLinearGradient(0, hy - 10, 36, hy + 10);
      wg.addColorStop(0, "#2c1438");
      wg.addColorStop(1, "#160a1f");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(4, hy - 6);
      ctx.quadraticCurveTo(24, hy - 20 - flap, 38, hy - 12 - flap * 0.4);
      ctx.quadraticCurveTo(30, hy - 2, 34, hy + 6 + flap * 0.3);
      ctx.quadraticCurveTo(18, hy + 6, 5, hy + 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(160,110,220,0.55)";
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.strokeStyle = "rgba(120,80,170,0.5)";
      ctx.beginPath();
      ctx.moveTo(5, hy - 5);
      ctx.lineTo(30, hy - 12 - flap * 0.45);
      ctx.moveTo(5, hy - 2);
      ctx.lineTo(29, hy + 4 + flap * 0.2);
      ctx.stroke();
      ctx.restore();
    }
    // Torso
    const bg = ctx.createLinearGradient(0, hy - 8, 0, hy + 14);
    bg.addColorStop(0, "#3a1a4a");
    bg.addColorStop(1, "#1e0d29");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, hy + 2, 7.5, 11.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    ctx.beginPath();
    ctx.ellipse(-2.4, hy, 2.4, 7.4, 0.12, 0, TAU);
    ctx.fill();
    // Ragged cut
    ctx.fillStyle = "#12081a";
    for (let i = -5; i <= 5; i += 2.5) {
      ctx.beginPath();
      ctx.moveTo(i - 1.5, hy + 12);
      ctx.lineTo(i, hy + 17 + Math.abs(Math.sin(i * 2.3 + e.anim * 6)) * 3);
      ctx.lineTo(i + 1.5, hy + 12);
      ctx.closePath();
      ctx.fill();
    }
    // Hair
    ctx.strokeStyle = "#1c0c26";
    ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i, hy - 13);
      ctx.lineTo(i * 1.9 + Math.sin(e.anim * 4 + i) * 2, hy + 2);
      ctx.stroke();
    }
    // Head
    ctx.fillStyle = "#1c0c26";
    ctx.beginPath();
    ctx.arc(0, hy - 10, 6.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#c9b3c9";
    ctx.beginPath();
    ctx.arc(0, hy - 9, 4.8, 0, TAU);
    ctx.fill();
    // Eyes
    ctx.fillStyle = "rgba(255,60,100,0.35)";
    ctx.beginPath();
    ctx.arc(-2.1, hy - 9.5, 3, 0, TAU);
    ctx.arc(2.1, hy - 9.5, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.arc(-2.1, hy - 9.5, 1.4, 0, TAU);
    ctx.arc(2.1, hy - 9.5, 1.4, 0, TAU);
    ctx.fill();
    // Proboscis
    ctx.strokeStyle = "#b91c4b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, hy - 5);
    ctx.quadraticCurveTo(
      Math.sin(e.anim * 7) * 4,
      hy + 2,
      Math.sin(e.anim * 7 + 1) * 6,
      hy + 7 + Math.sin(e.anim * 9) * 2,
    );
    ctx.stroke();
    ctx.restore();
  }

  private drawTikbalang(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    px: number,
    py: number,
    scale = 1,
    king = false,
  ) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(scale, scale);
    const heading =
      e.state === "charge" || e.state === "windup"
        ? Math.atan2(e.dashY, e.dashX)
        : Math.atan2(py - e.y, px - e.x);
    const windup = e.state === "windup";
    const jitter = windup ? Math.sin(e.anim * 70) * 2 : 0;
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 25, 24, 7, 0, 0, TAU);
    ctx.fill();
    ctx.translate(jitter, 0);
    ctx.translate(0, -Math.abs(Math.sin(e.anim * 11)) * 1.4);
    const stride = Math.sin(e.anim * 11) * 4;
    const lean = Math.cos(heading) * 6;
    // Legs
    ctx.strokeStyle = "#241c10";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(-10 + stride, 24);
    ctx.moveTo(8, 8);
    ctx.lineTo(10 - stride, 24);
    ctx.stroke();
    ctx.fillStyle = "#0f0c07";
    ctx.beginPath();
    ctx.ellipse(-10 + stride, 25, 5, 3, 0, 0, TAU);
    ctx.ellipse(10 - stride, 25, 5, 3, 0, 0, TAU);
    ctx.fill();
    // Torso
    const tg = ctx.createLinearGradient(0, -16, 0, 12);
    tg.addColorStop(0, "#3a2f1b");
    tg.addColorStop(1, "#1c160c");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.ellipse(lean * 0.4, -2, 14, 17, 0, 0, TAU);
    ctx.fill();
    // Arms
    ctx.strokeStyle = "#2c2314";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.quadraticCurveTo(-24, 4, -20 + Math.sin(e.anim * 11) * 4, 18);
    ctx.moveTo(12, -6);
    ctx.quadraticCurveTo(24, 4, 20 - Math.sin(e.anim * 11) * 4, 18);
    ctx.stroke();
    // Horse head
    const hx = Math.cos(heading) * 7;
    const hy = -22 + Math.sin(heading) * 4;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(heading);
    // Mane
    ctx.fillStyle = "#141008";
    for (let i = -2; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-i * 3 - 3, -4);
      ctx.lineTo(-i * 3 - 10, -12 - i * 1.5);
      ctx.lineTo(-i * 3, -2);
      ctx.closePath();
      ctx.fill();
    }
    const hg = ctx.createLinearGradient(0, -8, 0, 8);
    hg.addColorStop(0, "#4a3b22");
    hg.addColorStop(1, "#241b0f");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.ellipse(4, 0, 15, 8, 0, 0, TAU);
    ctx.fill();
    // Muzzle
    ctx.fillStyle = "#1c140a";
    ctx.beginPath();
    ctx.ellipse(16, 2, 6, 4.6, 0, 0, TAU);
    ctx.fill();
    // Ears
    ctx.fillStyle = "#3a2f1b";
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(-9, -17);
    ctx.lineTo(0, -7);
    ctx.closePath();
    ctx.fill();
    // Eye
    ctx.fillStyle = "rgba(255,170,40,0.35)";
    ctx.beginPath();
    ctx.arc(5, -3, 4.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffb020";
    ctx.beginPath();
    ctx.arc(5, -3, 2.1, 0, TAU);
    ctx.fill();
    ctx.restore();
    // Rim highlight
    ctx.strokeStyle = "rgba(255,170,70,0.45)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(lean * 0.4, -2, 14, 17, 0, Math.PI * 1.05, Math.PI * 1.5);
    ctx.stroke();
    if (king) {
      // Storm aura
      const aura = ctx.createRadialGradient(0, -8, 4, 0, -8, 52);
      aura.addColorStop(0, "rgba(255,209,102,0.28)");
      aura.addColorStop(1, "rgba(255,209,102,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -8, 52, 0, TAU);
      ctx.fill();
      // Antler crown
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, -33);
      ctx.quadraticCurveTo(-20, -46, -26, -64);
      ctx.moveTo(-15, -44);
      ctx.lineTo(-26, -50);
      ctx.moveTo(-21, -55);
      ctx.lineTo(-13, -60);
      ctx.moveTo(8, -33);
      ctx.quadraticCurveTo(20, -46, 26, -64);
      ctx.moveTo(15, -44);
      ctx.lineTo(26, -50);
      ctx.moveTo(21, -55);
      ctx.lineTo(13, -60);
      ctx.stroke();
      ctx.fillStyle = "#b3261e";
      ctx.beginPath();
      ctx.arc(0, -35, 3.6, 0, TAU);
      ctx.fill();
      // Crackling arcs
      ctx.strokeStyle = "rgba(255,230,163,0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-24, -6);
      ctx.lineTo(-33, 2);
      ctx.lineTo(-26, 6);
      ctx.lineTo(-36, 17);
      ctx.moveTo(24, -6);
      ctx.lineTo(33, 2);
      ctx.lineTo(26, 6);
      ctx.lineTo(36, 17);
      ctx.stroke();
      // pauldrons
      ctx.fillStyle = "#c9a34e";
      ctx.beginPath();
      ctx.ellipse(-15, -8, 5.5, 4, -0.4, 0, TAU);
      ctx.ellipse(15, -8, 5.5, 4, 0.4, 0, TAU);
      ctx.fill();
    }
    if (windup) {
      ctx.strokeStyle = "rgba(255,90,50,0.6)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDuwende(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 12, 11, 3.6, 0, 0, TAU);
    ctx.fill();
    const hop = Math.abs(Math.sin(e.anim * 12 + e.seed * 6)) * 3.2;
    ctx.translate(0, -hop);
    ctx.rotate(Math.sin(e.anim * 8 + e.seed * 6) * 0.07);
    // Body
    ctx.fillStyle = "#2f8a52";
    ctx.beginPath();
    ctx.ellipse(0, 4, 7.4, 8.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.beginPath();
    ctx.ellipse(-2.4, 1.4, 2.2, 3.6, 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.lineTo(6, 5);
    ctx.stroke();
    // Feet
    ctx.fillStyle = "#3a2a16";
    ctx.beginPath();
    ctx.ellipse(-4, 12.4, 3.6, 2, 0, 0, TAU);
    ctx.ellipse(4, 12.4, 3.6, 2, 0, 0, TAU);
    ctx.fill();
    // Head
    ctx.fillStyle = "#e6b98d";
    ctx.beginPath();
    ctx.arc(0, -4, 6.4, 0, TAU);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(-12, -8.5);
    ctx.lineTo(-5, -1);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(5, -5);
    ctx.lineTo(12, -8.5);
    ctx.lineTo(5, -1);
    ctx.closePath();
    ctx.fill();
    // Glowing eyes
    ctx.fillStyle = "rgba(160,255,150,0.3)";
    ctx.beginPath();
    ctx.arc(-2.4, -5, 3.2, 0, TAU);
    ctx.arc(2.4, -5, 3.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#b9ff8a";
    ctx.beginPath();
    ctx.arc(-2.4, -5, 1.5, 0, TAU);
    ctx.arc(2.4, -5, 1.5, 0, TAU);
    ctx.fill();
    // Red pointed hat
    ctx.fillStyle = "#d93a2e";
    ctx.beginPath();
    ctx.moveTo(-7.5, -8);
    ctx.lineTo(2, -25);
    ctx.lineTo(9, -14);
    ctx.lineTo(7.5, -7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#5a1010";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = "#ffe6a3";
    ctx.beginPath();
    ctx.arc(2, -25, 2, 0, TAU);
    ctx.fill();
    // Lantern spark
    ctx.fillStyle = "rgba(255,214,120,0.3)";
    ctx.beginPath();
    ctx.arc(12, 3, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(12, 3, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  private drawNuno(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 26, 26, 7, 0, 0, TAU);
    ctx.fill();
    ctx.translate(0, Math.sin(e.anim * 2.4) * 1.6);
    // Boulder body
    const g = ctx.createLinearGradient(0, -24, 0, 26);
    g.addColorStop(0, "#8fa3a8");
    g.addColorStop(1, "#3a4c52");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-24, 10);
    ctx.quadraticCurveTo(-26, -16, -4, -23);
    ctx.quadraticCurveTo(18, -28, 24, -8);
    ctx.quadraticCurveTo(30, 10, 18, 22);
    ctx.quadraticCurveTo(0, 30, -18, 24);
    ctx.quadraticCurveTo(-24, 20, -24, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#16242a";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    ctx.beginPath();
    ctx.ellipse(-8, -13, 9, 3.6, -0.5, 0, TAU);
    ctx.fill();
    // Moss cap
    ctx.fillStyle = "#5f9a4a";
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.quadraticCurveTo(-14, -26, 2, -24);
    ctx.quadraticCurveTo(18, -24, 20, -10);
    ctx.quadraticCurveTo(8, -15, -2, -11);
    ctx.quadraticCurveTo(-12, -15, -20, -10);
    ctx.closePath();
    ctx.fill();
    // Sprouts & flowers
    ctx.strokeStyle = "#8fe07a";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(4, -35);
    ctx.moveTo(-3, -24);
    ctx.lineTo(-9, -33);
    ctx.moveTo(10, -23);
    ctx.lineTo(16, -31);
    ctx.stroke();
    ctx.fillStyle = "#fff6dc";
    ctx.beginPath();
    ctx.arc(4, -35, 2.2, 0, TAU);
    ctx.arc(-9, -33, 2, 0, TAU);
    ctx.arc(16, -31, 1.8, 0, TAU);
    ctx.fill();
    // Eyes
    for (const dir of [-1, 1]) {
      ctx.fillStyle = `rgba(143,216,255,${0.24 + 0.14 * Math.sin(e.anim * 3 + dir * 1.4 + e.seed * 6)})`;
      ctx.beginPath();
      ctx.arc(dir * 8, -2, 8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#c9ecff";
      ctx.beginPath();
      ctx.arc(dir * 8, -2, 2.6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#10242c";
      ctx.beginPath();
      ctx.arc(dir * 8, -2, 1.1, 0, TAU);
      ctx.fill();
    }
    // Brow cracks & grumpy mouth
    ctx.strokeStyle = "#22323a";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-17, -8);
    ctx.lineTo(-2, -5);
    ctx.moveTo(17, -8);
    ctx.lineTo(2, -5);
    ctx.moveTo(-8, 10);
    ctx.quadraticCurveTo(0, 6, 8, 10);
    ctx.stroke();
    // Side moss
    ctx.fillStyle = "rgba(95,154,74,0.85)";
    ctx.beginPath();
    ctx.arc(-20, 9, 5, 0, TAU);
    ctx.arc(20, 7, 4.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  private drawAswang(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    px: number,
  ) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = "rgba(0,0,0,0.36)";
    ctx.beginPath();
    ctx.ellipse(0, 21, 17, 5, 0, 0, TAU);
    ctx.fill();
    const dir = px >= e.x ? 1 : -1;
    const windup = e.state === "windup";
    const dash = e.state === "dash";
    if (windup) ctx.translate(Math.sin(e.anim * 65) * 1.6, 0);
    ctx.scale(dir, 1);
    if (dash) {
      ctx.translate(5, 0);
      ctx.scale(1.1, 0.94);
    }
    ctx.rotate(Math.sin(e.anim * 10 + e.seed * 5) * 0.05);
    // Tattered wing behind
    ctx.fillStyle = "#3a1010";
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.quadraticCurveTo(-28, -24 + Math.sin(e.anim * 10) * 4, -32, -2);
    ctx.quadraticCurveTo(-21, 0, -23, 13);
    ctx.quadraticCurveTo(-12, 4, -4, 4);
    ctx.closePath();
    ctx.fill();
    // Legs
    ctx.strokeStyle = "#2a0c0c";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(-9, 20);
    ctx.moveTo(5, 8);
    ctx.lineTo(10, 20);
    ctx.stroke();
    // Torso
    const g = ctx.createLinearGradient(0, -20, 0, 14);
    g.addColorStop(0, "#6b2424");
    g.addColorStop(1, "#260a0a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 13.5, 0, 0, TAU);
    ctx.fill();
    // Spine spikes
    ctx.fillStyle = "#2a0c0c";
    for (const [sx, sy] of [
      [-9, -8],
      [-8, -1],
      [-7, 6],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3);
      ctx.lineTo(sx - 7, sy - 5);
      ctx.lineTo(sx, sy + 3);
      ctx.closePath();
      ctx.fill();
    }
    // Arm & claws
    ctx.strokeStyle = "#451414";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(7, -4);
    ctx.quadraticCurveTo(18, 0, 24, 8);
    ctx.stroke();
    ctx.fillStyle = "#1a0606";
    ctx.beginPath();
    ctx.moveTo(22, 5);
    ctx.lineTo(32, 12);
    ctx.lineTo(24, 12);
    ctx.closePath();
    ctx.moveTo(23, 9);
    ctx.lineTo(30, 18);
    ctx.lineTo(22, 14);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.fillStyle = "#5a1c1c";
    ctx.beginPath();
    ctx.ellipse(5, -16, 10, 9, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.ellipse(2, -19, 5, 2.6, -0.4, 0, TAU);
    ctx.fill();
    // Ear
    ctx.fillStyle = "#3a1010";
    ctx.beginPath();
    ctx.moveTo(-3, -22);
    ctx.lineTo(-10, -33);
    ctx.lineTo(3, -24);
    ctx.closePath();
    ctx.fill();
    // Hair spikes
    ctx.fillStyle = "#140606";
    ctx.beginPath();
    ctx.moveTo(-2, -22);
    ctx.lineTo(-8, -29);
    ctx.lineTo(1, -24);
    ctx.closePath();
    ctx.fill();
    // Eyes
    ctx.fillStyle = "rgba(255,90,90,0.35)";
    ctx.beginPath();
    ctx.arc(3, -18, 4.4, 0, TAU);
    ctx.arc(10, -17, 3.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ff5a5a";
    ctx.beginPath();
    ctx.arc(3, -18, 1.8, 0, TAU);
    ctx.arc(10, -17, 1.5, 0, TAU);
    ctx.fill();
    // Mouth & fang
    ctx.strokeStyle = "#120404";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(7, -11);
    ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.fillStyle = "#f4d6c4";
    ctx.beginPath();
    ctx.moveTo(11, -11);
    ctx.lineTo(13, -6);
    ctx.lineTo(15, -10.5);
    ctx.closePath();
    ctx.fill();
    // Tongue
    ctx.strokeStyle = "#d92c3c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(11, -9);
    ctx.quadraticCurveTo(18, 0 + Math.sin(e.anim * 8) * 2, 14, 8);
    ctx.stroke();
    if (windup) {
      ctx.strokeStyle = "rgba(255,90,90,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.r + 8, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMangkukulam(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 13, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.translate(0, Math.sin(e.anim * 2.6 + e.seed * 5) * 3);
    ctx.rotate(Math.sin(e.anim * 2.1 + e.seed * 4) * 0.06);
    // Green aura
    const aura = ctx.createRadialGradient(6, 2, 2, 6, 2, 32);
    aura.addColorStop(0, "rgba(125,255,155,0.28)");
    aura.addColorStop(1, "rgba(125,255,155,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(6, 2, 32, 0, TAU);
    ctx.fill();
    // Hooded shawl
    ctx.fillStyle = "#1c1428";
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.quadraticCurveTo(18, -19, 20, 6);
    ctx.quadraticCurveTo(20, 21, 8, 27);
    ctx.lineTo(-8, 27);
    ctx.quadraticCurveTo(-20, 21, -20, 6);
    ctx.quadraticCurveTo(-18, -19, 0, -25);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#0a0710";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Hood opening
    ctx.fillStyle = "#0c0912";
    ctx.beginPath();
    ctx.ellipse(2, -8, 9.6, 10.6, 0, 0, TAU);
    ctx.fill();
    // Face
    ctx.fillStyle = "#b9c79a";
    ctx.beginPath();
    ctx.ellipse(3, -8, 6.4, 7.6, 0, 0, TAU);
    ctx.fill();
    // Glowing eyes
    ctx.fillStyle = "rgba(140,255,150,0.35)";
    ctx.beginPath();
    ctx.arc(0.6, -9, 3, 0, TAU);
    ctx.arc(6, -9, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#b9ff9a";
    ctx.beginPath();
    ctx.arc(0.6, -9, 1.5, 0, TAU);
    ctx.arc(6, -9, 1.5, 0, TAU);
    ctx.fill();
    // Hooked nose & grin
    ctx.strokeStyle = "#4a5236";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -7);
    ctx.lineTo(9, -2.5);
    ctx.lineTo(4.5, -1.5);
    ctx.stroke();
    ctx.strokeStyle = "#2a1a10";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-1, -2.5);
    ctx.quadraticCurveTo(3, 0.5, 8, -2.5);
    ctx.stroke();
    // Glowing doll held out
    ctx.fillStyle = "rgba(125,255,155,0.3)";
    ctx.beginPath();
    ctx.arc(15, 10, 11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#c4ffd0";
    ctx.beginPath();
    ctx.arc(15, 6.5, 3.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#9cffb0";
    ctx.beginPath();
    ctx.ellipse(15, 12.5, 3, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#1c5a2c";
    ctx.beginPath();
    ctx.arc(14, 6.3, 0.8, 0, TAU);
    ctx.arc(16.2, 6.3, 0.8, 0, TAU);
    ctx.fill();
    // Little sleeve holding the doll
    ctx.fillStyle = "#2a1f3a";
    ctx.beginPath();
    ctx.ellipse(10, 11, 4.6, 3.4, -0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  private drawKapre(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(1.16, 1.16);
    const breathe = Math.sin(e.anim * 2.2);
    ctx.scale(1 + breathe * 0.016, 1 + breathe * 0.022);
    const aura = ctx.createRadialGradient(0, -10, 10, 0, -10, 100);
    aura.addColorStop(0, "rgba(70,45,25,0.55)");
    aura.addColorStop(1, "rgba(70,45,25,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -10, 100, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 44, 54, 14, 0, 0, TAU);
    ctx.fill();
    const bob = Math.sin(e.anim * 2.4) * 3;
    const sway = Math.sin(e.anim * 2.1) * 4;
    ctx.translate(0, bob);
    // Feet
    ctx.fillStyle = "#14110b";
    ctx.beginPath();
    ctx.ellipse(-20, 36, 16, 12, 0, 0, TAU);
    ctx.ellipse(20, 36, 16, 12, 0, 0, TAU);
    ctx.fill();
    // Arms
    ctx.strokeStyle = "#211b11";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-36, -12);
    ctx.quadraticCurveTo(-58, 8, -50 - sway, 36);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(36, -12);
    ctx.quadraticCurveTo(58, 8, 50 + sway, 36);
    ctx.stroke();
    // Torso
    const tg = ctx.createLinearGradient(0, -40, 0, 42);
    tg.addColorStop(0, "#302718");
    tg.addColorStop(1, "#16120b");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-38, -20);
    ctx.quadraticCurveTo(-46, 12, -30, 40);
    ctx.lineTo(30, 40);
    ctx.quadraticCurveTo(46, 12, 38, -20);
    ctx.quadraticCurveTo(0, -34, -38, -20);
    ctx.closePath();
    ctx.fill();
    // Bark texture
    ctx.strokeStyle = "rgba(110,96,58,0.5)";
    ctx.lineWidth = 2.2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 11 - 4, -16);
      ctx.quadraticCurveTo(i * 11 + 5, 8, i * 11 - 2, 34);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(74,110,60,0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-32, -8);
    ctx.quadraticCurveTo(-18, -2, -26, 12);
    ctx.moveTo(34, 4);
    ctx.quadraticCurveTo(22, 12, 30, 22);
    ctx.stroke();
    // Ember core
    const core = 0.5 + 0.5 * Math.sin(e.anim * 5);
    ctx.fillStyle = `rgba(255,110,40,${0.12 + 0.08 * core})`;
    ctx.beginPath();
    ctx.arc(0, 4, 26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(255,150,60,${0.35 + 0.25 * core})`;
    ctx.beginPath();
    ctx.arc(0, 4, 7, 0, TAU);
    ctx.fill();
    // Head
    ctx.fillStyle = "#3a2f1b";
    ctx.beginPath();
    ctx.ellipse(0, -38, 27, 24, 0, 0, TAU);
    ctx.fill();
    // Heavy brow
    ctx.fillStyle = "#17130c";
    ctx.beginPath();
    ctx.moveTo(-22, -46);
    ctx.quadraticCurveTo(0, -53, 22, -46);
    ctx.quadraticCurveTo(0, -40, -22, -46);
    ctx.closePath();
    ctx.fill();
    // Eyes
    for (const dir of [-1, 1]) {
      ctx.fillStyle = `rgba(255,90,40,${0.28 + 0.14 * Math.sin(e.anim * 5)})`;
      ctx.beginPath();
      ctx.arc(dir * 10, -40, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ff7a36";
      ctx.beginPath();
      ctx.arc(dir * 10, -40, 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffe0b0";
      ctx.beginPath();
      ctx.arc(dir * 10 - 1, -41, 1.4, 0, TAU);
      ctx.fill();
    }
    // Mouth
    ctx.strokeStyle = "#0e0a06";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.quadraticCurveTo(0, -20, 12, -26);
    ctx.stroke();
    // Teeth
    ctx.fillStyle = "#d8c8a0";
    for (const tx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(tx - 2.5, -24.5);
      ctx.lineTo(tx, -19.5);
      ctx.lineTo(tx + 2.5, -24.5);
      ctx.closePath();
      ctx.fill();
    }
    // Moss beard
    ctx.strokeStyle = "rgba(76,106,58,0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.quadraticCurveTo(-20, -12, -17, -2);
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(4, -10, 1, 2);
    ctx.moveTo(16, -24);
    ctx.quadraticCurveTo(20, -12, 17, -4);
    ctx.stroke();
    // Cigar
    ctx.strokeStyle = "#4a3220";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, -27);
    ctx.lineTo(34, -22);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,140,50,${0.6 + 0.4 * core})`;
    ctx.beginPath();
    ctx.arc(35, -21.6, 3.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  private drawBanner(ctx: CanvasRenderingContext2D) {
    const b = this.banner;
    if (!b) return;
    const elapsed = b.max - b.life;
    const alpha = clamp(
      Math.min(elapsed / 0.22, b.life / 0.45),
      0,
      1,
    );
    const slide = (1 - clamp(elapsed / 0.3, 0, 1)) * -20;
    const cx = this.w / 2;
    const y = this.h * 0.2 + slide;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const band = ctx.createLinearGradient(0, 0, this.w, 0);
    band.addColorStop(0, "rgba(0,0,0,0)");
    band.addColorStop(0.5, "rgba(2,10,8,0.62)");
    band.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = band;
    ctx.fillRect(0, y - 38, this.w, 76);
    const size = clamp(this.w * 0.042, 24, 46);
    ctx.font = `900 ${size}px "Cinzel", Georgia, serif`;
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(20,8,2,0.75)";
    ctx.strokeText(b.text, cx, y);
    const tg = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
    tg.addColorStop(0, "#fff0b8");
    tg.addColorStop(0.5, "#f2c14e");
    tg.addColorStop(1, "#d98a2b");
    ctx.fillStyle = tg;
    ctx.fillText(b.text, cx, y);
    if (b.sub) {
      ctx.font = '500 14px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = "rgba(244,234,210,0.9)";
      ctx.fillText(b.sub, cx, y + size * 0.72);
    }
    ctx.restore();
  }
}
