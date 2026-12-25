/**
 * What stays after a game: experience, level, unlocked hats and the album of callers.
 * Lives in localStorage (Toki syncs it). Only for looks, so nobody gains anything by cheating.
 */
import { NO_LOGO, cleanLogo, POSTCARDS, PLAIN_DECOR, cleanDecor, type Decor, BadgeWatcher, HATS, badgeOf, cleanBook, dateOf, LEVELS, cleanWeek, dayBefore, isDate, isPerfect, levelFor, mondayOf, weekBefore, type Badge, type BadgeBook, type GameEvent, type Hat, type RoomState, type PlayerStats, type WeekScore } from "@bros/shared";

const KEY = "bros.career";

/** Somebody on the list of the week. */
export interface Mate extends WeekScore {
  name: string;
  color: string;
  hair: string;
  hat: string;
}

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
  /** Schemes from the workshop that were sold, with the highest price. */
  inventions: Record<string, number>;
  /** Endings of the callers' stories ("love:2"). */
  endings: string[];
  /** The shift of the day: last date, its best result, and how many days in a row. */
  daily: { date: string; best: number; stars: number; streak: number };
  /** Points of the shifts of the day: date → best result. This week and the last one. */
  week: Record<string, number>;
  /** Friends I played with, and their weeks as I last saw them. Stays on this device. */
  mates: Mate[];
  /** My best score on the hot line. */
  rush: number;
  /** The last logo I have worked on: a new room of mine starts with it. */
  logo: string;
  /** Postcards I have read (caller ids). */
  mail: string[];
  /** My taste in wallpaper: comes along into every new room. */
  decor: Decor;
  /** Gudrun's flying lesson: how high we have been (metres). */
  flight: number;
  /** Other deeds that unlock a hat ("xmas", "mole"). */
  deeds: string[];
  hat: string;
  badges: BadgeBook;
  /** The badge on the chest. */
  pin: string;
  /** Badges won since the wall was last looked at. */
  unseen: number;
}

const empty = (): Career => ({ xp: 0, rush: 0, logo: NO_LOGO, mail: [], flight: 0, decor: { ...PLAIN_DECOR }, paid: [], callers: {}, intel: [], exposed: {}, finales: 0, inventions: {}, endings: [], daily: { date: "", best: 0, stars: 0, streak: 0 }, week: {}, mates: [], deeds: [], hat: "none", badges: cleanBook(null), pin: "", unseen: 0 });
const count = (x: unknown): Record<string, number> => Object.fromEntries(Object.entries(x && typeof x === "object" ? x : {}).filter(([, n]) => typeof n === "number" && n > 0));
const texts = (x: unknown): string[] => (Array.isArray(x) ? x.filter((y) => typeof y === "string") : []);

