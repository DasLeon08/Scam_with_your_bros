/**
 * The callers read their lines aloud with the browser's own speech output (no AI, no service, no files).
 * Every caller gets their own pitch and speed. Can be switched off; the choice is remembered per device.
 */
import type { Lang } from "@bros/shared";
import { isMuted } from "./sound";

const KEY = "bros.voice";

/** pitch 0–2, rate 0.1–10 (1 = normal). */
const VOICES: Record<string, { pitch: number; rate: number }> = {
  narrator: { pitch: 1, rate: 1.05 },
  gustav: { pitch: 0.55, rate: 0.85 },
  kiki: { pitch: 1.7, rate: 1.25 },
  balduin: { pitch: 0.85, rate: 0.95 },
  wilma: { pitch: 1.35, rate: 1.3 },
  lotte: { pitch: 1.25, rate: 0.82 },
  ronny: { pitch: 0.75, rate: 1.2 },
  paragraf: { pitch: 1.05, rate: 0.92 },
  zwirbel: { pitch: 0.95, rate: 0.78 },
  dezibel: { pitch: 0.7, rate: 1.35 },
  teekanne: { pitch: 1.4, rate: 0.8 },
  donner: { pitch: 0.4, rate: 1.1 },
  zisch: { pitch: 1.7, rate: 1.1 },
  rentier: { pitch: 0.75, rate: 0.85 },
  vesper: { pitch: 0.6, rate: 0.75 },
  blechbert: { pitch: 0.9, rate: 0.95 },
  buh: { pitch: 1.6, rate: 0.95 },
  kompass: { pitch: 1.1, rate: 1.25 },
  yeti: { pitch: 0.8, rate: 0.8 },
  arie: { pitch: 1.5, rate: 0.9 },
  blubb: { pitch: 1.9, rate: 1.1 },
  regina: { pitch: 1.2, rate: 0.7 },
  prudentia: { pitch: 1.35, rate: 0.72 },
  ulf: { pitch: 0.35, rate: 0.68 },
  bluemchen: { pitch: 1.05, rate: 0.75 },
  bargeld: { pitch: 0.65, rate: 0.85 },
  warteschleife: { pitch: 1.3, rate: 0.9 },
  neuling: { pitch: 1.15, rate: 1.1 },
  konfetti: { pitch: 1.9, rate: 1.2 },
  amor: { pitch: 1.25, rate: 0.85 },
  gudrun: { pitch: 1.5, rate: 1.05 },
  hotline: { pitch: 1.3, rate: 1.02 },
  rita: { pitch: 1.35, rate: 1.25 },
  minka: { pitch: 1.7, rate: 0.95 },
  ottokar: { pitch: 0.6, rate: 0.85 },
  navina: { pitch: 1.15, rate: 0.8 },
  sphinx: { pitch: 0.5, rate: 0.75 },
  gerd: { pitch: 0.9, rate: 1.05 },
  murmel: { pitch: 1.25, rate: 0.82 },
  streithahn: { pitch: 1.1, rate: 0.95 },
  hilde: { pitch: 1.3, rate: 0.95 },
  horst: { pitch: 0.65, rate: 1.05 },
  drache: { pitch: 0.9, rate: 1 },
  funk: { pitch: 1.45, rate: 0.85 },
  flamm: { pitch: 0.45, rate: 1.15 },
  pferd: { pitch: 0.9, rate: 1 },
  karl: { pitch: 1.15, rate: 0.9 },
  kalle: { pitch: 0.55, rate: 0.9 },
  krone: { pitch: 0.7, rate: 0.85 },
  kunibert: { pitch: 0.5, rate: 0.78 },
  hops: { pitch: 1.6, rate: 1.25 },
  wlan: { pitch: 1.2, rate: 1 },
  moni: { pitch: 1.25, rate: 1 },
  pit: { pitch: 0.75, rate: 1.1 },
};

let on = (() => {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
})();

const synth = (): SpeechSynthesis | null => {
  try {
    return typeof speechSynthesis === "undefined" ? null : speechSynthesis;
  } catch {
    return null;
  }
};

export const canSpeak = () => synth() !== null;
export const voiceOn = () => on && canSpeak();

export function toggleVoice(): boolean {
  on = !on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* private mode */
  }
  if (!on) synth()?.cancel();
  return on;
}

function voiceIn(s: SpeechSynthesis, lang: Lang): SpeechSynthesisVoice | null {
  const all = s.getVoices();
  if (lang === "en") return all.find((v) => v.lang === "en-GB") ?? all.find((v) => v.lang === "en-US") ?? all.find((v) => v.lang.startsWith("en")) ?? null;
  return all.find((v) => v.lang === "de-CH") ?? all.find((v) => v.lang === "de-DE") ?? all.find((v) => v.lang.startsWith("de")) ?? null;
}

/** Emojis, hashtags and stage directions (*ächz*) sound silly when read aloud. */
function speakable(text: string): string {
  return text
    .replace(/#\S+/g, "")
    .replace(/\*[^*]+\*/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[«»“”]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Reads a caller's line; a new line cuts off the old one. */
export function speak(personaId: string, text: string, lang: Lang = "de", after = false) {
  const s = synth();
  if (!s || !on || isMuted()) return;
  const words = speakable(text);
  if (!words) return;
  try {
    if (!after) s.cancel(); // after: once the one before has finished (two on one line)
    const u = new SpeechSynthesisUtterance(words);
    const v = VOICES[personaId] ?? { pitch: 1, rate: 1 };
    u.lang = lang === "en" ? "en-GB" : "de-DE";
    const voice = voiceIn(s, lang);
    if (voice) u.voice = voice;
    u.pitch = v.pitch;
    u.rate = v.rate;
    u.volume = 0.9;
    s.speak(u);
  } catch {
    /* some browsers block speech until the first click */
  }
}

export function hush() {
  synth()?.cancel();
}
