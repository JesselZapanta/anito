/**
 * Adaptive procedural soundtrack — mystical Filipino folklore ambience.
 *
 * Every note is synthesized live with the Web Audio API: low drone pads,
 * formant "aah" choir pads, breathing wind, pentatonic bamboo-flute leads with
 * an answering second flute, kulintang bronze bells (two registers), kudyapi
 * plucks, agung gongs, hand drums / war drums, shakers and bamboo knocks.
 *
 * Nine scenes crossfade automatically:
 *   menu · hall (Character Hall) · shop · story · baryo · gubat · boss ·
 *   victory · defeat
 * A live intensity layer (0–2) adds war drums, double-time shakers, bass
 * pulses and an eerie tension shimmer during boss fights (enraged at half HP)
 * and low-health moments.
 */

export type MusicScene =
  | "menu"
  | "hall"
  | "shop"
  | "story"
  | "baryo"
  | "gubat"
  | "boss"
  | "victory"
  | "defeat";

export type MusicIntensity = 0 | 1 | 2;

interface MelodyNote {
  bar: number;
  step: number;
  midi: number;
  len: number;
  vel: number;
}

interface Chord {
  bass: number;
  notes: number[];
}

interface SceneDef {
  bpm: number;
  chords: Chord[];
  barsPerChord: number;
  loopBars: number;
  flute: MelodyNote[];
  flute2?: MelodyNote[];
  flute2Vol?: number;
  bellSteps: number[];
  bellVol: number;
  bellScale: number[];
  bell2Steps?: number[];
  bell2Vol?: number;
  bell2Scale?: number[];
  pluckSteps: number[];
  pluckVol: number;
  pluckOffset: number;
  padVol: number;
  choirVol?: number;
  bassVol: number;
  fluteVol: number;
  gongEvery?: number;
  gongVol?: number;
  tomSteps?: number[];
  tomVol?: number;
  tomFreq?: number;
  shakerEvery?: number;
  shakerVol?: number;
  pulseBassEvery?: number;
  pulseVol?: number;
  bambooSteps?: number[];
  bambooVol?: number;
}

const N = (
  bar: number,
  step: number,
  midi: number,
  len: number,
  vel = 1,
): MelodyNote => ({ bar, step, midi, len, vel });

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/* Kulintang / babandil scale sets (MIDI) */
const BELL_MIN = [74, 77, 79, 81, 84, 86, 89]; // D minor pentatonic
const BELL_MIN_HI = [86, 89, 91, 93, 96, 98];
const BELL_MAJ = [74, 76, 78, 81, 83, 86, 88, 90]; // D major pentatonic-ish
const BELL_MAJ_HI = [86, 88, 90, 93, 95, 98];
const BELL_C = [72, 74, 76, 79, 81, 84, 86, 88]; // C major pentatonic
const BELL_C_HI = [84, 88, 91, 93, 96];
const BELL_F = [65, 67, 69, 72, 74, 77, 81]; // F major pentatonic
const BELL_F_HI = [84, 86, 89, 91, 93];

/* Chords */
const DM: Chord = { bass: 38, notes: [50, 57, 62, 65] };
const BB: Chord = { bass: 34, notes: [46, 53, 58, 62] };
const F_MAJ: Chord = { bass: 41, notes: [53, 57, 60, 65] };
const C_MAJ: Chord = { bass: 36, notes: [48, 55, 60, 64] };
const GM: Chord = { bass: 43, notes: [43, 50, 55, 58, 62] };
const AM: Chord = { bass: 33, notes: [45, 52, 57, 60, 64] };
const D_MAJ: Chord = { bass: 38, notes: [50, 57, 62, 66, 69] };
const G_MAJ: Chord = { bass: 43, notes: [43, 50, 55, 59, 62, 67] };
const B_MIN: Chord = { bass: 35, notes: [47, 54, 59, 62, 66] };
const A_MAJ: Chord = { bass: 33, notes: [45, 52, 57, 61, 64] };

