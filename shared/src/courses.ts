/**
 * Training courses: after every shift the team picks one of three. They are free, last until the end of the game,
 * and every one has a catch. That way no two games play the same.
 */
import type { Lang } from "./lang";

export type CourseId =
  | "sweet" | "speed" | "coldcall" | "greedy" | "mime" | "zen" | "nerd" | "joker"
  | "rush" | "insurance" | "vipclub" | "nightowl" | "detective" | "rhetoric" | "patience" | "sprint";

export interface Course {
  id: CourseId;
  emoji: string;
  name: Record<Lang, string>;
  good: Record<Lang, string>;
  catch: Record<Lang, string>;
}

/** All the numbers in one place. */
export const COURSE = {
  offer: 3,
  sweet: 4, sweetRude: 6,
  speedSeconds: 60, speedPay: 1.3, speedLess: 30,
  coldcall: 10,
  greedyPay: 1.2, greedyTrust: 6,
  mimeHold: 3,
  zenTrust: 12, zenPay: 0.95,
  nerd: 6, nerdLess: 4,
  joker: 5,
  rushSeconds: 30, rush: 3, rushDown: 2,
  insurance: 60, insurancePay: 0.9,
  vipTrust: 4,
  nightSeconds: 45, nightQuota: 1.05,
  expose: 150,
  rhetoric: 2, rhetoricMiss: 1,
  patience: 2, patienceSpawn: 1.2,
  sprintSeconds: 60, sprintPay: 1.5, sprintSlow: 0.75,
} as const;
const C = COURSE;
const pct = (factor: number) => Math.round(Math.abs(factor - 1) * 100);

