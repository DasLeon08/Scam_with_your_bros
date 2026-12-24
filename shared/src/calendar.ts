/**
 * What kind of day will tomorrow be? On the evenings on which nothing happens at the office, the team picks one of two
 * calendar sheets. Every kind of day has something good and a catch, so no two weeks are the same.
 */
import type { Effect } from "./evenings";
import type { Lang } from "./lang";

export type DayId = "calm" | "chaos" | "vip" | "detective" | "odd" | "long" | "half" | "sale" | "regulars" | "market" | "radio" | "ghost";
export const CALENDAR = {
  /** After these days of a week. */
  days: [1, 3],
  /** chaos: events per shift on top. vip: so many VIPs. detective: scambaiters, and what exposing one pays (times). */
  events: 3, vips: 4, baiters: 3, expose: 3,
  /** market: offers per shift. radio: words of the hour (shares of the shift). */
  offers: 8, contests: [0.08, 0.24, 0.4, 0.56, 0.72, 0.86],
};

type T = Record<Lang, string>;
export interface DayKind {
  id: DayId;
  emoji: string;
  /** {d} = the weekday. */
  name: T;
  good: T;
  bad: T;
  effect: Effect;
  /** This share of the shift more (or less). */
  longer?: number;
}
const d = (id: DayId, emoji: string, name: [string, string], good: [string, string], bad: [string, string], effect: Effect = {}, longer = 0): DayKind => ({ id, emoji, longer, name: { de: name[0], en: name[1] }, good: { de: good[0], en: good[1] }, bad: { de: bad[0], en: bad[1] }, effect });

export const DAY_KINDS: DayKind[] = [
  d("calm", "🍃", ["Ruhiger {d}", "Quiet {d}"], ["Keine Ereignisse, und alle Anrufer warten doppelt so lange", "No events, and all callers wait twice as long"], ["Deals zahlen 10 % weniger", "Deals pay 10% less"], { wait: 2, pay: 0.9 }),
  d("chaos", "🌪️", ["Chaos-{d}", "Chaos {d}"], ["Deals zahlen 25 % mehr", "Deals pay 25% more"], ["Drei Ereignisse mehr als sonst. Viel Glück", "Three more events than usual. Good luck"], { pay: 1.25 }),
  d("vip", "💎", ["VIP-{d}", "VIP {d}"], ["Vier VIPs rufen an, und VIPs zahlen doppelt", "Four VIPs call, and VIPs pay double"], ["Alle sind heute etwas vornehmer: Vertrauen zu Beginn −5", "Everybody is a bit posher today: trust at the start −5"], { trust: -5 }),
  d("detective", "🕵️", ["Detektiv-{d}", "Detective {d}"], ["Wer einen Scambaiter enttarnt, bekommt dreimal so viel", "Exposing a scambaiter pays three times as much"], ["Es rufen drei davon an. Und sie sind gut", "Three of them call. And they're good"]),
  d("odd", "🐾", ["{d} der Sonderlinge", "{d} of the Oddballs"], ["Wer eigene Spielregeln hat, ruft zuerst an, und Deals zahlen 15 % mehr", "Those with rules of their own call first, and deals pay 15% more"], ["Hoffentlich könnt ihr Katzisch", "I hope you speak Cat"], { pay: 1.15 }),
  d("long", "⏰", ["Langer {d}", "Long {d}"], ["Die Schicht dauert ein Viertel länger", "The shift is a quarter longer"], ["Die Quote ist 20 % höher", "The quota is 20% higher"], { quota: 1.2 }, 0.25),
  d("half", "🏖️", ["Halber {d}", "Half a {d}"], ["Die Quote ist 30 % kleiner", "The quota is 30% lower"], ["Die Schicht ist ein Viertel kürzer", "The shift is a quarter shorter"], { quota: 0.7 }, -0.25),
  d("sale", "🏷️", ["Ausverkaufs-{d}", "Clearance {d}"], ["Alle kommen gern: Vertrauen zu Beginn +12", "Everybody likes to call: trust at the start +12"], ["Deals zahlen 20 % weniger", "Deals pay 20% less"], { trust: 12, pay: 0.8 }),
  d("regulars", "💚", ["Stammkunden-{d}", "Regulars' {d}"], ["Wer schon einmal gekauft hat, ruft heute wieder an", "Whoever has bought from you before calls again today"], ["Dieselbe Masche zweimal? Das merken sie", "The same scheme twice? They'll notice"], { trust: 3 }),
  d("market", "🏺", ["Tausch-{d}", "Swap {d}"], ["Fast alle bieten ein Kuriosum statt Geld an", "Almost everybody offers a curiosity instead of money"], ["Wer alles nimmt, verfehlt die Quote", "Take everything and you'll miss the quota"]),
  d("radio", "📻", ["Radio-{d}", "Radio {d}"], ["Sechsmal das Wort der Stunde", "Six words of the hour"], ["Gudrun redet ununterbrochen, die Leute sind genervt: Vertrauen zu Beginn −3", "Gudrun never stops talking, and people are annoyed: trust at the start −3"], { trust: -3 }),
  d("ghost", "🕯️", ["Geister-{d}", "Ghostly {d}"], ["Wer am Schatten erkennt, wer anruft, zündet eine Kerze an. Jede Kerze: Deals zahlen 6 % mehr", "Recognise a caller by their shadow and you light a candle. Each candle: deals pay 6% more"], ["Kein Strom, keine Rufnummern. Falsch geraten pustet eine Kerze aus", "No power, no caller display. A wrong guess blows a candle out"]),
];
export const dayKind = (id: unknown): DayKind | undefined => DAY_KINDS.find((x) => x.id === id);

const WEEKDAYS: Record<Lang, string[]> = { de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"], en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] };
/** The game's weeks have five days. */
export const weekday = (day: number, lang: Lang) => WEEKDAYS[lang][(day - 1) % 5];
export const dayName = (k: DayKind, day: number, lang: Lang) => k.name[lang].replace("{d}", weekday(day, lang));

/** Two different sheets that make sense now, not the ones from last time. */
export function offerDays(o: { regulars: number; radio: boolean; events: boolean; /** They have met a few callers already. */ met?: boolean; last: DayId[] }, random: () => number): DayId[] {
  const pool = DAY_KINDS.map((x) => x.id).filter((id) => !o.last.includes(id) && (id !== "regulars" || o.regulars >= 4) && (id !== "radio" || o.radio) && (id !== "ghost" || !!o.met) && ((id !== "chaos" && id !== "calm") || o.events));
  const out: DayId[] = [];
  while (pool.length && out.length < 2) out.push(...pool.splice(Math.floor(random() * pool.length), 1));
  return out;
}