const SCENES: Record<MusicScene, SceneDef> = {
  /* ---------------------------------------------------------------- */
  /*  MENU — slow, mysterious, 16-bar call-and-response                */
  /* ---------------------------------------------------------------- */
  menu: {
    bpm: 64,
    chords: [DM, BB, F_MAJ, C_MAJ],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A (bars 0–7)
      N(0, 4, 69, 6, 0.9),
      N(0, 12, 72, 4, 0.8),
      N(1, 2, 74, 10, 0.95),
      N(1, 14, 72, 4, 0.7),
      N(2, 6, 69, 4, 0.85),
      N(2, 12, 67, 10, 0.85),
      N(3, 6, 65, 10, 0.8),
      N(3, 14, 67, 4, 0.7),
      N(4, 4, 67, 6, 0.85),
      N(4, 12, 69, 6, 0.8),
      N(5, 4, 72, 8, 0.9),
      N(5, 14, 69, 4, 0.7),
      N(6, 2, 67, 6, 0.8),
      N(6, 10, 65, 6, 0.75),
      N(6, 14, 62, 10, 0.8),
      N(7, 6, 60, 12, 0.75),
      // B (bars 8–15)
      N(8, 4, 69, 6, 0.85),
      N(8, 10, 72, 4, 0.8),
      N(8, 14, 74, 8, 0.9),
      N(9, 6, 72, 8, 0.8),
      N(9, 14, 69, 4, 0.7),
      N(10, 2, 67, 6, 0.8),
      N(10, 8, 69, 4, 0.8),
      N(10, 12, 72, 8, 0.9),
      N(11, 4, 69, 8, 0.8),
      N(11, 12, 67, 4, 0.7),
      N(11, 14, 64, 8, 0.75),
      N(12, 4, 74, 8, 1.0),
      N(12, 12, 72, 4, 0.8),
      N(12, 14, 69, 8, 0.85),
      N(13, 6, 65, 6, 0.8),
      N(13, 12, 69, 6, 0.8),
      N(14, 2, 65, 6, 0.8),
      N(14, 8, 62, 6, 0.8),
      N(14, 14, 65, 6, 0.75),
      N(15, 4, 62, 12, 0.8),
    ],
    flute2: [
      N(8, 10, 60, 8, 0.7),
      N(9, 8, 62, 8, 0.65),
      N(10, 4, 60, 8, 0.7),
      N(11, 8, 60, 8, 0.65),
      N(12, 8, 62, 8, 0.7),
      N(13, 4, 65, 8, 0.65),
      N(14, 4, 62, 8, 0.7),
      N(15, 10, 58, 8, 0.65),
    ],
    flute2Vol: 0.07,
    bellSteps: [0, 4, 7, 10, 12, 14],
    bellVol: 0.062,
    bellScale: BELL_MIN,
    bell2Steps: [2, 8, 11, 15],
    bell2Vol: 0.03,
    bell2Scale: BELL_MIN_HI,
    pluckSteps: [0, 3, 6, 8, 11, 14],
    pluckVol: 0.07,
    pluckOffset: 12,
    padVol: 0.05,
    choirVol: 0.04,
    bassVol: 0.07,
    fluteVol: 0.112,
    gongEvery: 8,
    gongVol: 0.12,
  },

  /* ---------------------------------------------------------------- */
  /*  HALL — Character Hall: warm kundiman-like harp & flute            */
  /* ---------------------------------------------------------------- */
  hall: {
    bpm: 66,
    chords: [F_MAJ, DM, BB, C_MAJ],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A
      N(0, 2, 69, 6, 0.85),
      N(0, 8, 72, 6, 0.8),
      N(0, 14, 74, 4, 0.75),
      N(1, 4, 72, 10, 0.85),
      N(1, 14, 69, 4, 0.7),
      N(2, 2, 74, 6, 0.85),
      N(2, 8, 77, 8, 0.9),
      N(3, 4, 74, 6, 0.8),
      N(3, 10, 72, 8, 0.8),
      N(4, 2, 70, 6, 0.8),
      N(4, 8, 69, 6, 0.8),
      N(4, 14, 65, 4, 0.7),
      N(5, 4, 67, 10, 0.8),
      N(5, 14, 69, 4, 0.7),
      N(6, 2, 72, 6, 0.85),
      N(6, 8, 67, 6, 0.75),
      N(6, 14, 69, 4, 0.7),
      N(7, 4, 67, 12, 0.8),
      // B
      N(8, 4, 77, 8, 0.95),
      N(8, 12, 74, 4, 0.8),
      N(8, 14, 72, 6, 0.8),
      N(9, 6, 69, 6, 0.8),
      N(9, 12, 72, 6, 0.8),
      N(10, 2, 74, 8, 0.9),
      N(10, 10, 72, 4, 0.75),
      N(10, 14, 69, 6, 0.8),
      N(11, 6, 65, 8, 0.8),
      N(11, 14, 67, 4, 0.7),
      N(12, 2, 69, 6, 0.8),
      N(12, 8, 70, 4, 0.8),
      N(12, 12, 74, 8, 0.9),
      N(13, 6, 72, 8, 0.8),
      N(14, 2, 69, 4, 0.8),
      N(14, 6, 72, 4, 0.8),
      N(14, 10, 74, 6, 0.85),
      N(15, 4, 72, 12, 0.85),
    ],
    flute2: [
      N(8, 6, 72, 8, 0.7),
      N(9, 10, 69, 8, 0.65),
      N(10, 6, 69, 8, 0.7),
      N(11, 8, 65, 8, 0.65),
      N(12, 6, 65, 8, 0.7),
      N(13, 8, 67, 8, 0.65),
      N(14, 6, 67, 8, 0.7),
      N(15, 8, 64, 8, 0.65),
    ],
    flute2Vol: 0.068,
    bellSteps: [0, 4, 8, 12],
    bellVol: 0.058,
    bellScale: BELL_F,
    bell2Steps: [6, 14],
    bell2Vol: 0.03,
    bell2Scale: BELL_F_HI,
    pluckSteps: [0, 4, 6, 8, 12, 14],
    pluckVol: 0.062,
    pluckOffset: 12,
    padVol: 0.05,
    choirVol: 0.042,
    bassVol: 0.07,
    fluteVol: 0.115,
    gongEvery: 8,
    gongVol: 0.1,
    tomSteps: [8],
    tomVol: 0.05,
    tomFreq: 66,
  },

  /* ---------------------------------------------------------------- */
  /*  SHOP — playful, bouncy, marimba plucks & bamboo knocks            */
  /* ---------------------------------------------------------------- */
  shop: {
    bpm: 88,
    chords: [C_MAJ, AM, F_MAJ, GM],
    barsPerChord: 2,
    loopBars: 8,
    flute: [
      N(0, 0, 76, 2, 0.85),
      N(0, 2, 79, 2, 0.8),
      N(0, 4, 84, 4, 0.9),
      N(0, 8, 81, 2, 0.8),
      N(0, 10, 79, 4, 0.8),
      N(0, 14, 76, 2, 0.75),
      N(1, 0, 74, 2, 0.8),
      N(1, 2, 76, 2, 0.8),
      N(1, 4, 79, 6, 0.85),
      N(1, 12, 76, 4, 0.75),
      N(2, 0, 81, 2, 0.85),
      N(2, 2, 84, 2, 0.85),
      N(2, 4, 81, 4, 0.85),
      N(2, 8, 79, 2, 0.8),
      N(2, 10, 76, 4, 0.8),
      N(2, 14, 74, 2, 0.75),
      N(3, 0, 76, 2, 0.8),
      N(3, 2, 79, 2, 0.8),
      N(3, 4, 81, 8, 0.85),
      N(3, 12, 79, 4, 0.75),
      N(4, 0, 84, 2, 0.9),
      N(4, 2, 81, 2, 0.8),
      N(4, 4, 79, 4, 0.85),
      N(4, 8, 76, 2, 0.8),
      N(4, 10, 79, 2, 0.8),
      N(4, 12, 84, 4, 0.85),
      N(5, 0, 81, 4, 0.85),
      N(5, 6, 79, 2, 0.75),
      N(5, 8, 76, 8, 0.8),
      N(6, 0, 79, 2, 0.85),
      N(6, 2, 81, 2, 0.8),
      N(6, 4, 83, 4, 0.85),
      N(6, 8, 86, 4, 0.9),
      N(6, 12, 83, 2, 0.8),
      N(6, 14, 81, 2, 0.75),
      N(7, 0, 79, 2, 0.8),
      N(7, 2, 76, 2, 0.75),
      N(7, 4, 74, 8, 0.8),
    ],
    bellSteps: [2, 6, 10, 14],
    bellVol: 0.055,
    bellScale: BELL_C,
    bell2Steps: [0, 8],
    bell2Vol: 0.035,
    bell2Scale: BELL_C_HI,
    pluckSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    pluckVol: 0.075,
    pluckOffset: 12,
    padVol: 0.034,
    bassVol: 0.075,
    fluteVol: 0.115,
    gongEvery: 8,
    gongVol: 0.08,
    tomSteps: [0, 6, 10, 13],
    tomVol: 0.1,
    tomFreq: 84,
    shakerEvery: 1,
    shakerVol: 0.014,
    pulseBassEvery: 4,
    pulseVol: 0.06,
    bambooSteps: [3, 7, 11, 15],
    bambooVol: 0.045,
  },

  /* ---------------------------------------------------------------- */
  /*  STORY — heroic march across D minor                               */
  /* ---------------------------------------------------------------- */
  story: {
    bpm: 82,
    chords: [DM, F_MAJ, BB, C_MAJ],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A rising
      N(0, 0, 62, 4, 0.8),
      N(0, 4, 65, 4, 0.8),
      N(0, 8, 69, 8, 0.85),
      N(1, 2, 72, 4, 0.85),
      N(1, 8, 74, 8, 0.9),
      N(2, 0, 72, 4, 0.85),
      N(2, 4, 69, 4, 0.8),
      N(2, 8, 67, 6, 0.8),
      N(2, 14, 69, 2, 0.7),
      N(3, 0, 65, 8, 0.8),
      N(3, 10, 67, 6, 0.75),
      N(4, 0, 70, 4, 0.85),
      N(4, 4, 74, 4, 0.9),
      N(4, 8, 72, 6, 0.85),
      N(4, 14, 70, 2, 0.7),
      N(5, 0, 69, 6, 0.8),
      N(5, 8, 65, 4, 0.75),
      N(5, 12, 67, 4, 0.75),
      N(6, 0, 69, 4, 0.85),
      N(6, 4, 72, 4, 0.85),
      N(6, 8, 76, 8, 0.95),
      N(7, 2, 74, 4, 0.85),
      N(7, 8, 72, 8, 0.8),
      // B climax
      N(8, 0, 74, 4, 0.9),
      N(8, 4, 77, 4, 0.95),
      N(8, 8, 81, 8, 1.0),
      N(9, 4, 77, 4, 0.85),
      N(9, 8, 74, 8, 0.85),
      N(10, 0, 72, 4, 0.85),
      N(10, 4, 77, 4, 0.9),
      N(10, 8, 81, 6, 0.95),
      N(10, 14, 79, 2, 0.8),
      N(11, 0, 77, 8, 0.9),
      N(11, 10, 72, 6, 0.8),
      N(12, 0, 74, 4, 0.9),
      N(12, 4, 77, 4, 0.9),
      N(12, 8, 82, 8, 0.95),
      N(13, 4, 79, 4, 0.85),
      N(13, 8, 77, 8, 0.85),
      N(14, 0, 76, 4, 0.9),
      N(14, 4, 79, 4, 0.9),
      N(14, 8, 84, 8, 1.0),
      N(15, 4, 81, 4, 0.85),
      N(15, 8, 79, 8, 0.85),
    ],
    flute2: [
      N(8, 0, 65, 8, 0.7),
      N(9, 8, 69, 8, 0.65),
      N(10, 0, 69, 8, 0.7),
      N(11, 10, 65, 8, 0.65),
      N(12, 0, 70, 8, 0.7),
      N(13, 8, 74, 8, 0.65),
      N(14, 0, 72, 8, 0.7),
      N(15, 8, 72, 8, 0.65),
    ],
    flute2Vol: 0.068,
    bellSteps: [0, 4, 6, 10, 12],
    bellVol: 0.062,
    bellScale: BELL_MIN,
    bell2Steps: [2, 8, 14],
    bell2Vol: 0.028,
    bell2Scale: BELL_MIN_HI,
    pluckSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    pluckVol: 0.068,
    pluckOffset: 12,
    padVol: 0.05,
    choirVol: 0.045,
    bassVol: 0.085,
    fluteVol: 0.12,
    gongEvery: 8,
    gongVol: 0.12,
    tomSteps: [0, 6, 8, 14],
    tomVol: 0.12,
    tomFreq: 76,
    shakerEvery: 2,
    shakerVol: 0.012,
  },

  /* ---------------------------------------------------------------- */
  /*  BARYO — flowing village melody, 16 bars                           */
  /* ---------------------------------------------------------------- */
  baryo: {
    bpm: 76,
    chords: [DM, BB, F_MAJ, C_MAJ],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A
      N(0, 2, 74, 4, 0.9),
      N(0, 8, 72, 4, 0.8),
      N(0, 12, 69, 4, 0.8),
      N(1, 4, 67, 6, 0.85),
      N(1, 12, 69, 4, 0.75),
      N(2, 2, 72, 4, 0.85),
      N(2, 8, 74, 8, 0.95),
      N(3, 4, 77, 6, 0.9),
      N(3, 12, 74, 4, 0.8),
      N(4, 2, 72, 4, 0.85),
      N(4, 8, 69, 4, 0.8),
      N(4, 12, 67, 4, 0.8),
      N(5, 4, 65, 8, 0.85),
      N(5, 14, 67, 4, 0.7),
      N(6, 2, 69, 4, 0.8),
      N(6, 8, 72, 8, 0.9),
      N(7, 4, 69, 4, 0.8),
      N(7, 10, 67, 8, 0.8),
      // B
      N(8, 2, 72, 2, 0.85),
      N(8, 4, 69, 4, 0.8),
      N(8, 8, 72, 4, 0.85),
      N(8, 12, 74, 4, 0.9),
      N(9, 0, 77, 6, 0.95),
      N(9, 8, 74, 4, 0.85),
      N(9, 12, 72, 4, 0.8),
      N(10, 0, 67, 4, 0.8),
      N(10, 4, 72, 4, 0.85),
      N(10, 8, 69, 6, 0.85),
      N(10, 14, 72, 2, 0.75),
      N(11, 0, 74, 8, 0.9),
      N(11, 10, 72, 6, 0.8),
      N(12, 0, 69, 4, 0.85),
      N(12, 4, 74, 4, 0.9),
      N(12, 8, 72, 4, 0.85),
      N(12, 12, 69, 4, 0.8),
      N(13, 0, 67, 6, 0.8),
      N(13, 8, 65, 4, 0.75),
      N(13, 12, 67, 4, 0.8),
      N(14, 0, 69, 4, 0.85),
      N(14, 4, 74, 4, 0.9),
      N(14, 8, 77, 8, 0.95),
      N(15, 4, 74, 4, 0.85),
      N(15, 8, 72, 4, 0.8),
      N(15, 12, 69, 4, 0.8),
    ],
    flute2: [
      N(8, 6, 69, 8, 0.65),
      N(9, 12, 69, 4, 0.6),
      N(10, 8, 65, 8, 0.65),
      N(11, 8, 69, 8, 0.6),
      N(12, 4, 65, 8, 0.65),
      N(13, 8, 62, 8, 0.6),
      N(14, 8, 65, 8, 0.65),
      N(15, 8, 65, 8, 0.6),
    ],
    flute2Vol: 0.065,
    bellSteps: [0, 4, 7, 10, 12, 14],
    bellVol: 0.072,
    bellScale: BELL_MIN,
    bell2Steps: [2, 6, 11, 15],
    bell2Vol: 0.03,
    bell2Scale: BELL_MIN_HI,
    pluckSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    pluckVol: 0.07,
    pluckOffset: 12,
    padVol: 0.044,
    choirVol: 0.02,
    bassVol: 0.078,
    fluteVol: 0.115,
    gongEvery: 8,
    gongVol: 0.105,
    tomSteps: [0, 6, 10, 13],
    tomVol: 0.105,
    tomFreq: 74,
    shakerEvery: 2,
    shakerVol: 0.015,
    pulseBassEvery: 4,
    pulseVol: 0.055,
    bambooSteps: [3, 11, 15],
    bambooVol: 0.038,
  },

  /* ---------------------------------------------------------------- */
  /*  GUBAT — darker forest theme, 16 bars                              */
  /* ---------------------------------------------------------------- */
  gubat: {
    bpm: 70,
    chords: [DM, BB, GM, AM],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A
      N(0, 4, 69, 8, 0.85),
      N(0, 13, 72, 3, 0.6),
      N(1, 2, 74, 12, 0.9),
      N(1, 14, 72, 2, 0.6),
      N(2, 6, 69, 6, 0.8),
      N(2, 12, 65, 6, 0.75),
      N(2, 15, 67, 3, 0.6),
      N(3, 4, 69, 10, 0.85),
      N(4, 2, 67, 6, 0.75),
      N(4, 8, 65, 8, 0.8),
      N(5, 2, 62, 6, 0.8),
      N(5, 8, 65, 6, 0.75),
      N(5, 14, 67, 6, 0.75),
      N(6, 4, 69, 8, 0.85),
      N(6, 12, 72, 4, 0.7),
      N(7, 2, 74, 8, 0.85),
      N(7, 10, 72, 6, 0.75),
      N(7, 14, 69, 6, 0.7),
      // B
      N(8, 4, 67, 4, 0.8),
      N(8, 8, 70, 4, 0.85),
      N(8, 12, 74, 4, 0.9),
      N(9, 0, 71, 6, 0.85),
      N(9, 8, 74, 6, 0.85),
      N(9, 14, 71, 2, 0.7),
      N(10, 2, 69, 6, 0.85),
      N(10, 8, 72, 4, 0.85),
      N(10, 12, 76, 4, 0.9),
      N(11, 0, 74, 8, 0.85),
      N(11, 10, 72, 6, 0.8),
      N(12, 4, 74, 4, 0.9),
      N(12, 8, 77, 4, 0.9),
      N(12, 12, 81, 4, 0.95),
      N(13, 0, 79, 6, 0.85),
      N(13, 8, 74, 6, 0.8),
      N(13, 14, 72, 2, 0.7),
      N(14, 2, 70, 6, 0.8),
      N(14, 8, 65, 4, 0.75),
      N(14, 12, 67, 4, 0.75),
      N(15, 0, 69, 4, 0.8),
      N(15, 4, 65, 4, 0.75),
      N(15, 8, 62, 8, 0.8),
    ],
    flute2: [
      N(8, 4, 62, 8, 0.6),
      N(11, 8, 64, 8, 0.6),
      N(12, 8, 62, 8, 0.6),
      N(14, 8, 62, 8, 0.6),
    ],
    flute2Vol: 0.06,
    bellSteps: [0, 6, 11],
    bellVol: 0.062,
    bellScale: BELL_MIN,
    bell2Steps: [3, 9, 14],
    bell2Vol: 0.028,
    bell2Scale: BELL_MIN_HI,
    pluckSteps: [0, 6, 8, 14],
    pluckVol: 0.064,
    pluckOffset: 0,
    padVol: 0.054,
    choirVol: 0.05,
    bassVol: 0.086,
    fluteVol: 0.122,
    gongEvery: 4,
    gongVol: 0.115,
    tomSteps: [0, 11],
    tomVol: 0.085,
    tomFreq: 62,
    shakerEvery: 4,
    shakerVol: 0.011,
    bambooSteps: [7, 15],
    bambooVol: 0.03,
  },

  /* ---------------------------------------------------------------- */
  /*  BOSS — 104 BPM, urgent flute, war drums & pulsing bass, 16 bars    */
  /* ---------------------------------------------------------------- */
  boss: {
    bpm: 104,
    chords: [DM, BB, C_MAJ, DM],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A
      N(0, 0, 74, 2, 0.95),
      N(0, 3, 77, 2, 0.9),
      N(0, 6, 74, 2, 0.85),
      N(0, 8, 72, 4, 0.9),
      N(0, 12, 69, 2, 0.8),
      N(0, 14, 72, 2, 0.85),
      N(1, 0, 74, 2, 0.95),
      N(1, 4, 79, 4, 0.95),
      N(1, 8, 77, 2, 0.85),
      N(1, 10, 74, 4, 0.9),
      N(2, 0, 72, 2, 0.9),
      N(2, 3, 74, 3, 0.9),
      N(2, 6, 72, 2, 0.8),
      N(2, 8, 69, 6, 0.9),
      N(3, 0, 67, 2, 0.85),
      N(3, 2, 69, 2, 0.85),
      N(3, 4, 72, 4, 0.9),
      N(3, 8, 74, 6, 0.95),
      N(4, 0, 77, 2, 0.95),
      N(4, 3, 81, 2, 0.95),
      N(4, 6, 79, 2, 0.85),
      N(4, 8, 74, 4, 0.9),
      N(4, 12, 72, 2, 0.85),
      N(4, 14, 74, 2, 0.9),
      N(5, 0, 79, 4, 0.95),
      N(5, 4, 77, 2, 0.85),
      N(5, 6, 74, 4, 0.9),
      N(5, 10, 72, 6, 0.95),
      N(6, 0, 69, 2, 0.9),
      N(6, 2, 72, 2, 0.85),
      N(6, 4, 74, 2, 0.9),
      N(6, 6, 72, 2, 0.85),
      N(6, 8, 69, 4, 0.9),
      N(6, 12, 67, 4, 0.85),
      N(7, 0, 65, 2, 0.85),
      N(7, 2, 67, 2, 0.85),
      N(7, 4, 69, 4, 0.9),
      N(7, 8, 72, 4, 0.9),
      N(7, 12, 74, 4, 0.95),
      // B (climax)
      N(8, 0, 74, 2, 0.95),
      N(8, 2, 77, 2, 0.95),
      N(8, 4, 81, 4, 1.0),
      N(8, 8, 79, 2, 0.9),
      N(8, 10, 77, 4, 0.9),
      N(8, 14, 74, 2, 0.85),
      N(9, 0, 72, 2, 0.85),
      N(9, 2, 74, 2, 0.9),
      N(9, 4, 77, 4, 0.95),
      N(9, 8, 81, 6, 1.0),
      N(9, 14, 79, 2, 0.85),
      N(10, 0, 77, 2, 0.9),
      N(10, 2, 74, 2, 0.85),
      N(10, 4, 70, 2, 0.85),
      N(10, 6, 74, 2, 0.85),
      N(10, 8, 77, 4, 0.9),
      N(10, 12, 79, 4, 0.95),
      N(11, 0, 82, 4, 1.0),
      N(11, 4, 81, 2, 0.9),
      N(11, 6, 79, 2, 0.85),
      N(11, 8, 74, 6, 0.9),
      N(12, 0, 76, 2, 0.9),
      N(12, 2, 79, 2, 0.9),
      N(12, 4, 84, 4, 1.0),
      N(12, 8, 79, 2, 0.85),
      N(12, 10, 76, 2, 0.85),
      N(12, 12, 72, 4, 0.85),
      N(13, 0, 74, 2, 0.85),
      N(13, 2, 76, 2, 0.9),
      N(13, 4, 79, 4, 0.9),
      N(13, 8, 84, 6, 1.0),
      N(14, 0, 81, 2, 0.95),
      N(14, 2, 79, 2, 0.9),
      N(14, 4, 77, 2, 0.9),
      N(14, 6, 74, 2, 0.85),
      N(14, 8, 72, 2, 0.85),
      N(14, 10, 74, 2, 0.9),
      N(14, 12, 77, 4, 0.95),
      N(15, 0, 74, 2, 0.9),
      N(15, 2, 72, 2, 0.85),
      N(15, 4, 69, 4, 0.85),
      N(15, 8, 74, 8, 0.95),
    ],
    flute2: [
      N(8, 0, 62, 8, 0.65),
      N(9, 8, 62, 8, 0.6),
      N(10, 0, 65, 8, 0.65),
      N(11, 8, 65, 8, 0.6),
      N(12, 0, 67, 8, 0.65),
      N(13, 8, 64, 8, 0.6),
      N(14, 0, 62, 8, 0.65),
      N(15, 8, 62, 8, 0.6),
    ],
    flute2Vol: 0.065,
    bellSteps: [0, 3, 6, 8, 11, 14],
    bellVol: 0.08,
    bellScale: BELL_MIN,
    bell2Steps: [2, 5, 9, 12, 15],
    bell2Vol: 0.035,
    bell2Scale: BELL_MIN_HI,
    pluckSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    pluckVol: 0.08,
    pluckOffset: 0,
    padVol: 0.048,
    choirVol: 0.055,
    bassVol: 0.095,
    fluteVol: 0.122,
    gongEvery: 4,
    gongVol: 0.13,
    tomSteps: [0, 3, 6, 8, 11, 14],
    tomVol: 0.19,
    tomFreq: 82,
    shakerEvery: 1,
    shakerVol: 0.017,
    pulseBassEvery: 2,
    pulseVol: 0.08,
    bambooSteps: [1, 5, 7, 9, 13, 15],
    bambooVol: 0.045,
  },

  /* ---------------------------------------------------------------- */
  /*  VICTORY — bright D-major celebration, 16 bars                     */
  /* ---------------------------------------------------------------- */
  victory: {
    bpm: 88,
    chords: [D_MAJ, G_MAJ, B_MIN, A_MAJ],
    barsPerChord: 2,
    loopBars: 16,
    flute: [
      // A
      N(0, 2, 74, 4, 0.95),
      N(0, 6, 78, 4, 0.9),
      N(0, 10, 81, 6, 1.0),
      N(1, 2, 78, 4, 0.9),
      N(1, 6, 74, 4, 0.85),
      N(1, 10, 76, 6, 0.9),
      N(2, 2, 74, 4, 0.9),
      N(2, 6, 71, 4, 0.85),
      N(2, 10, 69, 6, 0.85),
      N(3, 4, 66, 4, 0.85),
      N(3, 8, 69, 8, 0.9),
      N(4, 4, 71, 4, 0.9),
      N(4, 8, 74, 4, 0.9),
      N(4, 12, 78, 4, 0.95),
      N(5, 2, 81, 6, 0.95),
      N(5, 8, 78, 4, 0.85),
      N(5, 12, 74, 4, 0.85),
      N(6, 2, 76, 4, 0.9),
      N(6, 6, 74, 4, 0.85),
      N(6, 10, 71, 6, 0.85),
      N(7, 2, 69, 4, 0.85),
      N(7, 6, 66, 4, 0.85),
      N(7, 10, 62, 8, 0.9),
      // B
      N(8, 2, 78, 4, 0.95),
      N(8, 6, 81, 4, 0.95),
      N(8, 10, 86, 6, 1.0),
      N(9, 2, 83, 4, 0.9),
      N(9, 6, 81, 4, 0.9),
      N(9, 10, 78, 6, 0.85),
      N(10, 2, 79, 4, 0.9),
      N(10, 6, 83, 4, 0.95),
      N(10, 10, 86, 6, 1.0),
      N(11, 2, 83, 4, 0.9),
      N(11, 6, 79, 4, 0.85),
      N(11, 10, 74, 6, 0.85),
      N(12, 2, 78, 4, 0.9),
      N(12, 6, 83, 4, 0.95),
      N(12, 10, 86, 6, 1.0),
      N(13, 2, 83, 4, 0.9),
      N(13, 6, 78, 4, 0.85),
      N(13, 10, 74, 6, 0.85),
      N(14, 2, 76, 4, 0.9),
      N(14, 6, 81, 4, 0.9),
      N(14, 10, 85, 6, 0.95),
      N(15, 2, 81, 4, 0.9),
      N(15, 6, 76, 4, 0.85),
      N(15, 10, 73, 8, 0.85),
    ],
    flute2: [
      N(8, 2, 74, 8, 0.65),
      N(9, 6, 69, 8, 0.65),
      N(10, 2, 71, 8, 0.65),
      N(11, 6, 67, 8, 0.65),
      N(12, 2, 71, 8, 0.65),
      N(13, 6, 66, 8, 0.65),
      N(14, 2, 69, 8, 0.65),
      N(15, 6, 64, 8, 0.65),
    ],
    flute2Vol: 0.065,
    bellSteps: [0, 4, 8, 12],
    bellVol: 0.072,
    bellScale: BELL_MAJ,
    bell2Steps: [2, 6, 10, 14],
    bell2Vol: 0.035,
    bell2Scale: BELL_MAJ_HI,
    pluckSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    pluckVol: 0.068,
    pluckOffset: 12,
    padVol: 0.05,
    choirVol: 0.05,
    bassVol: 0.075,
    fluteVol: 0.115,
    gongEvery: 8,
    gongVol: 0.11,
    tomSteps: [0, 8, 12],
    tomVol: 0.095,
    tomFreq: 78,
    shakerEvery: 2,
    shakerVol: 0.014,
    pulseBassEvery: 4,
    pulseVol: 0.05,
    bambooSteps: [4, 12, 15],
    bambooVol: 0.035,
  },

  /* ---------------------------------------------------------------- */
  /*  DEFEAT — slow, mournful, low choir & sparse flute                 */
  /* ---------------------------------------------------------------- */
  defeat: {
    bpm: 56,
    chords: [DM, BB, GM, DM],
    barsPerChord: 2,
    loopBars: 8,
    flute: [
      N(0, 6, 62, 10, 0.7),
      N(1, 4, 60, 8, 0.65),
      N(1, 14, 57, 8, 0.6),
      N(2, 2, 55, 12, 0.65),
      N(3, 6, 53, 12, 0.6),
      N(4, 4, 55, 8, 0.65),
      N(4, 14, 57, 8, 0.6),
      N(5, 8, 60, 10, 0.65),
      N(6, 4, 62, 12, 0.7),
      N(7, 2, 57, 14, 0.6),
    ],
    bellSteps: [0, 10],
    bellVol: 0.055,
    bellScale: BELL_MIN,
    bell2Steps: [14],
    bell2Vol: 0.025,
    bell2Scale: BELL_MIN_HI,
    pluckSteps: [0, 8],
    pluckVol: 0.055,
    pluckOffset: 0,
    padVol: 0.056,
    choirVol: 0.055,
    bassVol: 0.085,
    fluteVol: 0.105,
    gongEvery: 4,
    gongVol: 0.11,
  },
};

