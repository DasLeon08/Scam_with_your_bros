/**
 * A game to go on with later. The server hands it to every player at the end of a day, the browser keeps it,
 * and the host brings it back. It comes from outside, so nothing in it is believed without a look.
 */
import { isBranch, type BranchId } from "./branches";
import { normalizeCode } from "./codes";
import { PERSONAS, SCHEMES, SHOP } from "./content";
import { isLang, type Lang } from "./lang";
import { COURSE, isCourse, type CourseId } from "./courses";
import { curioOf, type Owned } from "./curios";
import { eveningOf } from "./evenings";
import { cleanDuel, type Duel } from "./rival";
import { cleanLogo } from "./logo";
import { cleanCut, type SpotCut } from "./spot";
import { cleanDecor, type Decor } from "./decor";
import { cleanJingle } from "./jingle";
import { HUNT, ROOMS, clueOf, left as roomsLeft, roomOf } from "./treasure";
import { EGG, noStyles, petKind, petName, type Pet, type Styles } from "./pets";
import { PROJECT, PROJECTS, projectOf, type Built, type ProjectId } from "./projects";
import { PAIRS } from "./pairs";
import { talentOf, type TalentId } from "./paul";
import { isDifficulty, type Difficulty } from "./difficulty";
import type { BestLine, PlayerStats } from "./protocol";
import { FINALE, RULES } from "./rules";
import { sanitizeName, sanitizeText } from "./safety";
import { STORIES } from "./stories";
import { isCustom } from "./workshop";

/** A piece of news: which story, which step, which answer. */
export type NewsRef = [story: string, step: number, choice: number];

export interface SaveGame {
  v: 1;
  code: string;
  at: number;
  lang: Lang;
  daySeconds: number;
  mole: boolean;
  game: number;
  /** The last finished day. */
  day: number;
  wallet: number;
  owned: string[];
  history: { day: number; stars: number; bucks: number; quota: number }[];
  known: Record<string, { mood: "happy" | "angry"; sold: string[] }>;
  stories: Record<string, { step: number; points: number; day: number }>;
  news: NewsRef[];
  /** How many finales are behind you, and where the office is. */
  weeks: number;
  branch: BranchId;
  difficulty: Difficulty;
  courses: CourseId[];
  courseOffer: CourseId[];
  /** Things in the cabinet. */
  cabinet: Owned[];
  /** The last week in which Rita has complained. */
  rita: number;
  /** The building site: what is being built, and how far everything is. */
  project: ProjectId | "";
  built: Built;
  /** The egg (how many warm shifts; -1 = none), the week it came, how the team has played since, and the animals. */
  egg: number;
  eggWeek: number;
  styles: Styles;
  pets: Pet[];
  /** The treasure hunt, as far as it is. */
  hunt: Hunt | null;
  /** Wallpaper, floor, view, garland. */
  decor?: Decor;
  /** The hold music (see jingle.ts). */
  jingle: string;
  /** What Paul has learned. */
  paul: TalentId[];
  /** Evenings that have already happened. */
  evenings: string[];
  /** The race against the competition (see rival.ts). */
  duel?: Duel;
  /** The company logo. */
  logo?: string;
  /** The commercial for the next shift. */
  spot?: SpotCut | null;
  best: BestLine | null;
  /** Everybody's numbers so far, by name. */
  totals: { name: string; stats: PlayerStats }[];
}

export const MAX_SAVE_BYTES = 16_000;

const int = (x: unknown, lo: number, hi: number, or = lo) => (typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.floor(x))) : or);
const list = (x: unknown, max: number): unknown[] => (Array.isArray(x) ? x.slice(0, max) : []);
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const STATS: (keyof PlayerStats)[] = ["calls", "wins", "bucks", "hacks", "hangups", "baited", "tips", "handovers"];

export interface Hunt {
  room: string;
  clues: string[];
  /** How many pieces of the map have turned up. */
  found: number;
  marks: Record<string, "x" | "?">;
  holes: string[];
  won: number;
  week: number;
}
function cleanHunt(raw: unknown): Hunt | null {
  const h = obj(raw);
  const clues = list(h.clues, HUNT.clues).filter((c): c is string => !!clueOf(c));
  const rooms = roomsLeft(clues);
  if (clues.length !== HUNT.clues || rooms.length !== 1 || rooms[0].id !== h.room) return null;
  const marks = obj(h.marks);
  return { room: rooms[0].id, clues, found: int(h.found, 0, HUNT.clues), marks: Object.fromEntries(ROOMS.flatMap((x) => (marks[x.id] === "x" || marks[x.id] === "?" ? [[x.id, marks[x.id] as "x" | "?"]] : []))), holes: [...new Set(list(h.holes, ROOMS.length).filter((x): x is string => !!roomOf(x) && x !== rooms[0].id))], won: int(h.won, 0, 99_999), week: int(h.week, 0, 9999) };
}

