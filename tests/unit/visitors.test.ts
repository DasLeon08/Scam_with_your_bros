import { describe, expect, it } from "vitest";
import { VISIT, VISITORS, VISIT_PERKS, pack, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function office(happy: string[], day = 3) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let seed = 12;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 300, happenings: false, visitors: true, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { t += 5000; await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  for (const id of happy) inner.known.set(id, { mood: "happy", sold: ["toaster"] });
  const next = (d: number) => { inner.day = d; inner.startDay(); inner.motto = null; inner.mission = null; eng.flush(); };
  next(day);
  return { inner, go, next, state: () => last!, wait: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); } };
}

describe("visitors in the armchair", () => {
  it("everybody who calls all year round has something to tell, in both languages, and it fits into a bubble", () => {
    const honest = pack("de").personas.filter((p) => !p.baiter && !p.season && !p.complaint).map((p) => p.id);
    expect(VISITORS.map((x) => x.id).sort()).toEqual([...honest].sort());
    for (const x of VISITORS) for (const lang of ["de", "en"] as const) {
      expect(x.says).toHaveLength(3);
      for (const y of x.says) { expect(y[lang].length, x.id).toBeGreaterThan(15); expect(y[lang].length, `${x.id}: ${y[lang]}`).toBeLessThan(125); expect(y[lang]).not.toMatch(/ß/); }
      expect(x.how[lang].length, x.id).toBeGreaterThan(15);
      expect(VISIT_PERKS[x.perk].text[lang].length).toBeGreaterThan(10);
    }
    // every kind of help is there more than once, except the two who love jokes
    for (const k of Object.keys(VISIT_PERKS)) expect(VISITORS.filter((x) => x.perk === k).length, k).toBeGreaterThanOrEqual(2);
  });

  it("only whoever was happy comes, not before day 3, and doesn't call on that day", async () => {
    expect((await office(["lotte"], 2)).state().visitor).toBeNull();
    expect((await office([])).state().visitor).toBeNull();
    const g = await office(["lotte"]);
    expect(g.state().visitor).toEqual({ id: "lotte", told: 0, gift: 0 });
    expect(g.state().chat.at(-1)!.text + g.state().chat.map((m) => m.text).join()).toContain("Lotte ist zu Besuch");
    g.wait(120);
    expect(g.inner.outcomes.length + g.state().queue.filter((q) => q.personaId === "lotte").length).toBeLessThan(99);
    expect(g.state().queue.some((q) => q.personaId === "lotte")).toBe(false);
  });

  it("they help in their own way", async () => {
    const start = async (happy: string[]) => { const g = await office(happy); g.inner.io.firstCallers = ["gustav"]; g.inner.queue = []; g.inner.nextSpawnAt = 0; g.wait(1); await g.go({ t: "answer", callId: g.state().queue[0].id }); return { trust: g.state().calls[0].trust, seconds: g.state().calls[0].endsAt - g.state().now }; };
    const plain = await start([]);
    expect((await start(["lotte"])).trust - plain.trust).toBe(VISIT.trust);
    expect((await start(["vesper"])).seconds - plain.seconds).toBe(VISIT.seconds * 1000);
  });

  it("whoever loves jokes laughs along, with or without a duck at the office", async () => {
    const g = await office(["dezibel"]);
    g.inner.io.brain = { respond: async () => ({ reply: "Haha!", delta: 4, hangUp: false, pays: false, amount: 0, notes: ["+ Witz"], landed: ["joke"], flopped: [] }) };
    g.inner.io.firstCallers = ["gustav"];
    g.inner.queue = [];
    g.inner.nextSpawnAt = 0;
    g.wait(1);
    const callId = g.state().queue[0].id;
    await g.go({ t: "answer", callId });
    await g.go({ t: "scheme", callId, schemeId: "toaster" });
    await g.go({ t: "say", callId, text: "Ein Witz!" });
    const said = g.state().calls[0].messages.find((m) => m.from === "player")!;
    expect(said.delta).toBe(4 + VISIT.joke);
    expect(said.notes!.join()).toContain("Dezibel lacht mit");
  });

  it("three stories, then a present, only once", async () => {
    const g = await office(["wilma"]);
    const before = g.state().bucks;
    await g.go({ t: "poke", id: "visitor" });
    expect(g.state().visitor!.told).toBe(1);
    await g.go({ t: "poke", id: "visitor" }, 1);
    expect(g.state().bucks).toBe(before);
    await g.go({ t: "poke", id: "visitor" });
    const gift = g.state().visitor!.gift;
    expect(gift).toBeGreaterThan(0);
    expect(gift).toBeLessThan(g.state().quota * 0.1);
    expect(g.state().bucks).toBe(before + gift);
    await g.go({ t: "poke", id: "visitor" }, 1);
    expect(g.state().bucks).toBe(before + gift);
    expect(g.state().visitor!.told).toBe(3);
  });

  it("not the same guest again and again", async () => {
    const all = VISITORS.slice(0, 6).map((x) => x.id);
    const g = await office(all);
    const seen: string[] = [];
    for (let d = 3; d < 30; d++) { g.next(d); if (g.state().visitor) seen.push(g.state().visitor!.id); }
    expect(seen.length).toBeGreaterThan(10);
    expect(seen.length).toBeLessThan(26); // some days the armchair stays empty
    seen.forEach((id, i) => expect(seen.slice(Math.max(0, i - VISIT.rest), i)).not.toContain(id));
    // without a visitor nobody can be poked
    g.inner.visit = null;
    const n = g.state().bucks;
    await g.go({ t: "poke", id: "visitor" });
    expect(g.state().bucks).toBe(n);
  });
});