export class Music {
  private ctx: AudioContext;
  private out: GainNode;
  private fxSend: GainNode;
  private noiseBuf: AudioBuffer;
  private timer: number | null = null;

  private scene: MusicScene = "menu";
  private def: SceneDef = SCENES.menu;
  private pending: MusicScene | null = null;
  private switchAt = 0;
  private step = 0;
  private nextTime = 0;
  private ducked = false;
  private userVol = 0.7;
  private intensity: MusicIntensity = 0;

  // Continuous voices (drone + tension shimmer + air)
  private droneOsc: { osc: OscillatorNode; gain: GainNode; mult: number }[] = [];
  private droneGain: GainNode;
  private tensionOsc: { osc: OscillatorNode; gain: GainNode; mult: number }[] = [];
  private tensionGain: GainNode;
  private stopOscs: AudioScheduledSourceNode[] = [];

  constructor(ctx: AudioContext, dest: AudioNode) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(dest);

    // Shared echo/delay bus for bells, flutes and plucks
    const delay = ctx.createDelay(1.2);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 1900;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    this.fxSend = ctx.createGain();
    this.fxSend.gain.value = 0.32;
    this.fxSend.connect(delay);
    delay.connect(damp);
    damp.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(this.out);

    // Noise buffer (2 s, used for breath, shakers, gongs, bamboo, air)
    const len = Math.floor(ctx.sampleRate * 2.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;

    // Continuous drone bed
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.0001;
    this.droneGain.connect(this.out);
    const droneVoices: [OscillatorType, number, number][] = [
      ["sine", 1, 0.62],
      ["triangle", 1.004, 0.28],
      ["sine", 1.498, 0.18],
    ];
    for (const [type, mult, g] of droneVoices) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = mtof(38) * mult;
      const og = ctx.createGain();
      og.gain.value = g;
      osc.connect(og);
      og.connect(this.droneGain);
      osc.start();
      this.droneOsc.push({ osc, gain: og, mult });
      this.stopOscs.push(osc);
    }

