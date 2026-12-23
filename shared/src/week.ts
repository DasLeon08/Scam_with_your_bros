/** The Bro of the week: the best shift of every day counts, from Monday to Sunday. */
import { isDate } from "./daily";
import { teamFactor } from "./rules";

export interface WeekScore {
  /** The Monday the week began with. */
  id: string;
  /** Points of all days together, and how many days were played. */
  sum: number;
  days: number;
}

const noon = (date: string) => Date.parse(`${date}T12:00:00Z`);
const plus = (date: string, days: number) => new Date(noon(date) + days * 86_400_000).toISOString().slice(0, 10);

/** "2026-12-23" (a Wednesday) → "2026-12-21" */
export const mondayOf = (date: string) => plus(date, -((new Date(noon(date)).getUTCDay() + 6) % 7));
export const weekBefore = (monday: string) => plus(monday, -7);
/** The seven dates of a week. */
export const daysOf = (monday: string) => Array.from({ length: 7 }, (_, i) => plus(monday, i));

/** Bigger teams earn more, so they are measured per size: that makes a shift alone and one with friends comparable. */
export const weekPoints = (bucks: number, team: number) => Math.max(0, Math.round(bucks / teamFactor(team)));

/** What a browser says about its week; only this week counts. */
export function cleanWeek(raw: unknown, today: string): WeekScore | null {
  const w = raw as Partial<WeekScore> | null;
  if (!w || typeof w !== "object" || !isDate(w.id) || w.id !== mondayOf(today)) return null;
  const int = (x: unknown, hi: number) => (typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(0, Math.floor(x))) : 0);
  const days = int(w.days, 7);
  return days ? { id: w.id, sum: int(w.sum, days * 50_000), days } : null;
}
