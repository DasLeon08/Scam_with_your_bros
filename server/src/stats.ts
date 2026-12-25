/**
 * What gets played, without anybody's name: one line in the server log when something ends.
 * "g" is a random number per room, so that lines of one game can be told apart; it has nothing to do with the room code.
 * Read them with scripts/stats.mjs.
 */
export type StatEvent =
  | { e: "start"; mode: string; players: number; phones: number; lang: string; again: boolean }
  | { e: "day"; mode: string; level: string; day: number; branch: string; players: number; stars: number; share: number; calls: number; wins: number; hangups: number; hacks: number; duos: number; motto: string; mottos: number; courses: string; secs: number }
  | { e: "finale"; client: string; branch: string; week: number; won: boolean; players: number }
  | { e: "swap"; rounds: number; players: number }
  | { e: "flight"; metres: number; letters: number; players: number }
  | { e: "sing"; song: string; share: number; players: number }
  | { e: "escape"; won: boolean; seconds: number; hints: number; players: number }
  | { e: "rush"; score: number; hits: number; best: number; players: number }
  | { e: "paper"; articles: number; hearts: number; players: number }
  | { e: "post"; stories: number; paid: number; players: number }
  /** What the team did after work, and how it ended; a thing instead of money (or sold: price > 0). */
  | { e: "evening"; id: string; choice: number; ending: number; players: number }
  | { e: "curio"; id: string; price: number }
  | { e: "repair"; rounds: number; won: number; players: number }
  /** Everybody has left: where the game stood. */
  | { e: "end"; mode: string; phase: string; day: number; minutes: number; most: number };
export type Stat = (event: StatEvent) => void;

export const statLogger = (log: (line: string) => void = console.log): Stat => {
  const g = Math.floor(Math.random() * 0xffffff).toString(36);
  return (event) => log(`[stat] ${JSON.stringify({ g, ...event })}`);
};

/** Counts how often the title screen was opened and says so now and then (and before the server stops). */
export function visitCounter(log: (line: string) => void = console.log, everyMs = 15 * 60_000) {
  let visits = 0;
  const flush = () => {
    if (visits) log(`[stat] ${JSON.stringify({ e: "visits", n: visits })}`);
    visits = 0;
  };
  const timer = setInterval(flush, everyMs);
  timer.unref?.();
  return { count: () => void visits++, stop: () => (clearInterval(timer), flush()) };
}
