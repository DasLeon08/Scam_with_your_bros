import { describe, expect, it } from "vitest";
import { CURIO, CURIOS, CURIO_KINDS, CURIO_PERK, PERSONAS, PAIRS, RULES, cleanSave, curioOf, curioPerks, type CurioKind, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(seed = 5, more: string[] = []) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = ["Leon", ...more].map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, a: ids[0], inner, state: () => last!, call: () => last!.calls.at(-1)!,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async start(day = 2) { await g.do({ t: "start" }); inner.day = day; inner.wish = "loud"; return g; },
    /** Closes a deal with this caller. */
    async deal(who: string, price = 200) {
      inner.queue = [];
      inner.io.firstCallers = [who];
      inner.spawnCaller();
      eng.flush();
      const callId = last!.queue[0].id;
      await g.do({ t: "answer", callId });
      await g.do({ t: "scheme", callId, schemeId: "toaster" });
      const c = inner.calls.at(-1);
      Object.assign(c.mind.done, { who: true, what: true, proof: true, price: true });
      c.mind.price = price;
      c.trust = 95;
      g.advance(3);
      await g.do({ t: "say", callId, text: "Abgemacht, so machen wir das!" });
      expect(g.call().outcome).toBe("paid");
      return g.call();
    },
  };
  return g;
}

