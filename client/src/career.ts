/**
 * What stays after a game: experience, level, unlocked hats and the album of callers.
 * Lives in localStorage (Toki syncs it). Only for looks, so nobody gains anything by cheating.
 */
import { HATS, LEVELS, levelFor, type Hat, type PlayerStats } from "@bros/shared";

const KEY = "bros.career";

interface Career {
  xp: number;
  /** Days and finales that already gave experience ("K7QX2:1:3"), the newest last. */
  paid: string[];
  /** Callers your team convinced, and how often. */
  callers: Record<string, number>;
  /** Secrets found ("gustav/helga"). */
  intel: string[];
  /** Scambaiters exposed. */
  exposed: Record<string, number>;
  finales: number;
  /** Other deeds that unlock a hat ("xmas", "mole"). */
  deeds: string[];
  hat: string;
}

const empty = (): Career => ({ xp: 0, paid: [], callers: {}, intel: [], exposed: {}, finales: 0, deeds: [], hat: "none" });
const count = (x: unknown): Record<string, number> => Object.fromEntries(Object.entries(x && typeof x === "object" ? x : {}).filter(([, n]) => typeof n === "number" && n > 0));
const texts = (x: unknown): string[] => (Array.isArray(x) ? x.filter((y) => typeof y === "string") : []);

function load(): Career {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      xp: Number.isFinite(c.xp) && c.xp > 0 ? Math.floor(c.xp) : 0,
      paid: texts(c.paid),
      callers: count(c.callers),
      intel: texts(c.intel),
      exposed: count(c.exposed),
      finales: Number.isFinite(c.finales) && c.finales > 0 ? Math.floor(c.finales) : 0,
      deeds: texts(c.deeds),
      hat: typeof c.hat === "string" ? c.hat : "none",
    };
  } catch {
    return empty();
  }
}

export const career = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(career));
  } catch {
    /* private mode: the career lasts until the tab is closed */
  }
}

export const level = () => levelFor(career.xp);
export const levelInfo = (n = level()) => LEVELS[n - 1];
/** How far it is to the next level, 0–1 (1 at the top). */
export function progress(): { share: number; next: number | null } {
  const now = levelInfo();
  const next = LEVELS[level()];
  return next ? { share: (career.xp - now.xp) / (next.xp - now.xp), next: next.xp } : { share: 1, next: null };
}

export const unlocked = (h: Hat) =>
  h.level !== undefined ? level() >= h.level : h.deed === "expose" ? Object.keys(career.exposed).length > 0 : h.deed === "finale" ? career.finales > 0 : career.deeds.includes(h.deed ?? "");

export const wornHat = () => (HATS.some((h) => h.id === career.hat && unlocked(h)) ? career.hat : "none");

export function wear(id: string): boolean {
  const h = HATS.find((x) => x.id === id);
  if (!h || !unlocked(h)) return false;
  career.hat = id;
  save();
  return true;
}

export interface Reward {
  xp: number;
  /** Set when this reward brought a new level. */
  levelUp: number | null;
  hats: Hat[];
}
let lastReward: { key: string; reward: Reward } | null = null;

/** Experience for a day or a finale (once per key; asking again returns the same reward). */
export function earn(key: string, xp: number, finaleWon = false, deeds: string[] = []): Reward {
  if (lastReward?.key === key) return lastReward.reward;
  if (career.paid.includes(key)) return { xp: 0, levelUp: null, hats: [] };
  const before = level();
  const had = new Set(HATS.filter(unlocked).map((h) => h.id));
  career.xp += xp;
  if (finaleWon) career.finales++;
  career.deeds = [...new Set([...career.deeds, ...deeds])];
  career.paid = [...career.paid, key].slice(-60);
  save();
  const reward = { xp, levelUp: level() > before ? level() : null, hats: HATS.filter((h) => unlocked(h) && !had.has(h.id)) };
  lastReward = { key, reward };
  return reward;
}

export const xpForDay = (s: PlayerStats, stars: number, mission: boolean) => s.wins * 40 + s.hacks * 15 + s.tips * 20 + s.handovers * 20 + stars * 15 + (mission ? 30 : 0);
export const XP_FINALE = { won: 300, lost: 80 };
/** The mole got away, or you voted for the right one. */
export const XP_MOLE = { escaped: 60, found: 25 };

/* ---------------- album ---------------- */

export function convinced(personaId: string) {
  career.callers[personaId] = (career.callers[personaId] ?? 0) + 1;
  save();
}
export function foundIntel(personaId: string, intelId: string) {
  const id = `${personaId}/${intelId}`;
  if (career.intel.includes(id)) return;
  career.intel.push(id);
  save();
}
/** True the very first time: that unlocks a hat. */
export function exposedBaiter(personaId: string): boolean {
  const first = !Object.keys(career.exposed).length;
  career.exposed[personaId] = (career.exposed[personaId] ?? 0) + 1;
  save();
  return first;
}
