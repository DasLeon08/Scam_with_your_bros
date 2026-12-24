/** The hacking minigames: how each one starts, and what a tap does. All of them are played by tapping things. */
import { CABLES, CATS, COOKIES, COOKIE_WINDOWS, LOADING, FEED_PAIRS, HACK_ICONS, PASS_ROUNDS, PASS_WORDS, ROBOT, ROBOT_TASKS, RULES, type HackKind, type HackView, type Lang, type PassKind } from "@bros/shared";

type Random = () => number;
/** The part of a hack that belongs to the minigame. */
export type HackGame = Pick<HackView, "kind" | "grid" | "sequence" | "progress" | "steps" | "hideAt" | "food" | "links" | "hints" | "task" | "marked">;

const shuffle = <T,>(random: Random, xs: readonly T[]): T[] => {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export function newGame(kind: HackKind, random: Random, lang: Lang, now: number): HackGame {
  const base: HackGame = { kind, grid: [], sequence: [], progress: 0, steps: 0 };
  switch (kind) {
    case "feed": {
      const pairs = shuffle(random, FEED_PAIRS).slice(0, 5);
      return { ...base, grid: pairs.map(([a]) => a), food: shuffle(random, pairs.map(([, f]) => f)), links: pairs.map(() => -1), steps: pairs.length };
    }
    case "cats": {
      const places = [...Array<string>(CATS.cats).fill("cat"), ...Array<string>(CATS.dogs).fill("dog")];
      return { ...base, grid: shuffle(random, [...places, ...Array<string>(CATS.places - places.length).fill("")]), steps: CATS.cats * 2 };
    }
    case "password":
      return { ...base, ...passRound(random, lang), steps: PASS_ROUNDS };
    case "robot":
      return { ...base, ...robotRound(random), steps: ROBOT.yes * ROBOT.rounds };
    case "cookies":
      return { ...base, ...cookieRound(random, lang, []), steps: COOKIES.rounds };
    case "cables":
      return { ...base, ...cableRound(random), steps: CABLES.rounds };
    case "loading":
      return { ...base, ...loadingRound(random, 0), steps: LOADING.fields.length };
    default: {
      const all = kind === "icons" ? [...new Set(HACK_ICONS)] : Array.from({ length: 256 }, (_, i) => i.toString(16).toUpperCase().padStart(2, "0"));
      const grid = shuffle(random, all).slice(0, RULES.hackGrid);
      const sequence = shuffle(random, grid).slice(0, kind === "memory" ? RULES.memorySequence : RULES.hackSequence);
      return { ...base, grid, sequence, steps: sequence.length, hideAt: kind === "memory" ? now + RULES.memoryShow * 1000 : undefined };
    }
  }
}

/** Twelve passwords: every mix of kind, number and mark exactly once, so three hints always fit one. */
function passRound(random: Random, lang: Lang): Pick<HackGame, "grid" | "hints"> {
  const all: { text: string; hints: NonNullable<HackGame["hints"]> }[] = [];
  for (const kind of ["animal", "food", "home"] as PassKind[]) {
    const words = shuffle(random, PASS_WORDS[lang][kind]);
    for (const high of [false, true]) for (const loud of [false, true]) all.push({ text: `${words.pop()}${(high ? 6 : 1) + Math.floor(random() * 4)}${loud ? "!" : "?"}`, hints: { kind, high, loud } });
  }
  return { grid: shuffle(random, all.map((x) => x.text)), hints: all[Math.floor(random() * all.length)].hints };
}
const fits = (text: string, h: NonNullable<HackGame["hints"]>, lang: Lang) =>
  PASS_WORDS[lang][h.kind].some((w) => text.startsWith(w)) && Number(text.match(/\d/)![0]) > 5 === h.high && text.endsWith("!") === h.loud;

function robotRound(random: Random, not?: string): Pick<HackGame, "grid" | "task" | "marked"> {
  const task = shuffle(random, ROBOT_TASKS.filter((t) => t.id !== not))[0];
  return { task: task.id, marked: [], grid: shuffle(random, [...shuffle(random, task.yes).slice(0, ROBOT.yes), ...shuffle(random, task.no).slice(0, ROBOT.tiles - ROBOT.yes)]) };
}

/** The next window that hasn't been open yet. */
function cookieRound(random: Random, lang: Lang, seen: number[]): Pick<HackGame, "grid" | "task" | "marked"> {
  const i = shuffle(random, COOKIE_WINDOWS.map((_, n) => n).filter((n) => !seen.includes(n)))[0];
  const x = COOKIE_WINDOWS[i];
  return { task: x.id, marked: [...seen, i], grid: shuffle(random, [x.no[lang], ...x.yes[lang]]) };
}

/** Five cables from the devices (below) through two rows of knots to the plugs (above). Straight up would be too easy. */
function cableRound(random: Random): Pick<HackGame, "grid" | "food" | "links" | "sequence" | "task"> {
  const row = Array.from({ length: CABLES.wires }, (_, i) => i);
  const links = shuffle(random, row);
  const crooked = row.filter((i) => links[i] !== i);
  if (crooked.length < 3) return cableRound(random);
  return { grid: row.map((i) => String(i + 1)), food: shuffle(random, CABLES.devices).slice(0, CABLES.wires), links, sequence: [shuffle(random, row).join(""), shuffle(random, row).join("")], task: String(crooked[Math.floor(random() * crooked.length)]) };
}

function loadingRound(random: Random, n: number): Pick<HackGame, "sequence"> {
  const width = LOADING.fields[n];
  return { sequence: [6 + Math.floor(random() * (LOADING.end - width - 12)), width, LOADING.speed[n]].map(String) };
}

/** Seconds a mistake costs; guessing passwords must not pay off. */
export const missSeconds = (kind: HackKind) => (kind === "password" ? RULES.hackMissPassword : RULES.hackMissPenalty);

/** "none": nothing there, or done already – that costs nothing. */
export function tapGame(h: HackGame, index: number, random: Random, lang: Lang, now: number): "hit" | "miss" | "none" {
  if (!Number.isInteger(index) || index < 0) return "none";
  switch (h.kind) {
    case "feed": {
      const [a, f] = [Math.floor(index / 10), index % 10];
      if (!h.grid[a] || !h.food![f] || h.links![a] >= 0 || h.links!.includes(f)) return "none";
      if (!FEED_PAIRS.some(([x, y]) => x === h.grid[a] && y === h.food![f])) return "miss";
      h.links = h.links!.map((x, i) => (i === a ? f : x));
      break;
    }
    case "cats": {
      const what = h.grid[index];
      if (!what) return "none";
      if (what === "dog") return "miss";
      const free = h.grid.flatMap((x, i) => (x || i === index ? [] : [i]));
      h.grid = h.grid.map((x, i) => (i === index ? "" : x));
      if (what === "cat") h.grid[free[Math.floor(random() * free.length)]] = "scared";
      break;
    }
    case "password":
      if (h.grid[index] === undefined) return "none";
      if (!fits(h.grid[index], h.hints!, lang)) return "miss";
      if (h.progress + 1 < h.steps) Object.assign(h, passRound(random, lang));
      break;
    case "robot":
      if (h.grid[index] === undefined || h.marked!.includes(index)) return "none";
      if (!ROBOT_TASKS.find((t) => t.id === h.task)!.yes.includes(h.grid[index])) return "miss";
      h.marked = [...h.marked!, index];
      if (h.marked.length === ROBOT.yes && h.progress + 1 < h.steps) Object.assign(h, robotRound(random, h.task));
      break;
    case "cookies":
      if (h.grid[index] === undefined) return "none";
      if (h.grid[index] !== COOKIE_WINDOWS.find((x) => x.id === h.task)!.no[lang]) return "miss";
      if (h.progress + 1 < h.steps) Object.assign(h, cookieRound(random, lang, h.marked!));
      break;
    case "cables":
      if (h.grid[index] === undefined) return "none";
      if (h.links![Number(h.task)] !== index) return "miss";
      if (h.progress + 1 < h.steps) Object.assign(h, cableRound(random));
      break;
    case "loading": {
      if (index > LOADING.end) return "none";
      const [start, width] = h.sequence.map(Number);
      if (index < start || index > start + width) return "miss";
      if (h.progress + 1 < h.steps) Object.assign(h, loadingRound(random, h.progress + 1));
      break;
    }
    default:
      if (h.grid[index] === undefined) return "none";
      if (h.grid[index] !== h.sequence[h.progress]) {
        // the note is shown again for a moment
        if (h.kind === "memory") h.hideAt = Math.max(h.hideAt ?? 0, now + RULES.memoryPeek * 1000);
        return "miss";
      }
  }
  h.progress++;
  return "hit";
}
