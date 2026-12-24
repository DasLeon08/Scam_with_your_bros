import { describe, expect, it } from "vitest";
import { ARTICLES, GAPS, PAPER, pieces, type Gap, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names: string[], lang: "de" | "en" = "de", seed = 5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  const g = {
    eng, ids, state: () => last!, paper: () => last!.paperGame!,
    advance(s: number) { for (let i = 0; i < s * 2; i++) { t += 500; eng.tick(); } eng.flush(); },
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async start() { await g.do({ t: "settings", mode: "paper", lang }); await g.do({ t: "start" }); },
    async write(who = ids[0], word = "Quark") { const asks = g.paper().desks.find((d) => d.playerId === who)?.asks ?? []; await g.do({ t: "paper", do: "words", words: asks.map((_, i) => `${word} ${"abcdefgh"[i]}`) }, who); },
    until(stage: string) { for (let i = 0; i < 300 && g.paper().stage !== stage; i++) g.advance(1); expect(g.paper().stage).toBe(stage); },
  };
  return g;
}

describe("the evening paper", () => {
  it("every article uses each of its gaps exactly once, in both languages", () => {
    expect(ARTICLES.length).toBeGreaterThanOrEqual(10);
    for (const a of ARTICLES) for (const lang of ["de", "en"] as const) {
      expect(a.gaps, a.id).toHaveLength(8);
      const used = [...a.text[lang].join(" ").matchAll(/\{(\d)\}/g)].map((m) => Number(m[1])).sort();
      expect(used, `${a.id} ${lang}`).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
      expect(a.text[lang].join(" "), a.id).toContain("{A}");
      expect(a.text[lang].join(" ")).not.toMatch(/ß|\{[^0-7AB]\}/);
      expect(a.text.de.length).toBe(a.text.en.length);
    }
    for (const g of Object.keys(GAPS) as Gap[]) {
      expect(ARTICLES.some((a) => a.gaps.includes(g)), g).toBe(true);
      for (const lang of ["de", "en"] as const) for (const x of GAPS[g].paul[lang]) expect(x.length).toBeLessThanOrEqual(PAPER.length);
      expect(JSON.stringify(GAPS[g])).not.toMatch(/ß/);
    }
    expect(pieces("{A} und {0} und {B}!", ["Leon", "Mia"])).toEqual(["Leon und ", 0, " und Mia!"]);
  });

  it("two Bros share the gaps, and nobody learns what it's about before it's read out", async () => {
    const g = room(["Leon", "Mia"]);
    await g.start();
    const x = g.paper();
    expect(x).toMatchObject({ stage: "write", round: 0, rounds: PAPER.articles, articles: [] });
    expect(x.desks.map((d) => d.asks.length)).toEqual([4, 4]);
    await g.write(g.ids[0], "Leonwort");
    expect(g.paper().stage).toBe("write");
    expect(JSON.stringify(g.state())).not.toContain("Leonwort"); // not even to those who look at the network
    await g.write(g.ids[1], "Miawort");
    expect(g.paper()).toMatchObject({ stage: "read" });
    expect(g.paper().articles[0].lines).toBe(1);
    g.until("heart");
    const words = g.paper().articles[0].words;
    expect(words.every((w) => w && /^(Leon|Mia)wort [a-h]$/.test(w.text))).toBe(true);
    // hearts: one each, never for one's own
    const own = words.findIndex((w) => w!.playerId === g.ids[0]);
    const [a, b] = words.flatMap((w, i) => (w!.playerId === g.ids[1] ? [i] : []));
    await g.do({ t: "paper", do: "heart", word: own });
    await g.do({ t: "paper", do: "heart", word: a });
    await g.do({ t: "paper", do: "heart", word: b });
    expect(g.paper().articles[0].words.map((w) => w!.hearts.length).reduce((n, x) => n + x, 0)).toBe(1);
    expect(g.paper().articles[0].words[b]!.hearts).toEqual([g.ids[0]]);
    await g.do({ t: "paper", do: "next" }, g.ids[1]); // not the host
    expect(g.paper().stage).toBe("heart");
    await g.do({ t: "paper", do: "next" });
    expect(g.paper()).toMatchObject({ stage: "write", round: 1 });
  });

  it("alone, Paul hides a few surprises; empty gaps and late ones are his, too", async () => {
    for (const lang of ["de", "en"] as const) {
      const g = room(["Leon"], lang);
      await g.start();
      for (let r = 0; r < PAPER.articles; r++) {
        expect(g.paper().desks[0].asks).toHaveLength(8 - PAPER.paul);
        if (r === 0) await g.write();
        else if (r === 1) await g.do({ t: "paper", do: "words", words: ["", "  ", "https://boese.example", null, "Käse"] });
        // the third time nobody writes anything at all
        g.until("read");
        const by = () => g.paper().articles[r].words.map((w) => w?.playerId);
        g.until("heart");
        expect(by().filter((x) => x === "paul").length).toBe(r === 0 ? PAPER.paul : r === 1 ? by().filter((x) => x === "paul").length : 8);
        expect(g.paper().articles[r].words.every((w) => w && w.text.length > 0 && !/http|🚫/.test(w.text))).toBe(true);
        expect(new Set(g.paper().articles[r].words.map((w) => w!.text)).size).toBeGreaterThan(5);
        g.advance(PAPER.solo + 1);
      }
      expect(g.paper()).toMatchObject({ stage: "end" });
      expect(g.paper().articles).toHaveLength(PAPER.articles);
      await g.do({ t: "paper", do: "again" });
      expect(g.paper()).toMatchObject({ stage: "write", round: 0 });
      await g.do({ t: "paper", do: "stop" });
      expect(g.paper()).toMatchObject({ stage: "end", articles: [] });
      await g.do({ t: "paper", do: "lobby" });
      expect(g.state()).toMatchObject({ phase: "lobby", paperGame: null });
    }
  });

  it("goes on when somebody leaves, and lets newcomers watch", async () => {
    const g = room(["Leon", "Mia", "Tim"]);
    await g.start();
    await g.write(g.ids[0]);
    await g.write(g.ids[1]);
    g.eng.disconnect(g.ids[2], true);
    g.advance(1);
    expect(g.paper().stage).toBe("read");
    const late = g.eng.join({ name: "Nora", color: "", hair: "" })!.id;
    g.until("heart");
    await g.do({ t: "paper", do: "heart", word: g.paper().articles[0].words.findIndex((w) => w!.playerId !== "paul") }, late);
    expect(g.paper().articles[0].words.some((w) => w!.hearts.includes(late))).toBe(true);
    await g.do({ t: "paper", do: "next" });
    expect(g.paper().desks.map((d) => d.playerId)).toContain(late);
  });
});