function load(): Career {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      xp: Number.isFinite(c.xp) && c.xp > 0 ? Math.floor(c.xp) : 0,
      rush: Number.isFinite(c.rush) && c.rush > 0 ? Math.floor(c.rush) : 0,
      logo: cleanLogo(c.logo),
      mail: texts(c.mail),
      decor: cleanDecor(c.decor),
      flight: Number.isFinite(c.flight) && c.flight > 0 ? Math.floor(c.flight) : 0,
      paid: texts(c.paid),
      callers: count(c.callers),
      intel: texts(c.intel),
      exposed: count(c.exposed),
      finales: Number.isFinite(c.finales) && c.finales > 0 ? Math.floor(c.finales) : 0,
      inventions: count(c.inventions),
      endings: texts(c.endings),
      daily: isDate(c.daily?.date) ? { date: c.daily.date, best: Number(c.daily.best) || 0, stars: Number(c.daily.stars) || 0, streak: Number(c.daily.streak) || 1 } : empty().daily,
      week: Object.fromEntries(Object.entries(count(c.week)).filter(([d]) => isDate(d))),
      mates: (Array.isArray(c.mates) ? c.mates : []).filter((m: Partial<Mate> | null) => m && typeof m.name === "string" && isDate(m.id) && Number(m.sum) >= 0 && Number(m.days) >= 0).map((m: Mate) => ({ id: m.id, sum: Number(m.sum), days: Number(m.days), name: m.name.slice(0, 16), color: String(m.color), hair: String(m.hair), hat: String(m.hat) })),
      deeds: texts(c.deeds),
      hat: typeof c.hat === "string" ? c.hat : "none",
      // whoever played before there were badges: the callers in the album count
      badges: c.badges ? cleanBook(c.badges) : cleanBook({ tally: { wins: Object.values(count(c.callers)).reduce((a, n) => a + n, 0) } }),
      pin: typeof c.pin === "string" ? c.pin : "",
      unseen: Number(c.unseen) || 0,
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

const deed = (id: string): boolean => {
  if (career.deeds.includes(id)) return false;
  career.deeds.push(id);
  return true;
};

/** A scheme from the workshop was sold. True if that unlocked the hat for inventors. */
export function invented(id: string, amount: number): boolean {
  career.inventions[id] = Math.max(career.inventions[id] ?? 0, amount);
  // keep the album small: the perfect ones and the 40 best
  const all = Object.entries(career.inventions).sort((a, b) => Number(isPerfect(b[0])) - Number(isPerfect(a[0])) || b[1] - a[1]);
  career.inventions = Object.fromEntries(all.slice(0, 120));
  const first = isPerfect(id) && deed("invent");
  save();
  return first;
}

/** The shift of the day is over. record: better than an earlier try today; hat: three days in a row for the first time. */
export function dailyDone(date: string, bucks: number, stars: number): { record: boolean; hat: boolean } {
  const d = career.daily;
  const again = d.date === date;
  const record = again && bucks > d.best;
  career.daily = { date, best: again ? Math.max(d.best, bucks) : bucks, stars: again ? Math.max(d.stars, stars) : stars, streak: again ? d.streak : d.date === dayBefore(date) ? d.streak + 1 : 1 };
  const hat = career.daily.streak >= 3 && deed("streak");
  save();
  return { record, hat };
}

/* ---------------- the Bro of the week ---------------- */

/** My points in the week that began on this Monday. */
export function weekScore(monday: string): WeekScore | null {
  const days = Object.entries(career.week).filter(([d]) => mondayOf(d) === monday);
  return days.length ? { id: monday, sum: days.reduce((n, [, x]) => n + x, 0), days: days.length } : null;
}
/** A shift of the day counts for the week if it was the best one of its day. */
export function weekAdd(date: string, points: number) {
  if (points <= 0) return;
  const from = weekBefore(mondayOf(date));
  career.week = Object.fromEntries(Object.entries({ ...career.week, [date]: Math.max(career.week[date] ?? 0, points) }).filter(([d]) => d >= from));
  save();
}
/** Remembers what the others in the room have reached this week. */
export function meetMates(list: Mate[], today: string) {
  const old = weekBefore(mondayOf(today));
  const next = [...career.mates];
  for (const m of list) {
    if (!cleanWeek(m, today)) continue;
    const i = next.findIndex((x) => x.id === m.id && x.name.toLowerCase() === m.name.toLowerCase());
    if (i < 0) next.push(m);
    else if (next[i].sum <= m.sum) next[i] = m;
  }
  const kept = next.filter((m) => m.id >= old).slice(-40);
  if (JSON.stringify(kept) === JSON.stringify(career.mates)) return;
  career.mates = kept;
  save();
}

/** Days in a row, as long as the row can still go on today. */
export const streak = (today: string) => (career.daily.date === today || career.daily.date === dayBefore(today) ? career.daily.streak : 0);

/** The credits told how the stories ended. */
export function storiesEnded(list: { id: string; level: number }[]) {
  const before = career.endings.length;
  career.endings = [...new Set([...career.endings, ...list.map((s) => `${s.id}:${s.level}`)])];
  if (career.endings.length !== before) save();
}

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
/** The boss: for the shift, and per order carried out. The employee of the day gets something, too. */
export const XP_CHIEF = { shift: 40, order: 20, best: 25 };
export const XP_DAILY = 50;
/** The mole got away, or you voted for the right one. */
/** Role swap: for playing, per point, and for winning. */
export const xpForSwap = (points: number, won: boolean) => 40 + points * 6 + (won ? 40 : 0);
export const xpForPost = (hearts: number, extras: number, most: boolean) => 30 + hearts * 10 + extras * 5 + (most ? 30 : 0);
export const xpForRepair = (won: number, rounds: number) => 15 * rounds + 25 * won + (won === rounds ? 40 : 0);
export const xpForFlight = (metres: number, letters: number) => 15 + Math.min(80, Math.round(metres / 4)) + letters * 2;
export const xpForSong = (share: number) => 15 + Math.round(share * 0.7);
export const xpForRush = (score: number) => 10 + Math.min(70, Math.round(Math.sqrt(score) / 1.6));
/** True: a personal best. */
export function rushed(score: number) {
  if (score <= career.rush) return false;
  career.rush = score;
  save();
  return true;
}
export const xpForEscape = (won: boolean, seconds: number, hints: number) => (won ? 70 + Math.max(0, Math.round((400 - seconds) / 8)) - Math.min(30, hints * 5) : 25);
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

/** Everybody I have convinced (or exposed) writes to me once. */
export const myMail = () => POSTCARDS.filter((c) => career.callers[c.id] || career.exposed[c.id]).map((c) => c.id);
export const newMail = () => myMail().filter((id) => !career.mail.includes(id));
export function readMail(id: string) {
  if (career.mail.includes(id)) return;
  career.mail.push(id);
  save();
}
export function keepLogo(logo: string) {
  career.logo = logo;
  save();
}
export function decorate(change: Partial<Decor>) {
  career.decor = cleanDecor(change, career.decor);
  save();
}
/** Back on the ground. True if it was higher than ever. */
export function flew(metres: number): boolean {
  if (metres <= career.flight) return false;
  career.flight = metres;
  save();
  return true;
}

/* ---------------- badges ---------------- */

const watcher = new BadgeWatcher(career.badges, () => dateOf(Date.now()));
const keep = (won: Badge[], changed: boolean): Badge[] => {
  career.unseen += won.length;
  if (won.length || changed) save();
  return won;
};
/** Which badges does this state (or event) bring? */
export function watchState(s: RoomState, me: string): Badge[] {
  const before = JSON.stringify(career.badges);
  const won = watcher.state(s, me, new Date().getHours());
  return keep(won, before !== JSON.stringify(career.badges));
}
export const watchEvent = (e: GameEvent, me: string): Badge[] => (e.kind === "horn" || e.kind === "poke" || e.kind === "curio" ? keep(watcher.event(e, me), true) : []);
export const watchNothing = () => watcher.reset();
export const wornPin = () => (career.badges.won[career.pin] ? career.pin : "");
/** Puts a badge on, or takes it off again. */
export function pin(id: string): boolean {
  if (!badgeOf(id) || !career.badges.won[id]) return false;
  career.pin = career.pin === id ? "" : id;
  save();
  return true;
}
export function wallSeen() {
  if (!career.unseen) return;
  career.unseen = 0;
  save();
}
