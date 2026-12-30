import { Sfx, type SoundName } from "./audio";
import type { MusicScene } from "./music";
import {
  BOSS_DOWN,
  BOSS_VOICE,
  CHARACTERS,
  ENEMIES,
  ENDLESS_BOSSES,
  HERO_VOICE,
  INTRO_BANNER,
  ITEMS,
  MAPS,
  PASSIVES,
  PASSIVE_ORDER,
  REVIVE_BANNER,
  TAU,
  WEAPONS,
  WEAPON_ORDER,
  WORLD,
  bossDeathLine,
  bossIntroFor,
  enemyName,
  getChapterDef,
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
import type {
  ActiveSkillKind,
  EnemyArch,
  EnemyVisual,
  UltimateSkillKind,
} from "./data/types";

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** Stable positive 32-bit hash for content ids. */
function hashId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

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

const MAX_ENEMIES = 200;
const MAX_PARTICLES = 700;
const MAX_TEXTS = 90;
const ENDLESS_CYCLE = 140;

// Voiced bosses (recorded MP3s). Other bosses use subtitles + synthesized vocals.
const VOICED_BOSSES = new Set(["kapre", "haring_tikbalang"]);
// Legacy heroes that have bespoke hand-drawn bodies (babaylan is drawn separately).
const LEGACY_HERO_DRAW = new Set(["bagani", "albularyo", "mandaragat", "paraluman"]);

// Measured neural clip lengths (seconds) so following lines never cut a clip off.
const BOSS_TAUNT_SECONDS: Record<string, Record<Language, number>> = {
  kapre: { en: 2.9, tl: 4.3 },
  haring_tikbalang: { en: 4.6, tl: 5.3 },
};
const BOSS_DEATH_SECONDS: Record<string, Record<Language, number>> = {
  kapre: { en: 4.2, tl: 4.9 },
  haring_tikbalang: { en: 4.0, tl: 3.9 },
};
const VICTORY_BEAT_SECONDS = 2.1;

const DODGE_COST = 28;
const DODGE_IFRAMES = 0.38;
const DODGE_TIME = 0.17;
const DODGE_SPEED = 860;

// Distinct signature-cast flourish per hero (heroes without a bespoke cue fall back to "cast").
const CAST_SFX: Record<CharacterId, SoundName> = {
  babaylan: "castBabaylan",
  bagani: "castBagani",
  albularyo: "castAlbularyo",
  mandaragat: "castMandaragat",
  paraluman: "castParaluman",
};

function castSfxFor(id: CharacterId): SoundName {
  return CAST_SFX[id] ?? "cast";
}

function mapMusicScene(mapId: MapId): "baryo" | "gubat" {
  if (mapId === "baryo" || mapId === "dagat" || mapId === "lungsod") return "baryo";
  return "gubat";
}

/* ------------------------------------------------------------------ */
/*  THEME BACKGROUND PALETTES                                          */
/* ------------------------------------------------------------------ */

interface ThemePalette {
  g0: string;
  g1: string;
  g2: string;
  g3: string;
  blotches: string[];
  clear0: string;
  clear1: string;
  clear2: string;
  patch: string;
  grassA: string;
  grassB: string;
  pebbleA: string;
  pebbleB: string;
  mandala: string;
  outside: string;
  fence: string;
  fenceHi: string;
  post: string;
  postHi: string;
  inner: string;
}

const THEME_PALETTES: Record<MapId, ThemePalette> = {
  gubat: {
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
  },
  baryo: {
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
  },
  dagat: {
    g0: "#0f3c4a",
    g1: "#0a2c3c",
    g2: "#061d2b",
    g3: "#03111b",
    blotches: [
      "rgba(30,100,120,0.2)",
      "rgba(6,34,52,0.3)",
      "rgba(70,150,160,0.1)",
      "rgba(140,190,210,0.07)",
      "rgba(30,80,90,0.14)",
    ],
    clear0: "rgba(110,150,120,0.28)",
    clear1: "rgba(60,110,100,0.13)",
    clear2: "rgba(60,110,100,0)",
    patch: "rgba(2,16,24,0.28)",
    grassA: "rgba(86,170,170,0.32)",
    grassB: "rgba(40,120,130,0.38)",
    pebbleA: "rgba(150,180,180,0.4)",
    pebbleB: "rgba(60,90,100,0.55)",
    mandala: "rgba(160,235,255,0.09)",
    outside: "rgba(1,8,12,0.82)",
    fence: "#16323c",
    fenceHi: "rgba(140,210,230,0.28)",
    post: "#1f4450",
    postHi: "rgba(170,230,245,0.3)",
    inner: "rgba(160,235,255,0.10)",
  },
  bundok: {
    g0: "#20361f",
    g1: "#162815",
    g2: "#0c1b0e",
    g3: "#060f07",
    blotches: [
      "rgba(86,120,60,0.18)",
      "rgba(20,50,30,0.3)",
      "rgba(110,140,80,0.1)",
      "rgba(60,80,40,0.16)",
      "rgba(90,110,70,0.1)",
    ],
    clear0: "rgba(120,104,60,0.34)",
    clear1: "rgba(76,70,42,0.15)",
    clear2: "rgba(76,70,42,0)",
    patch: "rgba(6,14,8,0.24)",
    grassA: "rgba(120,160,80,0.42)",
    grassB: "rgba(70,110,60,0.5)",
    pebbleA: "rgba(130,130,110,0.42)",
    pebbleB: "rgba(70,76,62,0.55)",
    mandala: "rgba(232,210,140,0.08)",
    outside: "rgba(2,8,4,0.82)",
    fence: "#223220",
    fenceHi: "rgba(150,180,110,0.3)",
    post: "#2e4228",
    postHi: "rgba(190,210,150,0.32)",
    inner: "rgba(232,210,140,0.10)",
  },
  latian: {
    g0: "#1c302c",
    g1: "#12221f",
    g2: "#0a1514",
    g3: "#040b0a",
    blotches: [
      "rgba(40,84,70,0.2)",
      "rgba(10,36,30,0.32)",
      "rgba(70,96,54,0.12)",
      "rgba(34,60,74,0.18)",
      "rgba(60,70,40,0.1)",
    ],
    clear0: "rgba(70,84,58,0.36)",
    clear1: "rgba(44,54,40,0.16)",
    clear2: "rgba(44,54,40,0)",
    patch: "rgba(20,30,30,0.26)",
    grassA: "rgba(100,150,90,0.4)",
    grassB: "rgba(50,100,80,0.48)",
    pebbleA: "rgba(80,96,90,0.42)",
    pebbleB: "rgba(44,58,56,0.55)",
    mandala: "rgba(150,230,190,0.08)",
    outside: "rgba(1,8,8,0.84)",
    fence: "#1c332c",
    fenceHi: "rgba(110,170,140,0.28)",
    post: "#274238",
    postHi: "rgba(150,205,170,0.3)",
    inner: "rgba(150,230,190,0.10)",
  },
  lungsod: {
    g0: "#231f33",
    g1: "#181527",
    g2: "#0e0c1a",
    g3: "#07060f",
    blotches: [
      "rgba(70,60,110,0.18)",
      "rgba(20,18,40,0.32)",
      "rgba(120,80,90,0.1)",
      "rgba(40,70,100,0.16)",
      "rgba(90,70,50,0.1)",
    ],
    clear0: "rgba(86,74,86,0.32)",
    clear1: "rgba(54,46,60,0.14)",
    clear2: "rgba(54,46,60,0)",
    patch: "rgba(8,8,16,0.28)",
    grassA: "rgba(110,110,140,0.25)",
    grassB: "rgba(70,70,100,0.3)",
    pebbleA: "rgba(120,120,150,0.35)",
    pebbleB: "rgba(60,60,90,0.5)",
    mandala: "rgba(255,190,120,0.08)",
    outside: "rgba(1,2,6,0.85)",
    fence: "#242138",
    fenceHi: "rgba(160,150,220,0.26)",
    post: "#32304a",
    postHi: "rgba(200,190,250,0.3)",
    inner: "rgba(255,190,120,0.10)",
  },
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
  // Expanded combat state
  critChance: number;
  critMul: number;
  lifesteal: number;
  thorns: number;
  areaMul: number;
  shield: number;
  stamina: number;
  maxStamina: number;
  staminaDelay: number;
  dodgeCd: number;
  dodgeT: number;
  dodgeDirX: number;
  dodgeDirY: number;
  activeCd: number;
  activeMax: number;
  ultCharge: number;
  ultChargeMax: number;
  ultTime: number;
  ultKind: UltimateSkillKind | null;
  ultTick: number;
  dmgBoostT: number;
  speedBoostT: number;
  // Last input direction (for dodge / dash)
  aimX: number;
  aimY: number;
}

type EnemyState = "walk" | "windup" | "dash" | "charge" | "hidden";

interface StatusFx {
  slowT: number;
  slowMul: number;
  stunT: number;
  burnT: number;
  burnTick: number;
  burnDps: number;
}

interface Enemy {
  id: number;
  type: EnemyId;
  arch: EnemyArch;
  x: number;
  y: number;
  kx: number;
  ky: number;
  hp: number;
  maxHp: number;
  r: number;
  speed: number;
  baseSpeed: number;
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
  fx: StatusFx;
  orbitPhase: number;
  orbitR: number;
  emergeT: number;
  isBoss: boolean;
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
  kind?: "spear" | "arrow" | "kris" | "orb" | "star";
  color?: string;
  /** Boomerang blades return to the hero */
  boomerang?: boolean;
  originX?: number;
  originY?: number;
  maxDist?: number;
  traveled?: number;
  outbound?: boolean;
}

type EShotKind =
  | "blood"
  | "smoke"
  | "curse"
  | "thunder"
  | "venom"
  | "ice"
  | "water"
  | "fire"
  | "shadow";

interface EShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  life: number;
  kind: EShotKind;
  anim: number;
  color?: string;
  slow?: number;
  // Optional homing/acceleration patterns
  homing?: number;
  gravity?: number;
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
  /** Gold pickups (from loot drops) */
  gold?: number;
  kind?: "xp" | "gold" | "heal";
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
  color?: string;
  stun?: number;
  slow?: number;
  slowT?: number;
  burn?: number;
  fromPlayer?: boolean;
}

interface Ally {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  maxTtl: number;
  cd: number;
  dmg: number;
  color: string;
  angle: number;
  seed: number;
  range: number;
  kind: "spirit" | "bird" | "blade" | "seed";
}

interface Field {
  x: number;
  y: number;
  r: number;
  maxR: number;
  t: number;
  maxT: number;
  tick: number;
  tickRate: number;
  dmg: number;
  color: string;
  kind: "burn" | "slow" | "blackhole" | "holy" | "frost";
  pull?: number;
  slow?: number;
  follow?: boolean;
}