    // Tension shimmer (fades in with intensity 1–2)
    this.tensionGain = ctx.createGain();
    this.tensionGain.gain.value = 0.0001;
    this.tensionGain.connect(this.out);
    const tensionVoices: [OscillatorType, number, number][] = [
      ["triangle", 1, 0.65],
      ["triangle", 1.006, 0.45],
      ["sine", 2, 0.18],
    ];
    for (const [type, mult, g] of tensionVoices) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = mtof(69) * mult;
      const og = ctx.createGain();
      og.gain.value = g;
      osc.connect(og);
      og.connect(this.tensionGain);
      osc.start();
      this.tensionOsc.push({ osc, gain: og, mult });
      this.stopOscs.push(osc);
    }

    // Breathing night-air layer
    const air = ctx.createBufferSource();
    air.buffer = this.noiseBuf;
    air.loop = true;
    const airF = ctx.createBiquadFilter();
    airF.type = "bandpass";
    airF.frequency.value = 480;
    airF.Q.value = 0.45;
    const airG = ctx.createGain();
    airG.gain.value = 0.03;
    const airLfo = ctx.createOscillator();
    airLfo.frequency.value = 0.07;
    const airLfoG = ctx.createGain();
    airLfoG.gain.value = 0.016;
    airLfo.connect(airLfoG);
    airLfoG.connect(airG.gain);
    air.connect(airF);
    airF.connect(airG);
    airG.connect(this.out);
    air.start();
    airLfo.start();
    this.stopOscs.push(air, airLfo);

    this.scene = "menu";
    this.def = SCENES.menu;
    this.step = 0;
    this.nextTime = ctx.currentTime + 0.08;
    this.out.gain.setTargetAtTime(this.targetVol(), ctx.currentTime, 0.6);
    this.timer = window.setInterval(() => this.tick(), 80);
  }

  setScene(scene: MusicScene) {
    if (this.ctx.state === "closed") return;
    if (scene === this.pending) return;
    if (scene === this.scene && !this.pending) return;
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0.0001, now, 0.1);
    this.pending = scene;
    this.switchAt = now + 0.42;
  }

  setDucked(duck: boolean) {
    this.ducked = duck;
    if (this.pending) return;
    const now = this.ctx.currentTime;
    this.out.gain.setTargetAtTime(this.targetVol(), now, 0.22);
  }

  /** 0 = calm, 1 = danger (boss / low HP), 2 = enraged boss (half HP). */
  setIntensity(level: MusicIntensity) {
    if (level === this.intensity) return;
    this.intensity = level;
    if (this.ctx.state === "closed") return;
    const now = this.ctx.currentTime;
    const target = level === 0 ? 0.0001 : level === 1 ? 0.02 : 0.036;
    this.tensionGain.gain.setTargetAtTime(target, now, 0.8);
  }

  dispose() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    for (const osc of this.stopOscs) {
      try {
        osc.stop();
      } catch {
        /* already stopped */
      }
    }
    this.stopOscs = [];
    this.droneOsc = [];
    this.tensionOsc = [];
  }

  /** User music level, 0..1 (set from Settings → Audio). */
  setUserVolume(vol: number) {
    const v = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.7));
    if (Math.abs(v - this.userVol) < 0.001) return;
    this.userVol = v;
    if (this.pending || this.ctx.state === "closed") return;
    this.out.gain.setTargetAtTime(this.targetVol(), this.ctx.currentTime, 0.18);
  }

  private targetVol(): number {
    const base =
      this.scene === "boss"
        ? 0.62
        : this.scene === "victory"
          ? 0.65
          : this.scene === "defeat"
            ? 0.58
            : 0.6;
    return base * (this.ducked ? 0.26 : 1) * this.userVol;
  }

  private tick() {
    const ctx = this.ctx;
    if (ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (this.pending) {
      if (now < this.switchAt) return;
      this.scene = this.pending;
      this.pending = null;
      this.def = SCENES[this.scene];
      this.step = 0;
      this.nextTime = now + 0.06;
      this.out.gain.setTargetAtTime(this.targetVol(), now, 0.35);
    }
    if (this.nextTime < now - 0.4) this.nextTime = now + 0.05;
    const stepDur = 60 / this.def.bpm / 4;
    let guard = 0;
    while (this.nextTime < now + 0.22 && guard < 16) {
      this.scheduleStep(this.step, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step += 1;
      guard += 1;
    }
  }

  private scheduleStep(step: number, t: number, stepDur: number) {
    const d = this.def;
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const barInLoop = bar % d.loopBars;
    const chordIdx = Math.floor(bar / d.barsPerChord) % d.chords.length;
    const chord = d.chords[chordIdx];

    if (s === 0 && bar % d.barsPerChord === 0) {
      const dur = d.barsPerChord * 16 * stepDur;
      this.padChord(chord, t, dur, d.padVol);
      if (d.choirVol) this.choir(chord, t, dur, d.choirVol);
      this.setDrone(chord, t, d.bassVol);
    }
    if (s === 0 && d.gongEvery && barInLoop % d.gongEvery === 0) {
      this.gong(t, mtof(chord.bass), d.gongVol ?? 0.12);
    }

    // Lead bamboo flute
    for (const n of d.flute) {
      if (n.bar === barInLoop && n.step === s) {
        this.flute(
          mtof(n.midi),
          t,
          Math.max(0.16, n.len * stepDur),
          d.fluteVol * n.vel,
          0.85,
        );
      }
    }

    // Answering / harmony flute
    if (d.flute2 && d.flute2Vol) {
      for (const n of d.flute2) {
        if (n.bar === barInLoop && n.step === s) {
          this.flute(
            mtof(n.midi),
            t,
            Math.max(0.18, n.len * stepDur),
            d.flute2Vol * n.vel,
            0.55,
          );
        }
      }
    }

    // Kulintang bells (high melody + soft babandil shimmer)
    const bIdx = d.bellSteps.indexOf(s);
    if (bIdx >= 0) {
      const midi = d.bellScale[(barInLoop * 3 + bIdx * 2) % d.bellScale.length];
      this.bell(mtof(midi), t, d.bellVol * (bIdx === 0 ? 1.15 : 0.9), 1.5);
    }
    if (d.bell2Steps && d.bell2Vol && d.bell2Scale) {
      const b2 = d.bell2Steps.indexOf(s);
      if (b2 >= 0) {
        const midi =
          d.bell2Scale[(barInLoop * 5 + b2 * 3) % d.bell2Scale.length];
        this.bell(mtof(midi), t, d.bell2Vol * (b2 === 0 ? 1.1 : 0.85), 0.75);
      }
    }

    // Kudyapi-like plucked arpeggio
    const pIdx = d.pluckSteps.indexOf(s);
    if (pIdx >= 0) {
      const midi =
        chord.notes[(pIdx + barInLoop) % chord.notes.length] + d.pluckOffset;
      this.pluck(mtof(midi), t, d.pluckVol * (s === 0 ? 1.15 : 0.85), 0.8);
    }

    // Hand drums
    if (d.tomSteps && d.tomVol) {
      const tIdx = d.tomSteps.indexOf(s);
      if (tIdx >= 0) {
        const base = d.tomFreq ?? 72;
        this.tom(
          t,
          base * (tIdx % 2 === 0 ? 1 : 0.84),
          d.tomVol * (s === 0 ? 1.15 : 0.9),
        );
      }
    }
    // Shakers
    if (d.shakerEvery && d.shakerVol && step % d.shakerEvery === 0) {
      const accent = s === 0 ? 1.35 : s % 4 === 0 ? 1.12 : 0.85;
      this.shaker(t, d.shakerVol * accent);
    }
    // Pulsing bass
    if (d.pulseBassEvery && d.pulseVol && s % d.pulseBassEvery === 0) {
      this.pulseBass(
        t,
        mtof(chord.bass),
        d.pulseVol * (s % 8 === 0 ? 1.15 : 0.85),
        stepDur * 1.5,
      );
    }
    // Bamboo knocks
    if (d.bambooSteps && d.bambooVol) {
      const bi = d.bambooSteps.indexOf(s);
      if (bi >= 0) {
        this.bamboo(
          t,
          d.bambooVol * (bi % 2 === 0 ? 1 : 0.78),
          (barInLoop + bi) % 2 === 0,
        );
      }
    }

    /* ---- Intensity layers (bosses / low HP) ---- */
    if (this.intensity >= 1) {
      // Slow war-drum heartbeat + off-beat shakers
      if (s % 8 === 0) this.tom(t, (d.tomFreq ?? 70) * 0.66, 0.145);
      if (s % 4 === 2) this.shaker(t, 0.019);
    }
    if (this.intensity >= 2) {
      // Enraged: driving bass, extra drums, 16th shakers, eerie bells
      if (s % 4 === 0) {
        this.pulseBass(t, mtof(chord.bass + 12), 0.062, stepDur * 1.4);
      }
      if (s % 8 === 4) this.tom(t, (d.tomFreq ?? 70) * 0.86, 0.13);
      if (s % 2 === 1) this.shaker(t, 0.008);
      if (s === 0 && bar % 2 === 0) {
        this.bell(
          mtof(d.bellScale[(barInLoop + 2) % d.bellScale.length] + 12),
          t,
          0.034,
          0.6,
        );
      }
      if (s === 0 && bar % 4 === 0) {
        this.bell(mtof(d.bellScale[0] + 1), t, 0.022, 1.1);
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /*  CONTINUOUS VOICES                                               */
  /* ---------------------------------------------------------------- */

  private setDrone(chord: Chord, t: number, vol: number) {
    const f = mtof(chord.bass);
    for (const d of this.droneOsc) {
      d.osc.frequency.setTargetAtTime(f * d.mult, t, 0.5);
    }
    // Keep the drone a soft bed well under the flute/bells.
    this.droneGain.gain.setTargetAtTime((vol / 0.075) * 0.06, t, 0.7);
    // Tension shimmer rides the chord's fifth two octaves up.
    const tf = mtof(chord.bass + 31);
    for (const d of this.tensionOsc) {
      d.osc.frequency.setTargetAtTime(tf * d.mult, t, 0.8);
    }
  }

  /* ---------------------------------------------------------------- */
  /*  INSTRUMENTS                                                     */
  /* ---------------------------------------------------------------- */

  private connectOut(node: AudioNode, send = 0.8) {
    node.connect(this.out);
    if (send > 0) {
      const s = this.ctx.createGain();
      s.gain.value = send;
      node.connect(s);
      s.connect(this.fxSend);
    }
  }

  private padChord(chord: Chord, t: number, dur: number, vol: number) {
    const ctx = this.ctx;
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(380, t);
    filt.frequency.linearRampToValueAtTime(560, t + dur * 0.5);
    filt.Q.value = 0.6;
    const g = ctx.createGain();
    const peak = (vol / Math.sqrt(chord.notes.length)) * 1.15;
    const attackEnd = t + 2.2;
    const releaseStart = Math.max(attackEnd + 0.1, t + dur - 1.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, attackEnd);
    g.gain.setValueAtTime(peak, releaseStart);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 2.6);
    filt.connect(g);
    this.connectOut(g, 0.45);
    chord.notes.forEach((m, i) => {
      for (const det of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
        osc.frequency.value = mtof(m);
        osc.detune.value = det;
        const og = ctx.createGain();
        og.gain.value = i === 0 ? 0.5 : 0.3;
        osc.connect(og);
        og.connect(filt);
        osc.start(t);
        osc.stop(t + dur + 2.8);
      }
    });
  }

  /** Formant "aah" choir pad — makes the soundscape feel ritual and alive. */
  private choir(chord: Chord, t: number, dur: number, vol: number) {
    const ctx = this.ctx;
    const f1 = ctx.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = 620;
    f1.Q.value = 1.6;
    const f2 = ctx.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = 1080;
    f2.Q.value = 2.2;
    const dry = ctx.createGain();
    dry.gain.value = 0.12;
    const sum = ctx.createGain();
    f1.connect(sum);
    f2.connect(sum);
    dry.connect(sum);

    const g = ctx.createGain();
    const attack = Math.min(2.4, dur * 0.3);
    const releaseStart = Math.max(t + attack + 0.2, t + dur - 1.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, releaseStart);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 2.4);
    sum.connect(g);
    this.connectOut(g, 0.55);

    for (const m of chord.notes) {
      for (const det of [-7, 7]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = mtof(m);
        osc.detune.value = det;
        const og = ctx.createGain();
        og.gain.value = 0.28;
        osc.connect(og);
        og.connect(f1);
        og.connect(f2);
        og.connect(dry);
        osc.start(t);
        osc.stop(t + dur + 2.6);
      }
    }
  }

  private flute(
    freq: number,
    t: number,
    dur: number,
    vol: number,
    send = 0.85,
  ) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq * 0.985, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.07);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4.6 + Math.random() * 0.7;
    const lfoG = ctx.createGain();
    lfoG.gain.value = Math.min(5.2, freq * 0.011);
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);

    const g = ctx.createGain();
    const attack = Math.min(0.11, dur * 0.35);
    const rel = Math.max(attack + 0.04, dur - 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(
      vol * 0.76,
      t + Math.max(attack + 0.02, dur * 0.55),
    );
    g.gain.setValueAtTime(vol * 0.76, rel);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    osc.connect(g);
    this.connectOut(g, send);

    // Breath air
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = Math.min(3600, freq * 2.2);
    nf.Q.value = 1.3;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(vol * 0.2, t + attack);
    ng.gain.exponentialRampToValueAtTime(
      0.0001,
      t + Math.min(dur, attack + 0.35),
    );
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(g);

    lfo.start(t);
    osc.start(t);
    noise.start(t, Math.random() * 1.2);
    lfo.stop(t + dur + 0.15);
    osc.stop(t + dur + 0.15);
    noise.stop(t + dur + 0.15);
  }

  private bell(freq: number, t: number, vol: number, decay = 1.5) {
    const ctx = this.ctx;
    const partials: [number, number, number][] = [
      [1, 1, 1.0],
      [2.76, 0.34, 0.7],
      [5.42, 0.15, 0.4],
      [8.9, 0.06, 0.23],
    ];
    for (const [mult, amp, dMul] of partials) {
      const d = decay * dMul;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * mult, t);
      osc.frequency.exponentialRampToValueAtTime(freq * mult * 0.997, t + d);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, vol * amp),
        t + 0.005,
      );
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(g);
      this.connectOut(g, 0.9);
      osc.start(t);
      osc.stop(t + d + 0.05);
    }
  }

  private pluck(freq: number, t: number, vol: number, dur: number) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = freq * 2.006;
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(Math.min(4200, freq * 6), t);
    filt.frequency.exponentialRampToValueAtTime(
      Math.max(280, freq * 1.5),
      t + dur * 0.55,
    );
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    osc.connect(filt);
    osc2.connect(g2);
    g2.connect(filt);
    filt.connect(g);
    this.connectOut(g, 0.7);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + dur + 0.06);
    osc2.stop(t + dur + 0.06);
  }

  private gong(t: number, baseFreq: number, vol: number) {
    const ctx = this.ctx;
    const f = Math.max(48, baseFreq);
    const partials: [number, number, number][] = [
      [1, 1, 4.8],
      [1.5, 0.42, 3.5],
      [2.31, 0.26, 2.4],
      [3.66, 0.12, 1.5],
    ];
    for (const [mult, amp, decay] of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * mult * 1.01, t);
      osc.frequency.exponentialRampToValueAtTime(f * mult * 0.975, t + decay);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * amp), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(g);
      this.connectOut(g, 0.7);
      osc.start(t);
      osc.stop(t + decay + 0.1);
    }
    // Air wash
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = "lowpass";
    nf.frequency.value = 260;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(vol * 0.55, t + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(this.out);
    noise.start(t);
    noise.stop(t + 1.5);
  }

  private tom(t: number, freq: number, vol: number) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 2.1, t);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(34, freq * 0.68),
      t + 0.16,
    );
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(g);
    g.connect(this.out);
    osc.start(t);
    osc.stop(t + 0.38);
    // skin tap
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const nf = ctx.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = 420;
    nf.Q.value = 0.9;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(vol * 0.3, t + 0.004);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(this.out);
    noise.start(t, Math.random() * 1.2);
    noise.stop(t + 0.1);
  }

  private shaker(t: number, vol: number) {
    const ctx = this.ctx;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    noise.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 5200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    noise.connect(hp);
    hp.connect(g);
    this.connectOut(g, 0.3);
    noise.start(t, Math.random() * 0.4);
    noise.stop(t + 0.08);
  }

  private pulseBass(t: number, freq: number, vol: number, dur: number) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(freq * 0.5, t);
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 260;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const sg = ctx.createGain();
    sg.gain.value = 0.5;
    osc.connect(filt);
    sub.connect(sg);
    sg.connect(filt);
    filt.connect(g);
    g.connect(this.out);
    osc.start(t);
    sub.start(t);
    osc.stop(t + dur + 0.05);
    sub.stop(t + dur + 0.05);
  }

  /** Bamboo knock / clapper. */
  private bamboo(t: number, vol: number, hi: boolean) {
    const ctx = this.ctx;
    const f = hi ? 900 : 620;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f * 1.15, t);
    osc.frequency.exponentialRampToValueAtTime(f * 0.86, t + 0.055);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    osc.connect(g);
    this.connectOut(g, 0.5);
    osc.start(t);
    osc.stop(t + 0.09);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = hi ? 2100 : 1500;
    nf.Q.value = 2.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(vol * 0.85, t + 0.003);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    noise.connect(nf);
    nf.connect(ng);
    this.connectOut(ng, 0.4);
    noise.start(t, Math.random() * 1.2);
    noise.stop(t + 0.045);
  }
}
