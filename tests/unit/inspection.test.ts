import { describe, expect, it } from "vitest";
import { INSPECTION, INSPECTOR, SUSPICIONS, answersOf, saysFlower, suspicionOf, type Happening, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names = ["Leon"], seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, firstCallers: ["gustav"], send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!, h: (): Happening => last!.happening!, i: () => last!.happening!.inspect!,
    advance: (s: number) => { for (let k = 0; k < s * 4; k++) { t += 250; eng.tick(); } eng.flush(); },
    async start() { await eng.handle(ids[0], { t: "start" }); inner.bucks = 500; eng.trigger("inspection"); eng.flush(); return g; },
    /** Answers this question: right or wrong. */
    async answer(ok: boolean, who = ids[0]) {
      const n = g.i().order.findIndex((x) => (x === 0) === ok);
      await eng.handle(who, { t: "join", n });
      eng.flush();
    },
    next: () => g.advance(INSPECTION.react + 0.5),
  };
  return g;
}

describe("the inspection", () => {
  it("every suspicion has one flowery excuse and two bad ones, in both languages", () => {
    expect(SUSPICIONS.length).toBeGreaterThan(2 * INSPECTION.questions);
    for (const x of SUSPICIONS)
      for (const lang of ["de", "en"] as const) {
        const all = answersOf(x, [0, 1, 2], lang);
        expect(all[0]).toBe(x.good[lang]);
        expect(new Set(all).size, x.id).toBe(3);
        expect([x.ask[lang], ...all].every((s) => s.length > 2), x.id).toBe(true);
        expect(`${x.ask[lang]}${all.join("")}`, x.id).not.toMatch(/ß/);
      }
    expect(Object.keys(INSPECTOR.de)).toEqual(Object.keys(INSPECTOR.en));
    expect(saysFlower("Ein Strauss Rosen für Sie", "de")).toBe(true);
    expect(saysFlower("Der Straussenvogel", "de")).toBe(true); // a bird, but he won't notice
    expect(saysFlower("Ihr Toaster hustet", "de")).toBe(false);
    expect(saysFlower("a watering can", "en")).toBe(true);
  });

  it("five questions, all different; without a mistake he buys roses and the callers like it", async () => {
    const g = await room().start();
    const seen: string[] = [];
    const before = g.state().bucks;
    for (let n = 1; n <= INSPECTION.questions; n++) {
      expect(g.i()).toMatchObject({ n, strikes: 0, said: null, end: "" });
      expect(suspicionOf(g.i().id)).toBeDefined();
      seen.push(g.i().id);
      await g.answer(true);
      expect(g.i().said).toMatchObject({ ok: true, playerId: g.ids[0] });
      g.next();
    }
    expect(new Set(seen).size).toBe(INSPECTION.questions);
    expect(g.i().end).toBe("perfect");
    expect(g.state().bucks).toBeGreaterThan(before);
    g.advance(8);
    expect(g.state().happening).toBeNull();
  });

  it("three mistakes and the cover is blown; saying nothing is one, too", async () => {
    const g = await room().start();
    const before = g.state().bucks;
    await g.answer(false);
    expect(g.i().strikes).toBe(1);
    g.next();
    g.advance(INSPECTION.answer + 0.5); // nobody says anything
    expect(g.i()).toMatchObject({ strikes: 2, said: { playerId: "", choice: -1, ok: false } });
    g.next();
    await g.answer(false);
    g.next();
    expect(g.i().end).toBe("busted");
    expect(g.i().n).toBe(3);
    expect(g.state().bucks).toBeLessThan(before);
    expect(g.state().bucks).toBeGreaterThanOrEqual(0);
  });

  it("in a team the first answer counts", async () => {
    const g = await room(["Leon", "Mia"]).start();
    await g.answer(false, g.ids[1]);
    await g.answer(true, g.ids[0]); // too late
    expect(g.i()).toMatchObject({ strikes: 1, said: { playerId: g.ids[1], ok: false } });
    await g.eng.handle(g.ids[0], { t: "join", n: 9 });
    await g.eng.handle(g.ids[0], { t: "join" });
    expect(g.i().n).toBe(1);
  });

  it("whoever is on the phone hides behind flower words", async () => {
    const g = await room().start();
    const callId = g.state().queue[0].id;
    await g.eng.handle(g.ids[0], { t: "answer", callId });
    await g.eng.handle(g.ids[0], { t: "scheme", callId, schemeId: "toaster" });
    g.advance(3);
    await g.eng.handle(g.ids[0], { t: "say", callId, text: "Guten Tag, hier ist Leon mit einem Strauss Tulpen." });
    g.eng.flush();
    expect(g.state().calls[0].messages.find((m) => m.from === "player")!.notes!.join()).toContain("blumig getarnt");
  });

  it("always ends in time, even if everybody sleeps", async () => {
    for (let seed = 1; seed < 20; seed++) {
      const g = await room(["Leon"], seed * 31).start();
      g.advance(80);
      expect(g.state().happening).toBeNull();
    }
  });
});
