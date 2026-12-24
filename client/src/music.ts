/** Background music, played note by note with WebAudio (no files). Quiet, and it makes room when a caller speaks. */
import { COLS, ROWS, hasNote, type Jingle } from "@bros/shared";
import { audio, isMuted } from "./sound";

export type Tune = "lounge" | "office" | "tension" | "hold" | "night" | "ours" | "";

interface Song {
  /** Eighths per minute, and per bar. */
  speed: number;
  bar: number;
  /** One chord per bar: bass note, then the notes above (MIDI numbers). */
  chords: [bass: number, ...notes: number[]][];
  /** When the bass plays (eighth, half tones above the root). */
  bass: [number, number][];
  /** When the chord plays, in even and odd bars. */
  comp: [number[], number[]];
  /** One entry per eighth, 0 = nothing. */
  lead: number[];
  leadType: OscillatorType;
  /** Eighths with a brush on the cymbal. */
  hat: number[];
  /** The hold music comes from a tired tape. */
  wobble?: number;
}

export const SONGS: Record<Exclude<Tune, "" | "ours">, Song> = {
  // the lift in a nice hotel
  office: {
    speed: 240,
    bar: 8,
    chords: [[48, 64, 67, 71], [45, 64, 67, 72], [50, 65, 69, 72], [43, 65, 71, 74], [52, 64, 67, 71], [45, 61, 64, 67], [50, 65, 69, 72], [43, 65, 71, 74]],
    bass: [[0, 0], [3, 7], [4, 7], [7, 0]],
    comp: [[0, 3, 6], [2, 5]],
    lead: [76, 0, 79, 0, 81, 0, 79, 76, 72, 0, 0, 76, 74, 0, 0, 0, 77, 0, 81, 0, 84, 0, 81, 77, 74, 0, 0, 77, 76, 0, 74, 0, 79, 0, 83, 0, 86, 0, 83, 79, 76, 0, 0, 73, 0, 0, 76, 0, 77, 0, 76, 0, 74, 0, 69, 0, 71, 0, 74, 0, 0, 0, 0, 0],
    leadType: "sine",
    hat: [0, 2, 3, 4, 6, 7],
  },
  // before and after the shift
  lounge: {
    speed: 168,
    bar: 8,
    chords: [[53, 64, 69, 72], [52, 62, 67, 71], [50, 65, 69, 72], [48, 64, 67, 71], [46, 65, 69, 74], [45, 64, 67, 72], [43, 65, 70, 74], [48, 64, 70, 74]],
    bass: [[0, 0], [5, 7]],
    comp: [[0, 5], [0, 3]],
    lead: [81, 0, 0, 79, 0, 0, 77, 0, 79, 0, 0, 76, 0, 0, 0, 0, 77, 0, 0, 76, 0, 0, 74, 0, 76, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 77, 0, 0, 81, 0, 79, 0, 0, 76, 0, 0, 0, 0, 74, 0, 77, 0, 79, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0],
    leadType: "triangle",
    hat: [2, 6],
  },
  // the finale, the vote, the last seconds
  tension: {
    speed: 290,
    bar: 8,
    chords: [[45, 60, 64, 69], [45, 60, 64, 69], [41, 60, 65, 69], [40, 59, 64, 68]],
    bass: [[0, 0], [1, 0], [2, 12], [3, 0], [4, 0], [5, 12], [6, 0], [7, 7]],
    comp: [[0, 3], [0, 3, 6]],
    lead: [81, 0, 80, 0, 81, 0, 0, 0, 0, 0, 0, 0, 76, 0, 79, 0, 77, 0, 76, 0, 77, 0, 0, 0, 76, 0, 0, 80, 0, 0, 83, 0],
    leadType: "triangle",
    hat: [0, 2, 4, 6],
  },
  // ghost hour: something is humming in the ventilation
  night: {
    speed: 150,
    bar: 8,
    chords: [[45, 60, 64, 69], [45, 59, 64, 68], [41, 60, 65, 69], [40, 59, 62, 68], [50, 62, 65, 69], [45, 60, 64, 69], [47, 62, 65, 68], [40, 59, 64, 68]],
    bass: [[0, 0], [6, -5]],
    comp: [[3], [2, 5]],
    lead: [76, 0, 0, 0, 77, 0, 76, 0, 71, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 74, 0, 72, 0, 68, 0, 0, 0, 0, 0, 71, 0, 74, 0, 0, 0, 77, 0, 76, 74, 76, 0, 0, 72, 0, 0, 0, 0, 74, 0, 0, 71, 0, 0, 68, 0, 71, 0, 0, 0, 0, 0, 0, 0],
    leadType: "sine",
    hat: [4],
    wobble: 22,
  },
  // please hold the line
  hold: {
    speed: 200,
    bar: 6,
    chords: [[48, 64, 67], [43, 62, 67], [45, 60, 64], [41, 60, 65], [48, 64, 67], [43, 62, 65], [48, 64, 67], [48, 64, 67]],
    bass: [[0, 0]],
    comp: [[2, 4], [2, 4]],
    lead: [79, 0, 76, 0, 79, 0, 74, 0, 71, 0, 74, 0, 72, 0, 76, 0, 81, 0, 77, 0, 81, 0, 77, 0, 79, 0, 84, 0, 79, 0, 77, 0, 74, 0, 71, 0, 72, 0, 0, 0, 76, 0, 72, 0, 0, 0, 0, 0],
    leadType: "square",
    hat: [],
    wobble: 28,
  },
};

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function note(a: BaseAudioContext, out: AudioNode, midi: number, at: number, dur: number, type: OscillatorType, vol: number, cents = 0) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = hz(midi);
  if (cents) {
    o.detune.setValueAtTime(-cents, at);
    o.detune.linearRampToValueAtTime(cents, at + dur);
  }
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.02);
}

