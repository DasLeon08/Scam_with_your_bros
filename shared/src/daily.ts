/** The shift of the day: the same callers, schemes, task and events for everyone, decided by the date alone. */
import { MISSIONS, PERSONAS, SCHEMES, type MissionDef } from "./content";
import { MOTTOS, type Motto } from "./mottos";
import type { HappeningId } from "./protocol";
import { HAPPENINGS } from "./rules";

export const DAILY = { seconds: 240, callers: 45 };

export interface DailyPlan {
  /** "2026-12-22" */
  date: string;
  /** Who calls, in this order. */
  callers: string[];
  /** This caller (counted from 0) is a VIP. */
  vip: number;
  schemes: string[];
  mission: MissionDef["id"];
  motto: Motto["id"];
  /** Picks the word or the key of the motto (0–1), in whatever language the room speaks. */
  mottoPick: number;
  /** at: share of the shift (0–1). */
  events: { at: number; id: HappeningId }[];
}

const format = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" });
/** The date that counts; it changes for everyone at the same moment. */
export const dateOf = (ms: number) => format.format(ms);
export const isDate = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
/** "2026-12-22" → "22.12." */
export const shortDate = (date: string) => `${Number(date.slice(8))}.${Number(date.slice(5, 7))}.`;
export const dayBefore = (date: string) => new Date(Date.parse(`${date}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

/** Random numbers that only depend on the text. */
function randomFrom(text: string): () => number {
  let a = 2166136261;
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailyPlan(date: string): DailyPlan {
  const random = randomFrom(`bros ${date}`);
  const shuffle = <T,>(xs: T[]): T[] => {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const regulars = PERSONAS.filter((p) => !p.baiter && !p.season).map((p) => p.id);
  const callers: string[] = [];
  while (callers.length < DAILY.callers) {
    const round = shuffle(regulars);
    // nobody calls twice in a row
    if (callers.length && round[0] === callers.at(-1)) round.push(round.shift()!);
    callers.push(...round);
  }
  callers.splice(3 + Math.floor(random() * 3), 0, shuffle(PERSONAS.filter((p) => p.baiter).map((p) => p.id))[0]);
  let vip = 1 + Math.floor(random() * 5);
  while (PERSONAS.find((p) => p.id === callers[vip])!.baiter) vip++;
  const events = shuffle(Object.keys(HAPPENINGS) as HappeningId[]).slice(0, 2);
  const plan = {
    date,
    callers: callers.slice(0, DAILY.callers),
    vip,
    schemes: [...SCHEMES.filter((s) => !s.shop && !s.season).map((s) => s.id), ...shuffle(SCHEMES.filter((s) => s.shop).map((s) => s.id)).slice(0, 2)],
    mission: shuffle(MISSIONS.filter((m) => !m.team && m.id !== "vip").map((m) => m.id))[0],
    events: events.map((id, i) => ({ at: 0.25 + i * 0.35 + random() * 0.15, id })),
  };
  // last, so that everything above stays the same for a date
  return { ...plan, motto: MOTTOS[Math.floor(random() * MOTTOS.length)].id, mottoPick: random() };
}