interface Slash {
  x: number;
  y: number;
  angle: number;
  arc: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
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
  /** Low-effects mode for weaker devices: fewer particles, softer screen shake. */
  private lowQuality = false;
  private weaponMastery: Record<string, number> = {};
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
    kritiko: 0,
    sipsip: 0,
    lawak: 0,
  };
  private shots: Shot[] = [];
  private eshots: EShot[] = [];
  private gems: Gem[] = [];
  private waves: Wave[] = [];
  private bolts: Bolt[] = [];
  private particles: Particle[] = [];
  private texts: FloatText[] = [];
  private allies: Ally[] = [];
  private fields: Field[] = [];
  private slashes: Slash[] = [];
  private alibataHits = new Map<number, number>();

  // Hero skills & item triggers
  private activeKind: ActiveSkillKind = "nova";
  private activePower = 3;
  private ultKindId: UltimateSkillKind = "cataclysm";
  private ultPower = 7;
  private itemTriggers: {
    novaOnHurt: number;
    healOnKill: number;
    slowAura: number;
    ultBurst: number;
  } = { novaOnHurt: 0, healOnKill: 0, slowAura: 0, ultBurst: 0 };
  private novaCd = 0;
  private itemNovaCd = 0;
  private ultraFlash = 0;
  private goldCollected = 0;
  private enemyKills: Record<string, number> = {};
  private bossesDefeated: string[] = [];
  private topHit = 0;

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
    this.sfx.setMusicScene(mapMusicScene(this.mapId));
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

  /** Music level 0–100 from Settings. */
  setMusicVolume(percent: number) {
    this.sfx.setMusicVolume(percent);
  }

  /** Sound-effects & voice level 0–100 from Settings. */
  setSfxVolume(percent: number) {
    this.sfx.setSfxVolume(percent);
  }

  /** Visual effects quality (Settings → Display). */
  setQuality(quality: "high" | "low") {
    this.lowQuality = quality === "low";
    if (this.lowQuality && this.particles.length > 200) {
      this.particles.length = 200;
    }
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

  /** Trigger the hero's active skill (E key / touch button). */
  useActive() {
    if (this.phase !== "playing" || this.ending) return;
    this.castActive();
  }

  /** Trigger the hero's charged ultimate (Q key / touch button). */
  useUltimate() {
    if (this.phase !== "playing" || this.ending) return;
    this.castUltimate();
  }

  /** Dodge roll (Space / touch button). */
  tryDodge() {
    if (this.phase !== "playing" || this.ending) return;
    this.doDodge();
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
      critChance: 0.05,
      critMul: 1.75,
      lifesteal: 0,
      thorns: 0,
      areaMul: 1,
      shield: 0,
      stamina: 100,
      maxStamina: 100,
      staminaDelay: 0,
      dodgeCd: 0,
      dodgeT: 0,
      dodgeDirX: 1,
      dodgeDirY: 0,
      activeCd: 0,
      activeMax: 9,
      ultCharge: 0,
      ultChargeMax: 30,
      ultTime: 0,
      ultKind: null,
      ultTick: 0,
      dmgBoostT: 0,
      speedBoostT: 0,
      aimX: 1,
      aimY: 0,
    };
  }

  private resetRun(config: RunConfig) {
    this.lang = config.language;
    this.mode = config.mode;
    this.mapId = config.mapId;
    this.chapterId = config.chapterId;
    this.charId = config.characterId;
    this.relics = new Set(config.relics);
    this.reviveReady = false;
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
    const hero = CHARACTERS[this.charId] ?? CHARACTERS["babaylan"];
    this.charId = hero.id;
    this.castColor = hero.castColor;
    this.castLock = 0;
    this.weaponMastery = { ...(config.weaponMastery ?? {}) };
    this.runToken += 1;

    // Hero active / ultimate kits
    this.activeKind = (hero.active?.kind as ActiveSkillKind) ?? "nova";
    this.activePower = hero.active?.power ?? 3;
    this.ultKindId = (hero.ultimate?.kind as UltimateSkillKind) ?? "cataclysm";
    this.ultPower = hero.ultimate?.power ?? 7;

    // Item triggers, revive and starting shield from the equipped loadout
    this.itemTriggers = { novaOnHurt: 0, healOnKill: 0, slowAura: 0, ultBurst: 0 };
    let revive = false;
    let shieldStart = 0;
    for (const id of this.relics) {
      const it = ITEMS[id];
      if (!it) continue;
      const lv = Math.min(5, Math.max(1, config.itemLevels?.[id] ?? 1));
      const f = 1 + 0.2 * (lv - 1);
      const tp = (it.triggerPower ?? 0) * f;
      if (it.trigger === "novaOnHurt") this.itemTriggers.novaOnHurt += tp;
      else if (it.trigger === "healOnKill") this.itemTriggers.healOnKill += tp;
      else if (it.trigger === "slowAura") this.itemTriggers.slowAura += tp;
      else if (it.trigger === "ultBurst") this.itemTriggers.ultBurst += tp;
      else if (it.trigger === "shieldStart") shieldStart += tp;
      else if (it.trigger === "revive") revive = true;
      if (it.effect.revive) revive = true;
    }
    this.reviveReady = revive;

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
    this.allies = [];
    this.fields = [];
    this.slashes = [];
    this.alibataHits.clear();
    this.passiveLevels = {
      tapang: 0,
      bilis: 0,
      buhay: 0,
      alipato: 0,
      galaw: 0,
      balat: 0,
      puso: 0,
      kritiko: 0,
      sipsip: 0,
      lawak: 0,
    };
    this.weapons = [
      { id: hero.startWeapon, level: 1, cd: 0.22, angle: 0 },
    ];
    this.player = this.freshPlayer();
    this.recalcStats();
    this.player.hp = this.player.maxHp;
    this.player.stamina = this.player.maxStamina;
    this.player.activeCd = 0;
    this.player.activeMax = hero.active?.cooldown ?? 9;
    this.player.ultChargeMax = hero.ultimate?.cooldown ?? 30;
    this.player.ultCharge = Math.min(0.85, this.itemTriggers.ultBurst / 100);
    this.player.shield = shieldStart;
    this.novaCd = 0;
    this.itemNovaCd = 0;
    this.ultraFlash = 0;
    this.goldCollected = 0;
    this.enemyKills = {};
    this.bossesDefeated = [];
    this.topHit = 0;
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
      const ch = this.chapterId ? getChapterDef(this.chapterId) : undefined;
      if (ch) {
        for (const e of ch.timeline) {
          events.push({ ...e, enemies: { ...e.enemies } });
        }
      }
    } else {
      const map = MAPS[this.mapId];
      for (let c = 0; c < 12; c++) {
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
      const rotation = ENDLESS_BOSSES[this.mapId] ?? [map.bossId, "kapre"];
      for (let k = 0; k < 18; k++) {
        const boss = rotation[k % rotation.length];
        const intro = bossIntroFor(boss, this.lang);
        events.push({
          t: 85 + k * 95,
          kind: "boss",
          nameL: intro.nameL,
          subL: intro.subL,
          enemies: { [boss]: 1 },
          hpMul: 1 + k * 0.3,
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
    const th = THEME_PALETTES[mapId] ?? THEME_PALETTES.baryo;

    // Theme-specific ground decor (water ripples, reeds, paving stones, terraces)
    const tileTheme = (g: CanvasRenderingContext2D) => {
      if (mapId === "dagat") {
        g.strokeStyle = "rgba(170,225,240,0.14)";
        for (let i = 0; i < 60; i++) {
          const x = rand(80, WORLD.w - 80);
          const y = rand(80, WORLD.h - 80);
          const w = rand(40, 130);
          g.lineWidth = rand(1.5, 3);
          g.beginPath();
          g.moveTo(x - w / 2, y);
          g.quadraticCurveTo(x, y - rand(6, 14), x + w / 2, y);
          g.stroke();
        }
        for (let i = 0; i < 18; i++) {
          const x = rand(100, WORLD.w - 100);
          const y = rand(100, WORLD.h - 100);
          g.fillStyle = "rgba(200,230,220,0.16)";
          g.beginPath();
          g.ellipse(x, y, rand(26, 70), rand(12, 26), rand(0, Math.PI), 0, Math.PI * 2);
          g.fill();
        }
      } else if (mapId === "lungsod") {
        g.strokeStyle = "rgba(190,180,230,0.09)";
        g.lineWidth = 2;
        for (let x = 120; x < WORLD.w; x += 150) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, WORLD.h);
          g.stroke();
        }
        for (let y = 120; y < WORLD.h; y += 150) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(WORLD.w, y);
          g.stroke();
        }
        // Warm street-lamp halos
        for (let i = 0; i < 16; i++) {
          const x = rand(140, WORLD.w - 140);
          const y = rand(140, WORLD.h - 140);
          const glow = g.createRadialGradient(x, y, 2, x, y, 90);
          glow.addColorStop(0, "rgba(255,190,120,0.16)");
          glow.addColorStop(1, "rgba(255,190,120,0)");
          g.fillStyle = glow;
          g.beginPath();
          g.arc(x, y, 90, 0, Math.PI * 2);
          g.fill();
        }
      } else if (mapId === "latian") {
        for (let i = 0; i < 26; i++) {
          const x = rand(100, WORLD.w - 100);
          const y = rand(100, WORLD.h - 100);
          const rx = rand(30, 95);
          const ry = rand(14, 40);
          g.fillStyle = "rgba(40,80,80,0.34)";
          g.beginPath();
          g.ellipse(x, y, rx, ry, rand(0, Math.PI), 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = "rgba(150,220,200,0.12)";
          g.lineWidth = 1.6;
          g.beginPath();
          g.ellipse(x, y, rx * 0.6, ry * 0.5, 0, 0, Math.PI * 2);
          g.stroke();
        }
        // Reeds along the edges
        g.strokeStyle = "rgba(150,190,120,0.4)";
        g.lineWidth = 2;
        for (let i = 0; i < 220; i++) {
          const edge = rand(0, 1) < 0.5;
          const x = edge ? rand(WORLD.pad, WORLD.pad + 160) : rand(WORLD.w - WORLD.pad - 160, WORLD.w - WORLD.pad);
          const y = rand(WORLD.pad, WORLD.h - WORLD.pad);
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + rand(-10, 10), y - 18, x + rand(-18, 18), y - rand(22, 44));
          g.stroke();
        }
      } else if (mapId === "bundok") {
        // Terraced field contours on the outer slopes
        g.strokeStyle = "rgba(170,200,120,0.16)";
        for (let i = 0; i < 12; i++) {
          const yBase = 140 + i * 130;
          g.lineWidth = 2.2;
          g.beginPath();
          for (let x = 80; x <= WORLD.w - 80; x += 60) {
            const yy = yBase + Math.sin(x * 0.008 + i) * 22;
            if (x === 80) g.moveTo(x, yy);
            else g.lineTo(x, yy);
          }
          g.stroke();
        }
      }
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

    tileTheme(g);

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
    if (this.phase === "playing") {
      if (code === "KeyE") {
        this.castActive();
        return;
      }
      if (code === "KeyQ") {
        this.castUltimate();
        return;
      }
      if (code === "Space") {
        this.doDodge();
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
    this.updateSkills(dt);
    this.updateWeapons(dt);
    this.updateWaves(dt);
    this.updateShots(dt);
    this.updateEnemies(dt);
    this.separateEnemies();
    this.updateDirector(dt);
    this.updateEShots(dt);
    this.updateAllies(dt);
    this.updateFields(dt);
    this.updateGems(dt);
    this.updateParticles(dt);
    this.updateTexts(dt);
    this.updateBolts(dt);
    this.updateSlashes(dt);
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

  /** Current movement input vector (normalized, length <= 1). */
  private readInput(): { x: number; y: number } {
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
    return { x: ix, y: iy };
  }

  /** Direction the hero is aiming in (movement input, else last aim/facing). */
  private aimDir(): { x: number; y: number } {
    const inp = this.readInput();
    const len = Math.hypot(inp.x, inp.y);
    if (len > 0.25) return { x: inp.x / len, y: inp.y / len };
    const p = this.player;
    const al = Math.hypot(p.aimX, p.aimY) || 1;
    return { x: p.aimX / al, y: p.aimY / al };
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    const { x: ix, y: iy } = this.readInput();
    const len = Math.hypot(ix, iy);
    if (len > 0.25) {
      p.aimX = ix / len;
      p.aimY = iy / len;
    }

    // Timers: dodge, stamina, skills, boosts
    if (p.dodgeCd > 0) p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    if (p.staminaDelay > 0) p.staminaDelay -= dt;
    else p.stamina = Math.min(p.maxStamina, p.stamina + 27 * dt);
    if (p.activeCd > 0) p.activeCd = Math.max(0, p.activeCd - dt);
    if (p.ultTime > 0) {
      p.ultTime = Math.max(0, p.ultTime - dt);
    } else if (!this.ending) {
      p.ultCharge = Math.min(
        1,
        p.ultCharge + (dt / Math.max(6, p.ultChargeMax)),
      );
    }
    if (p.dmgBoostT > 0) {
      p.dmgBoostT -= dt;
      if (p.dmgBoostT <= 0) {
        p.dmgBoostT = 0;
        this.recalcStats();
      }
    }
    if (p.speedBoostT > 0) {
      p.speedBoostT -= dt;
      if (p.speedBoostT <= 0) {
        p.speedBoostT = 0;
        this.recalcStats();
      }
    }

    if (p.dodgeT > 0) {
      p.dodgeT = Math.max(0, p.dodgeT - dt);
      p.vx = p.dodgeDirX * DODGE_SPEED;
      p.vy = p.dodgeDirY * DODGE_SPEED;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (Math.random() < dt * 40) {
        this.addParticle({
          x: p.x + rand(-6, 6),
          y: p.y + rand(-4, 10),
          vx: rand(-12, 12),
          vy: rand(-22, -6),
          life: 0.28,
          size: rand(3, 5),
          color: this.castColor,
          glow: true,
          drag: 2,
        });
      }
    } else {
      const sp = 235 * p.speedMul;
      const k = 1 - Math.exp(-dt * 14);
      p.vx = lerp(p.vx, ix * sp, k);
      p.vy = lerp(p.vy, iy * sp, k);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    const min = WORLD.pad + p.r + 8;
    p.x = clamp(p.x, min, WORLD.w - min);
    p.y = clamp(p.y, min, WORLD.h - min);
    if (Math.abs(ix) > 0.25) p.facing = ix > 0 ? 1 : -1;
    const baseSp = 235 * p.speedMul;
    p.moving = clamp(Math.hypot(p.vx, p.vy) / Math.max(1, baseSp), 0, 1);
    if (p.moving > 0.05 && p.dodgeT <= 0) p.anim += dt;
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

  /* ---------------------------------------------------------------- */
  /*  HERO SKILLS: DODGE, ACTIVE (E), ULTIMATE (Q)                    */
  /* ---------------------------------------------------------------- */

  private doDodge() {
    const p = this.player;
    if (this.ending || p.dodgeT > 0 || p.dodgeCd > 0 || p.stamina < DODGE_COST) return;
    const dir = this.aimDir();
    p.dodgeDirX = dir.x;
    p.dodgeDirY = dir.y;
    p.dodgeT = DODGE_TIME;
    p.dodgeCd = 0.5;
    p.invuln = Math.max(p.invuln, DODGE_IFRAMES);
    p.stamina = Math.max(0, p.stamina - DODGE_COST);
    p.staminaDelay = 0.42;
    this.sfx.play("dodge");
    this.spawnBurst(
      p.x,
      p.y + 6,
      8,
      ["#fff3d6", this.castColor, "#9ae6ff"],
      30,
      130,
      0.16,
      0.32,
      2,
      4,
      true,
    );
  }

  private castActive() {
    const p = this.player;
    if (p.activeCd > 0 || this.ending || this.phase !== "playing") return;
    const hero = CHARACTERS[this.charId];
    const cd = p.activeMax;
    p.activeCd = cd;
    p.cast = 0.36;
    const col = hero.castColor;
    this.castColor = col;
    const base = 16 * p.damageMul;
    const power = this.activePower;
    const area = p.areaMul;
    this.sfx.play("active");
    this.sfx.play(castSfxFor(this.charId));
    const name = loc(hero.active?.nameL, this.lang);
    this.addText(p.x, p.y - 46, name, col, 16);
    switch (this.activeKind) {
      case "nova": {
        this.waves.push({
          x: p.x,
          y: p.y,
          r: 12,
          maxR: 150 * area,
          dmg: base * power,
          knock: 360,
          life: 0.5,
          maxLife: 0.5,
          hit: new Set<number>(),
          color: col,
          fromPlayer: true,
        });
        this.shake = Math.max(this.shake, 7);
        this.spawnBurst(p.x, p.y, 20, [col, "#fff3d6"], 80, 320, 0.25, 0.55, 2, 5, true);
        break;
      }
      case "dash": {
        const dir = this.aimDir();
        const sx = p.x;
        const sy = p.y;
        const dist = 190;
        const ex = clamp(sx + dir.x * dist, WORLD.pad + 26, WORLD.w - WORLD.pad - 26);
        const ey = clamp(sy + dir.y * dist, WORLD.pad + 26, WORLD.h - WORLD.pad - 26);
        const dx = ex - sx;
        const dy = ey - sy;
        const segLen2 = dx * dx + dy * dy || 1;
        const dmg = base * power * 1.2;
        for (const e of this.enemies) {
          if (e.dead) continue;
          const t = clamp(((e.x - sx) * dx + (e.y - sy) * dy) / segLen2, 0, 1);
          const nx = sx + dx * t;
          const ny = sy + dy * t;
          const ex2 = e.x - nx;
          const ey2 = e.y - ny;
          const rr2 = e.r + 62;
          if (ex2 * ex2 + ey2 * ey2 < rr2 * rr2) {
            this.damageEnemy(e, dmg, col, 15);
            if (!e.dead) this.applySlow(e, 0.5, 1.2);
          }
        }
        for (let i = 0; i < 9; i++) {
          const t = i / 8;
          this.spawnBurst(sx + dx * t, sy + dy * t, 4, [col, "#ffffff"], 20, 90, 0.18, 0.35, 2, 4, true);
        }
        p.x = ex;
        p.y = ey;
        p.invuln = Math.max(p.invuln, 0.5);
        this.shake = Math.max(this.shake, 5);
        break;
      }
      case "heal": {
        const heal = p.maxHp * power;
        p.hp = Math.min(p.maxHp, p.hp + heal);
        const ward = p.maxHp * power * 0.6;
        p.shield += ward;
        this.sfx.play("heal");
        this.addText(p.x, p.y - 62, `+${Math.round(heal)}`, "#8fe6a4", 17);
        this.spawnBurst(p.x, p.y, 18, ["#8fe6a4", "#d4ffc8", "#fff3d6"], 30, 150, 0.3, 0.6, 2, 4, true);
        break;
      }
      case "shield": {
        p.shield += p.maxHp * power;
        this.sfx.play("shield");
        this.waves.push({
          x: p.x,
          y: p.y,
          r: 12,
          maxR: 135 * area,
          dmg: base * power * 0.4,
          knock: 260,
          life: 0.4,
          maxLife: 0.4,
          hit: new Set<number>(),
          color: col,
          fromPlayer: true,
        });
        this.spawnBurst(p.x, p.y, 14, [col, "#ffffff"], 40, 200, 0.25, 0.5, 2, 5, true);
        break;
      }
      case "volley": {
        const n = Math.min(20, 7 + Math.floor(power * 1.5));
        const baseA = Math.atan2(p.aimY, p.aimX);
        for (let k = 0; k < n; k++) {
          const a = baseA + (k * TAU) / n;
          this.shots.push({
            x: p.x + Math.cos(a) * 18,
            y: p.y + Math.sin(a) * 18 - 6,
            vx: Math.cos(a) * 640,
            vy: Math.sin(a) * 640,
            dmg: base * power * 0.8,
            pierce: 2,
            life: 1.15,
            r: 8,
            angle: a,
            hit: new Set<number>(),
            kind: "star",
            color: col,
          });
        }
        this.sfx.play("shoot");
        break;
      }
      case "chain": {
        const maxTargets = Math.min(12, 6 + Math.floor(power));
        const dmg = base * power * 0.9;
        const hit = new Set<number>();
        let cur: Enemy | null = this.nearestEnemy(p.x, p.y, 520);
        if (!cur) {
          p.activeCd = Math.min(cd, 1.2);
          this.addText(p.x, p.y - 62, loc({ en: "No target", tl: "Walang target" }, this.lang), "#f4ead2", 13);
          break;
        }
        const pts: { x: number; y: number }[] = [{ x: p.x, y: p.y - 10 }];
        for (let i = 0; i < maxTargets && cur; i++) {
          hit.add(cur.id);
          pts.push({ x: cur.x, y: cur.y });
          this.damageEnemy(cur, dmg, "#a7e8ff", 14);
          this.applyStun(cur, 0.25);
          cur = this.nearestEnemy(cur.x, cur.y, 280, hit);
        }
        this.addBolt(pts);
        this.sfx.play("lightning");
        break;
      }
      case "summon": {
        const count = power >= 3.5 ? 3 : 2;
        const ttl = 7 + power * 1.5;
        const dmg = base * 0.8;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TAU + rand(0, 1);
          this.allies.push({
            x: p.x + Math.cos(a) * 42,
            y: p.y + Math.sin(a) * 42,
            vx: 0,
            vy: 0,
            ttl,
            maxTtl: ttl,
            cd: rand(0.2, 0.6),
            dmg,
            color: col,
            angle: a,
            seed: i / Math.max(1, count),
            range: 300,
            kind: "spirit",
          });
        }
        this.sfx.play("summon");
        this.spawnBurst(p.x, p.y, 14, [col, "#fff3d6"], 40, 170, 0.3, 0.6, 2, 4, true);
        break;
      }
      case "slow": {
        this.fields.push({
          x: p.x,
          y: p.y,
          r: 235 * area,
          maxR: 235 * area,
          t: 0,
          maxT: 5.5,
          tick: 0,
          tickRate: 0.4,
          dmg: base * power * 0.18,
          color: "#9be7ff",
          kind: "slow",
          slow: 0.42,
          follow: true,
        });
        this.sfx.play("frost");
        break;
      }
    }
    this.emitHud();
  }

  private castUltimate() {
    const p = this.player;
    if (this.ending || p.ultCharge < 1 || p.ultTime > 0) return;
    const hero = CHARACTERS[this.charId];
    const col = hero.castColor;
    this.castColor = col;
    p.ultCharge = 0;
    p.ultKind = this.ultKindId;
    p.ultTime = 2.6;
    p.invuln = Math.max(p.invuln, 0.9);
    p.cast = 0.36;
    this.ultraFlash = 1;
    this.shake = Math.max(this.shake, 14);
    const base = 18 * p.damageMul;
    const power = this.ultPower;
    const area = p.areaMul;
    const ultCd = p.ultChargeMax;
    this.sfx.play("ultimate");
    this.sfx.play(castSfxFor(this.charId));
    const uname = loc(hero.ultimate?.nameL, this.lang);
    this.addText(p.x, p.y - 64, uname.toUpperCase(), col, 24);
    this.spawnBurst(p.x, p.y, 40, [col, "#fff3d6", "#ffd166"], 80, 420, 0.4, 0.9, 2, 6, true);
    switch (this.ultKindId) {
      case "storm": {
        this.fields.push({
          x: p.x,
          y: p.y,
          r: 360 * area,
          maxR: 360 * area,
          t: 0,
          maxT: 4.4,
          tick: 0,
          tickRate: 0.22,
          dmg: base * power * 0.42,
          color: "#a7e8ff",
          kind: "holy",
          follow: true,
        });
        this.sfx.play("thunder");
        break;
      }
      case "cataclysm": {
        this.waves.push({
          x: p.x,
          y: p.y,
          r: 12,
          maxR: 270 * area,
          dmg: base * power,
          knock: 420,
          life: 0.6,
          maxLife: 0.6,
          hit: new Set<number>(),
          color: col,
          fromPlayer: true,
          burn: 2.2,
        });
        this.fields.push({
          x: p.x,
          y: p.y,
          r: 240 * area,
          maxR: 240 * area,
          t: 0,
          maxT: 6,
          tick: 0,
          tickRate: 0.45,
          dmg: base * power * 0.22,
          color: col,
          kind: "burn",
          follow: true,
        });
        this.sfx.play("gong");
        break;
      }
      case "avatar": {
        const heal = p.maxHp * 0.45;
        p.hp = Math.min(p.maxHp, p.hp + heal);
        p.shield += p.maxHp * 0.45;
        p.dmgBoostT = 10;
        p.speedBoostT = 10;
        this.recalcStats();
        this.sfx.play("heal");
        this.sfx.play("shield");
        this.addText(p.x, p.y - 88, `+${Math.round(heal)}`, "#8fe6a4", 18);
        this.waves.push({
          x: p.x,
          y: p.y,
          r: 12,
          maxR: 190 * area,
          dmg: base * power * 0.6,
          knock: 300,
          life: 0.45,
          maxLife: 0.45,
          hit: new Set<number>(),
          color: col,
          fromPlayer: true,
        });
        break;
      }
      case "soulPack": {
        const count = 5;
        const ttl = 12;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TAU;
          this.allies.push({
            x: p.x + Math.cos(a) * 50,
            y: p.y + Math.sin(a) * 50,
            vx: 0,
            vy: 0,
            ttl,
            maxTtl: ttl,
            cd: rand(0.1, 0.5),
            dmg: base * power * 0.32,
            color: col,
            angle: a,
            seed: i / count,
            range: 360,
            kind: i % 3 === 0 ? "bird" : i % 3 === 1 ? "spirit" : "blade",
          });
        }
        this.waves.push({
          x: p.x,
          y: p.y,
          r: 12,
          maxR: 250 * area,
          dmg: base * power * 0.5,
          knock: 380,
          life: 0.55,
          maxLife: 0.55,
          hit: new Set<number>(),
          color: col,
          fromPlayer: true,
        });
        this.sfx.play("summon");
        break;
      }
      case "blackhole": {
        const dir = this.aimDir();
        const cx = clamp(p.x + dir.x * 150, WORLD.pad + 60, WORLD.w - WORLD.pad - 60);
        const cy = clamp(p.y + dir.y * 150, WORLD.pad + 60, WORLD.h - WORLD.pad - 60);
        this.fields.push({
          x: cx,
          y: cy,
          r: 195 * area,
          maxR: 195 * area,
          t: 0,
          maxT: 4.6,
          tick: 0,
          tickRate: 0.25,
          dmg: base * power * 0.32,
          color: col,
          kind: "blackhole",
          pull: 520,
        });
        this.sfx.play("curse");
        break;
      }
      case "sunburst": {
        const n = 26;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * TAU;
          this.shots.push({
            x: p.x + Math.cos(a) * 16,
            y: p.y + Math.sin(a) * 16 - 6,
            vx: Math.cos(a) * 700,
            vy: Math.sin(a) * 700,
            dmg: base * power * 0.6,
            pierce: 3,
            life: 1.5,
            r: 9,
            angle: a,
            hit: new Set<number>(),
            kind: "star",
            color: col,
          });
        }
        this.waves.push({
          x: p.x,
          y: p.y,
          r: 12,
          maxR: 210 * area,
          dmg: base * power * 0.4,
          knock: 320,
          life: 0.5,
          maxLife: 0.5,
          hit: new Set<number>(),
          color: col,
          fromPlayer: true,
        });
        const heal = p.maxHp * 0.18;
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this.shake = Math.max(this.shake, 18);
        this.sfx.play("thunder");
        break;
      }
    }
    p.ultChargeMax = ultCd;
    this.emitHud();
  }

  private updateSkills(dt: number) {
    if (this.itemNovaCd > 0) this.itemNovaCd = Math.max(0, this.itemNovaCd - dt);
    if (this.novaCd > 0) this.novaCd = Math.max(0, this.novaCd - dt);
    if (this.ultraFlash > 0) this.ultraFlash = Math.max(0, this.ultraFlash - dt * 1.8);
    // Item trigger: slow aura around the hero
    if (this.itemTriggers.slowAura > 0 && this.enemies.length > 0) {
      const r = 150 * this.player.areaMul;
      const r2 = r * r;
      const mul = 1 - Math.min(0.35, this.itemTriggers.slowAura);
      for (const e of this.enemies) {
        if (e.dead) continue;
        const dx = e.x - this.player.x;
        const dy = e.y - this.player.y;
        if (dx * dx + dy * dy < r2) {
          this.applySlow(e, mul, 0.3);
        }
      }
    }
  }

  private updateAllies(dt: number) {
    if (this.allies.length === 0) return;
    const p = this.player;
    for (let i = this.allies.length - 1; i >= 0; i--) {
      const a = this.allies[i];
      a.ttl -= dt;
      a.cd -= dt;
      a.angle += dt * 1.4;
      const orbitR = 54 + a.seed * 26;
      let tx = p.x + Math.cos(a.angle + a.seed * TAU) * orbitR;
      let ty = p.y + Math.sin(a.angle + a.seed * TAU) * orbitR * 0.8 - 10;
      const target = this.nearestEnemy(a.x, a.y, a.range);
      if (target) {
        const dx = target.x - a.x;
        const dy = target.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 90) {
          tx = target.x - (dx / d) * 70;
          ty = target.y - (dy / d) * 70;
        }
        if (a.cd <= 0) {
          a.cd = 0.55;
          const aim = Math.atan2(dy, dx);
          this.shots.push({
            x: a.x,
            y: a.y,
            vx: Math.cos(aim) * 600,
            vy: Math.sin(aim) * 600,
            dmg: a.dmg,
            pierce: 1,
            life: 1.3,
            r: 6,
            angle: aim,
            hit: new Set<number>(),
            kind: "orb",
            color: a.color,
          });
        }
      }
      const k = 1 - Math.exp(-dt * 7);
      a.vx = lerp(a.vx, (tx - a.x) * 5, k);
      a.vy = lerp(a.vy, (ty - a.y) * 5, k);
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (Math.random() < dt * 8) {
        this.addParticle({
          x: a.x + rand(-4, 4),
          y: a.y + rand(-4, 4),
          vx: rand(-8, 8),
          vy: rand(-24, -6),
          life: 0.35,
          size: rand(1.6, 3),
          color: a.color,
          glow: true,
          drag: 2,
        });
      }
      if (a.ttl <= 0) {
        this.spawnBurst(a.x, a.y, 8, [a.color, "#fff3d6"], 30, 120, 0.2, 0.4, 1.6, 3, true);
        this.allies.splice(i, 1);
      }
    }
  }

  private updateFields(dt: number) {
    if (this.fields.length === 0) return;
    const p = this.player;
    for (let i = this.fields.length - 1; i >= 0; i--) {
      const f = this.fields[i];
      f.t += dt;
      f.tick -= dt;
      if (f.follow) {
        f.x = p.x;
        f.y = p.y;
      }
      const alive = f.t < f.maxT;
      if (alive && f.tick <= 0) {
        f.tick = f.tickRate;
        const r2 = f.r * f.r;
        if (f.kind === "burn") {
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - f.x;
            const dy = e.y - f.y;
            if (dx * dx + dy * dy < (f.r + e.r) * (f.r + e.r)) {
              this.damageEnemy(e, f.dmg, f.color, 12, { noCrit: true, quiet: true });
              if (!e.dead) this.applyBurn(e, f.dmg * 0.25, 1.2);
            }
          }
          if (Math.random() < 0.7) {
            const a = rand(0, TAU);
            const rr2 = Math.random() * f.r;
            this.addParticle({
              x: f.x + Math.cos(a) * rr2,
              y: f.y + Math.sin(a) * rr2,
              vx: rand(-10, 10),
              vy: rand(-60, -24),
              life: rand(0.4, 0.8),
              size: rand(2.5, 5),
              color: pick([f.color, "#ffb347", "#ffe6a3"]),
              glow: true,
              drag: 1.2,
            });
          }
        } else if (f.kind === "slow" || f.kind === "frost") {
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - f.x;
            const dy = e.y - f.y;
            if (dx * dx + dy * dy < (f.r + e.r) * (f.r + e.r)) {
              if (f.dmg > 0) this.damageEnemy(e, f.dmg, f.color, 11, { noCrit: true, quiet: true });
              if (!e.dead) this.applySlow(e, 1 - (f.slow ?? 0.35), 0.7);
            }
          }
        } else if (f.kind === "holy") {
          const cands: Enemy[] = [];
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - f.x;
            const dy = e.y - f.y;
            if (dx * dx + dy * dy < (f.r + e.r) * (f.r + e.r)) cands.push(e);
          }
          const strikes = Math.min(4, cands.length);
          for (let s = 0; s < strikes; s++) {
            const e = cands[Math.floor(Math.random() * cands.length)];
            if (!e || e.dead) continue;
            this.addBolt([
              { x: e.x + rand(-30, 30), y: e.y - 320 },
              { x: e.x, y: e.y },
            ]);
            this.damageEnemy(e, f.dmg, f.color, 14, { quiet: true });
            if (!e.dead) this.applyStun(e, 0.15);
          }
        } else if (f.kind === "blackhole") {
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = f.x - e.x;
            const dy = f.y - e.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < f.r * 1.9) {
              const pull = (f.pull ?? 400) * (e.isBoss ? 0.12 : 1) * (f.tickRate || 0.25);
              e.kx += (dx / d) * pull * 2.2;
              e.ky += (dy / d) * pull * 2.2;
            }
            if (d < f.r + e.r) {
              this.damageEnemy(e, f.dmg, f.color, 12, { noCrit: true, quiet: true });
            }
          }
          const a = rand(0, TAU);
          this.addParticle({
            x: f.x + Math.cos(a) * f.r,
            y: f.y + Math.sin(a) * f.r,
            vx: -Math.cos(a) * 260,
            vy: -Math.sin(a) * 260,
            life: 0.35,
            size: rand(2, 4.5),
            color: pick([f.color, "#ffffff"]),
            glow: true,
            drag: 0.5,
          });
        }
        void r2;
      }
      if (!alive) this.fields.splice(i, 1);
    }
  }

  private updateSlashes(dt: number) {
    if (this.slashes.length === 0) return;
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
  }

  /* ---------------------------------------------------------------- */
  /*  ENEMY STATUS EFFECTS                                            */
  /* ---------------------------------------------------------------- */

  private applySlow(e: Enemy, mul: number, dur: number) {
    if (e.dead) return;
    const m = e.isBoss ? 1 - (1 - mul) * 0.5 : mul;
    e.fx.slowMul = Math.min(e.fx.slowT > 0 ? e.fx.slowMul : 1, m);
    e.fx.slowT = Math.max(e.fx.slowT, dur);
  }

  private applyStun(e: Enemy, dur: number) {
    if (e.dead) return;
    const d = e.isBoss ? Math.min(0.35, dur * 0.3) : dur;
    e.fx.stunT = Math.max(e.fx.stunT, d);
  }

  private applyBurn(e: Enemy, dps: number, dur: number) {
    if (e.dead) return;
    const d = e.isBoss ? dps * 0.6 : dps;
    if (e.fx.burnT <= 0) e.fx.burnTick = 0.35;
    e.fx.burnDps = Math.max(e.fx.burnDps, d);
    e.fx.burnT = Math.max(e.fx.burnT, dur);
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
    this.sfx.play(castSfxFor(this.charId));
  }

  private sayHero(key: HeroVoiceKey) {
    const voice = HERO_VOICE[this.charId];
    const line = loc(voice ? voice[key] : { en: "" }, this.lang);
    this.sfx.voiceHero(this.charId, key, this.lang);
    this.cb.onVoice?.(line, "hero");
  }

  private wStats(w: WeaponInst): WeaponLevelStats {
    const s = WEAPONS[w.id].levels[w.level - 1];
    const lv = Math.max(1, this.weaponMastery[w.id] ?? 1);
    const mul = 1 + (lv - 1) * 0.06;
    return mul === 1 ? s : { ...s, dmg: Math.round(s.dmg * mul * 10) / 10 };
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
    const area = p.areaMul;
    for (const w of this.weapons) {
      const s = this.wStats(w);
      if (w.id === "alibata") {
        const speed = s.speed ?? 2.4;
        const radius = (s.radius ?? 80) * area;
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
              kind: "spear",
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
          const radius = (s.radius ?? 85) * area + 4;
          const dmg = s.dmg * p.damageMul;
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const rr2 = radius + e.r;
            if (dx * dx + dy * dy < rr2 * rr2) {
              this.damageEnemy(e, dmg, "#ffb05c", 13);
              if (!e.dead) this.applyBurn(e, dmg * 0.22 + 1.2, 1.6);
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
          const radius = (s.radius ?? 150) * area;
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
            color: "#ffd166",
            fromPlayer: true,
          });
          w.cd = s.cd * p.cdMul;
          this.shake = Math.max(this.shake, 3.5);
          this.sfx.play("gong");
          this.triggerCast();
          break;
        }
        case "kampilan": {
          const target = this.nearestEnemy(p.x, p.y, 260 * area);
          if (!target) {
            w.cd = 0.1;
            break;
          }
          const angle = Math.atan2(target.y - p.y, target.x - p.x);
          const radius = (s.radius ?? 125) * area;
          const arc = s.arc ?? 1.15;
          let hitAny = false;
          for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d > radius + e.r) continue;
            let da = Math.atan2(dy, dx) - angle;
            da = Math.atan2(Math.sin(da), Math.cos(da));
            if (Math.abs(da) > arc) continue;
            hitAny = true;
            this.damageEnemy(e, s.dmg * p.damageMul, "#ffe9b0", 15);
            if (!e.dead) {
              const kb = (s.knockback ?? 140) * (e.isBoss ? 0.25 : 1);
              e.kx += (dx / d) * kb;
              e.ky += (dy / d) * kb;
            }
          }
          this.slashes.push({
            x: p.x,
            y: p.y,
            angle,
            arc,
            radius,
            life: 0.2,
            maxLife: 0.2,
            color: "#ffe9b0",
          });
          w.cd = s.cd * p.cdMul;
          if (hitAny) this.sfx.play("slash");
          this.triggerCast();
          break;
        }
        case "pana": {
          const target = this.nearestEnemy(p.x, p.y, 1000);
          if (!target) {
            w.cd = 0.08;
            break;
          }
          const base = Math.atan2(target.y - p.y, target.x - p.x);
          const count = s.count ?? 3;
          const spread = s.arc ?? 0.5;
          const speed = s.speed ?? 880;
          for (let k = 0; k < count; k++) {
            const a =
              base +
              (count === 1 ? 0 : (k / (count - 1) - 0.5) * spread * 2) +
              rand(-0.02, 0.02);
            this.shots.push({
              x: p.x + Math.cos(a) * 18,
              y: p.y + Math.sin(a) * 18 - 8,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              dmg: s.dmg * p.damageMul,
              pierce: s.pierce ?? 1,
              life: 1.2,
              r: 7,
              angle: a,
              hit: new Set<number>(),
              kind: "arrow",
              color: "#e8f4ff",
            });
          }
          w.cd = s.cd * p.cdMul;
          this.sfx.play("arrow");
          this.triggerCast();
          break;
        }
        case "kris": {
          const target = this.nearestEnemy(p.x, p.y, 900);
          if (!target) {
            w.cd = 0.08;
            break;
          }
          const base = Math.atan2(target.y - p.y, target.x - p.x);
          const count = s.count ?? 1;
          const speed = s.speed ?? 520;
          for (let k = 0; k < count; k++) {
            const a = base + (k - (count - 1) / 2) * 0.24;
            this.shots.push({
              x: p.x,
              y: p.y - 8,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              dmg: s.dmg * p.damageMul,
              pierce: s.pierce ?? 5,
              life: 3.4,
              r: 12,
              angle: a,
              hit: new Set<number>(),
              kind: "kris",
              color: "#ffd9a8",
              boomerang: true,
              originX: p.x,
              originY: p.y,
              maxDist: (s.radius ?? 260) * area,
              traveled: 0,
              outbound: true,
            });
          }
          w.cd = s.cd * p.cdMul;
          this.sfx.play("boomerang");
          this.triggerCast();
          break;
        }
        case "batingaw": {
          const radius = (s.radius ?? 130) * area;
          let any = false;
          for (const e of this.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - p.x, e.y - p.y) < radius + e.r) {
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
            r: 14,
            maxR: radius,
            dmg: s.dmg * p.damageMul,
            knock: s.knockback ?? 120,
            life: 0.5,
            maxLife: 0.5,
            hit: new Set<number>(),
            color: "#ffe6a3",
            fromPlayer: true,
            stun: s.stun ?? 0.55,
          });
          w.cd = s.cd * p.cdMul;
          this.sfx.play("bell");
          this.triggerCast();
          break;
        }
        case "yelo": {
          const radius = (s.radius ?? 105) * area;
          let any = false;
          for (const e of this.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - p.x, e.y - p.y) < radius + e.r) {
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
            knock: s.knockback ?? 40,
            life: 0.45,
            maxLife: 0.45,
            hit: new Set<number>(),
            color: "#a7e8ff",
            fromPlayer: true,
            slow: s.slow ?? 0.3,
            slowT: 2.4,
          });
          for (let k = 0; k < 6; k++) {
            const a = rand(0, TAU);
            this.addParticle({
              x: p.x + Math.cos(a) * radius * rand(0.5, 0.95),
              y: p.y + Math.sin(a) * radius * rand(0.5, 0.95),
              vx: rand(-20, 20),
              vy: rand(-44, -10),
              life: rand(0.3, 0.55),
              size: rand(2, 3.6),
              color: pick(["#a7e8ff", "#e8f8ff", "#6fc7e8"]),
              glow: true,
              drag: 1.4,
            });
          }
          w.cd = s.cd * p.cdMul;
          this.sfx.play("frost");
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
      const col = w.color ?? "#ffd166";
      for (const e of this.enemies) {
        if (e.dead || w.hit.has(e.id)) continue;
        const dx = e.x - w.x;
        const dy = e.y - w.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d <= w.r + e.r) {
          w.hit.add(e.id);
          if (w.burn && w.dmg > 0) this.applyBurn(e, w.dmg * 0.12 + 1, w.burn);
          if (w.slow !== undefined) this.applySlow(e, 1 - w.slow, w.slowT ?? 2);
          if (w.stun !== undefined) this.applyStun(e, w.stun);
          this.damageEnemy(e, w.dmg, col, 16);
          const resist = e.isBoss || e.arch === "tank" || e.type === "nuno" ? 0.25 : 1;
          if (!e.dead) {
            e.kx += (dx / d) * w.knock * resist;
            e.ky += (dy / d) * w.knock * resist;
          }
        }
      }
      if (w.life <= 0) this.waves.splice(i, 1);
    }
  }

  private updateShots(dt: number) {
    const p = this.player;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const sh = this.shots[i];
      // Victory / room transitions may clear the shot list mid-iteration.
      if (!sh) continue;
      if (sh.boomerang) {
        const sp = Math.hypot(sh.vx, sh.vy) || 500;
        sh.traveled = (sh.traveled ?? 0) + sp * dt;
        if (sh.outbound && (sh.traveled ?? 0) >= (sh.maxDist ?? 260)) {
          sh.outbound = false;
        }
        if (!sh.outbound) {
          const dx = p.x - sh.x;
          const dy = p.y - sh.y;
          const d = Math.hypot(dx, dy) || 1;
          const targetSp = Math.max(460, sp);
          const k = 1 - Math.exp(-dt * 4.5);
          sh.vx = lerp(sh.vx, (dx / d) * targetSp, k);
          sh.vy = lerp(sh.vy, (dy / d) * targetSp, k);
          if (d < 28) sh.life = 0;
        }
        sh.angle += dt * 17;
      } else {
        sh.angle = Math.atan2(sh.vy, sh.vx);
      }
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
            const col = sh.color ?? "#ffe9b0";
            this.damageEnemy(e, sh.dmg, col, 13);
            this.spawnBurst(sh.x, sh.y, 3, [col, "#fff3d6"], 40, 140, 0.15, 0.3, 1.5, 2.8, true);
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

      // Status effects: slow, stun, burn
      const fx = e.fx;
      if (fx.slowT > 0) {
        fx.slowT -= dt;
        if (fx.slowT <= 0) {
          fx.slowT = 0;
          fx.slowMul = 1;
        }
      } else {
        fx.slowMul = 1;
      }
      if (fx.stunT > 0) fx.stunT -= dt;
      if (fx.burnT > 0) {
        fx.burnT -= dt;
        fx.burnTick -= dt;
        if (fx.burnTick <= 0) {
          fx.burnTick = 0.45;
          this.damageEnemy(e, fx.burnDps * 0.45, "#ffa24d", 11, {
            noCrit: true,
            quiet: true,
          });
          if (e.dead) continue;
          if (Math.random() < 0.5) {
            this.addParticle({
              x: e.x + rand(-6, 6),
              y: e.y - rand(0, e.r),
              vx: rand(-10, 10),
              vy: rand(-46, -18),
              life: rand(0.25, 0.45),
              size: rand(1.8, 3.2),
              color: "#ffb347",
              glow: true,
              drag: 1.2,
            });
          }
        }
      }
      e.speed = e.baseSpeed * (fx.slowT > 0 ? fx.slowMul : 1);

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d;
      const uy = dy / d;
      let mvx = 0;
      let mvy = 0;

      if (fx.stunT > 0) {
        // Stunned creatures cannot act this frame.
      } else switch (e.type) {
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
        default: {
          const res = this.runArchetypeAI(e, dt, ux, uy, d, dx, dy);
          mvx = res.mvx;
          mvy = res.mvy;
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

      if (
        !this.ending &&
        e.touchCd <= 0 &&
        e.state !== "hidden" &&
        fx.stunT <= 0
      ) {
        const cdx = e.x - p.x;
        const cdy = e.y - p.y;
        const rr2 = e.r + p.r * 0.72;
        if (cdx * cdx + cdy * cdy < rr2 * rr2) {
          const bonus =
            (e.arch === "charger" || e.type === "tikbalang" ||
              e.type === "haring_tikbalang") &&
            e.state === "charge"
              ? 5
              : 0;
          this.damagePlayer(e.dmg + bonus, e);
          e.touchCd = 0.8;
        }
      }
    }
    if (this.enemies.some((e) => e.dead)) {
      this.enemies = this.enemies.filter((e) => !e.dead);
    }
  }

  /* ---------------------------------------------------------------- */
  /*  ARCHETYPE AI (shared by expanded folklore creatures)            */
  /* ---------------------------------------------------------------- */

  private shotKindFor(type: EnemyId): EShotKind {
    const h = hashId(type);
    const v = ENEMIES[type]?.visual;
    if (v) {
      const p = v.primary.toLowerCase();
      const r = parseInt(p.slice(1, 3), 16) || 0;
      const g = parseInt(p.slice(3, 5), 16) || 0;
      const b = parseInt(p.slice(5, 7), 16) || 0;
      if (b > r * 1.25 && b > g) return h % 2 === 0 ? "ice" : "water";
      if (r > g * 1.5 && r > b * 1.5) return h % 2 === 0 ? "fire" : "blood";
      if (g > r * 1.15 && g > b * 1.05) return h % 2 === 0 ? "venom" : "curse";
    }
    const kinds: EShotKind[] = ["venom", "ice", "water", "fire", "shadow", "curse", "blood"];
    return kinds[h % kinds.length];
  }

  private fireEnemyBurst(
    e: Enemy,
    n: number,
    base: number,
    speed: number,
    dmg: number,
    spread: number,
    kind: EShotKind,
  ) {
    const vis = ENEMIES[e.type]?.visual;
    for (let k = 0; k < n; k++) {
      let a: number;
      if (n === 1) a = base + rand(-0.05, 0.05);
      else if (spread > 0)
        a = base + (k - (n - 1) / 2) * spread + rand(-0.03, 0.03);
      else a = base + (k * TAU) / n + rand(-0.04, 0.04);
      const off = Math.min(e.r * 0.7, 46);
      this.eshots.push({
        x: e.x + Math.cos(a) * off,
        y: e.y + Math.sin(a) * off - 4,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        r: n > 3 ? 9 : 7,
        dmg: Math.max(1, Math.round(dmg)),
        life: 5.2,
        kind,
        anim: rand(0, TAU),
        color: vis?.accent,
      });
    }
  }

  private runArchetypeAI(
    e: Enemy,
    dt: number,
    ux: number,
    uy: number,
    d: number,
    dx: number,
    dy: number,
  ): { mvx: number; mvy: number } {
    let mvx = 0;
    let mvy = 0;
    const h = hashId(e.type);
    const arch = e.arch;
    const p = this.player;
    const speed = e.speed;
    switch (arch) {
      case "chaser":
        mvx = ux * speed;
        mvy = uy * speed;
        break;
      case "swarmer": {
        const wob = Math.sin(e.anim * 6 + e.seed * 11) * 0.62;
        const cs = Math.cos(wob);
        const sn = Math.sin(wob);
        mvx = (ux * cs - uy * sn) * speed;
        mvy = (ux * sn + uy * cs) * speed;
        break;
      }
      case "dasher": {
        const dashSpeed = 560;
        const dashTime = 0.28;
        const dashRange = 330;
        const restCd = 1.9 + (h % 5) * 0.08;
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
          mvx = ux * speed;
          mvy = uy * speed;
          e.cd -= dt;
          if (e.cd <= 0 && d < dashRange && !this.ending) {
            e.state = "windup";
            e.timer = 0.32;
            this.sfx.creature(e.type);
          }
        }
        break;
      }
      case "charger": {
        if (e.state === "windup") {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.state = "charge";
            e.timer = 0.5;
            this.sfx.play("charge");
          }
        } else if (e.state === "charge") {
          e.timer -= dt;
          mvx = e.dashX * 680;
          mvy = e.dashY * 680;
          if (e.timer <= 0) {
            e.state = "walk";
            e.cd = 2.5;
          }
        } else {
          mvx = ux * speed;
          mvy = uy * speed;
          e.cd -= dt;
          if (e.cd <= 0 && d < 450 && !this.ending) {
            e.state = "windup";
            e.timer = 0.68;
            e.dashX = ux;
            e.dashY = uy;
            this.sfx.creature(e.type);
          }
        }
        break;
      }
      case "shooter": {
        const preferred = 240 + e.seed * 90;
        if (d > preferred + 40) {
          mvx = ux * speed;
          mvy = uy * speed;
        } else if (d < preferred - 60) {
          mvx = -ux * speed;
          mvy = -uy * speed;
        } else {
          const dir = e.seed > 0.5 ? 1 : -1;
          mvx = -uy * speed * 0.75 * dir;
          mvy = ux * speed * 0.75 * dir;
        }
        e.cd -= dt;
        if (e.cd <= 0 && d < 720 && !this.ending) {
          e.cd = rand(2.3, 3.1);
          this.sfx.creature(e.type);
          this.fireEnemyBurst(e, 1, Math.atan2(dy, dx), 235, e.dmg, 0, this.shotKindFor(e.type));
        }
        break;
      }
      case "caster": {
        const preferred = 255 + e.seed * 70;
        if (d > preferred + 40) {
          mvx = ux * speed;
          mvy = uy * speed;
        } else if (d < preferred - 60) {
          mvx = -ux * speed;
          mvy = -uy * speed;
        } else {
          const dir = e.seed > 0.5 ? 1 : -1;
          mvx = -uy * speed * 0.8 * dir;
          mvy = ux * speed * 0.8 * dir;
        }
        e.cd -= dt;
        e.cd2 -= dt;
        if (e.cd2 <= 0 && d < 140 && !this.ending) {
          e.cd2 = 4.5;
          const a = rand(0, TAU);
          const R = 250;
          const vis = ENEMIES[e.type]?.visual;
          this.spawnBurst(
            e.x,
            e.y,
            10,
            [vis?.accent ?? "#9dffb0", "#1a1420"],
            30,
            130,
            0.2,
            0.45,
            2,
            4,
            true,
          );
          e.x = clamp(p.x + Math.cos(a) * R, WORLD.pad + 40, WORLD.w - WORLD.pad - 40);
          e.y = clamp(p.y + Math.sin(a) * R, WORLD.pad + 40, WORLD.h - WORLD.pad - 40);
          this.sfx.play("dash");
        }
        if (e.cd <= 0 && d < 720 && !this.ending) {
          e.cd = rand(2.6, 3.4);
          this.sfx.creature(e.type);
          this.sfx.play("curse");
          this.fireEnemyBurst(e, 3, Math.atan2(dy, dx), 205, e.dmg, 0.22, this.shotKindFor(e.type));
        }
        break;
      }
      case "summoner": {
        const preferred = 290;
        if (d > preferred + 50) {
          mvx = ux * speed;
          mvy = uy * speed;
        } else if (d < preferred - 80) {
          mvx = -ux * speed;
          mvy = -uy * speed;
        } else {
          const dir = e.seed > 0.5 ? 1 : -1;
          mvx = -uy * speed * 0.7 * dir;
          mvy = ux * speed * 0.7 * dir;
        }
        e.cd -= dt;
        e.cd2 -= dt;
        if (e.cd2 <= 0 && !this.ending && d < 620) {
          e.cd2 = rand(2.9, 3.8);
          this.fireEnemyBurst(e, 1, Math.atan2(dy, dx), 220, e.dmg * 0.8, 0, this.shotKindFor(e.type));
        }
        if (e.cd <= 0 && !this.ending && this.enemies.length < MAX_ENEMIES - 4) {
          e.cd = 7.2;
          const pool = ["impakto", "tiyanak", "duwende", "tiktik", "kikik"];
          const minion = pool[h % pool.length];
          this.sfx.play("summon");
          for (let k = 0; k < 3; k++) {
            const a = rand(0, TAU);
            const rr2 = rand(70, 120);
            this.spawnEnemy(minion, e.x + Math.cos(a) * rr2, e.y + Math.sin(a) * rr2);
          }
          this.spawnBurst(e.x, e.y, 12, ["#b794ff", "#4a2a7a", "#ffe6a3"], 30, 150, 0.3, 0.6, 2, 5, true);
        }
        break;
      }
      case "tank": {
        mvx = ux * speed;
        mvy = uy * speed;
        e.cd -= dt;
        if (e.cd <= 0 && !this.ending) {
          e.cd = 2.8;
          if (d < 150) {
            this.shake = Math.max(this.shake, 4);
            this.sfx.play("gong");
            this.spawnBurst(e.x, e.y + 10, 10, ["#8a7a5e", "#ffe6a3"], 30, 140, 0.25, 0.5, 2, 4, false);
            if (d < 128) this.damagePlayer(e.dmg * 0.9, e);
          }
        }
        break;
      }
      case "ambusher": {
        if (e.state === "hidden") {
          // Burrowed: rushes unseen beneath the earth, then erupts.
          mvx = ux * speed * 1.5;
          mvy = uy * speed * 1.5;
          if (d < 105 && !this.ending) {
            e.state = "walk";
            e.cd = 3.4;
            e.touchCd = 0.25;
            this.sfx.creature(e.type);
            this.spawnBurst(
              e.x,
              e.y,
              16,
              ["#6d604b", "#3d3427", ENEMIES[e.type]?.visual.accent ?? "#ffd166"],
              60,
              260,
              0.3,
              0.6,
              2,
              5,
              true,
            );
            if (d < 85) this.damagePlayer(e.dmg * 1.1, e);
            this.shake = Math.max(this.shake, 3);
          }
        } else {
          mvx = ux * speed;
          mvy = uy * speed;
          e.cd -= dt;
          if (e.cd <= 0) e.state = "hidden";
        }
        break;
      }
      case "flier": {
        const dashSpeed = 540;
        const dashTime = 0.32;
        const dashRange = 330;
        const restCd = 2.1 + (h % 4) * 0.1;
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
          const preferred = 170 + e.seed * 60;
          if (d > preferred + 40) {
            mvx = ux * speed;
            mvy = uy * speed;
          } else {
            const dir = e.seed > 0.5 ? 1 : -1;
            mvx = -uy * speed * 0.85 * dir + ux * speed * 0.15;
            mvy = ux * speed * 0.85 * dir + uy * speed * 0.15;
          }
          e.cd -= dt;
          if (e.cd <= 0 && d < dashRange && !this.ending) {
            e.state = "windup";
            e.timer = 0.38;
            this.sfx.creature(e.type);
          }
        }
        break;
      }
      case "orbiter": {
        e.orbitPhase += dt * (0.7 + e.seed * 0.6);
        e.orbitR = 150 + e.seed * 55;
        const tx = p.x + Math.cos(e.orbitPhase) * e.orbitR;
        const ty = p.y + Math.sin(e.orbitPhase) * e.orbitR;
        const ox = tx - e.x;
        const oy = ty - e.y;
        const od = Math.hypot(ox, oy) || 1;
        mvx = (ox / od) * speed;
        mvy = (oy / od) * speed;
        e.cd -= dt;
        if (e.cd <= 0 && d < 420 && !this.ending) {
          e.cd = rand(3.2, 4.2);
          this.fireEnemyBurst(e, 1, Math.atan2(dy, dx), 190, e.dmg * 0.8, 0, this.shotKindFor(e.type));
        }
        break;
      }
      case "boss":
      default: {
        if (e.state === "windup") {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.state = "charge";
            e.timer = 0.52;
            this.sfx.play("dash");
          }
        } else if (e.state === "charge") {
          e.timer -= dt;
          mvx = e.dashX * 740;
          mvy = e.dashY * 740;
          if (e.timer <= 0) {
            e.state = "walk";
            e.cd3 = 6.2;
          }
        } else {
          const enraged = e.hp < e.maxHp * 0.5;
          mvx = ux * speed * (enraged ? 1.15 : 1);
          mvy = uy * speed * (enraged ? 1.15 : 1);
          if (!this.ending) {
            e.cd -= dt;
            e.cd3 -= dt;
            if (e.cd3 <= 0 && d < 560) {
              e.state = "windup";
              e.timer = 0.62;
              e.dashX = ux;
              e.dashY = uy;
              e.cd3 = 99;
              this.sfx.creature(e.type);
              this.sfx.play("charge");
            }
            if (e.cd <= 0) {
              this.sfx.creature(e.type);
              if (e.cd2 === 0) {
                const n = enraged ? 16 : 11;
                this.fireEnemyBurst(e, n, e.anim * 0.4, 215, e.dmg * 0.55, 0, this.shotKindFor(e.type));
                e.cd2 = 1;
                e.cd = enraged ? 3.6 : 4.6;
                this.sfx.play(this.shotKindFor(e.type) === "thunder" ? "thunder" : "curse");
              } else if (e.cd2 === 1) {
                if (this.enemies.length < MAX_ENEMIES - 6) {
                  const pool = ["impakto", "tiyanak", "tiktik", "duwende", "kikik"];
                  const minion = pool[h % pool.length];
                  this.sfx.play("summon");
                  for (let k = 0; k < (enraged ? 4 : 3); k++) {
                    const a = rand(0, TAU);
                    const rr2 = rand(80, 132);
                    this.spawnEnemy(minion, e.x + Math.cos(a) * rr2, e.y + Math.sin(a) * rr2);
                  }
                }
                e.cd2 = 2;
                e.cd = enraged ? 4.0 : 5.0;
              } else if (e.cd2 === 2) {
                if (d < 620) {
                  e.state = "windup";
                  e.timer = 0.62;
                  e.dashX = ux;
                  e.dashY = uy;
                  e.cd3 = 99;
                  this.sfx.play("charge");
                  e.cd2 = 0;
                  e.cd = 4.4;
                } else {
                  e.cd2 = 0;
                  e.cd = 1.1;
                }
              }
            }
            if (Math.random() < dt * 5) {
              const vis = ENEMIES[e.type]?.visual;
              this.addParticle({
                x: e.x + rand(-e.r, e.r),
                y: e.y + rand(-e.r * 0.8, e.r * 0.4),
                vx: rand(-22, 22),
                vy: rand(-52, -18),
                life: rand(0.3, 0.6),
                size: rand(2, 4.2),
                color: pick([vis?.accent ?? "#ffd166", vis?.primary ?? "#ff8a3d", "#fff6d6"]),
                glow: true,
                drag: 1,
              });
            }
          }
        }
        break;
      }
    }
    return { mvx, mvy };
  }

  private separateEnemies() {
    const list = this.enemies;
    const n = list.length;
    const skip = (e: Enemy) => {
      if (e.dead || e.isBoss) return true;
      if (
        e.arch === "shooter" ||
        e.arch === "caster" ||
        e.arch === "flier" ||
        e.arch === "orbiter" ||
        e.arch === "ambusher"
      ) {
        return true;
      }
      if (
        e.state === "dash" ||
        e.state === "windup" ||
        e.state === "charge" ||
        e.state === "hidden"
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
    const hitColors: Record<EShotKind, string[]> = {
      blood: ["#ff4d6d", "#b91c4b"],
      smoke: ["#6d604b", "#8a7a5e"],
      curse: ["#8dff9a", "#2fc25a"],
      thunder: ["#ffe6a3", "#ffd166"],
      venom: ["#b6ff5a", "#4d9a2a"],
      ice: ["#a7e8ff", "#5fb8e8"],
      water: ["#6fd8ff", "#2a7ab8"],
      fire: ["#ffb05c", "#ff5a2a"],
      shadow: ["#c084fc", "#4a2a7a"],
    };
    for (let i = this.eshots.length - 1; i >= 0; i--) {
      const s = this.eshots[i];
      // A revive (or ending) may clear enemy projectiles mid-iteration.
      if (!s) continue;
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
          this.spawnBurst(
            s.x,
            s.y,
            5,
            hitColors[s.kind] ?? ["#ffd166", "#fff3d6"],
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
        if (g.kind === "gold" && g.gold) {
          const gain = Math.max(1, Math.round(g.gold * (this.bonuses.goldMul ?? 1)));
          this.goldCollected += gain;
          this.addText(g.x, g.y - 10, `+${gain}`, "#ffe6a3", 12);
          this.sfx.play("pickup");
        } else {
          this.addXp(g.xp);
          this.sfx.gemPickup();
        }
        this.addParticle({
          x: g.x,
          y: g.y - 4,
          vx: rand(-20, 20),
          vy: rand(-50, -20),
          life: 0.3,
          size: 2.4,
          color: g.kind === "gold" ? "#ffe6a3" : "#ffd166",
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
      Math.max(0.24, 1.15 - this.time * 0.0031) * (bossAlive ? 1.5 : 1);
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
    const map = MAPS[this.mapId];
    const t = this.time;
    const weights: [EnemyId, number][] = [];
    const basePool: Record<MapId, EnemyId[]> = {
      baryo: ["tiyanak"],
      gubat: ["duwende"],
      dagat: ["kataw", "tiktik"],
      bundok: ["kaibaan", "kikik"],
      latian: ["aswang_pusa", "tiyanak"],
      lungsod: ["tiktik", "impakto"],
    };
    for (const id of basePool[this.mapId] ?? ["tiyanak"]) {
      if (ENEMIES[id]) weights.push([id, 5]);
    }
    for (const w of map.waves) {
      if (t < w.t) continue;
      for (const [id, n] of Object.entries(w.enemies)) {
        if (!ENEMIES[id] || isBossEnemy(id)) continue;
        const weight = Math.min(6, 1.4 + (n ?? 1) * 0.28);
        const found = weights.find(([wid]) => wid === id);
        if (found) found[1] = Math.max(found[1], weight);
        else weights.push([id, weight]);
      }
    }
    let total = 0;
    for (const [, w] of weights) total += w;
    let r = Math.random() * total;
    for (const [type, w] of weights) {
      r -= w;
      if (r <= 0) return type;
    }
    return weights[0]?.[0] ?? "tiyanak";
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
    const realType = ENEMIES[type] ? type : "tiyanak";
    const def = ENEMIES[realType];
    const isBoss = def.boss === true;
    const scale = isBoss ? hpMul : 1 + this.time * 0.0045;
    const hp = Math.round(def.hp * scale);
    const arch: EnemyArch = def.arch;
    let cd = 0;
    if (arch === "shooter") cd = rand(1.0, 2.2);
    else if (arch === "caster") cd = rand(1.4, 2.4);
    else if (arch === "summoner") cd = rand(2.4, 3.2);
    else if (arch === "dasher" || arch === "flier") cd = rand(0.5, 1.5);
    else if (arch === "charger") cd = rand(0.9, 1.8);
    else if (arch === "tank") cd = rand(1.2, 2.0);
    else if (arch === "orbiter") cd = rand(1.8, 2.8);
    else if (arch === "boss") cd = 2.5;
    // Legacy enemies keep their tuned initial timers.
    if (realType === "manananggal") cd = rand(1.2, 2.4);
    if (realType === "sigbin") cd = rand(0.5, 1.5);
    if (realType === "tikbalang" || realType === "aswang") cd = rand(0.9, 1.8);
    if (realType === "mangkukulam") cd = rand(1.4, 2.4);
    if (realType === "kapre" || realType === "haring_tikbalang") cd = 2.5;
    const e: Enemy = {
      id: this.nextId++,
      type: realType,
      arch,
      x: clamp(x, WORLD.pad + def.r + 8, WORLD.w - WORLD.pad - def.r - 8),
      y: clamp(y, WORLD.pad + def.r + 8, WORLD.h - WORLD.pad - def.r - 8),
      kx: 0,
      ky: 0,
      hp,
      maxHp: hp,
      r: def.r,
      speed: def.speed,
      baseSpeed: def.speed,
      dmg: isBoss
        ? def.dmg
        : Math.round(def.dmg * (1 + this.time * 0.0012)),
      xp: def.xp,
      flash: 0,
      touchCd: 0,
      anim: Math.random() * 10,
      seed: Math.random(),
      dead: false,
      state: arch === "ambusher" ? "hidden" : "walk",
      timer: 0,
      cd,
      cd2: realType === "kapre" || realType === "haring_tikbalang" ? 1 : 0,
      cd3: realType === "haring_tikbalang" ? 3.2 : isBoss ? 4.2 : 0,
      dashX: 0,
      dashY: 0,
      fx: { slowT: 0, slowMul: 1, stunT: 0, burnT: 0, burnTick: 0, burnDps: 0 },
      orbitPhase: Math.random() * TAU,
      orbitR: 160 + Math.random() * 60,
      emergeT: 0,
      isBoss,
    };
    this.enemies.push(e);
    if (isBoss) {
      this.bossId = e.id;
    } else if (Math.random() < 0.14) {
      this.sfx.creature(e.type);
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
      const bdef = ENEMIES[bossType];
      if (
        bossType === "haring_tikbalang" ||
        bdef?.arch === "boss" &&
          (String(bdef?.loreL?.en ?? "").toLowerCase().includes("thunder") ||
            String(bdef?.loreL?.en ?? "").toLowerCase().includes("storm") ||
            String(bdef?.loreL?.en ?? "").toLowerCase().includes("lightning"))
      ) {
        this.sfx.play("thunder");
      }
      this.sfx.setMusicScene("boss");
      const voiced = VOICED_BOSSES.has(bossType);
      if (voiced && BOSS_VOICE[bossType]) {
        const introLine = loc(BOSS_VOICE[bossType].intro, this.lang);
        this.sfx.voiceBoss(bossType, "intro", this.lang);
        this.cb.onVoice?.(introLine, "boss");
      } else {
        const intro = bossIntroFor(bossType, this.lang);
        this.cb.onVoice?.(
          `${loc(intro.nameL, this.lang)} — ${loc(intro.subL, this.lang)}`,
          "boss",
        );
      }
      const token = this.runToken;
      const tauntMs = voiced
        ? Math.round(((BOSS_TAUNT_SECONDS[bossType]?.[this.lang] ?? 2.6) + 0.25) * 1000)
        : 1300;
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

  private damageEnemy(
    e: Enemy,
    raw: number,
    color: string,
    size: number,
    opts?: { noCrit?: boolean; quiet?: boolean },
  ) {
    if (e.dead) return;
    let dmg = Math.max(1, Math.round(raw));
    let crit = false;
    if (!opts?.noCrit && Math.random() < this.player.critChance) {
      crit = true;
      dmg = Math.round(dmg * this.player.critMul);
    }
    e.hp -= dmg;
    e.flash = 0.09;
    this.damageDealt += dmg;
    if (dmg > this.topHit) this.topHit = dmg;
    const big = e.isBoss || e.arch === "tank";
    this.addText(
      e.x + rand(-7, 7),
      e.y - e.r - 4,
      crit ? `${dmg}!` : String(dmg),
      crit ? "#ffe14d" : color,
      crit ? size + 6 : big ? Math.max(size, 19) : size,
    );
    if (crit) this.sfx.play("crit");
    if (big && !opts?.quiet) this.sfx.play("hitArmor");
    if (!opts?.quiet && this.player.lifesteal > 0 && this.player.hp > 0) {
      const heal = dmg * this.player.lifesteal;
      if (heal > 0.4) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      }
    }
    if (e.hp <= 0) this.killEnemy(e);
  }

  /** Drop loot coins (credited to the run's gold total). */
  private dropCoins(x: number, y: number, amount: number) {
    const coins = Math.min(5, Math.max(1, Math.ceil(amount / 4)));
    for (let i = 0; i < coins; i++) {
      const a = rand(0, TAU);
      const sp = rand(40, 120);
      this.gems.push({
        x: x + rand(-8, 8),
        y: y + rand(-8, 8),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        xp: 0,
        r: 5,
        age: rand(0, 1),
        pulled: false,
        dead: false,
        gold: Math.max(1, Math.round(amount / coins)),
        kind: "gold",
      });
    }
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
    this.enemyKills[e.type] = (this.enemyKills[e.type] ?? 0) + 1;
    const def = ENEMIES[e.type];
    const vis = def?.visual;
    const visColors = vis
      ? [vis.primary, vis.secondary, vis.accent]
      : ["#ffd166", "#ff8a3d", "#fff0b8"];

    if (e.isBoss) {
      const bossType = e.type;
      this.lastBossType = bossType;
      if (this.bossId === e.id) {
        this.bossId = null;
        this.bossEnraged = false;
      }
      this.bossesDefeated.push(bossType);
      this.kills += 1;
      this.spawnBurst(
        e.x,
        e.y,
        70,
        [...visColors, "#ffd166", "#fff0b8"],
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
      if (VOICED_BOSSES.has(bossType) && BOSS_VOICE[bossType]) {
        this.sfx.voiceBoss(bossType, "death", this.lang);
      }
      const deathLine = loc(bossDeathLine(bossType, this.lang), this.lang);
      this.cb.onVoice?.(deathLine, "boss");
      this.player.ultCharge = Math.min(1, this.player.ultCharge + 0.12);
      if (drop) {
        this.dropGems(e.x, e.y, e.xp);
        this.dropGems(e.x, e.y, 12);
        const g = Math.round(28 + e.maxHp * 0.012 + this.time * 0.05);
        this.dropCoins(e.x, e.y, g);
        this.spawnBurst(
          e.x,
          e.y,
          22,
          ["#ffd166", "#fff0b8", "#ffe6a3"],
          50,
          260,
          0.4,
          0.9,
          2,
          5,
          true,
        );
      }
      if (this.mode === "story") {
        this.bossesPending = Math.max(0, this.bossesPending - 1);
        if (this.bossesPending <= 0) {
          this.startEnding("victory");
          return;
        }
        // More boss events remain in this chapter
        this.sfx.setMusicScene(mapMusicScene(this.mapId));
        this.banner = {
          text: loc(BOSS_DOWN.titleL, this.lang),
          sub: loc(BOSS_DOWN.subL, this.lang),
          life: 2.8,
          max: 2.8,
        };
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
        return;
      }
      // Endless: bosses drop loot and keep the night going
      this.sfx.setMusicScene(mapMusicScene(this.mapId));
      this.banner = {
        text: loc(BOSS_DOWN.titleL, this.lang),
        sub: loc(BOSS_DOWN.subL, this.lang),
        life: 2.8,
        max: 2.8,
      };
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
      return;
    }

    this.kills += 1;
    this.player.ultCharge = Math.min(1, this.player.ultCharge + 0.008);
    this.spawnBurst(e.x, e.y, 8, visColors, 50, 210, 0.25, 0.55, 2, 4.5, true);
    this.sfx.play("kill");
    this.sfx.deathCry(e.type);

    // Item trigger: heal on kill
    if (this.itemTriggers.healOnKill > 0 && this.player.hp > 0) {
      this.player.hp = Math.min(
        this.player.maxHp,
        this.player.hp + this.itemTriggers.healOnKill,
      );
    }
    if (drop) {
      this.dropGems(e.x, e.y, e.xp);
      const loot = def?.loot;
      if (loot?.goldChance && Math.random() < loot.goldChance) {
        this.dropCoins(e.x, e.y, 1 + Math.floor(this.time / 40));
      }
    }
  }

  private damagePlayer(raw: number, source?: Enemy | null) {
    if (this.ending) return;
    const p = this.player;
    if (p.invuln > 0) return;
    let dmg = Math.max(1, Math.round(raw * p.dmgTakenMul));
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, dmg);
      p.shield -= absorbed;
      dmg -= absorbed;
      this.spawnBurst(
        p.x,
        p.y,
        6,
        [this.castColor, "#ffffff", "#a7e8ff"],
        40,
        160,
        0.18,
        0.36,
        2,
        4,
        true,
      );
      if (dmg <= 0) {
        p.invuln = 0.25;
        this.sfx.play("shield");
        return;
      }
      this.sfx.play("shield");
    }
    p.hp -= dmg;
    p.invuln = 0.65;
    this.redFlash = 1;
    this.shake = Math.max(this.shake, 7);
    this.sfx.play("hurt");
    // Thorns reflect a fraction of the blow back at the attacker
    if (source && !source.dead && p.thorns > 0) {
      this.damageEnemy(source, dmg * p.thorns, "#d4ffc8", 11, {
        noCrit: true,
        quiet: true,
      });
    }
    // Item trigger: retaliatory nova when hurt
    if (this.itemTriggers.novaOnHurt > 0 && this.itemNovaCd <= 0) {
      this.itemNovaCd = 3;
      this.waves.push({
        x: p.x,
        y: p.y,
        r: 12,
        maxR: 150,
        dmg: this.itemTriggers.novaOnHurt * p.damageMul,
        knock: 300,
        life: 0.45,
        maxLife: 0.45,
        hit: new Set<number>(),
        color: "#ffd166",
        fromPlayer: true,
      });
      this.sfx.play("gong");
    }
    if (p.hp <= 0) {
      if (this.reviveReady) {
        this.reviveReady = false;
        this.revived = true;
        p.hp = Math.ceil(p.maxHp * 0.5);
        p.invuln = 2.2;
        p.shield = Math.max(p.shield, 0);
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
      victory && this.lastBossType && VOICED_BOSSES.has(this.lastBossType)
        ? BOSS_DEATH_SECONDS[this.lastBossType]?.[this.lang] ?? 0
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
    const chapter = this.chapterId ? getChapterDef(this.chapterId) : undefined;
    const result: RunResult = {
      victory,
      mode: this.mode,
      mapId: this.mapId,
      characterId: this.charId,
      chapterId: this.chapterId,
      regionId: chapter?.regionId,
      time: this.time,
      level: this.player.level,
      kills: this.kills,
      damageDealt: Math.round(this.damageDealt),
      weapons: this.weapons.map((w) => ({ id: w.id, level: w.level })),
      revived: this.revived,
      enemyKills: { ...this.enemyKills },
      bossesDefeated: [...this.bossesDefeated],
      topHit: Math.round(this.topHit),
      goldCollected: Math.round(this.goldCollected),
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
    p.damageMul =
      ch.damageMul *
      b.damageMul *
      (1 + 0.15 * pl.tapang) *
      (p.dmgBoostT > 0 ? 1.4 : 1);
    p.speedMul =
      ch.speedMul *
      b.speedMul *
      (1 + 0.08 * pl.bilis) *
      (p.speedBoostT > 0 ? 1.3 : 1);
    p.cdMul =
      ch.cdMul * b.cdMul * Math.max(0.45, 1 - 0.1 * pl.galaw);
    p.dmgTakenMul =
      ch.dmgTakenMul *
      b.dmgTakenMul *
      Math.max(0.55, 1 - 0.1 * pl.balat);
    p.maxHp = ch.maxHp + b.hpBonus + 20 * pl.buhay;
    p.pickupR =
      100 *
      ch.pickupMul *
      b.pickupMul *
      (1 + 0.35 * pl.alipato);
    p.regen = ch.regen + b.regen + 0.7 * pl.puso;
    p.critChance = Math.min(
      0.75,
      0.05 + (b.critChance ?? 0) + 0.05 * pl.kritiko,
    );
    p.critMul = Math.max(1.5, b.critMul ?? 1.75);
    p.lifesteal = Math.min(0.35, (b.lifesteal ?? 0) + 0.015 * pl.sipsip);
    p.thorns = Math.min(0.85, b.thorns ?? 0);
    p.areaMul = (b.areaMul ?? 1) * (1 + 0.1 * pl.lawak);
    p.activeMax = Math.max(
      2.5,
      (ch.active?.cooldown ?? 9) / Math.max(0.4, b.activeRate ?? 1),
    );
    p.ultChargeMax = Math.max(
      8,
      (ch.ultimate?.cooldown ?? 30) / Math.max(0.4, b.ultRate ?? 1),
    );
    this.xpMul = ch.xpMul * b.xpMul;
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
          name: enemyName(b.type, this.lang),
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
      stamina: Math.round(p.stamina),
      activeCd: Math.round(p.activeCd * 10) / 10,
      activeMax: Math.round(p.activeMax * 10) / 10,
      ultCharge: Math.max(0, Math.min(1, p.ultCharge)),
      shield: Math.round(p.shield),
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
    // Low-effects mode: thin out particles and use a lower pool cap.
    if (this.lowQuality) {
      if (opts.glow && Math.random() < 0.6) return;
      if (Math.random() < 0.35) return;
    }
    const cap = this.lowQuality ? Math.min(MAX_PARTICLES, 240) : MAX_PARTICLES;
    if (this.particles.length >= cap) this.particles.shift();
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
      const shakeAmt = this.lowQuality ? this.shake * 0.35 : this.shake;
      camX += rand(-1, 1) * shakeAmt;
      camY += rand(-1, 1) * shakeAmt;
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

    if (this.ultraFlash > 0 && this.phase !== "title") {
      const fl = parseInt(this.castColor.slice(1, 3), 16) || 255;
      const fg = parseInt(this.castColor.slice(3, 5), 16) || 255;
      const fb = parseInt(this.castColor.slice(5, 7), 16) || 255;
      ctx.fillStyle = `rgba(${fl}, ${fg}, ${fb}, ${0.16 * this.ultraFlash})`;
      ctx.fillRect(0, 0, w, h);
    }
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
      const cool =
        forest ||
        this.mapId === "dagat" ||
        this.mapId === "latian" ||
        this.mapId === "lungsod";
      const glowRGB = cool ? "150,240,225" : "255,176,80";
      const glowRGB2 = cool ? "110,220,210" : "255,140,50";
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
      const R = (s.radius ?? 85) * p.areaMul;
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
        (e.arch === "charger" ||
          e.arch === "boss" ||
          e.type === "haring_tikbalang") &&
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

    // 3. Kulintang / batingaw / yelo shockwaves
    for (const w of this.waves) {
      const alpha = clamp(w.life / w.maxLife, 0, 1);
      const wcol = w.color ?? "#ffd166";
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(wcol, alpha * 0.85);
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

    // 3b. Ground fields (burning ground, frost, storm, void)
    for (const f of this.fields) {
      const left = clamp(1 - f.t / Math.max(0.01, f.maxT), 0, 1);
      const fade = Math.min(1, f.t * 6) * Math.min(1, left * 4 + 0.2);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (f.kind === "blackhole") {
        const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r);
        g.addColorStop(0, "rgba(10,4,24,0.65)");
        g.addColorStop(0.45, rgba(f.color, 0.3 * fade));
        g.addColorStop(1, rgba(f.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = rgba(f.color, 0.45 * fade);
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 12]);
        ctx.lineDashOffset = this.ambient * 60;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * (0.7 + 0.06 * Math.sin(this.ambient * 6)), 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const g = ctx.createRadialGradient(f.x, f.y, f.r * 0.15, f.x, f.y, f.r);
        g.addColorStop(0, rgba(f.color, 0.17 * fade));
        g.addColorStop(0.75, rgba(f.color, 0.07 * fade));
        g.addColorStop(1, rgba(f.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = rgba(f.color, 0.42 * fade);
        ctx.lineWidth = 2.2;
        ctx.setLineDash(f.kind === "holy" ? [6, 10] : [12, 14]);
        ctx.lineDashOffset =
          this.ambient * (f.kind === "slow" || f.kind === "frost" ? -26 : 26);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 3c. Kampilan cleave arcs
    for (const sl of this.slashes) {
      const a = clamp(sl.life / sl.maxLife, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.strokeStyle = rgba(sl.color, 0.75 * a);
      ctx.lineWidth = 10 * a + 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, sl.radius * 0.82, -sl.arc, sl.arc);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, sl.radius * 0.82, -sl.arc, sl.arc);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Gems (alipato) & gold coins
    for (const g of this.gems) {
      if (!this.visible(g, view, 30)) continue;
      const bob = Math.sin(g.age * 5 + g.x * 0.05) * 2;
      const y = g.y + bob;
      if (g.kind === "gold") {
        const cg = ctx.createRadialGradient(g.x, y, 1, g.x, y, 20);
        cg.addColorStop(0, "rgba(255,230,150,0.5)");
        cg.addColorStop(1, "rgba(255,230,150,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(g.x, y, 20, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#f2c14e";
        ctx.beginPath();
        ctx.arc(g.x, y, 5.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#fff3c4";
        ctx.beginPath();
        ctx.arc(g.x - 1.4, y - 1.4, 2, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,243,196,0.8)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(g.x, y, 7, 0, TAU);
        ctx.stroke();
        continue;
      }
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

    // 5b. Spirit allies summoned by active / ultimate skills
    for (const a of this.allies) {
      const pulse = 0.8 + 0.2 * Math.sin(this.ambient * 9 + a.seed * 10);
      const ag = ctx.createRadialGradient(a.x, a.y, 1, a.x, a.y, 34);
      ag.addColorStop(0, rgba(a.color, 0.4 * pulse));
      ag.addColorStop(1, rgba(a.color, 0));
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 34, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.translate(a.x, a.y);
      if (a.kind === "blade") {
        ctx.rotate(this.ambient * 9 + a.seed * 6);
        ctx.fillStyle = rgba(a.color, 0.92);
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fff3d6";
        ctx.beginPath();
        ctx.arc(0, 0, 2.4, 0, TAU);
        ctx.fill();
      } else {
        const flap = Math.sin(this.ambient * 16 + a.seed * 8) * 6;
        ctx.fillStyle = rgba(a.color, 0.9);
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.quadraticCurveTo(-16, -12 - flap, -22, -2);
        ctx.quadraticCurveTo(-10, -2, 0, 5);
        ctx.quadraticCurveTo(10, -2, 22, -2);
        ctx.quadraticCurveTo(16, -12 - flap, 0, -7);
        ctx.fill();
        ctx.fillStyle = "#fff6d6";
        ctx.beginPath();
        ctx.arc(0, -1, 4.2, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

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
      const col = sh.color ?? "#ffe9b0";
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.angle);
      if (sh.kind === "kris") {
        ctx.rotate(this.ambient * 10);
        const kg = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
        kg.addColorStop(0, rgba(col, 0.5));
        kg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#fff3d6";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.quadraticCurveTo(-6, -6, -2, 0);
        ctx.quadraticCurveTo(2, 6, 6, 0);
        ctx.quadraticCurveTo(9, -5, 12, 0);
        ctx.stroke();
        ctx.fillStyle = "#f2c14e";
        ctx.beginPath();
        ctx.arc(-12, 0, 3, 0, TAU);
        ctx.fill();
      } else if (sh.kind === "star" || sh.kind === "orb") {
        const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
        sg.addColorStop(0, rgba(col, 0.55));
        sg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, TAU);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(13, 0);
        ctx.lineTo(0, -5.5);
        ctx.lineTo(-9, 0);
        ctx.lineTo(0, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(1, 0, 2.6, 0, TAU);
        ctx.fill();
      } else if (sh.kind === "arrow") {
        ctx.strokeStyle = rgba(col, 0.5);
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.strokeStyle = "#f2dfb0";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(15, -4);
        ctx.lineTo(17.5, 0);
        ctx.lineTo(15, 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#e8c06a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-6, -4);
        ctx.moveTo(0, 0);
        ctx.lineTo(-6, 4);
        ctx.stroke();
      } else {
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
      }
      ctx.restore();
    }

    for (const s of this.eshots) {
      if (!this.visible(s, view, 30)) continue;
      const style: Record<
        EShotKind,
        { glow: string; core: string; hi: string; rMul: number; glowOp: number }
      > = {
        blood: { glow: "255,70,110", core: "#ff4d6d", hi: "#ffd0dc", rMul: 0.72, glowOp: 0.5 },
        smoke: { glow: "130,100,170", core: "#3f3352", hi: "#a08cbe", rMul: 1, glowOp: 0.35 },
        curse: { glow: "120,255,150", core: "#3fbf5a", hi: "#eafff0", rMul: 0.76, glowOp: 0.5 },
        thunder: { glow: "255,214,110", core: "#ffd166", hi: "#fffbe6", rMul: 0.8, glowOp: 0.55 },
        venom: { glow: "170,255,90", core: "#7ed957", hi: "#efffd6", rMul: 0.76, glowOp: 0.5 },
        ice: { glow: "150,225,255", core: "#8fdcff", hi: "#f0fbff", rMul: 0.78, glowOp: 0.5 },
        water: { glow: "100,200,255", core: "#42a8e8", hi: "#d6f2ff", rMul: 0.8, glowOp: 0.5 },
        fire: { glow: "255,140,70", core: "#ff7a36", hi: "#ffe9c4", rMul: 0.82, glowOp: 0.55 },
        shadow: { glow: "180,120,255", core: "#7a48c8", hi: "#e7d6ff", rMul: 0.8, glowOp: 0.45 },
      };
      const base = style[s.kind] ?? style.curse;
      const st = s.color ? { ...base, core: s.color } : base;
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

    // Shield bubble & ultimate aura
    if (p.shield > 0 && !this.ending) {
      const sp = 0.6 + 0.4 * Math.sin(this.ambient * 5);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba("#a7e8ff", 0.55 * blink);
      ctx.fillStyle = rgba("#5fd8ff", 0.09 + 0.04 * sp);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 32, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = rgba("#ffffff", 0.35 * blink);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 38 + sp * 2, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (p.ultTime > 0 && p.ultKind && !this.ending) {
      const k = p.ultTime / 2.6;
      const R = 58 + (1 - k) * 60;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(col, 0.55 * k);
      ctx.lineWidth = 3 + 4 * k;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = rgba("#fff3d6", 0.45 * k);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 12]);
      ctx.lineDashOffset = this.ambient * 40;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R * 0.8, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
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
    if (!LEGACY_HERO_DRAW.has(this.charId)) {
      this.drawGenericHero(ctx, p, ch, blink);
      return;
    }
    this.drawHeroBody(ctx, p, ch, blink);
  }

  /** Procedural hero sprite driven by `character.look` (new playable heroes). */
  private drawGenericHero(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    ch: (typeof CHARACTERS)[CharacterId],
    blink: number,
  ) {
    const look = ch.look ?? {
      primary: "#2c3d6e",
      secondary: "#1a2747",
      accent: ch.castColor,
      head: "hood",
      weapon: "staff",
      garb: "robe",
    };
    const col = ch.castColor;
    const t = this.ambient;
    const castPose = p.cast > 0 ? Math.sin((1 - p.cast / 0.36) * Math.PI) : 0;
    ctx.save();
    ctx.globalAlpha = blink;
    ctx.translate(p.x, p.y);

    // Ground glow
    const glow = ctx.createRadialGradient(0, 6, 2, 0, 6, 58);
    glow.addColorStop(0, rgba(col, 0.3));
    glow.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 6, 58, 0, TAU);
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

    // Legs / lower garb
    if ((look.garb ?? "robe") === "robe" || look.garb === "skirt") {
      ctx.fillStyle = look.secondary;
      ctx.beginPath();
      ctx.moveTo(-11, 6);
      ctx.lineTo(11, 6);
      ctx.lineTo(15, 23);
      ctx.lineTo(-15, 23);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(look.accent, 0.55);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, 19);
      ctx.lineTo(12, 19);
      ctx.stroke();
    } else {
      ctx.strokeStyle = look.secondary;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-5, 8);
      ctx.lineTo(-5 - stride, 22);
      ctx.moveTo(5, 8);
      ctx.lineTo(5 + stride, 22);
      ctx.stroke();
      ctx.fillStyle = "#1a1410";
      ctx.beginPath();
      ctx.ellipse(-5 - stride, 23, 4.4, 2.4, 0, 0, TAU);
      ctx.ellipse(5 + stride, 23, 4.4, 2.4, 0, 0, TAU);
      ctx.fill();
    }

    // Back arm
    ctx.strokeStyle = look.secondary;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-15, 4);
    ctx.stroke();

    // Torso
    const torso = ctx.createLinearGradient(0, -14, 0, 12);
    torso.addColorStop(0, look.primary);
    torso.addColorStop(1, look.secondary);
    ctx.fillStyle = torso;
    rr(ctx, -11, -12, 22, 24, 7);
    ctx.fill();
    // Sash / accent
    ctx.strokeStyle = look.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(9, 4);
    ctx.stroke();
    ctx.fillStyle = look.accent;
    ctx.beginPath();
    ctx.arc(2, -1, 2.6, 0, TAU);
    ctx.fill();

    // Head
    ctx.fillStyle = "#d9a06b";
    ctx.beginPath();
    ctx.arc(1, -20, 8.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#1a1420";
    ctx.beginPath();
    ctx.arc(3.2, -21, 1.2, 0, TAU);
    ctx.arc(6.8, -21, 1.2, 0, TAU);
    ctx.fill();

    // Headgear
    const head = look.head ?? "hood";
    if (head === "hood" || head === "veil") {
      ctx.fillStyle = look.primary;
      ctx.beginPath();
      ctx.arc(0, -21, 10.8, Math.PI * 0.92, Math.PI * 2.05);
      ctx.quadraticCurveTo(10, -12, -9, -12);
      ctx.closePath();
      ctx.fill();
      if (head === "veil") {
        ctx.fillStyle = rgba(look.accent, 0.55);
        ctx.beginPath();
        ctx.moveTo(-8, -18);
        ctx.quadraticCurveTo(-16, -8, -13, 4);
        ctx.quadraticCurveTo(-6, -2, -6, -14);
        ctx.closePath();
        ctx.fill();
      }
    } else if (head === "salakot" || head === "hat") {
      const hat = ctx.createLinearGradient(0, -40, 0, -20);
      hat.addColorStop(0, look.accent);
      hat.addColorStop(1, look.secondary);
      ctx.fillStyle = hat;
      ctx.beginPath();
      ctx.moveTo(-20, -21);
      ctx.quadraticCurveTo(-10, -24, 0, -38);
      ctx.quadraticCurveTo(10, -24, 20, -21);
      ctx.quadraticCurveTo(0, -16, -20, -21);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (head === "crown") {
      ctx.fillStyle = look.accent;
      ctx.beginPath();
      ctx.moveTo(-9, -26);
      ctx.lineTo(-9, -34);
      ctx.lineTo(-4, -29);
      ctx.lineTo(0, -37);
      ctx.lineTo(4, -29);
      ctx.lineTo(9, -34);
      ctx.lineTo(9, -26);
      ctx.closePath();
      ctx.fill();
    } else if (head === "bandana") {
      ctx.fillStyle = look.accent;
      ctx.beginPath();
      ctx.ellipse(0, -25, 9.2, 4.4, 0, Math.PI, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, -25);
      ctx.lineTo(-16, -21);
      ctx.lineTo(-14, -18);
      ctx.lineTo(-7, -23);
      ctx.closePath();
      ctx.fill();
    } else if (head === "horned") {
      ctx.fillStyle = look.accent;
      ctx.beginPath();
      ctx.moveTo(-6, -26);
      ctx.lineTo(-10, -36);
      ctx.lineTo(-2, -28);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(6, -26);
      ctx.lineTo(10, -36);
      ctx.lineTo(2, -28);
      ctx.closePath();
      ctx.fill();
    } else if (head === "helmet") {
      ctx.fillStyle = look.secondary;
      ctx.beginPath();
      ctx.arc(1, -22, 9.4, Math.PI, TAU);
      ctx.fill();
      ctx.fillStyle = look.accent;
      ctx.fillRect(-2, -33, 5, 4);
    } else if (head === "bun" || head === "topknot") {
      ctx.fillStyle = "#1a1420";
      ctx.beginPath();
      ctx.arc(0, -22, 9.2, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-1, -33, 4.4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = look.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -30);
      ctx.lineTo(4, -31);
      ctx.stroke();
    }

    // Weapon prop
    const wt = look.weapon ?? "staff";
    ctx.save();
    ctx.translate(16, -2);
    if (wt === "staff" || wt === "lantern") {
      ctx.strokeStyle = "#c9a45c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(4, 18);
      ctx.stroke();
      const pulse = 0.8 + 0.2 * Math.sin(t * 5);
      const lgl = ctx.createRadialGradient(0, -22, 1, 0, -22, 16);
      lgl.addColorStop(0, rgba(col, 0.7 * pulse));
      lgl.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = lgl;
      ctx.beginPath();
      ctx.arc(0, -22, 16, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#fff0b8";
      ctx.beginPath();
      ctx.arc(0, -22, 4.2, 0, TAU);
      ctx.fill();
    } else if (wt === "spear") {
      ctx.strokeStyle = "#c9a45c";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-2, 20);
      ctx.lineTo(6, -26);
      ctx.stroke();
      ctx.fillStyle = "#fff3d0";
      ctx.beginPath();
      ctx.moveTo(8, -34);
      ctx.lineTo(2, -23);
      ctx.lineTo(9, -24);
      ctx.lineTo(11, -20);
      ctx.closePath();
      ctx.fill();
    } else if (wt === "blade" || wt === "axe") {
      ctx.strokeStyle = "#8a5a2a";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(4, -12);
      ctx.stroke();
      ctx.fillStyle = "#e8eef5";
      ctx.beginPath();
      ctx.moveTo(4, -12);
      ctx.quadraticCurveTo(15, -24, 10, -36);
      ctx.quadraticCurveTo(4, -26, 0, -15);
      ctx.closePath();
      ctx.fill();
      if (wt === "axe") {
        ctx.beginPath();
        ctx.moveTo(4, -14);
        ctx.quadraticCurveTo(-12, -22, -10, -32);
        ctx.quadraticCurveTo(0, -28, 4, -20);
        ctx.closePath();
        ctx.fill();
      }
    } else if (wt === "bow") {
      ctx.strokeStyle = look.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -2, 16, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(6.5, -16.6);
      ctx.lineTo(6.5, 12.6);
      ctx.stroke();
    } else if (wt === "fan") {
      ctx.fillStyle = rgba(look.accent, 0.85);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.arc(0, 6, 22, -1.3, -0.1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = look.primary;
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 4; k++) {
        const a = -1.25 + k * 0.32;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.lineTo(Math.cos(a) * 21, 6 + Math.sin(a) * 21);
        ctx.stroke();
      }
    } else if (wt === "shield") {
      ctx.fillStyle = look.secondary;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = look.accent;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.fillStyle = look.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, TAU);
      ctx.fill();
    } else if (wt === "drum") {
      ctx.fillStyle = look.secondary;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 15, 0.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#f2e2c4";
      ctx.beginPath();
      ctx.ellipse(0, -12, 10, 4.4, 0.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = look.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      // book / charm tablet
      ctx.fillStyle = look.secondary;
      rr(ctx, -8, -10, 18, 22, 3);
      ctx.fill();
      ctx.strokeStyle = look.accent;
      ctx.lineWidth = 1.8;
      rr(ctx, -8, -10, 18, 22, 3);
      ctx.stroke();
      ctx.fillStyle = look.accent;
      ctx.fillRect(-3, -5, 8, 1.8);
      ctx.fillRect(-3, -1, 8, 1.8);
      ctx.fillRect(-3, 3, 5, 1.8);
    }
    ctx.restore();

    // Front arm (skin)
    ctx.strokeStyle = "#d9a06b";
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(15, -2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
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
    if (e.state === "hidden" && e.arch === "ambusher") {
      // Burrowed ambusher: only a stirring mound and warning ring show.
      const vis = ENEMIES[e.type]?.visual;
      const wob = Math.sin(e.anim * 8 + e.seed * 9) * 2;
      ctx.save();
      ctx.fillStyle = vis?.secondary ?? "#4a3b2a";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 4, e.r * 1.25 + wob, e.r * 0.55, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(vis?.accent ?? "#ffd166", 0.55);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = this.ambient * 24;
      ctx.beginPath();
      ctx.arc(e.x, e.y + 4, e.r * 1.8, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      return;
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
      default:
        this.drawGenericEnemy(ctx, e, px);
        break;
    }
    // Status effect overlays
    if (e.fx.slowT > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(140,220,255,0.2)";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(180,240,255,0.6)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 5, this.ambient * 1.5, this.ambient * 1.5 + Math.PI * 1.4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (e.fx.burnT > 0 && Math.sin(this.ambient * 20 + e.seed * 9) > -0.4) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(255,140,60,0.32)";
      ctx.beginPath();
      ctx.arc(e.x + rand(-3, 3), e.y - e.r * 0.3, e.r * 0.85, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (e.fx.stunT > 0) {
      ctx.save();
      for (let k = 0; k < 3; k++) {
        const a = this.ambient * 6 + (k * TAU) / 3;
        ctx.fillStyle = "#ffe6a3";
        ctx.beginPath();
        ctx.arc(e.x + Math.cos(a) * (e.r * 0.7), e.y - e.r - 10 + Math.sin(a) * 3, 2.4, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    if (e.isBoss) {
      // Enraged marker & subtle boss glow
      const vis = ENEMIES[e.type]?.visual;
      const pulse = 0.5 + 0.5 * Math.sin(this.ambient * 4);
      if (e.hp < e.maxHp * 0.5) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = rgba(vis?.accent ?? "#ffd166", 0.28 + 0.18 * pulse);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + 10 + pulse * 4, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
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

  /**
   * Procedural sprite renderer for the expanded bestiary. Every creature is
   * assembled from its `visual` recipe: body archetype, palette, size, glow,
   * eyes and features (horns, wings, flames, crown, cloak, bones, ...).
   */
  private drawGenericEnemy(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    _px: number,
  ) {
    const def = ENEMIES[e.type];
    const v: EnemyVisual = def?.visual ?? {
      body: "humanoid",
      primary: "#8a7a5e",
      secondary: "#3a3329",
      accent: "#ffd166",
    };
    const seed = e.seed;
    const r = e.r;
    const t = e.anim;
    const bob = Math.sin(t * 3 + seed * 9) * r * 0.07;
    const hover = v.body === "flying" || v.body === "spirit" ? Math.sin(t * 2.4 + seed * 5) * r * 0.14 : 0;
    const dir = _px >= e.x ? 1 : -1;

    ctx.save();
    ctx.translate(e.x, e.y + bob + hover);
    ctx.scale(dir, 1);

    // Aura / glow halo behind the body
    const glowR = r * (v.aura || e.isBoss || v.halo ? 2.2 : 1.6);
    const auraCol = v.halo ? "#ffe6a3" : v.accent;
    const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, glowR);
    aura.addColorStop(0, rgba(auraCol, v.aura || e.isBoss ? 0.32 : 0.16));
    aura.addColorStop(1, rgba(auraCol, 0));
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, TAU);
    ctx.fill();

    // Halo ring
    if (v.halo) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba("#ffe6a3", 0.75 + 0.2 * Math.sin(t * 4));
      ctx.lineWidth = Math.max(2, r * 0.07);
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.25, r * 0.72, r * 0.24, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // Wings behind body
    if (v.wings) {
      const flap = Math.sin(t * 9 + seed * 7) * 0.35;
      ctx.fillStyle = rgba(v.secondary, 0.92);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(-0.25 + flap * side);
        ctx.beginPath();
        ctx.moveTo(r * 0.2, -r * 0.2);
        ctx.quadraticCurveTo(r * 1.6, -r * 1.3, r * 1.9, -r * 0.25);
        ctx.quadraticCurveTo(r * 1.3, -r * 0.35, r * 1.15, r * 0.15);
        ctx.quadraticCurveTo(r * 0.8, -r * 0.15, r * 0.6, r * 0.25);
        ctx.quadraticCurveTo(r * 0.4, 0, r * 0.2, r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = rgba(v.accent, 0.4);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.3, -r * 0.15);
        ctx.lineTo(r * 1.55, -r * 0.65);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Tail behind body
    if (v.tail) {
      const sway = Math.sin(t * 4 + seed * 5) * r * 0.3;
      ctx.strokeStyle = v.secondary;
      ctx.lineWidth = Math.max(3, r * 0.2);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.75, r * 0.15);
      ctx.quadraticCurveTo(-r * 1.5, r * 0.05 + sway, -r * 1.75, -r * 0.45 + sway);
      ctx.stroke();
      if (v.flames) {
        ctx.fillStyle = v.accent;
        ctx.beginPath();
        ctx.arc(-r * 1.75, -r * 0.45 + sway, r * 0.16, 0, TAU);
        ctx.fill();
      }
    }

    const body = v.body;
    const grad = ctx.createLinearGradient(0, -r * 1.3, 0, r * 1.1);
    grad.addColorStop(0, v.primary);
    grad.addColorStop(1, v.secondary);

    // ---- BODY BY ARCHETYPE ----
    if (body === "humanoid") {
      // legs
      ctx.strokeStyle = v.secondary;
      ctx.lineWidth = Math.max(3, r * 0.22);
      ctx.lineCap = "round";
      const stride = Math.sin(t * 8 + seed * 5) * r * 0.22;
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, r * 0.45);
      ctx.lineTo(-r * 0.32 - stride, r * 1.05);
      ctx.moveTo(r * 0.28, r * 0.45);
      ctx.lineTo(r * 0.32 + stride, r * 1.05);
      ctx.stroke();
      if (v.cloak) {
        ctx.fillStyle = rgba(v.primary, 0.9);
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, -r * 0.5);
        ctx.quadraticCurveTo(-r * 1.05, r * 0.45, -r * 0.8 + Math.sin(t * 3) * r * 0.08, r * 1.05);
        ctx.lineTo(r * 0.8 + Math.sin(t * 3) * r * 0.08, r * 1.05);
        ctx.quadraticCurveTo(r * 1.05, r * 0.45, r * 0.6, -r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      // torso
      ctx.fillStyle = grad;
      rr(ctx, -r * 0.55, -r * 0.55, r * 1.1, r * 1.2, r * 0.34);
      ctx.fill();
      // arms
      ctx.strokeStyle = v.primary;
      ctx.lineWidth = Math.max(2.4, r * 0.17);
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.25);
      ctx.lineTo(-r * 0.86, r * 0.25);
      ctx.moveTo(r * 0.5, -r * 0.25);
      ctx.lineTo(r * 0.86, r * 0.18);
      ctx.stroke();
      // head
      ctx.fillStyle = v.primary;
      ctx.beginPath();
      ctx.arc(0, -r * 0.8, r * 0.46, 0, TAU);
      ctx.fill();
      if (v.mask) {
        ctx.fillStyle = "#f4ecd8";
        ctx.beginPath();
        ctx.ellipse(r * 0.08, -r * 0.78, r * 0.3, r * 0.38, 0.1, 0, TAU);
        ctx.fill();
      }
      if (v.cloak) {
        ctx.fillStyle = v.primary;
        ctx.beginPath();
        ctx.arc(-r * 0.02, -r * 0.9, r * 0.56, Math.PI * 0.95, Math.PI * 2.05);
        ctx.fill();
      }
    } else if (body === "beast" || body === "hybrid") {
      if (body === "hybrid") {
        // upright torso + beast head
        ctx.strokeStyle = v.secondary;
        ctx.lineWidth = Math.max(3, r * 0.24);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r * 0.25, r * 0.5);
        ctx.lineTo(-r * 0.3, r * 1.08);
        ctx.moveTo(r * 0.25, r * 0.5);
        ctx.lineTo(r * 0.3, r * 1.08);
        ctx.stroke();
        ctx.fillStyle = grad;
        rr(ctx, -r * 0.6, -r * 0.5, r * 1.2, r * 1.15, r * 0.36);
        ctx.fill();
        // beast head (elongated snout)
        ctx.fillStyle = v.primary;
        ctx.beginPath();
        ctx.ellipse(r * 0.2, -r * 0.85, r * 0.55, r * 0.38, -0.15, 0, TAU);
        ctx.fill();
        if (v.horns) {
          ctx.fillStyle = v.secondary;
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(r * (-0.05 + s * 0.2), -r * 1.1);
            ctx.quadraticCurveTo(r * (s * 0.5), -r * 1.75, r * (s * 0.68), -r * 1.85);
            ctx.quadraticCurveTo(r * (s * 0.42), -r * 1.38, r * (0.28 + s * 0.15), -r * 1.05);
            ctx.closePath();
            ctx.fill();
          }
        }
        if (v.crown) {
          ctx.fillStyle = "#ffd166";
          ctx.beginPath();
          ctx.moveTo(-r * 0.35, -r * 1.12);
          ctx.lineTo(-r * 0.4, -r * 1.6);
          ctx.lineTo(-r * 0.15, -r * 1.32);
          ctx.lineTo(r * 0.05, -r * 1.75);
          ctx.lineTo(r * 0.25, -r * 1.32);
          ctx.lineTo(r * 0.5, -r * 1.58);
          ctx.lineTo(r * 0.48, -r * 1.12);
          ctx.closePath();
          ctx.fill();
        }
        // eyes
        ctx.fillStyle = v.accent;
        ctx.beginPath();
        ctx.arc(r * 0.34, -r * 0.9, r * 0.08, 0, TAU);
        ctx.arc(r * 0.02, -r * 0.92, r * 0.08, 0, TAU);
        ctx.fill();
      } else {
        // quadruped
        const legW = Math.max(2.4, r * 0.2);
        const stride = Math.sin(t * 9 + seed * 6) * r * 0.22;
        ctx.strokeStyle = v.secondary;
        ctx.lineWidth = legW;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, r * 0.25);
        ctx.lineTo(-r * 0.62 - stride, r * 0.95);
        ctx.moveTo(-r * 0.2, r * 0.25);
        ctx.lineTo(-r * 0.16 + stride, r * 0.95);
        ctx.moveTo(r * 0.3, r * 0.25);
        ctx.lineTo(r * 0.24 - stride, r * 0.95);
        ctx.moveTo(r * 0.62, r * 0.25);
        ctx.lineTo(r * 0.7 + stride, r * 0.95);
        ctx.stroke();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.05, r * 0.62, 0, 0, TAU);
        ctx.fill();
        // head
        ctx.fillStyle = v.primary;
        ctx.beginPath();
        ctx.ellipse(r * 0.85, -r * 0.28, r * 0.48, r * 0.38, 0.15, 0, TAU);
        ctx.fill();
        // snout/ears
        ctx.beginPath();
        ctx.moveTo(r * 1.05, -r * 0.55);
        ctx.lineTo(r * 1.25, -r * 0.9);
        ctx.lineTo(r * 0.9, -r * 0.62);
        ctx.closePath();
        ctx.fill();
        if (v.horns) {
          ctx.strokeStyle = "#f4ecd8";
          ctx.lineWidth = Math.max(2, r * 0.1);
          ctx.beginPath();
          ctx.moveTo(r * 0.72, -r * 0.55);
          ctx.quadraticCurveTo(r * 0.78, -r * 1.05, r * 0.5, -r * 1.22);
          ctx.stroke();
        }
        // eye
        ctx.fillStyle = v.accent;
        ctx.beginPath();
        ctx.arc(r * 0.98, -r * 0.36, r * 0.085, 0, TAU);
        ctx.fill();
      }
    } else if (body === "flying") {
      const flap = Math.sin(t * 10 + seed * 8) * r * 0.22;
      // wings (if not already drawn, draw larger inner pair)
      ctx.fillStyle = rgba(v.secondary, 0.95);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.15);
        ctx.quadraticCurveTo(side * r * 1.1, -r * 1.05 - flap, side * r * 1.65, -r * 0.25 - flap * 0.4);
        ctx.quadraticCurveTo(side * r * 0.9, -r * 0.2, side * r * 0.35, r * 0.18);
        ctx.closePath();
        ctx.fill();
      }
      // body
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.62, r * 0.82, 0, 0, TAU);
      ctx.fill();
      // head
      ctx.fillStyle = v.primary;
      ctx.beginPath();
      ctx.arc(r * 0.1, -r * 0.72, r * 0.38, 0, TAU);
      ctx.fill();
      // beak / snout
      ctx.fillStyle = v.accent;
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -r * 0.72);
      ctx.lineTo(r * 0.86, -r * 0.58);
      ctx.lineTo(r * 0.42, -r * 0.5);
      ctx.closePath();
      ctx.fill();
      // talons
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = Math.max(1.8, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(-r * 0.15, r * 0.72);
      ctx.lineTo(-r * 0.25, r * 1.08);
      ctx.moveTo(r * 0.15, r * 0.72);
      ctx.lineTo(r * 0.22, r * 1.08);
      ctx.stroke();
    } else if (body === "serpent") {
      const segs = 7;
      ctx.strokeStyle = v.primary;
      ctx.lineCap = "round";
      for (let i = 0; i < segs; i++) {
        const p = i / (segs - 1);
        const x = -r * 1.5 + p * r * 2.6 + Math.sin(t * 3 + p * 5 + seed * 6) * r * 0.28 * (1 - p * 0.5);
        const y = r * 0.35 - Math.sin(p * Math.PI) * r * 0.55 + Math.cos(t * 3 + p * 4) * r * 0.12;
        const rad = r * (0.34 + (1 - p) * 0.3);
        ctx.lineWidth = rad * 2;
        ctx.strokeStyle = i % 2 === 0 ? v.primary : v.secondary;
        ctx.beginPath();
        ctx.arc(x, y, rad * 0.5, 0, TAU);
        ctx.stroke();
      }
      // head at right
      const hx = r * 1.05;
      const hy = -r * 0.38;
      ctx.fillStyle = v.primary;
      ctx.beginPath();
      ctx.ellipse(hx, hy, r * 0.55, r * 0.38, -0.2, 0, TAU);
      ctx.fill();
      // horn / crest
      if (v.horns || v.crown) {
        ctx.fillStyle = v.accent;
        ctx.beginPath();
        ctx.moveTo(hx + r * 0.1, hy - r * 0.3);
        ctx.lineTo(hx - r * 0.25, hy - r * 0.95);
        ctx.lineTo(hx + r * 0.28, hy - r * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      // jaw
      ctx.fillStyle = v.secondary;
      ctx.beginPath();
      ctx.moveTo(hx + r * 0.1, hy + r * 0.12);
      ctx.lineTo(hx + r * 0.72, hy + r * 0.2);
      ctx.lineTo(hx + r * 0.2, hy + r * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = v.accent;
      ctx.beginPath();
      ctx.arc(hx + r * 0.2, hy - r * 0.08, r * 0.085, 0, TAU);
      ctx.fill();
    } else if (body === "giant") {
      // broad shoulders, small head, massive arms
      ctx.fillStyle = grad;
      rr(ctx, -r * 0.78, -r * 0.5, r * 1.56, r * 1.35, r * 0.42);
      ctx.fill();
      ctx.strokeStyle = v.secondary;
      ctx.lineWidth = Math.max(4, r * 0.3);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.2);
      ctx.lineTo(-r * 1.05, r * 0.55 + Math.sin(t * 3) * r * 0.08);
      ctx.moveTo(r * 0.7, -r * 0.2);
      ctx.lineTo(r * 1.05, r * 0.5 - Math.sin(t * 3) * r * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, r * 0.75);
      ctx.lineTo(-r * 0.4, r * 1.25);
      ctx.moveTo(r * 0.35, r * 0.75);
      ctx.lineTo(r * 0.4, r * 1.25);
      ctx.stroke();
      ctx.fillStyle = v.primary;
      ctx.beginPath();
      ctx.arc(0, -r * 0.78, r * 0.42, 0, TAU);
      ctx.fill();
      if (v.horns) {
        ctx.fillStyle = "#f4ecd8";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * r * 0.25, -r * 0.98);
          ctx.quadraticCurveTo(s * r * 0.75, -r * 1.35, s * r * 0.7, -r * 1.72);
          ctx.quadraticCurveTo(s * r * 0.42, -r * 1.3, s * r * 0.1, -r * 1.08);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (v.crown) {
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.moveTo(-r * 0.32, -r * 1.12);
        ctx.lineTo(-r * 0.36, -r * 1.55);
        ctx.lineTo(-r * 0.1, -r * 1.3);
        ctx.lineTo(0, -r * 1.68);
        ctx.lineTo(r * 0.12, -r * 1.3);
        ctx.lineTo(r * 0.38, -r * 1.55);
        ctx.lineTo(r * 0.34, -r * 1.12);
        ctx.closePath();
        ctx.fill();
      }
      if (v.bones) {
        ctx.strokeStyle = "#f4ecd8";
        ctx.lineWidth = Math.max(1.6, r * 0.06);
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.42, -r * 0.25 + k * r * 0.26);
          ctx.quadraticCurveTo(0, -r * 0.1 + k * r * 0.26, r * 0.42, -r * 0.25 + k * r * 0.26);
          ctx.stroke();
        }
      }
    } else if (body === "spirit") {
      // wispy hooded figure with wavy base
      const wave = Math.sin(t * 5 + seed * 6) * r * 0.14;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.05);
      ctx.quadraticCurveTo(r * 0.8, -r * 0.65, r * 0.62, r * 0.35);
      ctx.quadraticCurveTo(r * 0.5, r * 0.95, r * 0.15 + wave, r * 1.1);
      ctx.quadraticCurveTo(0, r * 0.8, -r * 0.2 - wave, r * 1.12);
      ctx.quadraticCurveTo(-r * 0.55, r * 0.9, -r * 0.62, r * 0.35);
      ctx.quadraticCurveTo(-r * 0.8, -r * 0.65, 0, -r * 1.05);
      ctx.closePath();
      ctx.fill();
      // inner shadow face
      ctx.fillStyle = "rgba(8,10,16,0.72)";
      ctx.beginPath();
      ctx.ellipse(r * 0.05, -r * 0.42, r * 0.34, r * 0.4, 0, 0, TAU);
      ctx.fill();
      if (v.cloak) {
        ctx.fillStyle = rgba(v.primary, 0.8);
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, -r * 0.4);
        ctx.quadraticCurveTo(-r * 1.25, r * 0.4, -r * 0.85, r * 1.0);
        ctx.quadraticCurveTo(-r * 0.55, r * 0.4, -r * 0.45, -r * 0.2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (body === "object") {
      // animated boulder / relic
      const wob = Math.sin(t * 2.2 + seed * 4) * 0.03;
      ctx.rotate(wob);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, r * 0.4);
      ctx.quadraticCurveTo(-r * 1.05, -r * 0.5, -r * 0.35, -r * 0.85);
      ctx.quadraticCurveTo(r * 0.35, -r * 1.05, r * 0.85, -r * 0.45);
      ctx.quadraticCurveTo(r * 1.1, r * 0.35, r * 0.55, r * 0.85);
      ctx.quadraticCurveTo(-r * 0.2, r * 1.05, -r * 0.95, r * 0.4);
      ctx.closePath();
      ctx.fill();
      // facet lines
      ctx.strokeStyle = rgba(v.accent, 0.35);
      ctx.lineWidth = Math.max(1.4, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.35);
      ctx.lineTo(0, r * 0.05);
      ctx.lineTo(r * 0.45, -r * 0.3);
      ctx.moveTo(0, r * 0.05);
      ctx.lineTo(r * 0.1, r * 0.6);
      ctx.stroke();
      if (v.shell) {
        ctx.strokeStyle = rgba(v.secondary, 0.9);
        ctx.lineWidth = Math.max(2, r * 0.08);
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(0, -r * 0.1, r * (0.45 + k * 0.2), 0.3, Math.PI - 0.3);
          ctx.stroke();
        }
      }
      if (v.orb) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 4);
        const og = ctx.createRadialGradient(0, -r * 0.2, 1, 0, -r * 0.2, r * 0.6);
        og.addColorStop(0, rgba(v.accent, 0.8 * pulse));
        og.addColorStop(1, rgba(v.accent, 0));
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(0, -r * 0.2, r * 0.6, 0, TAU);
        ctx.fill();
      }
    } else if (body === "plant") {
      // trunk body with leaves / vines
      ctx.fillStyle = grad;
      rr(ctx, -r * 0.35, -r * 0.3, r * 0.7, r * 1.4, r * 0.25);
      ctx.fill();
      const sway = Math.sin(t * 3 + seed * 4) * 0.18;
      for (let k = -2; k <= 2; k++) {
        ctx.save();
        ctx.translate(0, -r * 0.35);
        ctx.rotate(k * 0.55 + sway);
        ctx.fillStyle = k % 2 === 0 ? v.primary : v.secondary;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.75, r * 0.24, r * 0.62, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      // glowing eyes on trunk
      ctx.fillStyle = v.accent;
      ctx.beginPath();
      ctx.arc(-r * 0.14, r * 0.05, r * 0.09, 0, TAU);
      ctx.arc(r * 0.14, r * 0.05, r * 0.09, 0, TAU);
      ctx.fill();
      // vines
      ctx.strokeStyle = rgba(v.secondary, 0.9);
      ctx.lineWidth = Math.max(1.6, r * 0.06);
      for (let k = 0; k < 2; k++) {
        const side = k === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(side * r * 0.3, 0);
        ctx.quadraticCurveTo(side * r * 1.0, r * 0.2 + Math.sin(t * 4 + k) * r * 0.15, side * r * 1.15, r * 0.85);
        ctx.stroke();
      }
    } else if (body === "aquatic") {
      // fish / squid-like lower body
      const wave = Math.sin(t * 4 + seed * 5) * r * 0.25;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 1.05, r * 0.62, 0, 0, TAU);
      ctx.fill();
      // tail fin
      ctx.fillStyle = v.secondary;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, 0);
      ctx.lineTo(-r * 1.7, -r * 0.55 + wave);
      ctx.lineTo(-r * 1.45, 0);
      ctx.lineTo(-r * 1.7, r * 0.55 + wave);
      ctx.closePath();
      ctx.fill();
      // dorsal fin / crest
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.5);
      ctx.quadraticCurveTo(0, -r * 1.2, r * 0.45, -r * 0.45);
      ctx.closePath();
      ctx.fill();
      // face
      ctx.fillStyle = v.accent;
      ctx.beginPath();
      ctx.arc(r * 0.48, -r * 0.14, r * 0.1, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba("#ffffff", 0.5);
      ctx.lineWidth = Math.max(1.4, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(r * 0.62, r * 0.12);
      ctx.quadraticCurveTo(r * 0.3, r * 0.28, r * 0.1, r * 0.12);
      ctx.stroke();
    } else {
      // fallback orb creature
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, TAU);
      ctx.fill();
    }

    // ---- SHARED FEATURES ----
    // Eyes (drawn relative to a nominal head point for non-specialized bodies)
    if (body !== "serpent" && body !== "flying" && body !== "beast" && body !== "aquatic" && body !== "plant" && body !== "object" && body !== "hybrid") {
      const eyeCount = Math.max(1, Math.min(6, v.eyes ?? 2));
      const ey = body === "humanoid" ? -r * 0.8 : body === "giant" ? -r * 0.78 : -r * 0.42;
      if (body === "humanoid") {
        ctx.fillStyle = v.accent;
        for (let k = 0; k < eyeCount; k++) {
          const ex = (k - (eyeCount - 1) / 2) * r * 0.2 + r * 0.12;
          ctx.beginPath();
          ctx.arc(ex, ey, r * 0.075, 0, TAU);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = v.accent;
        for (let k = 0; k < eyeCount; k++) {
          const a = (k / eyeCount) * TAU + 0.4;
          const rad = k === 0 ? 0 : r * 0.28;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rad + r * 0.1, ey + Math.sin(a) * rad * 0.7, r * 0.09, 0, TAU);
          ctx.fill();
        }
      }
    }
    // Extra eyes for multi-eyed creatures on specialized bodies
    if ((v.eyes ?? 2) > 2 && (body === "beast" || body === "hybrid" || body === "serpent" || body === "flying")) {
      ctx.fillStyle = v.accent;
      const n = Math.min(6, v.eyes ?? 2);
      for (let k = 1; k < n; k++) {
        ctx.beginPath();
        ctx.arc(r * 0.42, -r * (0.95 + k * 0.14), r * 0.07, 0, TAU);
        ctx.fill();
      }
    }
    // Fangs
    if (v.fangs && (body === "humanoid" || body === "spirit" || body === "hybrid" || body === "beast")) {
      ctx.fillStyle = "#f8f4e6";
      const fy = body === "humanoid" ? -r * 0.68 : body === "hybrid" ? -r * 0.7 : body === "beast" ? -r * 0.12 : -r * 0.28;
      const fx = body === "beast" || body === "hybrid" ? r * 1.05 : body === "spirit" ? r * 0.1 : r * 0.22;
      ctx.beginPath();
      ctx.moveTo(fx - r * 0.12, fy);
      ctx.lineTo(fx - r * 0.08, fy + r * 0.2);
      ctx.lineTo(fx - r * 0.02, fy);
      ctx.moveTo(fx + r * 0.06, fy);
      ctx.lineTo(fx + r * 0.1, fy + r * 0.2);
      ctx.lineTo(fx + r * 0.16, fy);
      ctx.closePath();
      ctx.fill();
    }
    // Horns for bodies not already handling them
    if (v.horns && (body === "humanoid" || body === "spirit" || body === "giant")) {
      ctx.fillStyle = "#f4ecd8";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.3, -r * 1.02);
        ctx.quadraticCurveTo(s * r * 0.62, -r * 1.35, s * r * 0.86, -r * 1.25);
        ctx.quadraticCurveTo(s * r * 0.52, -r * 1.18, s * r * 0.24, -r * 0.92);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Crown for non-hybrid/giant bodies
    if (v.crown && body !== "hybrid" && body !== "giant") {
      const cy = body === "beast" ? -r * 0.75 : body === "serpent" ? -r * 0.85 : -r * 1.18;
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, cy);
      ctx.lineTo(-r * 0.48, cy - r * 0.48);
      ctx.lineTo(-r * 0.16, cy - r * 0.24);
      ctx.lineTo(0, cy - r * 0.62);
      ctx.lineTo(r * 0.16, cy - r * 0.24);
      ctx.lineTo(r * 0.48, cy - r * 0.48);
      ctx.lineTo(r * 0.42, cy);
      ctx.closePath();
      ctx.fill();
    }
    // Flames on top
    if (v.flames) {
      for (let k = 0; k < 3; k++) {
        const fx = (k - 1) * r * 0.36;
        const fh = r * (0.7 + 0.25 * Math.sin(t * 11 + k * 2 + seed * 5));
        const fg = ctx.createLinearGradient(fx, -r * 0.8, fx, -r * 0.8 - fh);
        fg.addColorStop(0, rgba("#ff7a2a", 0.85));
        fg.addColorStop(1, rgba("#ffe6a3", 0));
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(fx - r * 0.22, -r * 0.8);
        ctx.quadraticCurveTo(fx - r * 0.1, -r * 0.8 - fh * 0.5, fx + Math.sin(t * 6 + k) * r * 0.12, -r * 0.8 - fh);
        ctx.quadraticCurveTo(fx + r * 0.2, -r * 0.8 - fh * 0.4, fx + r * 0.22, -r * 0.8);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Smoke wisps
    if (v.smoke) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        const a = t * 0.7 + k * 2.1 + seed * 4;
        ctx.fillStyle = rgba("#c9b99a", 0.14);
        ctx.beginPath();
        ctx.arc(r * 0.55 + Math.cos(a) * r * 0.25, -r * 1.05 + Math.sin(a * 1.3) * r * 0.25, r * (0.22 + k * 0.06), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    // Floating orb
    if (v.orb && body !== "object") {
      const ox = Math.cos(t * 2.2 + seed * 5) * r * 1.25;
      const oy = Math.sin(t * 2.6 + seed * 5) * r * 0.7 - r * 0.5;
      const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, r * 0.55);
      og.addColorStop(0, rgba(v.accent, 0.85));
      og.addColorStop(1, rgba(v.accent, 0));
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.55, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ox, oy, r * 0.12, 0, TAU);
      ctx.fill();
    }

    ctx.restore();

    // Boss crown / legendary shimmer ring on the ground
    if (e.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = rgba(v.accent, 0.35);
      ctx.lineWidth = 2.4;
      ctx.setLineDash([10, 12]);
      ctx.lineDashOffset = -this.ambient * 30;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + r * 0.82, r * 1.45, r * 0.5, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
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
