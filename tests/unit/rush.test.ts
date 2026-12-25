import { describe, expect, it } from "vitest";
import { BAIT, HANG_UP, RIDDLES, RUSH, RUSH_LINES, RUSH_NAVI, RUSH_RANKS, RUSH_SAYS, pack, rushRank, rushSeconds, rushTimes, type Lang, type RoomState } from "../../shared/src";
import { SmartBrain, duify } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { RushGame } from "../../server/src/rush";

const dice = (seed: number) => { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) r(); return r; };
function game(n = 1, lang: Lang = "de", seed = 5) {
  let t = 1000;
  const crew = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, connected: true }));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const g = new RushGame({ now: () => t, random: dice(seed), lang, crew: () => crew, touch: () => {} }) as any;
  const wait = (s: number) => { for (let i = 0; i < s * 5; i++) { t += 200; g.tick(); } };
  const right = (id = "p0") => g.lines.get(id).card.right as number;
  return { g, crew, wait, right, answer: (ok: boolean, id = "p0") => g.answer(id, g.view().lines[id].n, ok ? right(id) : (right(id) + 1) % 3) };
}

describe("the hot line", () => {
  it("cards are fair: three different short sentences, and the right one is what the caller really likes", () => {
    for (const lang of ["de", "en"] as const) {
      const { g } = game(1, lang);
      const kinds = new Set<string>();
      g.hits = 30; // everything can come now
      for (let i = 0; i < 160; i++) {
        const c = g.card();
        g.last = [...g.last, c.persona].slice(-5);
        kinds.add(c.kind);
        const texts: string[] = c.options.map((x: { text: string }) => x.text);
        expect(new Set(texts).size, texts.join(" / ")).toBe(3);
        for (const x of [...texts, c.ask]) { expect(x.length, x).toBeLessThan(130); expect(x, x).not.toMatch(/ß|[{}]/); }
        const p = pack(lang).persona(c.persona)!;
        expect(p).toBeTruthy();
        if (c.kind === "baiter") { expect(texts[c.right]).toBe(HANG_UP[lang]); expect(p.baiter).toBeTruthy(); }
        else expect(texts[c.right]).not.toBe(HANG_UP[lang]);
        if (c.kind === "taste") {
          const like = texts.filter((x) => x !== HANG_UP[lang]).map((x) => ({ x, d: g.taste(p, x).delta })).sort((a, b) => b.d - a.d);
          expect(like[0].x, `${c.persona}: ${JSON.stringify(like)}`).toBe(texts[c.right]);
          expect(like[0].d - like[1].d, `${c.persona}: ${JSON.stringify(like)}`).toBeGreaterThanOrEqual(7);
        }
        if (lang === "de") expect(texts.join(" "), texts.join(" / ")).not.toMatch(/\bdu\b[^.!?]*\b(sind|haben|können|müssen)\b/);
      }
      expect([...kinds].sort()).toEqual(["baiter", "cat", "flip", "navi", "old", "riddle", "taste"]);
    }
  });

  it("the first level is only about taste, later the time gets shorter", () => {
    const { g } = game();
    for (let i = 0; i < 40; i++) expect(g.card().kind).toBe("taste");
    expect(rushSeconds(1)).toBe(RUSH.slow);
    expect(rushSeconds(5)).toBeLessThan(rushSeconds(3));
    expect(rushSeconds(99)).toBe(RUSH.fast);
    expect([0, 4, 5, 10, 99].map(rushTimes)).toEqual([1, 1, 2, 3, RUSH.times]);
    expect(rushRank(0)).toBe(RUSH_RANKS[0]);
    expect(rushRank(1e9)).toBe(RUSH_RANKS.at(-1));
  });

  it("right answers make points and a combo, a mistake or a pause costs a life", () => {
    const { g, wait, right, answer } = game();
    expect(g.view().stage).toBe("ready");
    wait(RUSH.ready + 0.4);
    expect(g.view()).toMatchObject({ stage: "play", lives: 3, score: 0 });
    expect(g.view().lines.p0.right).toBe(-1); // no peeking
    answer(true);
    expect(g.view().lines.p0).toMatchObject({ picked: right(), right: right() });
    const first = g.view().score;
    expect(first).toBeGreaterThan(RUSH.points);
    answer(true); // a second tap on the same caller does nothing
    expect(g.view().score).toBe(first);
    for (const junk of [null, "1", -1, 3, 9, NaN, {}]) g.answer("p0", 1, junk);
    wait(RUSH.yes + 0.4);
    expect(g.view().lines.p0.n).toBe(2);
    g.answer("p0", 1, 0); // too late for the caller before
    expect(g.view().lines.p0.picked).toBe(-1);
    answer(false);
    expect(g.view()).toMatchObject({ lives: 2, combo: 0, best: 1 });
    wait(RUSH.no + RUSH.slow + 0.6);
    expect(g.view()).toMatchObject({ lives: 1 }); // fell asleep
    expect(g.view().lines.p0.picked).toBe(9);
    wait(60);
    expect(g.view()).toMatchObject({ stage: "end", lives: 0, hits: 1, team: [{ id: "p0", hits: 1, misses: 3 }] });
  });

  it("a team has more lives and one combo; whoever leaves takes their caller along", () => {
    const { g, crew, wait, answer } = game(3);
    wait(RUSH.ready + 0.4);
    expect(g.view().lives).toBe(5);
    expect(Object.keys(g.view().lines)).toHaveLength(3);
    answer(true, "p0"); answer(true, "p1"); answer(true, "p2");
    expect(g.view()).toMatchObject({ combo: 3, hits: 3 });
    crew[2].connected = false;
    wait(0.4);
    expect(Object.keys(g.view().lines)).toHaveLength(2);
    crew[2].connected = true;
    wait(0.4);
    expect(Object.keys(g.view().lines)).toHaveLength(3);
  });

  it("starts from the lobby, ends, and can be played again; only the host decides", async () => {
    let t = 1_000_000;
    let last: RoomState | null = null;
    const random = dice(8);
    const stats: { e: string }[] = [];
    const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, stat: (x) => void stats.push(x), send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
    const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
    const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
    await go({ t: "settings", mode: "rush" });
    await go({ t: "start" });
    expect(last!.phase).toBe("rush");
    for (let i = 0; i < 20; i++) { t += 200; eng.tick(); }
    eng.flush();
    expect(Object.keys(last!.rush!.lines).sort()).toEqual([...ids].sort());
    await go({ t: "rush", do: "stop" }, 1);
    expect(last!.rush!.stage).toBe("play");
    for (const junk of ["zzz", "constructor", null]) await go({ t: "rush", do: junk });
    await go({ t: "rush", do: "stop" });
    expect(last!.rush!.stage).toBe("end");
    expect(stats.filter((x) => x.e === "rush")).toHaveLength(1);
    await go({ t: "rush", do: "again" });
    expect(last!.rush).toMatchObject({ stage: "ready", score: 0 });
    await go({ t: "rush", do: "stop" });
    await go({ t: "rush", do: "lobby" });
    expect(last!.phase).toBe("lobby");
  });

  it("the texts are complete, and Sie becomes proper du", () => {
    for (const x of [...Object.values(RUSH_LINES).flatMap((y) => [y.asks, y.right, y.wrong]), RUSH_NAVI.asks, BAIT, ...Object.values(RUSH_SAYS)]) { expect(x.de.length).toBe(x.en.length); expect(x.de.join()).not.toMatch(/ß/); }
    for (const x of RIDDLES) for (const l of ["de", "en"] as const) expect(x.wrong[l].length, x.id).toBeGreaterThanOrEqual(2);
    expect(duify("Ich verstehe gut, dass Sie vorsichtig sind.")).toBe("Ich verstehe gut, dass du vorsichtig bist.");
    expect(duify("Ich verstehe Sie. Sie backen toll, und Sie können das!")).toBe("Ich verstehe dich. Du backst toll, und du kannst das!");
    expect(duify("Lassen Sie sich Zeit, ich helfe Ihnen.")).toBe("Lass dir Zeit, ich helfe dir.");
  });
});