export const COURSES: Course[] = [
  { id: "sweet", emoji: "🍯", name: { de: "Süssholz raspeln", en: "Sweet Talk" }, good: { de: `Komplimente, die ankommen: +${C.sweet} Vertrauen`, en: `Compliments that land: +${C.sweet} trust` }, catch: { de: `Frechheiten kosten ${C.sweetRude} extra`, en: `Being rude costs ${C.sweetRude} more` } },
  { id: "speed", emoji: "⏱️", name: { de: "Schnellsprecher", en: "Fast Talker" }, good: { de: `Deals in unter ${C.speedSeconds} Sekunden zahlen ${pct(C.speedPay)} % mehr`, en: `Deals in under ${C.speedSeconds} seconds pay ${pct(C.speedPay)}% more` }, catch: { de: `Gespräche dauern ${C.speedLess} Sekunden weniger lang`, en: `Calls are ${C.speedLess} seconds shorter` } },
  { id: "coldcall", emoji: "🧊", name: { de: "Kaltstart", en: "Cold Start" }, good: { de: `Jeder Anruf beginnt mit +${C.coldcall} Vertrauen`, en: `Every call starts with +${C.coldcall} trust` }, catch: { de: "Der erste schlechte Satz zählt doppelt", en: "The first bad sentence counts double" } },
  { id: "greedy", emoji: "💎", name: { de: "Luxus-Verkauf", en: "Luxury Sales" }, good: { de: `Deals zahlen ${pct(C.greedyPay)} % mehr`, en: `Deals pay ${pct(C.greedyPay)}% more` }, catch: { de: `Anrufer beginnen mit ${C.greedyTrust} Vertrauen weniger`, en: `Callers start with ${C.greedyTrust} trust less` } },
  { id: "mime", emoji: "🎭", name: { de: "Stimmtraining", en: "Voice Training" }, good: { de: "Beim Weiterverbinden passt jede Rolle mindestens ein bisschen", en: "When you put a call through, no role is ever wrong" }, catch: { de: `Die Warteschleife kostet ${C.mimeHold} Vertrauen`, en: `Being on hold costs ${C.mimeHold} trust` } },
  { id: "zen", emoji: "🧘", name: { de: "Atemkurs", en: "Breathing Class" }, good: { de: "Einmal pro Gespräch: Statt aufzulegen, atmet der Anrufer durch", en: "Once per call: instead of hanging up, the caller takes a deep breath" }, catch: { de: `Deals zahlen ${pct(C.zenPay)} % weniger`, en: `Deals pay ${pct(C.zenPay)}% less` } },
  { id: "nerd", emoji: "🤓", name: { de: "Hacker-Kurs", en: "Hacking Class" }, good: { de: `Gehackte Infos bringen +${C.nerd} Vertrauen extra`, en: `Hacked info brings +${C.nerd} extra trust` }, catch: { de: `${C.nerdLess} Sekunden weniger Zeit beim Hacken`, en: `${C.nerdLess} seconds less for hacking` } },
  { id: "joker", emoji: "🤡", name: { de: "Clown-Seminar", en: "Clown Seminar" }, good: { de: `Witze, die ankommen: +${C.joker} Vertrauen`, en: `Jokes that land: +${C.joker} trust` }, catch: { de: `Witze, die nicht ankommen: −${C.joker}`, en: `Jokes that don't land: −${C.joker}` } },
  { id: "rush", emoji: "🔥", name: { de: "Siegesrausch", en: "On a Roll" }, good: { de: `Nach jedem Deal: ${C.rushSeconds} Sekunden lang +${C.rush} pro Satz, für alle`, en: `After every deal: +${C.rush} per sentence for ${C.rushSeconds} seconds, for everyone` }, catch: { de: `Nach jedem Auflegen genauso lang −${C.rushDown}`, en: `After every hang-up −${C.rushDown} for just as long` } },
  { id: "insurance", emoji: "🛟", name: { de: "Auflege-Versicherung", en: "Hang-up Insurance" }, good: { de: `Legt jemand auf, gibt es ${C.insurance} Bro-Bucks Trostgeld`, en: `When somebody hangs up you get ${C.insurance} Bro-Bucks` }, catch: { de: `Deals zahlen ${pct(C.insurancePay)} % weniger`, en: `Deals pay ${pct(C.insurancePay)}% less` } },
  { id: "vipclub", emoji: "👑", name: { de: "VIP-Club", en: "VIP Club" }, good: { de: "Zwei VIPs pro Schicht statt einem", en: "Two VIPs per shift instead of one" }, catch: { de: `VIPs sind noch heikler (−${C.vipTrust})`, en: `VIPs are even harder to please (−${C.vipTrust})` } },
  { id: "nightowl", emoji: "🦉", name: { de: "Nachteule", en: "Night Owl" }, good: { de: `Die Schicht dauert ${C.nightSeconds} Sekunden länger`, en: `The shift is ${C.nightSeconds} seconds longer` }, catch: { de: `Die Quote ist ${pct(C.nightQuota)} % höher`, en: `The quota is ${pct(C.nightQuota)}% higher` } },
  { id: "detective", emoji: "🔎", name: { de: "Detektivkurs", en: "Detective Class" }, good: { de: `Scambaiter tragen ein Schild, und Enttarnen zahlt ${C.expose} statt 50`, en: `Scambaiters wear a label, and exposing one pays ${C.expose} instead of 50` }, catch: { de: "Dafür kommen zwei pro Schicht", en: "But two of them call per shift" } },
  { id: "rhetoric", emoji: "🎤", name: { de: "Rhetorik", en: "Rhetoric" }, good: { de: "Das Motto des Tages bringt doppelt so viel", en: "The motto of the day brings twice as much" }, catch: { de: `Sätze ohne Motto kosten ${C.rhetoricMiss} Vertrauen`, en: `Sentences without the motto cost ${C.rhetoricMiss} trust` } },
  { id: "patience", emoji: "🎶", name: { de: "Bessere Wartemusik", en: "Better Hold Music" }, good: { de: "Wer klingelt, wartet doppelt so lange", en: "Whoever is ringing waits twice as long" }, catch: { de: "Es klingelt etwas seltener", en: "The phone rings a little less often" } },
  { id: "sprint", emoji: "🏁", name: { de: "Schlussspurt", en: "Final Sprint" }, good: { de: `In der letzten Minute zahlen Deals ${pct(C.sprintPay)} % mehr`, en: `Deals in the last minute pay ${pct(C.sprintPay)}% more` }, catch: { de: `In der ersten Minute ${pct(C.sprintSlow)} % weniger`, en: `${pct(C.sprintSlow)}% less in the first minute` } },
];
export const isCourse = (x: unknown): x is CourseId => COURSES.some((c) => c.id === x);
export const courseOf = (id: CourseId) => COURSES.find((c) => c.id === id)!;

/** Three (or what is left) that the team doesn't have yet. */
export function offerCourses(have: readonly CourseId[], random: () => number): CourseId[] {
  const pool = COURSES.map((c) => c.id).filter((id) => !have.includes(id));
  const out: CourseId[] = [];
  while (pool.length && out.length < COURSE.offer) out.push(...pool.splice(Math.floor(random() * pool.length), 1));
  return out;
}
