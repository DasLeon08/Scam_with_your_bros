import { describe, expect, it } from "vitest";
import { FEED_PAIRS, HACK_KINDS, PASS_WORDS, ROBOT_TASKS, feedTap, type HackView } from "../../shared/src";
import { newGame, tapGame } from "../../server/src/hacks";
import { rightTap, wrongTap } from "../hacker";

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const view = (g: object) => g as HackView;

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
});