/** Takes over what makes sense; null if it is no save at all. */
export function cleanSave(raw: unknown): SaveGame | null {
  const s = obj(raw);
  const code = normalizeCode(s.code);
  const day = int(s.day, 0, 9999);
  if (s.v !== 1 || !code || day < 1) return null;
  const isScheme = (id: unknown): id is string => typeof id === "string" && (SCHEMES.some((x) => x.id === id) || isCustom(id));
  const best = obj(s.best);
  const lang = isLang(s.lang) ? s.lang : "de";
  return {
    v: 1,
    code,
    at: int(s.at, 0, 9e15),
    lang,
    daySeconds: (RULES.dayOptions as readonly number[]).includes(s.daySeconds as number) ? (s.daySeconds as number) : RULES.defaultDaySeconds,
    mole: s.mole === true,
    game: int(s.game, 1, 9999),
    day,
    wallet: int(s.wallet, 0, 9_999_999),
    owned: [...new Set(list(s.owned, 50).filter((id): id is string => SHOP.some((x) => x.id === id)))],
    history: list(s.history, 30).map((x) => ({ day: int(obj(x).day, 1, 9999), stars: int(obj(x).stars, 1, 5), bucks: int(obj(x).bucks, 0, 9_999_999), quota: int(obj(x).quota, 1, 9_999_999) })),
    known: Object.fromEntries(
      [...PERSONAS, ...PAIRS.de].flatMap((p) => {
        const k = obj(obj(s.known)[p.id]);
        return k.mood === "happy" || k.mood === "angry" ? [[p.id, { mood: k.mood, sold: list(k.sold, 12).filter(isScheme) }]] : [];
      }),
    ),
    stories: Object.fromEntries(
      STORIES.flatMap((x) => {
        const k = obj(s.stories)[x.id];
        if (!k) return [];
        const step = int(obj(k).step, 0, x.steps.length);
        return [[x.id, { step, points: int(obj(k).points, 0, step), day: int(obj(k).day, 0, day) }]];
      }),
    ),
    news: list(s.news, 8).filter((x): x is NewsRef => Array.isArray(x) && x.length === 3 && !!newsText(x as NewsRef, "de")),
    // older saves only knew whether the (one) finale was over
    weeks: int(s.weeks, 0, 9999, s.finaleDone === true ? Math.max(1, Math.floor(day / FINALE.day)) : 0),
    branch: isBranch(s.branch) ? s.branch : "office",
    difficulty: isDifficulty(s.difficulty) ? s.difficulty : "normal",
    courses: [...new Set(list(s.courses, 30).filter(isCourse))],
    courseOffer: [...new Set(list(s.courseOffer, COURSE.offer).filter(isCourse))].filter((id) => !list(s.courses, 30).includes(id)),
    cabinet: list(s.cabinet, 40).flatMap((x) => (curioOf(obj(x).id) ? [{ id: String(obj(x).id), worth: int(obj(x).worth, 10, 5000) }] : [])).filter((x, i, all) => all.findIndex((y) => y.id === x.id) === i),
    rita: int(s.rita, 0, 9999),
    hunt: cleanHunt(s.hunt),
    decor: cleanDecor(s.decor),
    jingle: cleanJingle(s.jingle),
    egg: int(s.egg, -1, EGG.shifts, -1),
    eggWeek: int(s.eggWeek, 0, 9999),
    styles: Object.fromEntries(Object.keys(noStyles()).map((k) => [k, int(obj(s.styles)[k], 0, 99_999)])) as Styles,
    pets: list(s.pets, EGG.most).flatMap((x) => { const k = petKind(obj(x).id); return k ? [{ id: k.id, name: petName(obj(x).name, lang) || k.name[lang] }] : []; }),
    project: projectOf(s.project)?.id ?? "",
    built: Object.fromEntries(PROJECTS.flatMap((p) => { const n = int(obj(s.built)[p.id], 0, PROJECT.costs.length); return n ? [[p.id, n]] : []; })),
    paul: [...new Set(list(s.paul, 20).filter((id): id is TalentId => !!talentOf(id)))],
    evenings: [...new Set(list(s.evenings, 60).filter((id): id is string => !!eveningOf(id)))],
    duel: cleanDuel(s.duel),
    logo: cleanLogo(s.logo),
    spot: cleanCut(s.spot),
    best: typeof best.text === "string" ? { name: sanitizeName(best.name), caller: sanitizeText(best.caller, 40, lang).text, text: sanitizeText(best.text, 220, lang).text, delta: int(best.delta, 0, 99), ...(PERSONAS.some((p) => p.id === best.personaId) ? { personaId: best.personaId as string } : {}) } : null,
    totals: list(s.totals, 16).map((x) => ({ name: sanitizeName(obj(x).name), stats: Object.fromEntries(STATS.map((k) => [k, int(obj(obj(x).stats)[k], k === "bucks" ? -99_999 : 0, 9_999_999, 0)])) as unknown as PlayerStats })),
  };
}

/** The line in the office paper. */
export function newsText([id, step, choice]: NewsRef, lang: Lang): string {
  const story = STORIES.find((x) => x.id === id);
  const news = story?.steps[step]?.choices[choice]?.news;
  return story && news ? `${story.emoji} ${news[lang]}` : "";
}
