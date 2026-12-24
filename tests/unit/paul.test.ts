import { describe, expect, it } from "vitest";
import { PAUL_ASKS, PAUL_CALLS, TALENT, TALENTS, cleanSave, paulTitle, priceFor, pack, teamFactor, type GameEvent, type RoomState, type TalentId } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names = ["Leon"], first = ["gustav", "lotte"], seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, firstCallers: [...first], send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event as GameEvent); } });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, a: ids[0], inner, events, state: () => last!, call: () => last!.calls.at(-1)!,
    advance: (s: number, look = () => {}) => { for (let k = 0; k < s; k++) { t += 1000; eng.tick(); eng.flush(); look(); } },
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async start(...talents: TalentId[]) { await g.do({ t: "start" }); inner.talents = talents; return g; },
    async nextDay() { await g.do({ t: "endDay" }); await g.do({ t: "nextDay" }); },
    async answer() {
      const callId = last!.queue[0].id;
      await g.do({ t: "answer", callId });
      await g.do({ t: "scheme", callId, schemeId: "toaster" });
      return callId;
    },
    async say(text: string) { g.advance(3); await g.do({ t: "say", callId: g.call().id, text }); },
  };
  return g;
}

describe("Paul's career", () => {
  it("the talents and his calls are complete in both languages", () => {
    expect(new Set(TALENTS.map((x) => x.id)).size).toBe(TALENTS.length);
    for (const x of TALENTS) for (const lang of ["de", "en"] as const) expect([x.name[lang], x.text[lang], x.proud[lang]].every((s) => s.length > 5 && !/ß/.test(s)), x.id).toBe(true);
    for (const lang of ["de", "en"] as const) {
      expect(PAUL_ASKS[lang]).toHaveLength(3);
      expect(PAUL_CALLS[lang].busy).toHaveLength(3);
      for (const line of PAUL_CALLS[lang].won) expect(line).toContain("{n}");
      for (const line of [...PAUL_CALLS[lang].won, ...PAUL_CALLS[lang].lost]) expect(line).toContain("{c}");
    }
    expect(paulTitle(0, "de")).toBe("Praktikant");
    expect(paulTitle(99, "en")).toBe("Legend (unpaid)");
  });

  it("asks on the second day; one of two, and it stays", async () => {
    const g = await room().start();
    expect(g.state().paul).toMatchObject({ talents: [], offer: [] });
    await g.nextDay();
    const { offer } = g.state().paul!;
    expect(offer).toHaveLength(2);
    await g.do({ t: "paul", id: TALENTS.find((x) => !offer.includes(x.id))!.id }); // not on offer
    expect(g.state().paul!.talents).toEqual([]);
    await g.do({ t: "paul", id: offer[1] });
    expect(g.state().paul).toMatchObject({ talents: [offer[1]], offer: [] });
    await g.nextDay();
    expect(g.state().paul!.offer).toHaveLength(2);
    expect(g.state().paul!.offer).not.toContain(offer[1]);
    // not answered: he asks again, but doesn't get two at once
    const again = g.state().paul!.offer;
    g.inner.day = 4;
    await g.nextDay();
    expect(g.state().paul!.offer).toEqual(again);
    const save = JSON.parse(JSON.stringify(g.inner.saveGame()));
    expect(cleanSave({ ...save, paul: [offer[1], "nope", offer[1]] })!.paul).toEqual([offer[1]]);
  });

  it("with friends he keeps it to himself", async () => {
    const g = await room(["Leon", "Mia"]).start("nose", "hold", "seller");
    expect(g.state().paul).toBeNull();
    expect(g.inner.knows("nose")).toBe(false);
    await g.nextDay();
    expect(g.inner.paulOffer).toEqual([]);
    g.eng.disconnect(g.ids[1], true);
    expect(g.inner.knows("nose")).toBe(true); // alone again
  });

  it("coffee: once per call, when trust is low", async () => {
    const g = await room().start("coffee");
    await g.answer();
    g.inner.calls[0].trust = 27;
    await g.say("Schnell, schnell, das muss jetzt sofort sein!");
    const c = g.call();
    expect(c.messages.filter((m) => m.text.includes("Kaffeeduft"))).toHaveLength(1);
    expect(c.trust).toBeGreaterThanOrEqual(TALENT.coffee);
    if (!c.ended) {
      await g.say("Sofort, habe ich gesagt!");
      expect(g.call().messages.filter((m) => m.text.includes("Kaffeeduft"))).toHaveLength(1);
    }
  });

  it("notes: a sentence for exactly this caller, with something extra", async () => {
    const g = await room().start("notes");
    await g.answer();
    expect(g.call().note).toBeUndefined();
    await g.say("Guten Tag, hier ist Leon von Bros Inc.");
    await g.say("Ihr Toaster hat leider einen Virus!");
    const note = g.call().note!;
    expect(note.length).toBeGreaterThan(10);
    expect(note).not.toContain("{");
    await g.say(note);
    expect(g.call().messages.filter((m) => m.from === "player").at(-1)!.notes!.join()).toContain("Zettel von Paul");
    expect(g.call().note).not.toBe(note);
  });

  it("hold music, a good nose, coupons, and two pokes for the pigeon", async () => {
    let g = await room().start("hold", "nose", "handy");
    const q = g.state().queue[0];
    g.advance((q.expiresAt - g.state().now) / 1000 + 2);
    expect(g.state().queue[0]?.id).toBe(q.id);
    g.advance(TALENT.hold + 1);
    expect(g.state().queue.some((x) => x.id === q.id)).toBe(false);
    g.inner.queue = [];
    g.inner.io.firstCallers = ["bluemchen"];
    g.inner.spawnCaller();
    g.eng.flush();
    expect(g.state().queue[0].suspect).toBe(true);
    g.eng.trigger("pigeon");
    expect(g.inner.happening.taps).toBe(2);
    g = await room().start("saver");
    await g.do({ t: "endDay" });
    await g.do({ t: "toShop" });
    expect(g.state().priceFactor).toBeCloseTo(teamFactor(1) * TALENT.saver);
    expect(priceFor(pack("de").shop[0].price, g.state().priceFactor)).toBeLessThan(priceFor(pack("de").shop[0].price, teamFactor(1)));
  });

  it("makes calls himself while you are talking, sometimes with success", async () => {
    let won = 0;
    let lost = 0;
    for (let seed = 1; seed <= 14; seed++) {
      const g = await room(["Leon"], ["gustav", "kiki"], seed * 101).start("seller");
      await g.answer();
      g.inner.queue = [];
      g.inner.spawnCaller();
      g.inner.nextSpawnAt = Infinity;
      const before = g.inner.bucks;
      let busy = false;
      g.advance(TALENT.wait + TALENT.talk[1] + 5, () => { busy ||= !!g.state().intern?.startsWith("☎️"); g.inner.calls[0].endsAt += 1000; });
      expect(busy).toBe(true);
      expect(g.state().queue).toEqual([]);
      const e = g.events.filter((x) => x.kind === "paul");
      expect(e).toHaveLength(1);
      const { amount, text } = e[0] as { amount: number; text: string };
      expect(text).toContain("Kiki");
      expect(g.inner.bucks).toBe(before + amount);
      if (amount) won++;
      else lost++;
    }
    expect(won).toBeGreaterThan(lost);
    expect(lost).toBeGreaterThan(0);
  });

  it("doesn't touch VIPs or pairs, and hacks when nobody rings", async () => {
    const g = await room(["Leon"], ["lotte", "streithahn"]).start("seller");
    await g.answer();
    g.inner.queue = [];
    g.inner.spawnCaller();
    g.inner.nextSpawnAt = Infinity;
    g.advance(TALENT.wait + 10, () => { g.inner.calls[0].endsAt += 1000; });
    expect(g.inner.paulCall).toBeNull();
    expect(g.state().queue).toHaveLength(1);
    expect(g.state().intern).toMatch(/💻|☕|📎|🪴|🖨️/u);
  });
});
