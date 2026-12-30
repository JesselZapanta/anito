import type { BossId, CharacterId, EnemyId, Language, MapId } from "./types";
import { Music, type MusicIntensity, type MusicScene } from "./music";

type Wave = OscillatorType;
type Filter = BiquadFilterType;

const MASTER_VOL = 0.6;

export type SoundName =
  | "shoot"
  | "sibat"
  | "apoy"
  | "alibata"
  | "hit"
  | "hitArmor"
  | "kill"
  | "lightning"
  | "thunder"
  | "gong"
  | "hurt"
  | "levelup"
  | "pickup"
  | "boss"
  | "victory"
  | "gameover"
  | "swarm"
  | "horn"
  | "heartbeat"
  | "revive"
  | "curse"
  | "blood"
  | "smoke"
  | "charge"
  | "dash"
  | "summon"
  | "select"
  | "start"
  | "forge"
  | "star"
  | "equip"
  | "recruit"
  | "deny"
  | "legendary"
  | "cast"
  | "castBabaylan"
  | "castBagani"
  | "castAlbularyo"
  | "castMandaragat"
  | "castParaluman"
  | "tap"
  | "open"
  | "back"
  | "tab"
  | "crit"
  | "step"
  | "slash"
  | "frost"
  | "bell"
  | "dodge"
  | "active"
  | "ultimate"
  | "shield"
  | "heal"
  | "arrow"
  | "boomerang";

const THROTTLE: Partial<Record<SoundName, number>> = {
  shoot: 55,
  sibat: 65,
  apoy: 260,
  alibata: 520,
  hit: 35,
  hitArmor: 110,
  kill: 45,
  pickup: 35,
  hurt: 60,
  lightning: 80,
  thunder: 300,
  gong: 180,
  swarm: 500,
  horn: 1600,
  heartbeat: 600,
  revive: 900,
  curse: 120,
  blood: 130,
  smoke: 240,
  charge: 200,
  dash: 180,
  summon: 250,
  cast: 140,
  slash: 70,
  frost: 160,
  bell: 260,
  dodge: 140,
  active: 200,
  ultimate: 500,
  shield: 200,
  heal: 300,
  arrow: 70,
  boomerang: 120,
  castBabaylan: 140,
  castBagani: 140,
  castAlbularyo: 140,
  castMandaragat: 140,
  castParaluman: 140,
  tap: 40,
  open: 80,
  back: 80,
  tab: 60,
  crit: 90,
  step: 150,
};

