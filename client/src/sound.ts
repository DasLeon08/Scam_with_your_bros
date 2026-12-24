/** Little sound effects and the soundboard, made with WebAudio (no files). Muted state is remembered per device. */
import type { HornId } from "@bros/shared";

const KEY = "bros.muted";
let ctx: AudioContext | null = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
})();

export const isMuted = () => muted;

export function toggleMute(): boolean {
  muted = !muted;
  try {
    localStorage.setItem(KEY, muted ? "1" : "0");
  } catch {
    /* private mode */
  }
  return muted;
}

export function audio(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "square", vol = 0.06, slideTo?: number) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** A burst of noise through a filter: claps, drums, cymbals. */
function noise(start: number, dur: number, freq: number, vol: number, q = 1) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const buffer = a.createBuffer(1, Math.max(1, Math.ceil(a.sampleRate * dur)), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource();
  const f = a.createBiquadFilter();
  const g = a.createGain();
  s.buffer = buffer;
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(a.destination);
  s.start(t);
}

/** The soundboard. */
export const horns: Record<HornId, () => void> = {
  airhorn() {
    for (const [at, dur] of [[0, 0.16], [0.2, 0.16], [0.4, 0.7]]) for (const f of [466, 588, 698]) tone(f, at, dur, "sawtooth", 0.035, f * 0.97);
  },
  applause() {
    for (let i = 0; i < 46; i++) noise(Math.random() * 1.7, 0.05, 1100 + Math.random() * 1400, 0.12 * (1 - i / 90), 1.4);
  },
  drums() {
    for (let i = 0; i < 26; i++) noise(i * 0.045, 0.05, 240, 0.12 + i * 0.008, 0.8);
    tone(150, 1.25, 0.3, "sine", 0.16, 55);
    noise(1.25, 0.7, 6500, 0.12, 0.6);
  },
  duck() {
    for (const at of [0, 0.26]) {
      tone(620, at, 0.17, "sawtooth", 0.05, 360);
      tone(930, at, 0.13, "square", 0.018, 560);
    }
  },
  drama() {
    for (const [at, f, dur] of [[0, 196, 0.3], [0.38, 185, 0.3], [0.76, 131, 1.3]]) for (const m of [1, 1.5, 2.4]) tone(f * m, at, dur, "sawtooth", 0.034);
  },
  violin() {
    for (const [at, f, dur] of [[0, 659, 0.42], [0.42, 622, 0.42], [0.84, 587, 0.42], [1.26, 554, 1]]) {
      tone(f, at, dur, "sawtooth", 0.026, f * 0.985);
      tone(f * 1.006, at, dur, "triangle", 0.03, f * 0.98);
    }
  },
};

