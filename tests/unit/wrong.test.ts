import { describe, expect, it } from "vitest";
import { GIVEAWAY, PLACES, WRONG, WRONG_SAYS, judge, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(lang: "de" | "en" = "de", seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, wrong: true, evenings: false, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, state: () => last!, call: () => last!.calls.at(-1)!,
    do: async (msg: object) => { await eng.handle(a, msg as never); eng.flush(); },
    say: async (text: string) => { t += 3000; await g.do({ t: "say", callId: g.call().id, text }); },
    /** Lotte picks up her phone and gets the wrong number. */
    async misdial() {
      await g.do({ t: "settings", lang });
      inner.io.firstCallers = ["lotte"];
      await g.do({ t: "start" });
      await g.do({ t: "answer", callId: g.state().queue[0].id });
      inner.wrongNumber(inner.calls[0]);
      eng.flush();
      inner.touch();
      eng.flush();
    },
  };
  return g;
}

describe("wrong number", () => {
  it("every place has enough wishes, in both languages, and every answer fits its wish", () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    for (const p of PLACES) {
      expect(p.wishes.length).toBeGreaterThan(WRONG.wishes);
      for (const w of p.wishes) for (const lang of ["de", "en"] as const) {
        const j = judge(p, w, w.good[lang], lang);
        expect(j, `${p.id}: ${w.good[lang]}`).toMatchObject({ role: true, topic: true, oops: false });
        expect(w.ask[lang] + w.good[lang]).not.toMatch(/ß/);
        expect(w.ask[lang]).not.toMatch(GIVEAWAY); // repeating the question must never give you away
      }
    }
    for (const lang of ["de", "en"] as const) for (const x of WRONG_SAYS[lang].slips) expect(x).toMatch(GIVEAWAY);
  });

  it("an answer for another wish is in the role, but not the answer", () => {
    let half = 0;
    let all = 0;
    for (const p of PLACES) for (const w of p.wishes) for (const other of p.wishes) {
      if (w === other || w.words.de.test(other.good.de)) continue;
      all++;
      if (judge(p, w, other.good.de, "de").delta === WRONG.role) half++;
    }
    expect(half).toBe(all);
    expect(all).toBeGreaterThan(80);
  });

  it("four good answers: a happy caller, and more than a normal deal", async () => {
    for (const lang of ["de", "en"] as const) {
      const g = room(lang);
      await g.misdial();
      expect(g.call()).toMatchObject({ schemeId: null, place: { on: false, left: WRONG.wishes } });
      await g.do({ t: "pretend", callId: g.call().id, yes: true });
      for (let i = 0; i < WRONG.wishes; i++) {
        const good = g.inner.wishOf(g.inner.calls[0]).good[lang];
        expect(g.call().suggest).toContain(good);
        expect(new Set(g.call().suggest).size).toBe(3);
        await g.say(good);
      }
      const c = g.call();
      expect(c).toMatchObject({ ended: true, outcome: "played", trust: 100 });
      expect(c.amount).toBeGreaterThan(100);
      expect(g.state().bucks).toBe(c.amount);
      expect(g.state().players[0].stats).toMatchObject({ calls: 1, wins: 1, bucks: c.amount });
      expect(JSON.stringify(g.state().calls)).not.toMatch(/\{[nm]\}/);
      expect(g.inner.known.get("lotte")).toEqual({ mood: "happy", sold: [] }); // nothing was sold
    }
  });

  it("whoever gives themselves away, or repeats themselves, is found out", async () => {
    const g = room();
    await g.misdial();
    await g.do({ t: "pretend", callId: g.call().id, yes: true });
    const good = g.inner.wishOf(g.inner.calls[0]).good.de;
    await g.say(good);
    const once = g.call().trust;
    await g.say(good);
    expect(g.call().trust).toBeLessThan(once);
    await g.say("Hier ist Bros Inc., Ihr Toaster hat einen Virus!");
    expect(g.call().trust).toBe(once + WRONG.nothing + WRONG.oops);
    expect(g.call().messages.filter((m) => m.from === "player").at(-1)!.notes).toContain("− aus der Rolle gefallen");
    g.inner.calls[0].trust = 20;
    await g.say("Äh.");
    expect(g.call()).toMatchObject({ ended: true, outcome: "hangup" });
    expect(g.state().bucks).toBe(0);
  });

  it("being honest leads to a normal call, and it happens once per shift at most", async () => {
    const g = room();
    await g.misdial();
    await g.do({ t: "pretend", callId: g.call().id, yes: false });
    expect(g.call().place).toBeUndefined();
    await g.do({ t: "pretend", callId: g.call().id, yes: true }); // too late
    await g.do({ t: "scheme", callId: g.call().id, schemeId: "toaster" });
    expect(g.call()).toMatchObject({ schemeId: "toaster", ended: false });
    expect(g.call().suggest.length).toBeGreaterThan(0);

    let seen = 0;
    for (let seed = 1; seed < 40; seed++) {
      const x = room("de", seed * 991);
      await x.do({ t: "start" });
      x.inner.day = 3;
      x.inner.startDay();
      let here = 0;
      for (let i = 0; i < 10; i++) {
        x.inner.queue = [];
        x.inner.spawnCaller();
        x.eng.flush();
        const q = x.state().queue[0];
        if (!q) continue;
        await x.do({ t: "answer", callId: q.id });
        const c = x.call();
        if (c.place) {
          here++;
          expect(c.pair ?? c.rita ?? c.gimmick).toBeUndefined();
        }
        await x.do({ t: "hangup", callId: c.id });
      }
      expect(here).toBeLessThanOrEqual(1);
      seen += here;
    }
    expect(seen).toBeGreaterThan(14); // about every other shift
    expect(seen).toBeLessThan(36);
  });
});
