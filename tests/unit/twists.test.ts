import { describe, expect, it } from "vitest";
import { PERSONAS, SCHEMES, SHOP, TWIST, TWISTS, TWIST_FANS, pack, twistOf, type RoomState, type TwistId } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function call(schemeId: string, delta: number) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const eng = new GameEngine("K7QX2", { now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.5 }), daySecondsOverride: 900, happenings: false, season: () => null, firstCallers: ["wilma"], send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  inner.motto = null;
  inner.schemes = SCHEMES.filter((s) => !s.season).map((s) => s.id);
  await go({ t: "answer", callId: last!.queue[0].id });
  const before = last!.calls[0].endsAt;
  await go({ t: "scheme", callId: last!.calls[0].id, schemeId });
  inner.io.brain = { respond: async () => ({ reply: "Aha.", delta, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
  return {
    inner, go, state: () => last!, more: last!.calls[0].endsAt - before, call: () => last!.calls[0],
    async say() { t += 3000; await go({ t: "say", callId: last!.calls[0].id, text: "Das ist so." }); return last!.calls[0].messages.filter((m) => m.from === "player").at(-1)!.delta; },
  };
}

describe("schemes with a side effect", () => {
  it("can be bought, are complete in both languages, and tell what they do", () => {
    for (const id of Object.keys(TWISTS) as TwistId[]) {
      const [de, en] = [pack("de").scheme(id)!, pack("en").scheme(id)!];
      expect(de.shop).toBe(true);
      expect(SHOP.find((x) => x.scheme === id), id).toBeTruthy();
      expect(en.title).not.toBe(de.title);
      for (const s of [de, en]) {
        expect(s.pitch).toHaveLength(2);
        for (const line of s.pitch) expect(s.keywords.some((k) => line.toLowerCase().includes(k)), line).toBe(true);
      }
      // somebody loves it, somebody hates it
      const n = Object.values(TWIST_FANS[id]);
      expect(Math.max(...n)).toBeGreaterThanOrEqual(10);
      expect(Math.min(...n)).toBeLessThanOrEqual(-10);
      for (const p of PERSONAS) expect(p.schemeAffinity[id], `${p.id}/${id}`).toBeTypeOf("number");
    }
    expect(twistOf("toaster")).toBeUndefined();
    expect(twistOf("constructor")).toBeUndefined();
  });

  it("the stairs only go up, the echo doubles down, Monday leaks time", async () => {
    expect(await (await call("toaster", -12)).say()).toBe(-12);
    expect(await (await call("stairs", -12)).say()).toBe(-TWIST.stairs);
    expect(await (await call("stairs", 8)).say()).toBe(8);
    expect(await (await call("echo", 8)).say()).toBe(12);
    expect(await (await call("echo", -8)).say()).toBe(-12);
    expect((await call("toaster", 0)).more).toBe(0);
    expect((await call("monday", 0)).more).toBe(TWIST.monday * 1000);
  });

  it("every hacked file proves that the wifi sleepwalks", async () => {
    for (const [scheme, gain] of [["toaster", 0], ["wifi", TWIST.wifi]] as const) {
      const g = await call(scheme, 0);
      const before = g.call().trust;
      await g.go({ t: "hack", callId: g.call().id }, 1);
      const h = g.state().hacks[0]; // the very first one is always the simple one: tap the codes in this order
      for (const code of h.sequence) await g.go({ t: "tap", index: h.grid.indexOf(code) }, 1);
      expect(g.state().hacks[0].result).toBe("win");
      expect(g.call().intel).toHaveLength(1);
      expect(g.call().trust - before, scheme).toBe(gain);
    }
  });
});