const hiss = new WeakMap<BaseAudioContext, AudioBuffer>();
function brush(a: BaseAudioContext, out: AudioNode, at: number, vol: number, bells: boolean) {
  let buffer = hiss.get(a);
  if (!buffer) {
    buffer = a.createBuffer(1, a.sampleRate / 5, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    hiss.set(a, buffer);
  }
  const s = a.createBufferSource();
  const f = a.createBiquadFilter();
  const g = a.createGain();
  s.buffer = buffer;
  f.type = bells ? "bandpass" : "highpass";
  f.frequency.value = bells ? 5200 : 7000;
  f.Q.value = bells ? 9 : 0.7;
  g.gain.setValueAtTime(vol * (bells ? 4 : 1), at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + (bells ? 0.12 : 0.05));
  s.connect(f).connect(g).connect(out);
  s.start(at);
  s.stop(at + 0.15);
}

/** Plays one eighth of a song (separate, so that it can be rendered and measured without speakers). */
export function playStep(a: BaseAudioContext, out: AudioNode, song: Song, step: number, at: number, bells = false) {
  const eighth = 60 / song.speed;
  const length = song.chords.length * song.bar;
  const round = Math.floor(step / length);
  const pos = step % length;
  const bar = Math.floor(pos / song.bar);
  const beat = pos % song.bar;
  const [root, ...notes] = song.chords[bar];
  for (const [when, up] of song.bass) if (when === beat) note(a, out, root + up, at, eighth * 1.7, "triangle", 0.05);
  if (song.comp[bar % 2].includes(beat)) for (const n of notes) note(a, out, n, at, eighth * 1.5, "triangle", 0.011);
  if (song.hat.includes(beat)) brush(a, out, at, beat % 4 ? 0.006 : 0.009, bells);
  // two rounds with the melody, one without, so it doesn't get on your nerves
  const tone = song.lead[pos];
  if (tone && (song.wobble || round % 3 !== 2)) {
    let rest = 1;
    while (rest < 4 && song.lead[(pos + rest) % length] === 0) rest++;
    note(a, out, tone, at, eighth * (rest + 0.4), song.leadType, song.leadType === "sine" ? 0.03 : song.leadType === "square" ? 0.008 : 0.02, song.wobble);
  }
}

/* ---------------- the hold music the team has composed ---------------- */

const JINGLE_SPEED = 230;
/** Chords that go with every one of the five notes. */
const UNDER: [number, number[]][] = [[48, [64, 67]], [45, [60, 64]], [41, [60, 69]], [43, [62, 67]]];
function quack(a: BaseAudioContext, out: AudioNode, at: number, vol: number) {
  const o = a.createOscillator();
  const f = a.createBiquadFilter();
  const g = a.createGain();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(330, at);
  o.frequency.exponentialRampToValueAtTime(210, at + 0.13);
  f.type = "bandpass";
  f.frequency.setValueAtTime(1500, at);
  f.frequency.exponentialRampToValueAtTime(800, at + 0.14);
  f.Q.value = 4;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
  o.connect(f).connect(g).connect(out);
  o.start(at);
  o.stop(at + 0.2);
}
function drum(a: BaseAudioContext, out: AudioNode, at: number, vol: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.frequency.setValueAtTime(170, at);
  o.frequency.exponentialRampToValueAtTime(52, at + 0.12);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + 0.22);
}
/** One cell of the grid. */
function sound(a: BaseAudioContext, out: AudioNode, row: number, at: number, loud = 1) {
  const what = ROWS[row];
  if (what === "drum") drum(a, out, at, 0.16 * loud);
  else if (what === "duck") quack(a, out, at, 0.16 * loud);
  else note(a, out, what, at, 0.42, "triangle", 0.045 * loud);
}
export function playJingleStep(a: BaseAudioContext, out: AudioNode, j: Jingle, step: number, at: number) {
  const col = step % COLS;
  const [bass, chord] = UNDER[Math.floor(step / COLS) % UNDER.length];
  if (col === 0 || col === 5) note(a, out, bass, at, 0.4, "triangle", 0.045);
  if (col === 2 || col === 6) for (const n of chord) note(a, out, n, at, 0.3, "triangle", 0.009);
  for (let row = 0; row < ROWS.length; row++) if (hasNote(j, row * COLS + col)) sound(a, out, row, at);
}
/** What was just painted. */
export function ping(cell: number) {
  const a = isMuted() ? null : audio();
  if (a && !preview) sound(a, a.destination, Math.floor(cell / COLS), a.currentTime + 0.01, 0.8);
}
let ours: Jingle = "";
export const setOurs = (j: Jingle) => void (ours = j);
/** While composing: the grid as it is right now, instead of the background music (even when that is switched off). */
let preview: (() => Jingle) | null = null;
export const previewJingle = (f: (() => Jingle) | null) => void (preview = f);
const started: [number, number][] = [];
/** Which column can be heard right now (-1 = none). */
export function previewColumn(): number {
  if (playing !== "ours" || !out) return -1;
  const t = out.context.currentTime;
  while (started.length > 1 && started[1][0] <= t) started.shift();
  return started.length && started[0][0] <= t ? started[0][1] : -1;
}

