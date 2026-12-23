import { beforeEach, describe, expect, it, vi } from "vitest";
import { DIFFICULTY, cleanSave, cleanWeek, daysOf, mondayOf, quotaFor, weekBefore, weekPoints, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const store = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
vi.stubGlobal("navigator", { language: "de-CH" });
vi.stubGlobal("document", { documentElement: {} });

describe("the Bro of the week", () => {
  beforeEach(() => store.clear());
  const career = async () => {
    vi.resetModules();
    return import("../../client/src/career");
  };

  it("a week runs from Monday to Sunday, also over New Year", () => {
    expect(mondayOf("2026-12-23")).toBe("2026-12-21");
    expect(mondayOf("2026-12-21")).toBe("2026-12-21");
    expect(mondayOf("2026-12-27")).toBe("2026-12-21");
    expect(mondayOf("2027-01-02")).toBe("2026-12-28");
    expect(weekBefore("2026-12-28")).toBe("2026-12-21");
    expect(daysOf("2026-12-28")).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
  });

  it("bigger teams don't get more points for the same work", () => {
    const perHead = [1, 2, 4].map((n) => weekPoints(quotaFor(1, n, 240), n));
    expect(Math.max(...perHead) / Math.min(...perHead)).toBeLessThan(1.35);
    expect(weekPoints(-20, 2)).toBe(0);
  });

  it("only believes a week that can be true", () => {
    const today = "2026-12-23";
    expect(cleanWeek({ id: "2026-12-21", sum: 1200, days: 2 }, today)).toEqual({ id: "2026-12-21", sum: 1200, days: 2 });
    expect(cleanWeek({ id: "2026-12-14", sum: 1200, days: 2 }, today)).toBeNull(); // last week
    expect(cleanWeek({ id: "2026-12-21", sum: 1e12, days: 99 }, today)).toEqual({ id: "2026-12-21", sum: 350_000, days: 7 });
    for (const x of [null, "week", 7, {}, { id: "<b>", sum: 1, days: 1 }, { id: "2026-12-21", sum: "9", days: 0 }]) expect(cleanWeek(x, today)).toBeNull();
  });

  it("counts the best shift of every day and forgets old weeks", async () => {
    let c = await career();
    c.weekAdd("2026-12-10", 999);
    c.weekAdd("2026-12-20", 300);
    c.weekAdd("2026-12-21", 500);
    c.weekAdd("2026-12-21", 400); // a worse second try
    c.weekAdd("2026-12-22", 700);
    c.weekAdd("2026-12-23", 0);
    c = await career();
    expect(c.weekScore("2026-12-21")).toEqual({ id: "2026-12-21", sum: 1200, days: 2 });
    expect(c.weekScore("2026-12-14")).toEqual({ id: "2026-12-14", sum: 300, days: 1 });
    expect(c.career.week["2026-12-10"]).toBeUndefined();
  });

  it("remembers friends with their best known score, and nobody with nonsense", async () => {
    let c = await career();
    const mia = { name: "Mia", color: "#ffc63b", hair: "bun", hat: "none", id: "2026-12-21", sum: 600, days: 1 };
    c.meetMates([mia, { ...mia, name: "Alt", id: "2026-12-07" }], "2026-12-23");
    c.meetMates([{ ...mia, name: "mia", sum: 900, days: 2 }], "2026-12-23");
    c.meetMates([{ ...mia, sum: 100 }], "2026-12-23");
    c = await career();
    expect(c.career.mates.map((m) => [m.name, m.sum])).toEqual([["mia", 900]]);
    // next Monday it is still there as last week's result, two weeks later it is gone
    c.meetMates([], "2026-12-29");
    expect(c.career.mates).toHaveLength(1);
    c.meetMates([], "2027-01-05");
    expect(c.career.mates).toHaveLength(0);
  });

  it("the guide counts every shift once and then says goodbye", async () => {
    const guide = async () => {
      vi.resetModules();
      return import("../../client/src/guide");
    };
    let g = await guide();
    expect(g.guided()).toBe(false);
    expect(g.knows("duo")).toBe(true); // nobody who knows the game misses anything
    g.startGuide();
    expect([g.firstShift(), g.knows("transfer"), g.knows("workshop"), g.knows("duo")]).toEqual([true, false, false, false]);
    expect(g.guideShiftDone("A:1:1")).toBe("");
    expect([g.firstShift(), g.knows("transfer"), g.knows("workshop"), g.knows("duo")]).toEqual([false, true, true, false]);
    g = await guide(); // reloaded on the review screen
    expect(g.guideShiftDone("A:1:1")).toBe("");
    expect(g.knows("duo")).toBe(false);
    g.guideShiftDone("A:1:2");
    expect(g.knows("duo")).toBe(true);
    expect(g.guideShiftDone("A:1:3")).toContain("🎓");
    expect(g.guided()).toBe(false);
    g = await guide();
    expect(g.guided()).toBe(false);
  });
});

function room() {
  let t = Date.parse("2026-12-23T10:00:00Z");
  let last: RoomState | null = null;
  const saves: (SaveGame | null)[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.5 }), daySecondsOverride: 300, happenings: false, season: () => null, firstCallers: ["gustav"],
    send: (_to, msg) => void (msg.t === "save" && saves.push(msg.save)),
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const hello = { color: "#ffc63b", hair: "cap" };
  const a = eng.join({ name: "Leon", ...hello, week: { id: "2026-12-21", sum: 800, days: 2 } })!.id;
  const b = eng.join({ name: "Mia", ...hello, week: { id: "2026-12-14", sum: 800, days: 2 } })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { eng, a, b, saves, inner: eng as unknown as Record<string, any>, state: () => last!, advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } } };
}
type Level = "easy" | "normal" | "chaos";

