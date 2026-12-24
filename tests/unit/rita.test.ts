import { describe, expect, it } from "vitest";
import { COMPLAINTS, RITA, RITAS, RITA_SAYS, SOOTHE, cleanSave, pack, type Need, type RoomState } from "../../shared/src";
import { SmartBrain, read } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(lang: "de" | "en" = "de", seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, state: () => last!, call: () => last!.calls.at(-1)!,
    advance: (s: number) => { for (let k = 0; k < s; k++) { t += 1000; eng.tick(); } eng.flush(); },
    do: async (msg: object) => { await eng.handle(a, msg as never); eng.flush(); },
    /** Day 3, money in the till, and she rings. */
    async ring() {
      await g.do({ t: "settings", lang });
      await g.do({ t: "start" });
      Object.assign(inner, { day: 3, bucks: 1000, spawned: RITA.after, baiters: 9, queue: [] });
      inner.spawnCaller();
      eng.flush();
      expect(last!.queue[0].personaId).toBe("rita");
      return g;
    },
    async answer() { await g.do({ t: "answer", callId: last!.queue[0].id }); return g; },
    async say(text: string) { g.advance(2); await g.do({ t: "say", callId: g.call().id, text }); return g.call().messages.filter((m) => m.from === "player").at(-1)!; },
    needs: (): Need[] => inner.grievance(inner.calls.at(-1)).needs,
  };
  return g;
}
const right = (needs: Need[], lang: "de" | "en" = "de", k = 0) => SOOTHE[needs[0]][k][lang];

describe("Complaints Rita", () => {
  it("every sentence does what it is meant for, and every need comes up", () => {
    for (const lang of ["de", "en"] as const) {
      const scheme = pack(lang).scheme("toaster")!;
      for (const [need, lines] of Object.entries(SOOTHE)) for (const x of lines) {
        const { intents } = read(x[lang], RITAS[lang], scheme);
        expect(intents.has(need as Need), `${lang} ${need}: ${x[lang]}`).toBe(true);
        expect(intents.has("rude"), x[lang]).toBe(false);
      }
      for (const list of [RITA_SAYS[lang].good, RITA_SAYS[lang].meh, RITA_SAYS[lang].bad]) expect(list.length).toBeGreaterThan(3);
      expect(pack(lang).persona("rita")).toBe(RITAS[lang]);
    }
    expect(new Set(COMPLAINTS.flatMap((c) => c.needs))).toEqual(new Set(Object.keys(SOOTHE)));
    expect(COMPLAINTS.length).toBeGreaterThan(RITA.turns);
    for (const c of COMPLAINTS) expect(c.text.de + c.feels.de).not.toMatch(/ß/);
  });

  it("calls once a week from the third day, and only when there is something to take", async () => {
    const g = await room().ring();
    expect(g.state().queue[0].claim).toBe(Math.round((g.state().quota * RITA.claim) / 10) * 10);
    const calls = (day: number, bucks: number) => {
      Object.assign(g.inner, { day, bucks, spawned: RITA.after, baiters: 9, queue: [] });
      g.inner.spawnCaller();
      return g.inner.queue[0]?.personaId === "rita";
    };
    expect(calls(4, 1000)).toBe(false); // already this week
    expect(calls(8, 0)).toBe(false); // nothing to take
    expect(calls(8, 1000)).toBe(true);
    expect(cleanSave(JSON.parse(JSON.stringify(g.inner.saveGame())))!.rita).toBe(2);
  });

  it("hear what she needs: she calms down, and leaves a tip", async () => {
    for (const lang of ["de", "en"] as const) {
      const g = await (await room(lang).ring()).answer();
      const before = g.inner.bucks;
      expect(g.call()).toMatchObject({ trust: RITA.start, rita: { left: RITA.turns } });
      expect(g.call().suggest).toHaveLength(3);
      let said = 0;
      while (!g.call().ended) {
        const trust = g.call().trust;
        const m = await g.say(right(g.needs(), lang, said++ % 2));
        expect(m.delta, m.text).toBe(RITA.right);
        if (!g.call().ended) expect(g.call().trust).toBe(trust + RITA.right);
      }
      expect(g.call().outcome).toBe("calmed");
      expect(g.inner.bucks).toBe(before + g.call().amount!);
      expect(g.call().amount).toBeGreaterThan(0);
    }
  });

  it("one of the three ideas is always the right one", async () => {
    const g = await (await room().ring()).answer();
    for (let i = 0; i < RITA.turns && !g.call().ended; i++) {
      const needs = g.needs();
      const good = g.call().suggest.filter((x) => needs.some((n) => SOOTHE[n].some((y) => y.de === x)));
      expect(good.length).toBe(1);
      await g.say(good[0]);
    }
    expect(g.call().outcome).toBe("calmed");
  });

  it("pushing and insults make it worse; the angrier she stays, the more she takes", async () => {
    const g = await (await room().ring()).answer();
    const { claim } = g.call().rita!;
    const before = g.inner.bucks;
    expect((await g.say("Schnell, das Angebot gilt nur heute!")).delta).toBeLessThan(0);
    expect((await g.say("Sie sind eine Idiotin!")).delta).toBe(RITA.rude);
    while (!g.call().ended) await g.say("Der Zug fährt um acht.");
    expect(g.call().outcome).toBe("refund");
    expect(g.call().amount).toBe(claim);
    expect(g.inner.bucks).toBe(before - claim);
    expect(g.state().players[0].stats.hangups).toBe(0);
  });

  it("hanging up or not answering costs everything, but never more than there is", async () => {
    let g = await (await room().ring()).answer();
    const { claim } = g.call().rita!;
    await g.do({ t: "hangup", callId: g.call().id });
    expect(g.call()).toMatchObject({ outcome: "refund", amount: claim });
    expect(g.inner.bucks).toBe(1000 - claim);
    g = await room().ring();
    g.inner.bucks = 50;
    g.advance((g.state().queue[0].expiresAt - g.state().now) / 1000 + 2);
    expect(g.inner.bucks).toBe(0);
    g = await (await room().ring()).answer();
    g.inner.calls[0].trust = 60;
    g.advance(RITA.seconds + 1);
    expect(g.call().outcome).toBe("refund");
    expect(g.call().amount).toBe(Math.round((g.call().rita!.claim * 0.4) / 10) * 10);
  });

  it("a secret from her PC helps, and nobody can put her through", async () => {
    const g = await (await room().ring()).answer();
    const c = g.inner.calls[0];
    c.intel.push({ id: "katze", label: "x", by: "Mia", used: false });
    const m = await g.say(`${right(g.needs())} Und grüssen Sie Herrn Umtausch!`);
    expect(m.delta).toBe(RITA.right + RITA.intel);
    expect(c.intel[0].used).toBe(true);
    await g.do({ t: "transfer", callId: c.id, role: "doctor" });
    expect(g.call().offer).toBeFalsy();
    await g.do({ t: "duo", callId: c.id, role: "kind" });
    expect(g.call().duo).toBeFalsy();
  });
});
