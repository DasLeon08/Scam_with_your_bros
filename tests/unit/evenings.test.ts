import { describe, expect, it } from "vitest";
import { CURIOS, EVENING, EVENINGS, SHOP, choiceCost, cleanSave, curioOf, effectChips, eveningMoney, eveningOf, eveningText, possibleEvenings, type Effect, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names = ["Leon"], seed = 5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 300, happenings: false, evenings: true, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!, ev: () => last!.evening!,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    vote: (choice: number, who = ids[0]) => g.do({ t: "evening", do: "vote", choice }, who),
    /** Ends this day; the next step is the evening (or the next day). */
    async close() { await g.do({ t: "endDay" }); await g.do({ t: "nextDay" }); },
    /** The evening after day 2, this one. */
    async evening(id: string) {
      await g.do({ t: "start" });
      inner.day = 2;
      inner.wallet = Math.max(inner.wallet, 1000);
      inner.evenings = EVENINGS.map((x) => x.id).filter((x) => x !== id);
      await g.close();
      expect(g.ev().id).toBe(id);
      return g;
    },
  };
  return g;
}

describe("after work", () => {
  it("the stories are complete, and the numbers in the texts are the real ones", () => {
    expect(EVENINGS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(EVENINGS.map((x) => x.id)).size).toBe(EVENINGS.length);
    for (const x of EVENINGS) {
      expect(x.choices.length, x.id).toBeGreaterThan(1);
      if (x.curio) expect(curioOf(x.curio), x.id).toBeDefined();
      if (x.item) expect(SHOP.some((y) => y.id === x.item), x.id).toBe(true);
      for (const lang of ["de", "en"] as const) {
        expect(x.title[lang].length * x.text[lang].length, x.id).toBeGreaterThan(100);
        for (const c of x.choices) {
          expect(c.endings.length, x.id).toBe(c.chance < 1 ? 2 : 1);
          for (const e of c.endings) {
            expect(e.text[lang].length, x.id).toBeGreaterThan(30);
            expect(`${c.label[lang]} ${e.text[lang]} ${x.text[lang]}`, x.id).not.toMatch(/ß/);
            // money that changes hands is in the text (so it can be scaled), and nothing else looks like money
            const n = Math.abs(e.effect.wallet ?? 0);
            if (n) expect(`${c.endings.length === 1 ? c.label[lang] : ""} ${e.text[lang]} ${x.text[lang]}`, x.id).toContain(String(n));
            expect(effectChips(e.effect, lang).length, x.id).toBeGreaterThan(0);
          }
        }
      }
    }
    expect(eveningText("Sie zahlen 260 Bro-Bucks", 260, 0.6)).toBe("Sie zahlen 160 Bro-Bucks");
    expect(eveningMoney(-150, 0.6)).toBe(-90);
  });

  it("no choice is always the best: every sure one brings something, every risky one can go wrong or right", () => {
    // roughly what each effect is worth in Bro-Bucks for the next shift
    const worth = (e: Effect) => (e.wallet ?? 0) + (e.trust ?? 0) * 35 + (1 - (e.quota ?? 1)) * 900 + ((e.pay ?? 1) - 1) * 900 + ((e.wait ?? 1) - 1) * 250 + (e.hack ?? 0) * 25 + (e.seconds ?? 0) * 4 + (e.curio ? 260 : 0) - (e.loses ? 300 : 0);
    for (const x of EVENINGS) {
      const values = x.choices.map((c) => (c.endings.length === 1 ? worth(c.endings[0].effect) : c.chance * worth(c.endings[0].effect) + (1 - c.chance) * worth(c.endings[1]!.effect)));
      expect(Math.max(...values) - Math.min(...values), `${x.id}: ${values.map(Math.round)}`).toBeLessThan(200);
      expect(Math.min(...values), x.id).toBeGreaterThan(0);
    }
  });

  it("two evenings a week; then the next day begins, and yesterday counts for one shift", async () => {
    // (on the other two evenings the team picks a calendar sheet, see calendar.test.ts)
    const g = room();
    await g.do({ t: "start" });
    const evenings: number[] = [];
    for (let i = 0; i < 4; i++) {
      const day = g.state().day;
      await g.close();
      if (g.state().evening?.days.length) {
        await g.vote(0);
        g.inner.omen = null;
        g.inner.touch();
        g.eng.flush();
      } else if (g.state().phase === "evening") {
        evenings.push(day);
        // once a week it's a parcel instead of a story, see parcel.test.ts
        const parcel = g.ev().parcel;
        if (parcel) await g.do({ t: "parcel", do: "pick", id: parcel.list[0] });
        else await g.vote(1);
        expect(g.ev().stage).toBe("result");
        expect(g.state().day).toBe(day);
        await g.do({ t: "evening", do: "go" });
      }
      expect(g.state()).toMatchObject({ phase: "day", day: day + 1 });
      expect(!!g.state().omen).toBe(evenings.includes(day));
    }
    expect(evenings).toEqual(EVENING.days);
    expect(g.inner.evenings).toHaveLength(1);
    expect(g.inner.parcels).toHaveLength(1);
  });

  it("everybody votes; a tie is for the pigeon, and nobody can go on before the end", async () => {
    const g = await room(["Leon", "Mia", "Sam"]).evening("boss");
    await g.vote(1);
    await g.vote(0, g.ids[1]);
    expect(g.ev()).toMatchObject({ stage: "vote", votes: [[g.ids[1]], [g.ids[0]]] });
    await g.do({ t: "evening", do: "go" });
    await g.vote(7);
    expect(g.ev().stage).toBe("vote");
    g.eng.disconnect(g.ids[2]); // whoever left doesn't hold up the others
    await g.vote(0, g.ids[1]); // taken back …
    await g.vote(0, g.ids[1]); // … and again
    expect(g.ev()).toMatchObject({ stage: "result", coin: true });
    await g.do({ t: "evening", do: "go" }, g.ids[1]); // not the host
    expect(g.state().phase).toBe("evening");
    g.advance(EVENING.result + 1); // goes on by itself
    expect(g.state().phase).toBe("day");
  });

  it("whoever sleeps gets a decision, too", async () => {
    const g = await room().evening("printer");
    g.advance(EVENING.solo + 1);
    expect(g.ev()).toMatchObject({ stage: "result", coin: true });
  });

  it("the effects arrive: quota, trust, money in proportion to the team, and a surprise", async () => {
    let g = await room().evening("boss");
    await g.vote(1); // the blanket
    await g.do({ t: "evening", do: "go" });
    expect(g.state().quota).toBe(Math.round((g.inner.quotaOf(3) * 0.93) / 10) * 10);
    const start = async (omen: boolean) => {
      const r = await room().evening("lift");
      await r.vote(0);
      await r.do({ t: "evening", do: "go" });
      if (!omen) r.inner.omen = null;
      r.inner.queue = [];
      r.inner.io.firstCallers = ["gustav"];
      r.inner.spawnCaller();
      await r.do({ t: "answer", callId: r.inner.queue[0].id });
      return r.state().calls.at(-1)!.trust;
    };
    expect((await start(true)) - (await start(false))).toBe(4);
    g = await room().evening("sack");
    const before = g.state();
    const cost = choiceCost(eveningOf("sack")!.choices[0], g.ev().factor);
    await g.vote(0);
    expect(g.state().wallet).toBe(before.wallet - cost);
    expect(g.state().cabinet).toHaveLength(1);
    expect(CURIOS.some((x) => x.id === g.ev().curio)).toBe(true);
  });

  it("nothing you can't afford, and some evenings need a thing or the house", async () => {
    const g = await room().evening("sack");
    g.inner.wallet = 10;
    await g.vote(0);
    expect(g.ev().stage).toBe("vote");
    g.advance(EVENING.solo + 1);
    expect(g.ev().choice).toBe(1); // Gudrun doesn't make debts either
    const base = { branch: "office", cabinet: [], owned: [], wallet: 0, factor: 1, seen: [] };
    expect(possibleEvenings(base).some((x) => x.curio || x.item)).toBe(false);
    expect(possibleEvenings({ ...base, cabinet: [{ id: "drache" }] }).map((x) => x.id)).toEqual(["egg"]);
    expect(possibleEvenings({ ...base, cabinet: [{ id: "drache" }], seen: ["egg"] }).some((x) => x.id === "egg")).toBe(false);
    expect(possibleEvenings({ ...base, branch: "moon" }).some((x) => x.office)).toBe(false);
    expect(possibleEvenings({ ...base, seen: EVENINGS.map((x) => x.id) }).length).toBeGreaterThan(5); // from the start again
  });

  it("the egg goes home, and the evenings are in the saved game", async () => {
    const r = room();
    r.inner.cabinet = [{ id: "drache", worth: 300 }];
    const g = await (async () => { await r.do({ t: "start" }); r.inner.cabinet = [{ id: "drache", worth: 300 }]; r.inner.day = 2; await r.close(); return r; })();
    expect(g.ev().id).toBe("egg");
    await g.vote(0);
    expect(g.state().cabinet).toEqual([]);
    const save = JSON.parse(JSON.stringify(g.inner.saveGame()));
    expect(cleanSave({ ...save, evenings: ["egg", "egg", "nope", 3] })!.evenings).toEqual(["egg"]);
  });
});