export const sfx = {
  ring() {
    for (let i = 0; i < 2; i++) {
      tone(880, i * 0.22, 0.09, "square", 0.04);
      tone(1100, i * 0.22 + 0.1, 0.09, "square", 0.04);
    }
  },
  send() {
    tone(520, 0, 0.06, "triangle", 0.05, 760);
  },
  up() {
    tone(660, 0, 0.08, "triangle", 0.05);
    tone(990, 0.07, 0.1, "triangle", 0.05);
  },
  down() {
    tone(300, 0, 0.16, "sawtooth", 0.035, 180);
  },
  cash() {
    [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.14, "square", 0.045));
  },
  hangup() {
    tone(480, 0, 0.12, "square", 0.04);
    tone(360, 0.14, 0.2, "square", 0.04);
  },
  /** An old camera. */
  shutter() {
    noise(0, 0.03, 4200, 0.2, 1.2);
    noise(0.07, 0.05, 2300, 0.16, 1);
    tone(1700, 0.16, 0.5, "sine", 0.012, 2600);
  },
  /** The two tones of a phone key (10 = star, 11 = hash). */
  key(k: number) {
    const at = k === 0 ? 10 : k === 10 ? 9 : k === 11 ? 11 : k - 1;
    tone([697, 770, 852, 941][Math.floor(at / 3)], 0, 0.13, "sine", 0.05);
    tone([1209, 1336, 1477][at % 3], 0, 0.13, "sine", 0.04);
  },
  /** "Beep", says the answering machine. */
  beep() {
    tone(880, 0, 0.28, "sine", 0.05);
  },
  /** Two hands meet. */
  clap() {
    noise(0, 0.09, 1800, 0.22, 0.8);
    noise(0.03, 0.16, 900, 0.14, 0.7);
    tone(1047, 0.12, 0.16, "triangle", 0.04, 1568);
  },
  /** The jingle of Radio Coo: two coos and a ping. */
  jingle() {
    tone(420, 0, 0.16, "sine", 0.05, 330);
    tone(420, 0.2, 0.22, "sine", 0.05, 300);
    [784, 1047].forEach((f, i) => tone(f, 0.5 + i * 0.09, 0.14, "triangle", 0.04));
  },
  /** A new badge: a small fanfare. */
  badge() {
    [523, 523, 659, 784].forEach((f, i) => tone(f, [0, 0.11, 0.22, 0.38][i], i === 3 ? 0.4 : 0.1, "triangle", 0.06));
    tone(1568, 0.5, 0.3, "sine", 0.03, 2093);
  },
  /** Whistles and pops at different heights. */
  fireworks() {
    [0, 0.5, 0.9, 1.5, 2.1, 2.5, 3.2].forEach((at, i) => {
      tone(500 + i * 60, at, 0.32, "sine", 0.035, 1500 + i * 80);
      tone(160 - i * 8, at + 0.34, 0.22, "sawtooth", 0.05, 50);
    });
  },
  intel() {
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.06, 0.1, "triangle", 0.05));
  },
  /** A wave rolls in. */
  wave() {
    noise(0, 1.5, 420, 0.1, 0.5);
    noise(0.5, 1.6, 900, 0.06, 0.5);
  },
  /** Somebody fans some air. */
  fan() {
    noise(0, 0.28, 1400, 0.05, 0.6);
    noise(0.22, 0.3, 1100, 0.05, 0.6);
  },
  /** The night train: a whistle and a rumble at the tunnel, a gong at the station. */
  train(tunnel: boolean) {
    if (!tunnel) return [659, 523, 392].forEach((f, i) => tone(f, i * 0.2, 0.5, "sine", 0.05));
    tone(740, 0, 0.5, "triangle", 0.035);
    tone(622, 0, 0.5, "triangle", 0.035);
    noise(0.3, 1.6, 180, 0.12, 0.6);
  },
  /** The volcano goes off. */
  erupt() {
    noise(0, 1.6, 180, 0.22, 0.4);
    noise(0.1, 1.2, 600, 0.09, 0.5);
    tone(70, 0, 0.9, "sawtooth", 0.06, 34);
  },
  /** A mistake in a minigame. */
  oops() {
    tone(210, 0, 0.13, "square", 0.035, 140);
  },
  /** One wing beat, a letter, and a balcony on the head. */
  flap() {
    noise(0, 0.07, 620, 0.13, 0.9);
    noise(0.05, 0.05, 380, 0.07, 0.8);
  },
  letter() {
    tone(1175, 0, 0.07, "triangle", 0.05);
    tone(1568, 0.07, 0.12, "triangle", 0.05);
  },
  bonk() {
    tone(190, 0, 0.16, "sine", 0.12, 80);
    tone(720, 0.05, 0.2, "sine", 0.04, 420);
  },
  /** A very content cat. */
  purr() {
    for (let i = 0; i < 5; i++) noise(i * 0.045, 0.035, 95, 0.3, 1.2);
  },
  poke() {
    tone(420, 0, 0.09, "sine", 0.06, 780);
  },
  tap() {
    tone(1200, 0, 0.03, "square", 0.025);
  },
  whisper() {
    tone(1320, 0, 0.07, "sine", 0.05);
    tone(1760, 0.09, 0.1, "sine", 0.04);
  },
  alarm() {
    for (let i = 0; i < 3; i++) tone(620, i * 0.18, 0.12, "sawtooth", 0.035, 420);
  },
};
