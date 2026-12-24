import { beforeAll, describe, expect, it, vi } from "vitest";
import { BADGES, DECOR, DECOR_PARTS, PLAIN_DECOR, cleanDecor, cleanSave, type GameEvent, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

let decorHtml: typeof import("../../client/src/decor").decorHtml;
let decorStyle: typeof import("../../client/src/decor").decorStyle;
let windowOf: typeof import("../../client/src/decor").windowOf;
beforeAll(async () => {
  vi.stubGlobal("document", { documentElement: {}, getElementById: () => null });
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });
  ({ decorHtml, decorStyle, windowOf } = await import("../../client/src/decor"));
});

function room() {
  let last: RoomState | null = null;
  let save: SaveGame | null = null;
  const events: GameEvent[] = [];
  const eng = new GameEngine("K7QX2", { now: () => 1_000_000, random: () => 0.5, brain: new SmartBrain(), happenings: false, season: () => null, send: (_, m) => { if (m.t === "save" && m.save) save = m.save; }, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); if (m.t === "save" && m.save) save = m.save; } });
  const a = eng.join({ name: "Leon", color: "", hair: "" })!.id;
  return { eng, a, events, state: () => last!, save: () => save, go: async (msg: object, who = a) => { await eng.handle(who, msg as never); eng.flush(); } };
}

describe("redecorating", () => {
  it("everything has a name, a drawing and something Bruno says, and can be unlocked", () => {
    for (const p of DECOR_PARTS) {
      const items = DECOR[p].items;
      expect(items[0]).toMatchObject({ id: PLAIN_DECOR[p], need: 0 });
      expect(new Set(items.map((x) => x.id)).size).toBe(items.length);
      expect(items.map((x) => x.need)).toEqual([...items.map((x) => x.need)].sort((a, b) => a - b));
      for (const x of items) {
        expect(x.need).toBeLessThan(BADGES.length);
        for (const lang of ["de", "en"] as const) expect(x.name[lang] + x.bruno[lang]).not.toMatch(/ß/);
        const look = decorStyle({ ...PLAIN_DECOR, [p]: x.id });
        expect(look).not.toContain('"'); // it goes into an attribute
        if (x.need && p !== "view") expect(look, x.id).not.toBe(decorStyle(PLAIN_DECOR));
        if (x.need && p === "view") expect(windowOf(x.id), x.id).not.toBe(windowOf("sky"));
      }
    }
  });

  it("badges open the locks; what the team has chosen stays visible for everybody", () => {
    const html = (badges: number, wall = "plain") => decorHtml({ ...PLAIN_DECOR, wall }, badges, "", "x", String);
    const locked = (h: string) => (h.match(/🔒/g) ?? []).length;
    const all = DECOR_PARTS.flatMap((p) => DECOR[p].items);
    expect(locked(html(0))).toBe(all.filter((x) => x.need > 0).length);
    expect(locked(html(8))).toBe(all.filter((x) => x.need > 8).length);
    expect(locked(html(99))).toBe(0);
    expect(locked(html(0, "bruno"))).toBe(locked(html(0)) - 1);
  });

  it("everybody sees it, a save keeps it, and nonsense changes nothing", async () => {
    const g = room();
    const b = g.eng.join({ name: "Mia", color: "", hair: "" })!.id;
    await g.go({ t: "decor", decor: { wall: "ducks" } }, b);
    expect(g.state().decor).toEqual({ ...PLAIN_DECOR, wall: "ducks" });
    expect(g.events).toContainEqual({ kind: "decor", playerId: b, part: "wall", id: "ducks" });
    const n = g.events.length;
    for (const bad of [null, 5, "x", { wall: "constructor" }, { roof: "ducks" }, { floor: { id: "lava" } }, { wall: "ducks" }]) await g.go({ t: "decor", decor: bad });
    expect(g.state().decor).toEqual({ ...PLAIN_DECOR, wall: "ducks" });
    expect(g.events).toHaveLength(n);
    // moving in with a whole look isn't news
    await g.go({ t: "decor", decor: { wall: "toast", floor: "lava", view: "sea", garland: "ivy" } });
    expect(g.state().decor).toEqual({ wall: "toast", floor: "lava", view: "sea", garland: "ivy" });
    expect(g.events).toHaveLength(n);
    await g.go({ t: "start" });
    await g.go({ t: "endDay" });
    const save = cleanSave(JSON.parse(JSON.stringify(g.save())))!;
    expect(save.decor).toEqual(g.state().decor);
    expect(cleanDecor({ wall: "nope", floor: "pool" })).toEqual({ ...PLAIN_DECOR, floor: "pool" });
  });
});
