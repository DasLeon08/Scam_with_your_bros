import { describe, expect, it } from "vitest";
import { CONFUSED, FAXES, LEAD, RIVAL, cleanDuel, faxOf, rivalGoal, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function shift(day = 2, names = ["Leon", "Mia"], first = ["gustav", "lotte"]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let seed = 41;
  const events: GameEvent[] = [];
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", {
    now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 200, happenings: false, rival: true, season: () => null, firstCallers: [...first], send: () => {},
    broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); else if (m.t === "event") events.push(m.event); },
  });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  if (day > 1) { inner.day = day; inner.io.firstCallers = [...first]; inner.startDay(); inner.motto = null; eng.flush(); }
  return { eng, ids, inner, go, events, state: () => last!, wait: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); } };
}

describe("Schwipp & Schwager", () => {
  it("the texts are complete, and a fax fits on a fax", () => {
    for (const list of [...Object.values(FAXES), ...Object.values(LEAD)]) for (const x of list) for (const lang of ["de", "en"] as const) {
      expect(x[lang].length, x.de).toBeGreaterThan(20);
      expect(x[lang].length, x.de).toBeLessThan(105);
      expect(x[lang]).not.toMatch(/ß/);
    }
    expect(CONFUSED.de).toHaveLength(CONFUSED.en.length);
    const r = { bucks: 1, won: true, lunch: 0, duel: { us: 1, them: 0, cup: "" as const }, cup: "" as const, fax: 57 };
    expect(FAXES.lost.map((x) => x.de)).toContain(faxOf(r, "de")); // the Bros have won, so they have lost
    expect(FAXES.won.map((x) => x.en)).toContain(faxOf({ ...r, won: false }, "en"));
    expect(faxOf({ ...r, cup: "tie" }, "de")).toBe(FAXES.cupTie[0].de);
  });

  it("they are about as good as the team has been lately, never hopeless and never at zero", () => {
    expect(rivalGoal(1000, [600, 800], 0)).toBe(Math.round(70 * RIVAL.tempo[0]) * 10);
    expect(rivalGoal(1000, [600, 800], 1)).toBe(Math.round(70 * RIVAL.tempo[1]) * 10);
    expect(rivalGoal(1000, [0, 0], 0.5)).toBeGreaterThan(200);
    expect(rivalGoal(1000, [5000, 5000], 0.5)).toBeGreaterThan(4000);
  });

  it("not on the first day, not in the shift of the day; from day 2 they earn money bit by bit", async () => {
    expect((await shift(1)).state().rival).toBeNull();
    const g = await shift(2);
    expect(g.state().rival).toEqual({ bucks: 0 });
    g.inner.rival.tries = [];
    const goal = g.inner.rival.deals.reduce((n: number, x: { amount: number }) => n + x.amount, 0);
    g.wait(100);
    const half = g.state().rival!.bucks;
    expect(half).toBeGreaterThan(goal * 0.2);
    expect(half).toBeLessThan(goal * 0.8);
    g.wait(101);
    expect(g.state().phase).toBe("review");
    expect(g.state().rival).toBeNull();
    expect(g.state().review!.rival).toMatchObject({ bucks: goal, won: false, lunch: 0, duel: { us: 0, them: 1 } });
    // the shift of the day is the same for everybody, without them
    const h = await shift(1);
    h.inner.toLobby();
    await h.go({ t: "settings", mode: "daily" });
    await h.go({ t: "start" });
    expect(h.state().rival).toBeNull();
  });

  it("they ring up somebody: whoever is too slow loses the caller, whoever is quick gets more", async () => {
    const g = await shift(2);
    g.wait(5);
    g.inner.rival.deals = [];
    g.inner.rival.tries = [0];
    g.wait(1);
    const q = g.state().queue.find((x) => x.poach)!;
    expect(q.personaId).toBe("gustav");
    expect(g.state().queue.filter((x) => x.poach)).toHaveLength(1);
    g.wait(RIVAL.seconds + 1);
    expect(g.state().queue.some((x) => x.id === q.id)).toBe(false);
    expect(g.events.find((e) => e.kind === "poached")).toMatchObject({ amount: g.state().rival!.bucks });
    expect(g.state().rival!.bucks).toBeGreaterThan(0);

    // the second time a Bro is faster
    const h = await shift(2, ["Leon"], ["wilma"]);
    h.wait(5);
    h.inner.rival.tries = [0];
    h.wait(1);
    const w = h.state().queue.find((x) => x.poach)!;
    await h.go({ t: "answer", callId: w.id });
    expect(h.events.some((e) => e.kind === "snatched")).toBe(true);
    await h.go({ t: "scheme", callId: w.id, schemeId: "toaster" });
    expect(CONFUSED.de).toContain(h.state().calls[0].messages.findLast((m) => m.from === "caller")!.text);
    h.inner.io.brain = { respond: async () => ({ reply: "Gut!", delta: 9, hangUp: false, pays: true, amount: 200, notes: [], landed: [], flopped: [] }) };
    const plain = h.inner.world.persona("wilma").wallet * 200 * h.inner.hard.pay;
    h.wait(3);
    await h.go({ t: "say", callId: w.id, text: "Abgemacht!" });
    expect(h.state().bucks).toBe(Math.round((plain * RIVAL.pay) / 10) * 10);
  });

  it("they don't ring anybody up while all the Bros are busy", async () => {
    const g = await shift(2, ["Leon"]);
    g.wait(1);
    await g.go({ t: "answer", callId: g.state().queue[0].id });
    g.inner.rival.tries = [0];
    g.wait(20);
    expect(g.state().queue.some((x) => x.poach)).toBe(false);
    expect(g.inner.rival.tries).toHaveLength(1);
  });

  it("after five days the better week gets the cup, it helps, and it is in the saved game", async () => {
    const g = await shift(5);
    g.inner.duel = { us: 2, them: 1, cup: "them" };
    g.inner.rival.deals = [];
    g.inner.bucks = 300;
    const wallet = g.inner.wallet;
    await g.go({ t: "endDay" });
    const r = g.state().review!.rival!;
    expect(r).toMatchObject({ won: true, cup: "us", duel: { us: 3, them: 1, cup: "us" } });
    expect(g.inner.wallet).toBe(wallet + 300 + r.lunch);
    expect(r.lunch).toBeGreaterThan(0);
    expect(g.state().duel.cup).toBe("us");
    // a new week starts at zero, the cup stays on the shelf
    g.inner.day = 6;
    g.inner.startDay();
    expect(g.inner.duel).toEqual({ us: 0, them: 0, cup: "us" });
    expect(cleanDuel(JSON.parse(JSON.stringify({ us: 3, them: 1, cup: "us" })))).toEqual({ us: 3, them: 1, cup: "us" });
    for (const junk of [null, 4, "x", { us: -4, them: 99, cup: "me" }, { us: NaN }]) expect(["", "us", "them"]).toContain(cleanDuel(junk).cup);
    expect(cleanDuel({ us: -4, them: 99, cup: "me" })).toEqual({ us: 0, them: 5, cup: "" });
  });
});
