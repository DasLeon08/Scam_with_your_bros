/** Where the office is. After a finale you win, Bros Inc. moves: a new week, a new place, a rule of its own. */
import type { Lang } from "./lang";

export type BranchId = "office" | "moon" | "ship" | "volcano" | "train";

export interface Branch {
  id: BranchId;
  emoji: string;
  name: Record<Lang, string>;
  /** On the button after the finale. */
  go: Record<Lang, string>;
  /** What is different there. */
  rule: Record<Lang, string>;
}

export const BRANCHES: Record<BranchId, Branch> = {
  office: {
    id: "office",
    emoji: "🏢",
    name: { de: "Hauptbüro", en: "Main office" },
    go: { de: "Zurück ins Büro", en: "Back to the office" },
    rule: { de: "Alles wie immer. Der Kaffee ist lauwarm.", en: "Everything as usual. The coffee is lukewarm." },
  },
  moon: {
    id: "moon",
    emoji: "🚀",
    name: { de: "Filiale Mond", en: "Moon branch" },
    go: { de: "Auf den Mond", en: "To the moon" },
    rule: { de: "Schwerelos: Vertrauen steigt 25 % schneller. Aber wer zu lange schweigt, dessen Anrufer schwebt davon!", en: "Weightless: trust rises 25% faster. But stay silent for too long and your caller floats away!" },
  },
  ship: {
    id: "ship",
    emoji: "🚢",
    name: { de: "Filiale MS Bruno", en: "MS Bruno branch" },
    go: { de: "Aufs Schiff", en: "Onto the ship" },
    rule: { de: "Seegang: Kommt eine Welle, zählt jeder Satz doppelt. Im Guten wie im Schlechten!", en: "Rough sea: when a wave comes, every sentence counts double. For better or worse!" },
  },
  volcano: {
    id: "volcano",
    emoji: "🌋",
    name: { de: "Filiale Vulkan", en: "Volcano branch" },
    go: { de: "In den Vulkan", en: "Into the volcano" },
    rule: { de: "Es wird immer heisser: Je heisser, desto mehr zahlen Deals. Aber fächelt rechtzeitig, sonst bricht er aus und verbrennt eure Bro-Bucks!", en: "It gets hotter and hotter: the hotter, the more deals pay. But start fanning in time or it erupts and burns your Bro-Bucks!" },
  },
  train: {
    id: "train",
    emoji: "🚂",
    name: { de: "Filiale Nachtzug", en: "Night train branch" },
    go: { de: "In den Nachtzug", en: "Onto the night train" },
    rule: { de: "Im Tunnel verschluckt die Leitung Wörter: Nur kurze Sätze kommen ganz durch. Und an jedem Halt mögen die Leute etwas anderes.", en: "In tunnels the line swallows words: only short sentences get through whole. And at every stop people like something else." },
  },
};
export const isBranch = (x: unknown): x is BranchId => typeof x === "string" && Object.hasOwn(BRANCHES, x);

export const MOON = {
  gain: 1.25,
  /** Seconds of silence until a caller starts to float away; with the magnetic boots. */
  grace: 15,
  graceBoots: 30,
  /** Then this much trust, every so many seconds. */
  every: 4,
  loss: 2,
  /** The giant antenna: longer calls, in seconds. */
  antenna: 40,
};
export const VOLCANO = {
  /** Seconds from cold to an eruption. */
  seconds: 100,
  /** How warm a shift starts, and how warm it is after an eruption (0–1). */
  start: 0.2,
  /** One fanning takes this many seconds of heat away; with the fan. Everybody has to wait a little in between. */
  cool: 12,
  coolFan: 24,
  wait: 4,
  /** What a deal pays more right before the eruption. */
  pay: 0.5,
  /** An eruption: trust every caller loses; with the ice cream machine. */
  loss: 12,
  lossIce: 4,
  /** And this share of the quota goes up in smoke: ignoring the volcano must not pay off. */
  burn: 0.1,
};
/** 0 (cold) to 1 (about to erupt). */
export const heatAt = (eruptsAt: number, now: number) => (eruptsAt ? Math.max(0, Math.min(1, 1 - (eruptsAt - now) / (VOLCANO.seconds * 1000))) : 0);
export const SHIP = {
  /** A wave every so many seconds, and how long it lasts. */
  every: 45,
  wave: 13,
  first: 20,
  factor: 2,
  /** The parrot: extra trust for every sentence in a wave. */
  parrot: 2,
};
