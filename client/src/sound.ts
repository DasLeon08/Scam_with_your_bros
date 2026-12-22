/** Little sound effects, made with WebAudio (no files). Muted state is remembered per device. */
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

function audio(): AudioContext | null {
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
