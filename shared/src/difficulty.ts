/** How hard the callers make it. The host chooses in the lobby; the shift of the day is always "normal". */
import type { Lang } from "./lang";

export type Difficulty = "easy" | "normal" | "chaos";
export interface DifficultyRules {
  emoji: string;
  name: Record<Lang, string>;
  hint: Record<Lang, string>;
  /** The quota times this. */
  quota: number;
  /** Trust at the start of every call, more or less. */
  trust: number;
  /** What a bad sentence costs, times this. */
  bad: number;
  /** Seconds more or less for every call. */
  seconds: number;
  /** Office events more or less per shift. */
  events: number;
  /** What a deal pays, times this. */
  pay: number;
}
export const DIFFICULTY: Record<Difficulty, DifficultyRules> = {
  easy: { emoji: "🛋️", name: { de: "Gemütlich", en: "Cosy" }, hint: { de: "Kleinere Quote, geduldigere Anrufer", en: "Smaller quota, more patient callers" }, quota: 0.7, trust: 8, bad: 0.7, seconds: 30, events: -1, pay: 1 },
  normal: { emoji: "🎯", name: { de: "Normal", en: "Normal" }, hint: { de: "So, wie Chef Bruno es mag", en: "The way Boss Bruno likes it" }, quota: 1, trust: 0, bad: 1, seconds: 0, events: 0, pay: 1 },
  chaos: { emoji: "🌪️", name: { de: "Chaos", en: "Chaos" }, hint: { de: "Mehr Quote, mehr Ärger, Deals +15 %", en: "More quota, more trouble, deals +15%" }, quota: 1.3, trust: -5, bad: 1.25, seconds: -15, events: 3, pay: 1.15 },
};
export const DIFFICULTIES = Object.keys(DIFFICULTY) as Difficulty[];
export const isDifficulty = (x: unknown): x is Difficulty => typeof x === "string" && Object.hasOwn(DIFFICULTY, x);