/* ---------------- the player ---------------- */

const KEY = "bros.music";
let on = (() => {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
})();
export const musicOn = () => on;
export function toggleMusic(): boolean {
  on = !on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* private mode */
  }
  if (!on) stop();
  return on;
}

let wanted: Tune = "";
let playing: Tune = "";
let bells = false;
let out: GainNode | null = null;
let step = 0;
let nextAt = 0;
/** Browsers only allow sound after the first tap or key. */
let touched = false;
for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => (touched = true), { once: true, capture: true });

export function setTune(tune: Tune, withBells = false) {
  wanted = tune;
  bells = withBells;
}

function stop() {
  const old = out;
  if (old) {
    const t = old.context.currentTime;
    old.gain.cancelScheduledValues(t);
    old.gain.setTargetAtTime(0, t, 0.12);
    setTimeout(() => old.disconnect(), 900);
  }
  out = null;
  playing = "";
}

const speaking = () => {
  try {
    return typeof speechSynthesis !== "undefined" && speechSynthesis.speaking;
  } catch {
    return false;
  }
};

setInterval(() => {
  const tune = touched && !isMuted() && !document.hidden ? (preview ? "ours" : on ? wanted : "") : "";
  if (tune !== playing) {
    stop();
    const a = tune ? audio() : null;
    if (!a || !tune) return;
    out = a.createGain();
    const soft = a.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 3400;
    out.gain.value = 0;
    // the brushes are above the filter on purpose: they come through very softly
    out.connect(soft).connect(a.destination);
    playing = tune;
    step = 0;
    started.length = 0;
    nextAt = a.currentTime + 0.15;
  }
  if (!playing || !out) return;
  const t = out.context.currentTime;
  out.gain.setTargetAtTime(speaking() ? 0.28 : 0.85, t, 0.25);
  if (nextAt < t) nextAt = t + 0.05; // the tab was asleep
  while (nextAt < t + 0.4) {
    if (playing === "ours") {
      started.push([nextAt, step % COLS]);
      if (started.length > 32) started.shift();
      playJingleStep(out.context, out, preview?.() ?? ours, step++, nextAt);
      nextAt += 60 / JINGLE_SPEED;
      continue;
    }
    playStep(out.context, out, SONGS[playing], step++, nextAt, bells);
    nextAt += 60 / SONGS[playing].speed;
  }
}, 120);
