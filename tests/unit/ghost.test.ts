import { describe, expect, it } from "vitest";
import { GHOST, darkChoices, darkLines, pack, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function night(callers: string[], kind = "ghost") {
  let t = 1_000_000;
  let seed = 7;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, wrong: true, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); } });
  const a = eng.join({ name: "Leon", color: "", hair: "" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object) => { await eng.handle(a, msg as never); eng.flush(); };
  await go({ t: "start" });
  inner.day = 4;
  inner.omen = { day: kind };
  inner.queue = [];
  inner.io.firstCallers = [...callers];
  const ring = async () => { inner.queue = []; inner.spawnCaller(); eng.flush(); inner.touch(); eng.flush(); return last!.queue[0]; };
  return { inner, go, ring, events, state: () => last!, call: () => last!.calls.at(-1)!, wait: (s: number) => { t += s * 1000; }, answer: async () => { const q = await ring(); await go({ t: "answer", callId: q.id }); return q; } };
}

describe("the ghost hour", () => {
  it("everybody has something to say in the dark that doesn't give the name away", () => {
    for (const lang of ["de", "en"] as const) for (const p of pack(lang).personas.filter((x) => !x.pair && !x.season && !x.complaint)) {
      expect(darkLines(p).length, `${lang} ${p.id}`).toBeGreaterThan(0);
      const names = p.name.toLowerCase().split(/[^\p{L}]+/u).filter((x) => x.length > 2);
      for (const line of darkLines(p)) for (const n of names) expect(line.toLowerCase(), p.id).not.toContain(n);
    }
    for (const id of GHOST.spooky) expect(pack("de").persona(id), id).toBeTruthy();
    const seen = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const c = darkChoices("a", ["a", "b", "c", "d", "b"], () => ((i * 7919 + seen.size * 31) % 97) / 97);
      expect(new Set(c).size).toBe(GHOST.choices);
      seen.add(c.indexOf("a"));
    }
    expect(seen.size).toBe(3);
    expect(darkChoices("a", [], () => 0)).toEqual(["a"]);
  });

  it("nobody sees who is calling until it has been guessed, not even in the status", async () => {
    const g = await night(["lotte"]);
    const q = await g.answer();
    expect(q).toMatchObject({ name: "Unbekannt", dark: true, regular: null });
    const c = g.call();
    expect(c).toMatchObject({ name: "Jemand", traits: [], regular: null });
    expect(c.dark!.choices.map((x) => x.id)).toContain("lotte");
    expect(JSON.stringify({ ...g.state(), calls: [{ ...c, dark: null }] })).not.toContain("Lotte");
    // first the name, then the scheme
    await g.go({ t: "scheme", callId: c.id, schemeId: "toaster" });
    expect(g.call().schemeId).toBeNull();
    for (const bad of ["bruno", 5, null, "constructor"]) await g.go({ t: "guess", callId: c.id, id: bad });
    expect(g.call().dark).toBeTruthy();
    const before = c.trust;
    await g.go({ t: "guess", callId: c.id, id: "lotte" });
    expect(g.call().dark).toBeUndefined();
    expect(g.call().name).toContain("Lotte");
    expect(g.call().trust).toBe(before + GHOST.right);
    expect(g.state().night).toEqual({ candles: 1 });
    expect(g.events.at(-1)).toMatchObject({ kind: "guess", result: "right", candles: 1 });
    await g.go({ t: "guess", callId: c.id, id: "lotte" }); // only once
    expect(g.state().night!.candles).toBe(1);
    await g.go({ t: "scheme", callId: c.id, schemeId: "toaster" });
    expect(g.call().schemeId).toBe("toaster");
  });

  it("a wrong guess blows a candle out, asking costs nothing, and five are the most", async () => {
    const g = await night(["lotte", "gustav", "vesper"]);
    await g.answer();
    const wrong = g.call().dark!.choices.find((x) => x.id !== "lotte")!.id;
    g.inner.candles = 2;
    const before = g.call().trust;
    await g.go({ t: "guess", callId: g.call().id, id: wrong });
    expect(g.call()).toMatchObject({ trust: before + GHOST.wrong });
    expect(g.state().night!.candles).toBe(1);
    await g.go({ t: "hangup", callId: g.call().id });
    await g.answer();
    const calm = g.call().trust;
    await g.go({ t: "guess", callId: g.call().id, id: "" });
    expect(g.call()).toMatchObject({ trust: calm });
    expect(g.call().name).toContain("Gustav");
    expect(g.state().night!.candles).toBe(1);
    await g.go({ t: "hangup", callId: g.call().id });
    await g.answer();
    g.inner.candles = GHOST.candles;
    await g.go({ t: "guess", callId: g.call().id, id: "vesper" });
    expect(g.state().night!.candles).toBe(GHOST.candles);
  });

  it("the candles pay, and only during the ghost hour", async () => {
    const deal = async (candles: number) => {
      const g = await night(["lotte"]);
      await g.answer();
      await g.go({ t: "guess", callId: g.call().id, id: "" });
      await g.go({ t: "scheme", callId: g.call().id, schemeId: "toaster" });
      g.inner.candles = candles;
      g.inner.io.brain = { respond: async () => ({ reply: "Gut.", delta: 9, hangUp: false, pays: true, amount: 1000, notes: [], landed: [], flopped: [] }) };
      g.wait(3);
      await g.go({ t: "say", callId: g.call().id, text: "Dann sind wir uns einig." });
      return g.call().amount!;
    };
    const [none, all] = [await deal(0), await deal(GHOST.candles)];
    expect(all / none).toBeCloseTo(1 + GHOST.candles * GHOST.pay, 1);
    const other = await night(["lotte"], "calm");
    expect(await other.answer()).toMatchObject({ name: pack("de").persona("lotte")!.name });
    expect(other.state().night).toBeNull();
    expect(other.call().dark).toBeUndefined();
  });

  it("the spooky ones call more often, and pairs and complaints are who they are", async () => {
    const count = async (kind: string) => {
      const g = await night([], kind);
      let n = 0;
      for (let i = 0; i < 200; i++) { g.inner.spawned = 1; const q = await g.ring(); if (q && GHOST.spooky.includes(q.personaId)) n++; }
      return n;
    };
    expect(await count("ghost")).toBeGreaterThan((await count("market")) + 30);
    const g = await night(["rita", pack("de").pairs[0].id]);
    expect((await g.ring()).dark).toBeFalsy();
    expect((await g.ring()).dark).toBeFalsy();
  });
});
