import { beforeAll, describe, expect, it, vi } from "vitest";
import { COOKIE_WINDOWS, COOKIES, FEED_PAIRS, HACK_KINDS, LOADING, pointerAt, PASS_WORDS, ROBOT_TASKS, feedTap, type HackView } from "../../shared/src";
import { newGame, tapGame } from "../../server/src/hacks";
import { rightTap, wrongTap } from "../hacker";

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const view = (g: object) => g as HackView;

/** The drawing needs a browser only for the language and the moving pointer. */
let hackBody: typeof import("../../client/src/hack").hackBody;
beforeAll(async () => {
  vi.stubGlobal("document", { documentElement: {}, getElementById: () => null });
  vi.stubGlobal("localStorage", { getItem: () => "de", setItem: () => {} });
  vi.stubGlobal("requestAnimationFrame", () => 0);
  ({ hackBody } = await import("../../client/src/hack"));
});

describe("the hacking minigames", () => {
  for (const kind of HACK_KINDS)
    for (const lang of ["de", "en"] as const)
      it(`${kind} (${lang}): can always be won, mistakes don't help, nonsense does nothing`, () => {
        for (let seed = 1; seed < 150; seed++) {
          const random = seeded(seed);
          const g = newGame(kind, random, lang, 0);
          expect(g.steps).toBeGreaterThan(0);
          for (const x of [-1, 99, 1.5, NaN]) expect(tapGame(g, x, random, lang, 0)).toBe("none");
          for (let step = 0; step < g.steps; step++) {
            expect(g.progress).toBe(step);
            const wrong = wrongTap(view(g));
            expect(wrong).toBeGreaterThanOrEqual(kind === "feed" && step === g.steps - 1 ? -1 : 0);
            if (!(kind === "feed" && step === g.steps - 1)) expect(tapGame(g, wrong, random, lang, 0)).toBe("miss");
            expect(g.progress).toBe(step);
            const right = rightTap(view(g));
            expect(right).toBeGreaterThanOrEqual(0);
            expect(tapGame(g, right, random, lang, 0)).toBe("hit");
          }
          expect(g.progress).toBe(g.steps);
        }
      });

  it("password: the hints fit exactly one of the twelve", () => {
    for (let seed = 1; seed < 300; seed++) {
      const g = newGame("password", seeded(seed), seed % 2 ? "de" : "en", 0);
      expect(new Set(g.grid).size).toBe(12);
      const { kind, high, loud } = g.hints!;
      const words = PASS_WORDS[seed % 2 ? "de" : "en"][kind];
      expect(g.grid.filter((x) => words.some((w) => x.startsWith(w)) && Number(x.match(/\d/)![0]) > 5 === high && x.endsWith("!") === loud)).toHaveLength(1);
      expect(g.grid.some((x) => x.includes("5"))).toBe(false); // neither above nor below
    }
  });

  it("the words, pairs and pictures are clear", () => {
    for (const lang of ["de", "en"] as const) {
      const all = Object.values(PASS_WORDS[lang]).flat();
      expect(new Set(all).size).toBe(all.length);
      expect(all.some((a) => all.some((b) => a !== b && b.startsWith(a)))).toBe(false);
    }
    expect(new Set(FEED_PAIRS.map(([a]) => a)).size).toBe(FEED_PAIRS.length);
    expect(new Set(FEED_PAIRS.map(([, f]) => f)).size).toBe(FEED_PAIRS.length);
    for (const t of ROBOT_TASKS) {
      expect(t.yes.some((x) => t.no.includes(x)), t.id).toBe(false);
      expect(t.yes.length).toBeGreaterThanOrEqual(4);
      expect(t.no.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("cats jump to a free place once; the dogs stay asleep where they are", () => {
    const random = seeded(3);
    const g = newGame("cats", random, "de", 0);
    const dogs = g.grid.flatMap((x, i) => (x === "dog" ? [i] : []));
    const at = g.grid.indexOf("cat");
    tapGame(g, at, random, "de", 0);
    expect(g.grid[at]).toBe("");
    expect(g.grid.filter((x) => x === "scared")).toHaveLength(1);
    expect(tapGame(g, at, random, "de", 0)).toBe("none"); // it's gone already: no harm done
    while (g.progress < g.steps) tapGame(g, rightTap(view(g)), random, "de", 0);
    expect(g.grid.flatMap((x, i) => (x ? [i] : []))).toEqual(dogs);
  });

  it("feed: a connected animal or food can't be used again", () => {
    const random = seeded(4);
    const g = newGame("feed", random, "de", 0);
    const right = rightTap(view(g));
    tapGame(g, right, random, "de", 0);
    expect(tapGame(g, right, random, "de", 0)).toBe("none");
    expect(tapGame(g, feedTap(1, right % 10), random, "de", 0)).toBe("none");
  });

  it("cookies: every window once, one clear no, and it is never the pretty button", () => {
    expect(COOKIE_WINDOWS.length).toBeGreaterThan(COOKIES.rounds);
    for (const lang of ["de", "en"] as const) {
      const buttons = COOKIE_WINDOWS.flatMap((x) => [x.no[lang], ...x.yes[lang]]);
      expect(new Set(buttons).size).toBe(buttons.length);
      expect(new Set(COOKIE_WINDOWS.map((x) => x.ask[lang])).size).toBe(COOKIE_WINDOWS.length);
    }
    const random = seeded(8);
    const g = newGame("cookies", random, "de", 0);
    const seen = [g.task];
    while (g.progress < g.steps) {
      tapGame(g, rightTap(view(g)), random, "de", 0);
      if (g.progress < g.steps) seen.push(g.task);
    }
    expect(new Set(seen).size).toBe(COOKIES.rounds);
    const html = hackBody({ ...view(newGame("cookies", seeded(2), "en", 0)), result: null }, false);
    expect(html.match(/class="cb-no"/g)).toHaveLength(1);
    expect(html.match(/class="cb-big"/g)).toHaveLength(1);
  });

  it("cables: the drawn line really ends at the right plug, and no line covers another one", () => {
    for (let seed = 1; seed < 120; seed++) {
      const g = view(newGame("cables", seeded(seed), "de", 0));
      const lines = [...hackBody({ ...g, result: null }, false).matchAll(/<path d="M([\d.]+) 100 ([^"]+)" stroke/g)].map((m) => ({ from: Number(m[1]), to: Number(m[2].trim().split(" ").at(-2)), way: m[2] }));
      expect(lines).toHaveLength(5);
      const at = (i: number) => (i + 0.5) * 20;
      lines.forEach((l, d) => expect([l.from, l.to]).toEqual([at(d), at(g.links![d])]));
      for (const row of g.sequence) expect([...row].sort().join("")).toBe("01234");
      expect(g.links![Number(g.task)]).not.toBe(Number(g.task)); // not simply straight up
    }
  });

  it("loading: the field gets smaller, the pointer goes back and forth and always crosses it", () => {
    expect(LOADING.fields).toEqual([...LOADING.fields].sort((a, b) => b - a));
    const way = 1000;
    expect([0, way / 2, way, 1.5 * way, 2 * way].map((t) => pointerAt(t, way))).toEqual([0, 49, 98, 49, 0]);
    for (let seed = 1; seed < 100; seed++) {
      const random = seeded(seed);
      const g = newGame("loading", random, "de", 0);
      while (g.progress < g.steps) {
        const [start, width, ms] = g.sequence.map(Number);
        expect(start).toBeGreaterThan(3);
        expect(start + width).toBeLessThan(LOADING.end - 3);
        const inside = Array.from({ length: 2 * ms }, (_, t) => pointerAt(t, ms)).filter((x) => x >= start && x <= start + width).length;
        expect(inside).toBeGreaterThan(300); // milliseconds per round trip
        tapGame(g, start + Math.floor(width / 2), random, "de", 0);
      }
    }
  });
});