describe("the cabinet of curiosities", () => {
  it("every honest caller owns one; each kind can be completed without the guests of the season", () => {
    const honest = PERSONAS.filter((p) => !p.baiter);
    expect(CURIOS.map((x) => x.id).sort()).toEqual([...honest.map((p) => p.id), ...PAIRS.de.map((p) => p.id)].sort());
    for (const k of Object.keys(CURIO_KINDS) as CurioKind[]) expect(CURIOS.filter((x) => x.kind === k && !PERSONAS.find((p) => p.id === x.id)?.season).length, k).toBeGreaterThanOrEqual(CURIO.set);
    for (const x of CURIOS) for (const lang of ["de", "en"] as const) {
      expect(x.name[lang] && x.sign[lang] && x.offer[lang], x.id).toBeTruthy();
      expect(x.name[lang] + x.sign[lang] + x.offer[lang], x.id).not.toMatch(/ß/);
    }
    expect(PAIRS.de.every((p) => curioOf(p.id))).toBe(true);
    expect(new Set(CURIOS.map((x) => x.emoji)).size).toBe(CURIOS.length);
  });

  it("the second deal of a shift comes with an offer: the thing instead of the money", async () => {
    const g = await room().start();
    g.inner.io.random = () => 0.99; // no luck: only the sure one
    await g.deal("gustav");
    expect(g.call().trade).toBeUndefined();
    const call = await g.deal("lotte");
    expect(call.trade).toMatchObject({ id: "lotte", taken: false });
    expect(call.messages.at(-1)!.text).toBe(curioOf("lotte")!.offer.de);
    const before = g.state();
    const mine = before.players[0].stats.bucks;
    await g.do({ t: "trade", callId: call.id });
    expect(g.state().bucks).toBe(before.bucks - call.amount!);
    expect(g.state().players[0].stats.bucks).toBe(mine - call.amount!);
    expect(g.state().cabinet).toEqual([{ id: "lotte", worth: call.amount, price: 0 }]);
    expect(g.call().trade!.taken).toBe(true);
    // only once
    await g.do({ t: "trade", callId: call.id });
    expect(g.state().bucks).toBe(before.bucks - call.amount!);
    // what is in the cabinet isn't offered again
    g.inner.offers = 0;
    expect((await g.deal("lotte")).trade).toBeUndefined();
  });

  it("not on the first day, not too late, not for others, and not if the money is gone", async () => {
    const g = await room(5, ["Mia"]).start(1);
    g.inner.io.random = () => 0;
    expect((await g.deal("gustav")).trade).toBeUndefined();
    g.inner.day = 2;
    let c = await g.deal("lotte");
    await g.do({ t: "trade", callId: c.id }, g.ids[1]);
    expect(g.state().cabinet).toEqual([]);
    g.advance(CURIO.think + 2);
    await g.do({ t: "trade", callId: c.id });
    expect(g.state().cabinet).toEqual([]);
    c = await g.deal("kiki");
    expect(c.trade).toBeDefined();
    g.inner.bucks = 10;
    await g.do({ t: "trade", callId: c.id });
    expect(g.state().cabinet).toEqual([]);
    expect(g.inner.bucks).toBe(10);
  });

  it("three of a kind help while they stand there", async () => {
    const things = (kind: CurioKind) => CURIOS.filter((x) => x.kind === kind).slice(0, 3).map((x) => ({ id: x.id, worth: 200 }));
    expect(curioPerks(things("loud").slice(0, 2))).toEqual([]);
    expect(curioPerks([...things("loud"), ...things("shiny")])).toEqual(["loud", "shiny"]);
    const g = await room().start();
    const wait = async (cabinet: object[]) => {
      Object.assign(g.inner, { cabinet, queue: [] });
      g.inner.spawnCaller();
      g.eng.flush();
      return g.state().queue[0].expiresAt - g.state().now;
    };
    expect(await wait(things("loud"))).toBeCloseTo((await wait([])) * CURIO_PERK.loudWait, -1);
    const time = async (cabinet: object[]) => {
      await wait(cabinet);
      const callId = g.state().queue[0].id;
      await g.do({ t: "answer", callId });
      const left = g.call().endsAt - g.state().now;
      await g.do({ t: "hangup", callId });
      return left;
    };
    expect((await time(things("tasty"))) - (await time([]))).toBe(CURIO_PERK.tastySeconds * 1000);
    const pay = async (cabinet: object[], who: string) => {
      g.inner.cabinet = cabinet;
      return (await g.deal(who, 300)).amount!;
    };
    expect(await pay(things("shiny"), "gustav")).toBeGreaterThan(await pay([], "gustav"));
    // the shift of the day is the same for everybody
    g.inner.daily = { date: "2026-01-01" };
    g.inner.cabinet = things("loud");
    expect(g.inner.perk("loud")).toBe(false);
  });

  it("the flea market: tonight's price stays, the wish pays more, and only the host sells", async () => {
    const g = await room(5, ["Mia"]).start();
    g.inner.cabinet = [{ id: "gustav", worth: 200 }, { id: "lotte", worth: 200 }];
    g.inner.io.random = () => 0.4; // the same mood for both
    await g.do({ t: "endDay" });
    expect(g.state().cabinet.map((x) => x.price)).toEqual([0, 0]);
    await g.do({ t: "sell", id: "gustav" });
    expect(g.state().cabinet).toHaveLength(2);
    await g.do({ t: "toShop" });
    const [loud, tasty] = g.state().cabinet.map((x) => x.price);
    expect(loud).toBe(tasty * CURIO.wish);
    await g.do({ t: "sell", id: "gustav" }, g.ids[1]);
    expect(g.state().cabinet).toHaveLength(2);
    const wallet = g.state().wallet;
    await g.do({ t: "sell", id: "gustav" });
    expect(g.state().wallet).toBe(wallet + loud);
    expect(g.state().cabinet).toEqual([{ id: "lotte", worth: 200, price: tasty }]);
    // the next evening there are new prices and another wish
    const wish = g.state().wish;
    await g.do({ t: "nextDay" });
    expect(g.state().wish).not.toBe(wish);
    expect(g.state().cabinet[0].price).toBe(0);
  });

  it("the cabinet is in the saved game, without nonsense; a new game starts empty", async () => {
    const g = await room().start();
    g.inner.cabinet = [{ id: "lotte", worth: 220 }];
    const save = JSON.parse(JSON.stringify(g.inner.saveGame()));
    expect(cleanSave(save)!.cabinet).toEqual([{ id: "lotte", worth: 220 }]);
    save.cabinet = [{ id: "lotte", worth: 9e9 }, { id: "lotte", worth: 1 }, { id: "nope", worth: 5 }, null];
    expect(cleanSave(save)!.cabinet).toEqual([{ id: "lotte", worth: 5000 }]);
    delete save.cabinet;
    expect(cleanSave(save)!.cabinet).toEqual([]);
    g.inner.fresh();
    expect(g.inner.cabinet).toEqual([]);
    expect(RULES.maxPlayers).toBe(8);
  });
});