/**
 * Procedural sound + voice engine. Everything is synthesized with the Web Audio
 * API or built from local WAV voiceline files — no streaming, no network.
 */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private comp: DynamicsCompressorNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private lastPlayed = new Map<string, number>();
  private muted = false;
  /** User audio mix, 0..1 (separate from the global mute switch). */
  private musicVol = 0.7;
  private sfxVol = 0.85;

  // Voice
  private clipCache = new Map<string, HTMLAudioElement>();
  private currentClip: HTMLAudioElement | null = null;
  private creatureLast = new Map<string, number>();
  private deathLast = new Map<string, number>();
  private gemLast = 0;
  private gemStep = 0;
  private readonly gemScale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  // Music
  private music: Music | null = null;
  private musicScene: MusicScene = "menu";
  private musicIntensity: MusicIntensity = 0;

  // Ambience
  private ambKind: string | null = null;
  private ambNodes: AudioScheduledSourceNode[] = [];
  private ambGains: GainNode[] = [];
  private ambTimer: number | null = null;
  private ambNoiseSrc: AudioBufferSourceNode | null = null;

  /** Must be called from a user gesture (click/tap/keydown). */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      try {
        const Ctor =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : MASTER_VOL;
        // Glue everything through a gentle compressor so stacked layers and SFX
        // stay loud and punchy without clipping.
        this.comp = this.ctx.createDynamicsCompressor();
        this.comp.threshold.value = -16;
        this.comp.knee.value = 22;
        this.comp.ratio.value = 4;
        this.comp.attack.value = 0.004;
        this.comp.release.value = 0.22;
        this.master.connect(this.comp);
        this.comp.connect(this.ctx.destination);

        const len = Math.floor(this.ctx.sampleRate * 0.5);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;

        // Adaptive background soundtrack (synthesized live)
        this.music = new Music(this.ctx, this.master);
        this.music.setUserVolume(this.musicVol);
        this.music.setScene(this.musicScene);
        this.music.setIntensity(this.musicIntensity);
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  /** Crossfade the soundtrack to a new scene (menu / hall / shop / story / baryo / gubat / boss / victory / defeat). */
  setMusicScene(scene: MusicScene) {
    this.musicScene = scene;
    this.music?.setScene(scene);
  }

  /** 0 = calm, 1 = danger (boss / low HP), 2 = enraged boss. */
  setMusicIntensity(level: MusicIntensity) {
    this.musicIntensity = level;
    this.music?.setIntensity(level);
  }

  /** Temporarily soften the music (pause / level-up overlays). */
  setMusicDuck(duck: boolean) {
    this.music?.setDucked(duck);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        muted ? 0 : MASTER_VOL,
        this.ctx.currentTime,
        0.02,
      );
    }
    if (muted) {
      this.stopVoice();
    }
  }

  /** Music level 0–100 (does not affect sound effects). */
  setMusicVolume(percent: number) {
    const v = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 70));
    this.musicVol = v / 100;
    this.music?.setUserVolume(this.musicVol);
  }

  /** Sound effects & voice level 0–100 (does not affect music). */
  setSfxVolume(percent: number) {
    const v = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 85));
    this.sfxVol = v / 100;
  }

  private now() {
    return typeof performance !== "undefined" ? performance.now() : Date.now();
  }

  private tone(
    f0: number,
    f1: number,
    dur: number,
    wave: Wave,
    vol: number,
    delay = 0,
    destination?: AudioNode,
  ) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(20, f0), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const v = vol * this.sfxVol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(destination ?? master);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  private noise(
    dur: number,
    vol: number,
    delay = 0,
    type: Filter = "lowpass",
    f0 = 1000,
    f1 = f0,
    q = 1,
  ) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.noiseBuf) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = type;
    filt.Q.value = q;
    filt.frequency.setValueAtTime(Math.max(20, f0), t);
    filt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    const v = vol * this.sfxVol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + dur + 0.04);
  }

  play(name: SoundName) {
    if (this.muted || !this.ctx || !this.master || !this.noiseBuf) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    const minGap = THROTTLE[name];
    if (minGap) {
      const last = this.lastPlayed.get(name) ?? -9999;
      if (this.now() - last < minGap) return;
      this.lastPlayed.set(name, this.now());
    }
    try {
      switch (name) {
        case "shoot":
          this.tone(680, 300, 0.07, "triangle", 0.07);
          this.noise(0.04, 0.03, 0, "highpass", 1800, 1200);
          break;
        case "sibat":
          // Sibat javelin throw: airy whoosh + shaft whistle
          this.noise(0.14, 0.06, 0, "bandpass", 1900, 650, 1.6);
          this.tone(540, 250, 0.11, "triangle", 0.055);
          break;
        case "apoy":
          // Fire burst: low whoomph + crackling embers
          this.noise(0.36, 0.075, 0, "lowpass", 1100, 180);
          this.tone(120, 58, 0.28, "sine", 0.075);
          this.noise(0.03, 0.05, 0.05, "highpass", 2600, 1800);
          this.noise(0.03, 0.04, 0.15, "highpass", 3000, 2000);
          this.noise(0.025, 0.045, 0.24, "highpass", 2800, 1600);
          break;
        case "alibata":
          // Golden baybayin glyph shimmer
          this.tone(1174.66, 1174.66, 0.22, "triangle", 0.03);
          this.tone(1567.98, 1567.98, 0.2, "sine", 0.028, 0.04);
          this.tone(2349.32, 2349.32, 0.16, "sine", 0.022, 0.08);
          this.noise(0.18, 0.022, 0, "bandpass", 3200, 1800, 2);
          break;
        case "hit":
          this.tone(210, 120, 0.045, "square", 0.035);
          break;
        case "hitArmor":
          // Stone / bark / hide clank for tanky foes
          this.tone(620, 560, 0.07, "triangle", 0.045);
          this.tone(930, 840, 0.06, "sine", 0.035, 0.01);
          this.tone(1480, 1300, 0.05, "sine", 0.02, 0.015);
          this.noise(0.03, 0.04, 0, "highpass", 2200, 1400);
          break;
        case "kill":
          this.noise(0.09, 0.11, 0, "lowpass", 1400, 200);
          this.tone(170, 60, 0.1, "sine", 0.08);
          this.tone(250, 90, 0.08, "sawtooth", 0.03);
          this.noise(0.05, 0.045, 0, "bandpass", 900, 400, 1.5);
          break;
        case "lightning":
          this.tone(1400, 200, 0.11, "sawtooth", 0.06);
          this.noise(0.09, 0.07, 0, "highpass", 900, 2400);
          this.tone(110, 48, 0.4, "sawtooth", 0.045, 0.03);
          this.noise(0.4, 0.04, 0.02, "lowpass", 500, 120);
          break;
        case "thunder":
          // Deep rolling thunderclap
          this.noise(0.05, 0.11, 0, "highpass", 1800, 900);
          this.noise(1.1, 0.12, 0.02, "lowpass", 340, 70);
          this.tone(58, 34, 1.0, "sawtooth", 0.055, 0.03);
          this.tone(92, 46, 0.7, "sine", 0.05, 0.08);
          break;
        case "gong":
          this.tone(98, 96, 0.9, "sine", 0.16);
          this.tone(147, 142, 0.7, "sine", 0.08);
          this.tone(392, 380, 0.35, "triangle", 0.04);
          this.noise(0.3, 0.025, 0, "bandpass", 1200, 600, 1.2);
          break;
        case "hurt":
          this.tone(190, 65, 0.18, "sawtooth", 0.1);
          this.noise(0.08, 0.06, 0, "lowpass", 500, 200);
          break;
        case "pickup":
          this.tone(880, 1250, 0.045, "sine", 0.035);
          break;
        case "levelup": {
          const notes = [392, 523.25, 659.25, 783.99];
          notes.forEach((n, i) =>
            this.tone(n, n, 0.2, "triangle", 0.11, i * 0.075),
          );
          this.tone(1567.98, 1567.98, 0.28, "sine", 0.035, 0.32);
          this.tone(196, 392, 0.5, "sine", 0.06, 0);
          this.noise(0.3, 0.03, 0.05, "bandpass", 1400, 3600, 1.6);
          break;
        }
        case "boss":
          this.tone(58, 38, 0.9, "sawtooth", 0.13);
          this.noise(0.7, 0.08, 0.05, "lowpass", 160, 60);
          this.tone(116, 82, 0.5, "square", 0.03);
          this.tone(73.42, 55, 1.5, "sawtooth", 0.07, 0.05);
          this.tone(146.83, 110, 1.1, "triangle", 0.04, 0.12);
          break;
        case "victory": {
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
          notes.forEach((n, i) =>
            this.tone(n, n, 0.3, "triangle", 0.11, i * 0.11),
          );
          this.tone(130.81, 130.81, 1.4, "sine", 0.1, 0.5);
          this.tone(196, 196, 1.2, "sine", 0.06, 0.5);
          [1046.5, 1318.51, 1567.98, 2093].forEach((f, i) =>
            this.tone(f, f, 0.32, "sine", 0.035, 0.62 + i * 0.08),
          );
          this.tone(98, 96, 1.6, "sine", 0.07, 0.55);
          break;
        }
        case "gameover": {
          const notes = [392, 329.63, 261.63, 196];
          notes.forEach((n, i) =>
            this.tone(n, n * 0.97, 0.32, "sawtooth", 0.055, i * 0.19),
          );
          this.tone(65.4, 49, 1.1, "sine", 0.12, 0.3);
          this.tone(196, 196, 1.8, "sine", 0.05, 0.68);
          this.tone(155.56, 155.56, 1.8, "sine", 0.035, 0.68);
          break;
        }
        case "swarm":
          this.tone(220, 440, 0.25, "triangle", 0.045);
          this.noise(0.5, 0.04, 0, "bandpass", 400, 900);
          this.tone(300, 520, 0.2, "triangle", 0.03, 0.1);
          break;
        case "horn":
          // War horn (budyong) calling the wave
          this.tone(146.83, 151, 0.85, "sawtooth", 0.042);
          this.tone(220, 224, 0.8, "triangle", 0.05, 0.06);
          this.tone(293.66, 296, 0.5, "sine", 0.022, 0.2);
          this.noise(0.7, 0.024, 0.05, "bandpass", 520, 380, 1.5);
          break;
        case "heartbeat":
          // Low-health heartbeat double thump
          this.tone(66, 42, 0.13, "sine", 0.17);
          this.tone(60, 38, 0.12, "sine", 0.12, 0.17);
          break;
        case "revive":
          // Kandila relight: rising flame + bells
          [392, 523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
            this.tone(f, f, 0.32, "triangle", 0.085, i * 0.075),
          );
          this.noise(0.5, 0.06, 0, "bandpass", 500, 1800, 1.1);
          this.tone(261.63, 261.63, 0.9, "sine", 0.075, 0.35);
          break;
        case "curse":
          // Mangkukulam hex bolt
          this.tone(640, 270, 0.22, "sawtooth", 0.032);
          this.noise(0.2, 0.03, 0, "bandpass", 1100, 420, 1.8);
          break;
        case "blood":
          // Manananggal blood dart
          this.noise(0.14, 0.05, 0, "highpass", 2600, 1100);
          this.tone(920, 320, 0.13, "triangle", 0.04);
          break;
        case "smoke":
          // Kapre smoke burst
          this.noise(0.34, 0.055, 0, "lowpass", 520, 170);
          this.tone(96, 48, 0.24, "sine", 0.035);
          break;
        case "charge":
          // Tikbalang stampede rumble
          for (let i = 0; i < 4; i++) {
            this.tone(96 - i * 4, 48, 0.1, "sine", 0.085, i * 0.1);
            this.noise(0.08, 0.04, i * 0.1, "lowpass", 240, 120);
          }
          break;
        case "dash":
          this.noise(0.13, 0.055, 0, "bandpass", 520, 2300, 1.4);
          break;
        case "summon":
          // Dark pop as a boss calls minions
          this.tone(190, 56, 0.2, "square", 0.045);
          this.noise(0.2, 0.05, 0, "bandpass", 700, 260, 1.2);
          break;
        case "select":
          this.tone(660, 880, 0.09, "triangle", 0.07);
          break;
        case "start":
          this.tone(98, 96, 0.8, "sine", 0.13);
          this.tone(392, 523.25, 0.25, "triangle", 0.07, 0.05);
          this.tone(196, 196, 0.9, "triangle", 0.035, 0.02);
          this.noise(0.35, 0.03, 0, "bandpass", 700, 2400, 1.2);
          break;
        case "forge":
          // anvil ping: inharmonic metallic partials + hammer noise
          this.noise(0.06, 0.1, 0, "bandpass", 1800, 1200, 2);
          [880, 1320, 1760, 2640].forEach((f, i) =>
            this.tone(f, f * 0.985, 0.5 - i * 0.08, "sine", 0.045, 0.02 + i * 0.006),
          );
          this.tone(220, 180, 0.16, "triangle", 0.08, 0.02);
          break;
        case "star":
          [1046.5, 1318.5, 1568, 2093].forEach((f, i) =>
            this.tone(f, f, 0.16, "sine", 0.045, i * 0.05),
          );
          break;
        case "equip":
          this.noise(0.04, 0.07, 0, "bandpass", 2400, 1600, 2);
          this.tone(520, 780, 0.09, "triangle", 0.07, 0.02);
          break;
        case "recruit":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
            this.tone(f, f, 0.24, "triangle", 0.09, i * 0.09),
          );
          this.tone(261.63, 261.63, 0.6, "sine", 0.07, 0.27);
          break;
        case "deny":
          this.tone(160, 110, 0.16, "square", 0.055);
          this.tone(120, 90, 0.2, "square", 0.05, 0.11);
          break;
        case "legendary": {
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
          notes.forEach((n, i) =>
            this.tone(n, n, 0.34, "triangle", 0.1, i * 0.075),
          );
          [2093, 2637, 3136].forEach((f, i) =>
            this.tone(f, f, 0.4, "sine", 0.035, 0.5 + i * 0.08),
          );
          this.tone(130.81, 130.81, 1.1, "sine", 0.09, 0.3);
          this.tone(98, 96, 1.4, "sine", 0.06, 0.25);
          break;
        }
        case "cast":
          this.noise(0.12, 0.035, 0, "bandpass", 900, 2400, 1.4);
          break;
        case "castBabaylan":
          // Healing chant sparkle
          this.tone(659.25, 987.77, 0.2, "triangle", 0.05);
          this.tone(987.77, 1318.51, 0.2, "sine", 0.04, 0.06);
          this.noise(0.2, 0.028, 0, "bandpass", 1200, 3200, 2);
          break;
        case "castBagani":
          // Warrior war-drum thump
          this.tone(150, 58, 0.2, "sine", 0.11);
          this.noise(0.1, 0.06, 0, "lowpass", 900, 250);
          this.tone(180, 240, 0.12, "sawtooth", 0.03, 0.02);
          break;
        case "castAlbularyo":
          // Albularyo rattle & chime
          for (let i = 0; i < 5; i++) {
            this.noise(
              0.035,
              0.035,
              i * 0.035,
              "bandpass",
              2300 + i * 90,
              1900,
              2.5,
            );
          }
          this.tone(1318.51, 1318.51, 0.18, "sine", 0.032, 0.12);
          break;
        case "castMandaragat":
          // Sea wave + conch
          this.noise(0.34, 0.045, 0, "bandpass", 700, 1900, 1.0);
          this.tone(196, 294, 0.26, "triangle", 0.045, 0.03);
          break;
        case "castParaluman":
          // Ethereal muse glide
          this.tone(1318.51, 1760, 0.24, "sine", 0.038);
          this.tone(1567.98, 2093, 0.22, "sine", 0.028, 0.05);
          this.tone(880, 1318.51, 0.26, "triangle", 0.028, 0.02);
          break;
        case "tap":
          this.tone(740, 920, 0.035, "triangle", 0.032);
          break;
        case "open":
          this.noise(0.24, 0.035, 0, "bandpass", 320, 1500, 1.2);
          this.tone(392, 587.33, 0.18, "triangle", 0.022, 0.02);
          break;
        case "back":
          this.noise(0.2, 0.03, 0, "bandpass", 1300, 300, 1.2);
          this.tone(493.88, 329.63, 0.16, "triangle", 0.022, 0.02);
          break;
        case "tab":
          this.tone(980, 1120, 0.04, "triangle", 0.028);
          this.noise(0.025, 0.022, 0, "highpass", 2600, 1800);
          break;
        case "crit":
          this.tone(1568, 2093, 0.08, "triangle", 0.05);
          this.tone(2093, 1568, 0.1, "sine", 0.03, 0.03);
          this.noise(0.04, 0.04, 0, "highpass", 3000, 1800);
          break;
        case "step": {
          // Soft footstep on earth / grass
          const f = 420 + Math.random() * 140;
          this.noise(0.055, 0.02, 0, "bandpass", f, f * 0.55, 1.2);
          this.tone(110 + Math.random() * 20, 68, 0.045, "sine", 0.016);
          break;
        }
        case "slash":
          this.noise(0.11, 0.05, 0, "bandpass", 2400, 700, 1.6);
          this.tone(520, 180, 0.09, "sawtooth", 0.03);
          break;
        case "frost":
          this.tone(1760, 2640, 0.16, "sine", 0.032);
          this.tone(2217, 1320, 0.2, "triangle", 0.024, 0.05);
          this.noise(0.2, 0.025, 0, "highpass", 4200, 2600);
          break;
        case "bell":
          this.tone(880, 880, 0.5, "sine", 0.05);
          this.tone(1320, 1320, 0.42, "sine", 0.028, 0.01);
          this.tone(1760, 1760, 0.3, "triangle", 0.018, 0.02);
          break;
        case "dodge":
          this.noise(0.12, 0.04, 0, "bandpass", 1400, 500, 1.2);
          this.tone(320, 720, 0.06, "sine", 0.022);
          break;
        case "active":
          this.tone(523, 784, 0.1, "triangle", 0.045);
          this.tone(784, 1046, 0.14, "sine", 0.038, 0.07);
          this.noise(0.1, 0.03, 0, "bandpass", 1800, 900, 1.4);
          break;
        case "ultimate":
          [261.63, 329.63, 392, 523.25].forEach((f, i) => {
            this.tone(f, f * 1.5, 0.32, "sawtooth", 0.032, i * 0.05);
            this.tone(f * 2, f * 2, 0.3, "sine", 0.02, i * 0.05);
          });
          this.noise(0.5, 0.05, 0.05, "bandpass", 1200, 300, 1.2);
          this.tone(60, 44, 0.6, "sine", 0.06, 0.04);
          break;
        case "shield":
          this.tone(196, 294, 0.22, "triangle", 0.04);
          this.tone(294, 392, 0.18, "sine", 0.03, 0.08);
          break;
        case "heal":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            this.tone(f, f, 0.24, "sine", 0.03, i * 0.07);
          });
          break;
        case "arrow":
          this.noise(0.06, 0.035, 0, "highpass", 2600, 1400);
          this.tone(900, 480, 0.05, "triangle", 0.02);
          break;
        case "boomerang":
          this.noise(0.18, 0.025, 0, "bandpass", 900, 1500, 3);
          this.tone(420, 560, 0.12, "triangle", 0.018);
          break;
      }
    } catch {
      /* audio is best-effort */
    }
  }

  /** Ember pickup with a rising pentatonic pitch ladder for quick combos. */
  gemPickup() {
    if (this.muted || !this.ctx || !this.master) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    const now = this.now();
    if (now - this.gemLast > 420) this.gemStep = 0;
    else this.gemStep = Math.min(this.gemScale.length - 1, this.gemStep + 1);
    this.gemLast = now;
    const f = 880 * Math.pow(2, this.gemScale[this.gemStep] / 12);
    try {
      this.tone(f, f * 1.015, 0.07, "sine", 0.034);
      this.tone(f * 2, f * 2, 0.045, "triangle", 0.012, 0.008);
      this.noise(0.025, 0.014, 0, "highpass", 5200, 3600);
    } catch {
      /* ignore */
    }
  }

  /** Short enemy-specific death cry layered on top of the generic kill hit. */
  deathCry(kind: EnemyId) {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.now();
    const gap =
      kind === "kapre" || kind === "haring_tikbalang"
        ? 800
        : kind === "tiyanak" || kind === "duwende"
          ? 60
          : 100;
    if (now - (this.deathLast.get(kind) ?? -99999) < gap) return;
    this.deathLast.set(kind, now);
    if (this.ctx.state === "suspended") void this.ctx.resume();
    try {
      switch (kind) {
        case "tiyanak":
          this.tone(1020, 1420, 0.06, "triangle", 0.035);
          this.tone(1320, 760, 0.09, "triangle", 0.032, 0.06);
          break;
        case "sigbin":
          this.tone(340, 150, 0.14, "sawtooth", 0.04);
          this.noise(0.12, 0.03, 0, "bandpass", 700, 300, 1.4);
          break;
        case "manananggal":
          this.tone(1550, 480, 0.2, "sawtooth", 0.03);
          this.noise(0.18, 0.035, 0.01, "highpass", 2200, 900);
          break;
        case "tikbalang":
          this.tone(210, 86, 0.2, "triangle", 0.055);
          this.noise(0.2, 0.035, 0, "lowpass", 520, 180);
          break;
        case "kapre":
          this.tone(84, 36, 0.45, "sawtooth", 0.07);
          this.noise(0.5, 0.06, 0.02, "lowpass", 220, 70);
          break;
        case "duwende":
          this.tone(540, 980, 0.07, "sine", 0.04);
          break;
        case "nuno":
          this.tone(108, 54, 0.28, "sine", 0.055);
          this.noise(0.24, 0.04, 0, "lowpass", 260, 110);
          break;
        case "aswang":
          this.tone(260, 105, 0.26, "sawtooth", 0.045);
          this.noise(0.2, 0.04, 0.02, "bandpass", 640, 260, 1.6);
          break;
        case "mangkukulam":
          for (let i = 0; i < 4; i++) {
            const f = 720 - i * 60;
            this.tone(f, f * 0.8, 0.06, "triangle", 0.028, i * 0.055);
          }
          break;
        case "haring_tikbalang":
          this.tone(72, 34, 0.5, "sawtooth", 0.065);
          this.noise(0.5, 0.055, 0, "lowpass", 420, 110);
          this.noise(0.05, 0.05, 0, "highpass", 2400, 1200);
          break;
        default: {
          // Procedural fallback cry for any new folklore creature: a short
          // two-tone growl whose pitch/character is derived from its id.
          let h = 0;
          for (let i = 0; i < kind.length; i++) h = (h * 31 + kind.charCodeAt(i)) >>> 0;
          const base = 130 + (h % 260);
          const mode = h % 3;
          if (mode === 0) {
            this.tone(base, base * 0.5, 0.18, "sawtooth", 0.04);
            this.noise(0.15, 0.03, 0, "bandpass", 700, 300, 1.5);
          } else if (mode === 1) {
            this.tone(base * 2, base * 1.1, 0.14, "triangle", 0.04);
            this.tone(base * 1.7, base * 0.8, 0.12, "triangle", 0.028, 0.07);
          } else {
            this.tone(base, base * 0.35, 0.25, "square", 0.03);
            this.noise(0.2, 0.035, 0, "lowpass", 500, 160);
          }
          break;
        }
      }
    } catch {
      /* ignore */
    }
  }

  /* ---------------------------------------------------------------- */
  /*  VOICELINES                                                      */
  /* ---------------------------------------------------------------- */

  stopVoice() {
    if (this.currentClip) {
      try {
        this.currentClip.pause();
      } catch {
        /* ignore */
      }
      this.currentClip = null;
    }
  }

  private playClip(url: string, volume = 0.85, fallbackUrl?: string) {
    if (this.muted || typeof window === "undefined") return;
    try {
      let clip = this.clipCache.get(url);
      if (!clip) {
        clip = new window.Audio(url);
        clip.preload = "auto";
        this.clipCache.set(url, clip);
      }
      clip.onerror = () => {
        if (fallbackUrl && fallbackUrl !== url) {
          this.playClip(fallbackUrl, volume);
        } else {
          // No recording for this character/boss: stay silent, subtitles carry the line.
        }
      };
      this.stopVoice();
      clip.currentTime = 0;
      clip.volume = Math.max(0, Math.min(1, volume * this.sfxVol));
      this.currentClip = clip;
      const pr = clip.play();
      if (pr && typeof pr.catch === "function") {
        pr.catch(() => {
          if (fallbackUrl && fallbackUrl !== url) {
            this.playClip(fallbackUrl, volume);
          }
        });
      }
    } catch {
      /* ignore playback issues */
    }
  }

  /** Baked neural voiceline for the selected language (falls back to English). */
  voiceHero(heroId: CharacterId, key: string, lang: Language) {
    if (this.muted) return;
    // Only the 5 legacy heroes have studio/neural recordings; new heroes use subtitles.
    const voiced = [
      "babaylan",
      "bagani",
      "albularyo",
      "mandaragat",
      "paraluman",
    ];
    if (!voiced.includes(heroId)) return;
    this.playClip(
      `/audio/vo/${lang}/${heroId}-${key}.mp3`,
      0.86,
      `/audio/vo/en/${heroId}-${key}.mp3`,
    );
  }

  voiceBoss(bossId: BossId, key: "intro" | "death", lang: Language) {
    if (this.muted) return;
    if (bossId !== "kapre" && bossId !== "haring_tikbalang") return;
    this.playClip(
      `/audio/vo/${lang}/${bossId}-${key}.mp3`,
      0.92,
      `/audio/vo/en/${bossId}-${key}.mp3`,
    );
  }

  /* ---------------------------------------------------------------- */
  /*  CREATURE VOCALS                                                 */
  /* ---------------------------------------------------------------- */

  creature(kind: EnemyId) {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.now();
    const gap =
      kind === "kapre" || kind === "haring_tikbalang" ? 1400 : 850;
    if (now - (this.creatureLast.get(kind) ?? -99999) < gap) return;
    this.creatureLast.set(kind, now);
    if (this.ctx.state === "suspended") void this.ctx.resume();
    try {
      switch (kind) {
        case "tiyanak":
          this.tone(980, 1320, 0.07, "triangle", 0.038);
          this.tone(1200, 820, 0.08, "triangle", 0.034, 0.09);
          this.tone(900, 1250, 0.06, "triangle", 0.03, 0.19);
          break;
        case "sigbin":
          this.tone(120, 62, 0.26, "sawtooth", 0.055);
          this.noise(0.22, 0.045, 0, "bandpass", 380, 220, 1.6);
          break;
        case "manananggal":
          this.tone(1350, 620, 0.24, "sawtooth", 0.035);
          this.noise(0.2, 0.045, 0.02, "highpass", 1600, 900);
          break;
        case "tikbalang":
          this.tone(420, 600, 0.11, "sawtooth", 0.045);
          this.tone(620, 380, 0.12, "sawtooth", 0.042, 0.11);
          this.tone(380, 280, 0.16, "sawtooth", 0.036, 0.23);
          this.noise(0.2, 0.03, 0, "bandpass", 900, 600, 1.4);
          break;
        case "kapre":
          this.tone(116, 84, 0.16, "square", 0.05, 0);
          this.tone(104, 74, 0.16, "square", 0.045, 0.15);
          this.tone(94, 64, 0.2, "square", 0.04, 0.3);
          this.noise(0.6, 0.05, 0, "lowpass", 150, 70);
          break;
        case "duwende":
          this.tone(760, 1080, 0.05, "sine", 0.035);
          this.tone(900, 1280, 0.05, "sine", 0.03, 0.07);
          this.tone(820, 1180, 0.06, "sine", 0.032, 0.14);
          break;
        case "nuno":
          this.tone(74, 52, 0.32, "sine", 0.075);
          this.noise(0.3, 0.05, 0, "lowpass", 190, 90);
          this.tone(64, 46, 0.24, "sine", 0.055, 0.26);
          break;
        case "aswang":
          this.tone(150, 70, 0.24, "sawtooth", 0.05);
          this.noise(0.22, 0.055, 0, "bandpass", 520, 260, 1.8);
          break;
        case "mangkukulam":
          for (let i = 0; i < 4; i++) {
            const f = 760 - i * 70;
            this.tone(f, f * 0.82, 0.08, "sawtooth", 0.032, i * 0.085);
          }
          break;
        case "haring_tikbalang":
          this.tone(76, 48, 0.42, "sawtooth", 0.06);
          this.noise(0.5, 0.055, 0, "lowpass", 240, 90);
          this.tone(360, 520, 0.12, "sawtooth", 0.045, 0.1);
          this.tone(520, 300, 0.14, "sawtooth", 0.04, 0.22);
          break;
        default: {
          // Deterministic vocal signature for every expanded creature.
          let h = 0;
          for (let i = 0; i < kind.length; i++) h = (h * 33 + kind.charCodeAt(i)) >>> 0;
          const base = 90 + (h % 420);
          const mode = h % 4;
          if (mode === 0) {
            this.tone(base, base * 0.55, 0.22, "sawtooth", 0.045);
            this.noise(0.18, 0.04, 0, "bandpass", 460 + (h % 500), 240, 1.6);
          } else if (mode === 1) {
            this.tone(base, base * 1.5, 0.1, "triangle", 0.04);
            this.tone(base * 1.3, base * 0.8, 0.12, "triangle", 0.034, 0.11);
          } else if (mode === 2) {
            this.tone(base * 0.7, base * 0.4, 0.34, "sine", 0.06);
            this.tone(base * 0.6, base * 0.36, 0.28, "sine", 0.045, 0.28);
            this.noise(0.3, 0.035, 0, "lowpass", 260, 110);
          } else {
            for (let i = 0; i < 3; i++) {
              const f = base * (1.2 - i * 0.14);
              this.tone(f, f * 0.8, 0.07, "square", 0.028, i * 0.075);
            }
          }
          break;
        }
      }
    } catch {
      /* ignore */
    }
  }

  /* ---------------------------------------------------------------- */
  /*  AMBIENCE                                                        */
  /* ---------------------------------------------------------------- */

  startAmbience(mapId: MapId) {
    if (typeof window === "undefined") return;
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    if (this.ambKind === mapId) return;
    this.stopAmbience();
    this.ambKind = mapId;
    try {
      const ctx = this.ctx;
      const master = this.master;
      const baryo = mapId === "baryo" || mapId === "lungsod";
      const sea = mapId === "dagat";
      const marsh = mapId === "latian";
      const highland = mapId === "bundok";

      // Layer 1: low wind / night air bed
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = baryo ? 380 : 220;
      filt.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.value = baryo ? 0.032 : 0.046;
      src.connect(filt);
      filt.connect(g);
      g.connect(master);
      src.start();
      this.ambNodes.push(src);
      this.ambGains.push(g);
      this.ambNoiseSrc = src;

      // Layer 2: rustling leaves / canopy hiss
      const leaf = ctx.createBufferSource();
      leaf.buffer = this.noiseBuf;
      leaf.loop = true;
      const leafF = ctx.createBiquadFilter();
      leafF.type = "bandpass";
      leafF.frequency.value = baryo ? 1600 : 980;
      leafF.Q.value = 0.9;
      const leafG = ctx.createGain();
      leafG.gain.value = baryo ? 0.009 : 0.015;
      const leafLfo = ctx.createOscillator();
      leafLfo.frequency.value = baryo ? 0.12 : 0.09;
      const leafLfoG = ctx.createGain();
      leafLfoG.gain.value = baryo ? 0.004 : 0.008;
      leafLfo.connect(leafLfoG);
      leafLfoG.connect(leafG.gain);
      leaf.connect(leafF);
      leafF.connect(leafG);
      leafG.connect(master);
      leaf.start();
      leafLfo.start();
      this.ambNodes.push(leaf, leafLfo);

      // Layer 3: slow low drone pad + fifth
      for (const [freq, vol] of baryo
        ? ([[65.4, 0.022], [98, 0.011]] as const)
        : ([[55, 0.026], [82.4, 0.012]] as const)) {
        const pad = ctx.createOscillator();
        pad.type = "sine";
        pad.frequency.value = freq;
        const padG = ctx.createGain();
        padG.gain.value = vol;
        pad.connect(padG);
        padG.connect(master);
        pad.start();
        this.ambNodes.push(pad);
        this.ambGains.push(padG);
      }

      let tick = 0;
      this.ambTimer = window.setInterval(() => {
        if (
          !this.ctx ||
          this.ambKind !== mapId ||
          this.muted ||
          this.ctx.state !== "running"
        ) {
          return;
        }
        tick += 1;
        if (sea) {
          // Rolling surf: slow filtered swells, then a hiss of foam.
          if (tick % 3 === 0) {
            this.noise(1.6, 0.06, 0.1, "lowpass", 520, 240);
            this.noise(0.9, 0.02, 0.3, "bandpass", 1800, 1100, 0.8);
          }
          if (tick % 17 === 0) {
            // Distant seabird
            this.tone(1250, 980, 0.16, "sine", 0.018, 0.2);
            this.tone(1320, 1020, 0.14, "sine", 0.014, 0.4);
          }
          if (tick % 23 === 0) {
            // Fog bell across the water
            this.tone(220, 219, 1.1, "sine", 0.024, 0.2);
            this.tone(440, 440, 0.7, "sine", 0.01, 0.22);
          }
        } else if (baryo) {
          if (mapId === "lungsod" && tick % 19 === 0) {
            // Distant city hum and a far-off engine
            this.noise(1.2, 0.03, 0.1, "lowpass", 180, 90);
            this.tone(72, 66, 0.4, "sawtooth", 0.016, 0.2);
          }
          // Crickets (varied chirp groups)
          const base = 3700 + Math.random() * 1000;
          const chirps = 2 + Math.floor(Math.random() * 4);
          for (let i = 0; i < chirps; i++) {
            this.tone(
              base,
              base * 0.94,
              0.035,
              "triangle",
              i === 0 ? 0.013 : 0.01,
              0.09 + i * 0.07,
            );
          }
          if (tick % 8 === 0) {
            // Distant askal bark across the barrio
            this.tone(310, 210, 0.09, "sawtooth", 0.013, 0.15);
            this.tone(280, 190, 0.1, "sawtooth", 0.012, 0.42);
            this.noise(0.08, 0.012, 0.15, "bandpass", 900, 500, 1.4);
          }
          if (tick % 11 === 0) {
            // Distant night bird
            this.tone(720, 640, 0.22, "sine", 0.02, 0.2);
            this.tone(640, 700, 0.2, "sine", 0.018, 0.48);
          }
          if (tick % 13 === 0) {
            // Wind chime outside a house
            [1318.51, 1567.98, 1975.53].forEach((f, i) => {
              this.tone(f, f * 0.998, 0.5, "sine", 0.012, 0.3 + i * 0.23);
            });
          }
          if (tick % 5 === 0) {
            // Embers crackling from a nearby cooking fire
            const delay = 0.2 + Math.random() * 0.8;
            this.noise(0.025, 0.02, delay, "bandpass", 2600, 1900, 2.4);
            this.noise(
              0.02,
              0.014,
              delay + 0.11 + Math.random() * 0.25,
              "bandpass",
              3200,
              2200,
              2.4,
            );
          }
        } else {
          if (marsh && tick % 2 === 0) {
            // Extra frogs & insect chorus in the marsh
            this.tone(120 + Math.random() * 60, 82, 0.09, "sawtooth", 0.02, 0.1);
            this.tone(142 + Math.random() * 40, 90, 0.08, "sawtooth", 0.016, 0.34);
          }
          if (highland && tick % 9 === 0) {
            // Long mountain wind through pine terraces
            this.noise(1.4, 0.03, 0.2, "bandpass", 420, 200, 1.1);
          }
          // Forest insects
          if (tick % 2 === 0) {
            const base = 2500 + Math.random() * 600;
            for (let i = 0; i < 2; i++) {
              this.tone(
                base,
                base * 0.9,
                0.045,
                "triangle",
                0.011,
                0.12 + i * 0.09,
              );
            }
          }
          // Far-off owl
          if (tick % 10 === 0) {
            this.tone(392, 360, 0.28, "sine", 0.026, 0.25);
            this.tone(360, 384, 0.24, "sine", 0.022, 0.62);
          }
          // Dripping water from the balete canopy
          if (tick % 6 === 0) {
            const d = 0.15 + Math.random() * 0.6;
            this.tone(1750, 880, 0.055, "sine", 0.016, d);
            this.tone(1500, 760, 0.05, "sine", 0.007, d + 0.16);
          }
          // Frog croaks
          if (tick % 7 === 0) {
            this.tone(150, 96, 0.08, "sawtooth", 0.018, 0.25);
            this.tone(140, 92, 0.09, "sawtooth", 0.016, 0.4);
            this.tone(146, 94, 0.07, "sawtooth", 0.014, 0.58);
          }
          // Wind gusts through the trees
          if (tick % 14 === 0) {
            this.noise(0.9, 0.028, 0.3, "bandpass", 520, 240, 1.2);
          }
          // Very distant thunder rolling over the forest
          if (tick % 23 === 0) {
            this.noise(2.0, 0.045, 0.4, "lowpass", 170, 60);
            this.tone(48, 32, 1.6, "sine", 0.028, 0.5);
          }
        }
      }, 1150);
    } catch {
      this.stopAmbience();
    }
  }

  stopAmbience() {
    this.ambKind = null;
    if (this.ambTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.ambTimer);
      this.ambTimer = null;
    }
    for (const n of this.ambNodes) {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    }
    this.ambNodes = [];
    for (const g of this.ambGains) {
      try {
        g.disconnect();
      } catch {
        /* ignore */
      }
    }
    this.ambGains = [];
    this.ambNoiseSrc = null;
  }
}
