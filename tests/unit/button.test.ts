import { describe, expect, it } from "vitest";
import { BUTTON, CREDITS, LURES, PRANKS, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function shift(day = 5, button: boolean | null = true) {
  let t = 1_000_000;
  let seed = 3;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 300, happenings: false, button: button ?? undefined, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); } });
  const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  if (day > 1) {
    inner.day = day;
    inner.startDay();
    eng.flush();
  }
  return { inner, go, ids, events, state: () => last!, wait: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); } };
}

describe("the red button", () => {
  it("has a lot to say in both languages, and every prank is announced", () => {
    expect(LURES).toHaveLength(5);
    for (const x of [...LURES.flat(), ...PRANKS.map((p) => p.say), ...CREDITS]) for (const lang of ["de", "en"] as const) {
      expect(x[lang].length).toBeGreaterThan(2);
      expect(x[lang]).not.toMatch(/ß/);
    }
    expect(new Set(PRANKS.map((p) => p.id)).size).toBe(8);
    for (const p of PRANKS) expect(p.seconds).toBeLessThanOrEqual(10); // nobody loses a call because of it
  });

  it("comes on the last day of the week, gets more and more desperate, and pays if nobody touches it", async () => {
    for (const day of [1, 2, 3, 4, 6]) expect((await shift(day)).state().redButton, `day ${day}`).toBeNull();
    const g = await shift();
    const b = g.state().redButton!;
    expect(b).toMatchObject({ tier: 0, pressed: null });
    expect(b.stake).toBe(Math.round((g.state().quota * BUTTON.stake) / 10) * 10);
    const tiers: number[] = [];
    const said = new Set<string>();
    for (let i = 0; i < 28; i++) { g.wait(10); if (g.state().redButton) { tiers.push(g.state().redButton!.tier); said.add(g.state().redButton!.line.de); } }
    expect(tiers).toEqual([...tiers].sort());
    expect(tiers.at(-1)).toBe(4);
    expect(said.size).toBeGreaterThan(7);
    g.inner.queue = [];
    const before = g.state().bucks;
    await g.go({ t: "endDay" });
    expect(g.events).toContainEqual({ kind: "resisted", amount: b.stake });
    expect(g.state().bucks).toBe(before + b.stake);
    expect(g.state().review!.notes.join()).toContain("roten Knopf in Ruhe gelassen");
    await g.go({ t: "press" });
    expect(g.events.some((e) => e.kind === "pressed")).toBe(false);
  });

  it("one tap is enough, once is enough, and going home early doesn't win a bet", async () => {
    const g = await shift();
    const { stake } = g.state().redButton!;
    g.inner.bucks = 9000;
    await g.go({ t: "press" }, 1);
    expect(g.state().redButton!.pressed).toMatchObject({ by: g.ids[1] });
    expect(g.state().bucks).toBe(9000 - stake);
    await g.go({ t: "press" });
    expect(g.events.filter((e) => e.kind === "pressed")).toHaveLength(1);
    g.wait(200);
    await g.go({ t: "endDay" });
    expect(g.events.some((e) => e.kind === "resisted")).toBe(false);
    expect(g.state().review!.notes.join()).toContain("Mia: Musste den roten Knopf drücken");
    // poor teams only lose what they have
    const poor = await shift();
    poor.inner.bucks = 10;
    await poor.go({ t: "press" });
    expect(poor.state().bucks).toBe(0);
    const early = await shift();
    early.wait(60);
    await early.go({ t: "endDay" });
    expect(early.events.some((e) => e.kind === "resisted")).toBe(false);
    expect(early.state().review!.notes.join()).not.toContain("Knopf");
    expect((await shift(5, null)).state().redButton).toBeNull(); // calm tests stay calm
  });

  it("never plays the same prank twice in a row", async () => {
    const g = await shift();
    const seen: string[] = [];
    for (let i = 0; i < 60; i++) {
      g.inner.placeButton();
      await g.go({ t: "press" });
      seen.push(g.inner.lastPrank);
    }
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1]);
    expect(new Set(seen).size).toBe(PRANKS.length);
  });
});
