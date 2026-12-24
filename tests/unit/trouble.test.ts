import { describe, expect, it } from "vitest";
import { EVENTS, HAPPENINGS, pack, type HappeningId, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function shift(names = ["Leon", "Mia"], happenings = false) {
  let t = 1_000_000;
  let seed = 5;
  let last: RoomState | null = null;
  const heard: string[] = [];
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings, season: () => null, firstCallers: ["gustav"], send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  inner.motto = null;
  inner.bucks = 1000;
  const g = {
    inner, go, ids, heard, state: () => last!, h: () => last!.happening!, call: () => last!.calls[0],
    wait: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    async phone() {
      await go({ t: "answer", callId: last!.queue[0].id });
      await go({ t: "scheme", callId: last!.calls[0].id, schemeId: "toaster" });
      inner.io.brain = { respond: async (x: { message: string }) => (heard.push(x.message), { reply: "Das ist wirklich eine sehr lange Antwort ueber meinen Toaster.", delta: 2, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
    },
    async say(text: string) { t += 3000; await go({ t: "say", callId: last!.calls[0].id, text }); return { mine: last!.calls[0].messages.filter((m) => m.from === "player").at(-1), answer: last!.calls[0].messages.filter((m) => m.from === "caller").at(-1)!.text }; },
    trigger: (id: HappeningId) => { eng.trigger(id); eng.flush(); },
  };
  return g;
}

describe("trouble at the office", () => {
  it("is announced in both languages, and spares the very first day", async () => {
    for (const id of ["leak", "ants", "frost", "cat"] as const) {
      expect(HAPPENINGS[id].seconds).toBeLessThan(40);
      expect(pack("en").happenings[id].title).not.toBe(pack("de").happenings[id].title);
      expect(EVENTS.later).toContain(id);
    }
    const g = await shift(["Leon"], true);
    const seen = [new Set<string>(), new Set<string>()];
    for (const [k, day] of [1, 2].entries()) { g.inner.day = day; for (let i = 0; i < 200; i++) for (const x of g.inner.planHappenings(0, 480)) seen[k].add(x.id); }
    for (const id of EVENTS.later) expect([seen[0].has(id), seen[1].has(id)], id).toEqual([false, true]);
    expect(seen[1].size).toBe(Object.keys(HAPPENINGS).length);
  });

  it("the roof: whoever puts buckets below stays dry and sells the water, the others swim", async () => {
    const g = await shift();
    const rain = async (work: boolean) => {
      g.inner.bucks = 1000;
      g.trigger("leak");
      let highest = 0;
      for (let i = 0; i < 30 && g.state().happening?.id === "leak"; i++) {
        g.wait(1);
        highest = Math.max(highest, g.state().happening?.water ?? 0);
        expect(g.state().happening?.drips?.length ?? 0).toBeLessThanOrEqual(EVENTS.leaks + 1);
        if (work) for (const d of g.state().happening?.drips ?? []) await g.go({ t: "join", n: d.id }, d.id % 2);
      }
      g.wait(1);
      expect(g.state().happening).toBeNull();
      return { highest, bucks: g.state().bucks - 1000 };
    };
    const busy = await rain(true);
    expect(busy.highest).toBeLessThan(40);
    expect(busy.bucks).toBeGreaterThan(50);
    const lazy = await rain(false);
    expect(lazy.highest).toBeGreaterThan(80);
    expect(lazy.bucks).toBe(-80);
    await g.go({ t: "join", n: 999 });
  });

  it("ants carry letters away until the last one is gone, and nobody misunderstands the player", async () => {
    const g = await shift();
    await g.phone();
    g.trigger("ants");
    const { mine, answer } = await g.say("Guten Tag!");
    expect(mine!.text).toBe("Guten Tag!");
    expect(answer).toContain("·");
    expect((answer.match(/·/g) ?? []).length / answer.length).toBeLessThan(0.45);
    const trust = g.call().trust;
    for (const n of g.h().notes!) await g.go({ t: "join", n }, n % 2);
    expect(g.call().trust).toBe(trust + EVENTS.antTrust);
    expect((await g.say("Noch da?")).answer).not.toContain("·");
  });

  it("frozen Bros can't pick up or speak; helping each other is twice as fast", async () => {
    const g = await shift();
    await g.phone();
    const ends = g.call().endsAt;
    g.trigger("frost");
    expect(g.h().ice).toEqual({ [g.ids[0]]: EVENTS.ice, [g.ids[1]]: EVENTS.ice });
    expect(g.call().endsAt).toBe(ends + HAPPENINGS.frost.seconds * 1000);
    const n = g.call().messages.length;
    await g.say("Hallo?");
    expect(g.call().messages).toHaveLength(n);
    await g.go({ t: "join" }); // my own
    await g.go({ t: "join", n: 0 }, 1); // Mia knocks on Leon's
    expect(g.h().ice![g.ids[0]]).toBe(EVENTS.ice - 1 - EVENTS.iceHelp);
    for (let i = 0; i < 9; i++) await g.go({ t: "join", n: 0 }, 1);
    expect(g.h().ice![g.ids[0]]).toBe(0);
    await g.say("Hallo!");
    expect(g.call().messages.length).toBeGreaterThan(n);
    const bucks = g.state().bucks;
    for (let i = 0; i < 9; i++) await g.go({ t: "join", n: 1 });
    expect(g.state().bucks).toBeGreaterThan(bucks);
    g.wait(1);
    expect(g.state().happening).toBeNull();
    expect(g.call().endsAt).toBeLessThan(ends + 12_000); // the pause was only as long as it took
    for (const bad of [77, -1, "x"]) await g.go({ t: "join", n: bad });
  });

  it("the cat types along until she purrs", async () => {
    const g = await shift(["Leon"]);
    await g.phone();
    g.trigger("cat");
    expect(g.h().taps).toBe(EVENTS.strokes + EVENTS.strokesPerPlayer);
    const { mine } = await g.say("Guten Tag!");
    expect(mine!.text).toMatch(/^Guten Tag! .+/);
    expect(g.heard.at(-1)).toBe("Guten Tag!"); // the caller only hears the Bro
    const trust = g.call().trust;
    for (let i = 0; i < 40; i++) await g.go({ t: "join" });
    expect(g.call().trust).toBe(trust + EVENTS.purr);
    expect((await g.say("Weiter geht's.")).mine!.text).toBe("Weiter geht's.");
    g.wait(2);
    expect(g.state().happening).toBeNull();
  });
});
