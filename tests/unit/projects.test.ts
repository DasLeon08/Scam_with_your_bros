import { describe, expect, it } from "vitest";
import { MISHAPS, PROJECT, PROJECTS, buildCost, cleanSave, stagesOf, visitorsPay, type GameEvent, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names = ["Leon"]) {
  let t = 1_000_000;
  let roll = 0.5;
  let last: RoomState | null = null;
  let save: SaveGame | null = null;
  const events: GameEvent[] = [];
  const random = () => roll;
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, evenings: false, season: () => null, firstCallers: ["gustav", "gustav", "gustav"], send: (_, m) => void (m.t === "save" && (save = m.save)), broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); } });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!, save: () => save, roll: (x: number) => void (roll = x), wait: (s: number) => void (t += s * 1000),
    built: () => events.flatMap((e) => (e.kind === "built" ? [e] : [])),
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async shop(wallet: number) { await g.do({ t: "start" }); inner.day = 3; await g.do({ t: "endDay" }); await g.do({ t: "toShop" }); inner.wallet = wallet; },
  };
  return g;
}

describe("the building site", () => {
  it("every project is complete, and its perk grows with every stage", () => {
    for (const p of PROJECTS) for (const lang of ["de", "en"] as const) {
      expect(p.stages, p.id).toHaveLength(PROJECT.costs.length);
      for (const x of p.stages) expect(x.text[lang].length).toBeGreaterThan(25);
      expect(JSON.stringify(p)).not.toMatch(/ß/);
      const perks = [1, 2, 3, 4, 5].map((n) => p.perk(n, 1)[lang]);
      expect(new Set(perks).size).toBe(5);
    }
    for (const m of MISHAPS) expect(m.de + m.en).not.toMatch(/ß/);
    expect(buildCost(0, 1, true)).toBe(buildCost(0, 1, false) / 2);
    expect(PROJECT.costs.every((c, i) => !i || c > PROJECT.costs[i - 1])).toBe(true);
  });

  it("the host picks, the till pays, and stages are kept when they switch", async () => {
    const g = room(["Leon", "Mia"]);
    await g.shop(20_000);
    const factor = g.state().priceFactor;
    await g.do({ t: "project", id: "statue" }, g.ids[1]); // not the host
    await g.do({ t: "build", cheap: false }); // nothing picked yet
    expect(g.state()).toMatchObject({ project: "", built: {} });
    await g.do({ t: "project", id: "statue" });
    await g.do({ t: "build", cheap: false });
    await g.do({ t: "build", cheap: false });
    expect(g.state().built).toEqual({ statue: 2 });
    expect(g.state().wallet).toBe(20_000 - buildCost(0, factor, false) - buildCost(1, factor, false));
    await g.do({ t: "project", id: "" });
    await g.do({ t: "project", id: "rocket" });
    for (let i = 0; i < 7; i++) await g.do({ t: "build", cheap: false });
    expect(g.state().built.statue).toBe(2);
    expect(stagesOf(g.state().built, "rocket")).toBeLessThanOrEqual(PROJECT.costs.length);
    expect(g.state().wallet).toBeGreaterThanOrEqual(0);
    await g.do({ t: "project", id: "castle" });
    expect(g.state().project).toBe("rocket");
    const kept = cleanSave(g.save())!;
    expect(kept).toMatchObject({ project: "rocket", built: g.state().built });
    expect(cleanSave({ ...g.save(), project: "x", built: { rocket: 99, y: 3, statue: "2" } })).toMatchObject({ project: "", built: { rocket: 5 } });
    expect(cleanSave({ ...g.save(), project: undefined, built: undefined })).toMatchObject({ project: "", built: {} });
  });

  it("Paul and Gudrun are cheap, and sometimes the money is simply gone", async () => {
    const g = room();
    await g.shop(1000);
    await g.do({ t: "project", id: "wheel" });
    const half = buildCost(0, g.state().priceFactor, true);
    g.roll(0.1);
    await g.do({ t: "build", cheap: true });
    expect(g.state()).toMatchObject({ built: {}, wallet: 1000 - half });
    expect(g.built().at(-1)).toMatchObject({ mishap: 0, cost: half });
    g.roll(0.9);
    await g.do({ t: "build", cheap: true });
    expect(g.state().built).toEqual({ wheel: 1 });
    expect(g.built().at(-1)).toMatchObject({ mishap: -1, stage: 1 });
  });

  it("the perks are real: visitors, better pay, patient callers", async () => {
    const g = room();
    await g.shop(0);
    g.inner.built = { statue: 3 };
    await g.do({ t: "nextDay" });
    await g.do({ t: "endDay" });
    expect(g.state().wallet).toBe(visitorsPay({ statue: 3 }, g.state().priceFactor));
    expect(visitorsPay({ statue: 3 }, 1)).toBe(180);
    const first = async (built: object) => {
      const x = room();
      await x.shop(0);
      x.inner.built = built;
      await x.do({ t: "nextDay" });
      const q = x.state().queue[0];
      await x.do({ t: "answer", callId: q.id });
      return { wait: q.expiresAt - q.since, trust: x.state().calls[0].trust };
    };
    const a = await first({});
    const b = await first({ wheel: 5 });
    expect(b.wait / a.wait).toBeCloseTo(1 + 5 * PROJECT.wait, 2);
    expect(b.trust - a.trust).toBe(5 * PROJECT.trust);
  });
});