describe("difficulty", () => {
  const open = async (difficulty: Level) => {
    const g = room();
    await g.eng.handle(g.a, { t: "settings", difficulty });
    g.advance(1);
    const quota = g.state().quota;
    await g.eng.handle(g.a, { t: "start" });
    g.advance(1);
    const callId = g.state().queue[0].id;
    await g.eng.handle(g.a, { t: "answer", callId });
    await g.eng.handle(g.a, { t: "scheme", callId, schemeId: "toaster" });
    g.advance(1);
    return { ...g, quota, call: g.state().calls[0] };
  };

  it("cosy: smaller quota, friendlier callers; chaos: the other way round, but it pays", async () => {
    const [easy, normal, chaos] = await Promise.all((["easy", "normal", "chaos"] as const).map(open));
    expect(easy.quota).toBeLessThan(normal.quota);
    expect(chaos.quota).toBeGreaterThan(normal.quota);
    expect(easy.state().quota).toBe(easy.quota); // what the lobby promised
    expect(easy.call.trust).toBe(normal.call.trust + DIFFICULTY.easy.trust);
    expect(chaos.call.trust).toBe(normal.call.trust + DIFFICULTY.chaos.trust);
    expect(easy.call.endsAt - normal.call.endsAt).toBe(30_000);
    expect(DIFFICULTY.chaos.pay).toBeGreaterThan(1);
  });

  it("only the host chooses, only in the lobby, only what exists", async () => {
    const g = room();
    await g.eng.handle(g.b, { t: "settings", difficulty: "chaos" });
    await g.eng.handle(g.a, { t: "settings", difficulty: "toString" as Level });
    g.advance(1);
    expect(g.state().difficulty).toBe("normal");
    await g.eng.handle(g.a, { t: "start" });
    await g.eng.handle(g.a, { t: "settings", difficulty: "easy" });
    g.advance(1);
    expect(g.state().difficulty).toBe("normal");
  });

  it("the shift of the day is the same for everybody, and a saved game keeps its difficulty", async () => {
    const g = room();
    await g.eng.handle(g.a, { t: "settings", difficulty: "chaos", mode: "daily" });
    g.advance(1);
    expect(g.state().difficulty).toBe("normal");
    const normal = room();
    await normal.eng.handle(normal.a, { t: "settings", mode: "daily" });
    await normal.eng.handle(normal.a, { t: "start" });
    await g.eng.handle(g.a, { t: "start" });
    g.advance(1);
    normal.advance(1);
    expect(g.state().quota).toBe(normal.state().quota);

    const h = await open("chaos");
    await h.eng.handle(h.a, { t: "endDay" });
    h.advance(1);
    const save = cleanSave(JSON.parse(JSON.stringify(h.saves.at(-1))))!;
    expect(save.difficulty).toBe("chaos");
    expect(cleanSave({ ...JSON.parse(JSON.stringify(save)), difficulty: "nope" })!.difficulty).toBe("normal"); // also games from before 2.3
  });
});

describe("the week and the best sentence in the room", () => {
  it("shows this week's score of everybody and takes updates", async () => {
    const g = room();
    g.advance(1);
    expect(g.state().players.map((p) => p.week?.sum ?? null)).toEqual([800, null]); // last week's score doesn't count
    await g.eng.handle(g.b, { t: "week", week: { id: "2026-12-21", sum: 950, days: 1 } });
    g.advance(1);
    expect(g.state().players[1].week).toEqual({ id: "2026-12-21", sum: 950, days: 1 });
  });

  it("the review knows the best sentence of the day, with the caller's portrait", async () => {
    const g = room();
    await g.eng.handle(g.a, { t: "start" });
    g.advance(1);
    const callId = g.state().queue[0].id;
    await g.eng.handle(g.a, { t: "answer", callId });
    await g.eng.handle(g.a, { t: "scheme", callId, schemeId: "toaster" });
    await g.eng.handle(g.a, { t: "say", callId, text: "Guten Tag, hier ist Leon vom Kundendienst von Bros Inc." });
    g.advance(3);
    await g.eng.handle(g.a, { t: "endDay" });
    g.advance(1);
    expect(g.state().review!.best).toMatchObject({ name: "Leon", personaId: "gustav", text: expect.stringContaining("Kundendienst") });
    expect(g.state().review!.best!.delta).toBeGreaterThan(0);
    await g.eng.handle(g.a, { t: "nextDay" });
    await g.eng.handle(g.a, { t: "endDay" });
    g.advance(1);
    expect(g.state().review!.best).toBeNull(); // a new day, nothing said
  });
});
