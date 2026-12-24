import { describe, expect, it } from "vitest";
import { CLUES, HUNT, ROOMS, TRAITS, bury, chestOf, cleanSave, roomOf, roomsLeft, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names = ["Leon", "Mia"], seed = 21) {
  let last: RoomState | null = null;
  let save: SaveGame | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => 1_000_000, random, brain: new SmartBrain({ random }), happenings: false, evenings: false, season: () => null, send: (_, m) => void (m.t === "save" && (save = m.save)), broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!, save: () => save,
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    /** A shift in which a piece turns up, up to the report. */
    async shift(day: number, pieces = 1) { inner.day = day; inner.startDay(); for (let i = 0; i < pieces; i++) inner.findPiece(inner.players.get(ids[0])); await g.do({ t: "endDay" }); },
  };
  return g;
}

describe("the treasure map", () => {
  it("rooms and clues are complete, and no two rooms are alike", () => {
    expect(ROOMS).toHaveLength(12);
    expect(new Set(ROOMS.map((x) => `${x.floor}${x.side}`)).size).toBe(12);
    expect(new Set(ROOMS.map((x) => [...x.traits].sort().join())).size).toBe(12);
    for (const c of CLUES) {
      const n = ROOMS.filter(c.fits).length;
      expect(n > 1 && n < 12, c.id).toBe(true);
      expect(c.text.de + c.text.en).not.toMatch(/ß/);
    }
    for (const [k, x] of Object.entries(TRAITS)) expect(ROOMS.some((r) => r.traits.includes(k as never)), x.name.de).toBe(true);
  });

  it("every hunt can be solved, but only with the last clue", () => {
    const rooms = new Set<string>();
    let not = "";
    for (let seed = 1; seed < 600; seed++) {
      const random = rng(seed * 7919);
      for (let i = 0; i < 9; i++) random(); // small seeds start with small numbers
      const b = bury(random, not);
      expect(b.room).not.toBe(not);
      not = b.room;
      rooms.add(b.room);
      expect(new Set(b.clues).size).toBe(HUNT.clues);
      expect(roomsLeft(b.clues).map((x) => x.id)).toEqual([b.room]);
      const sizes = b.clues.map((_, i) => roomsLeft(b.clues.slice(0, i + 1)).length);
      expect(sizes[2]).toBeGreaterThan(1);
      expect(sizes.every((n, i) => !i || n < sizes[i - 1])).toBe(true);
    }
    expect(rooms.size).toBe(12);
    expect([1, 2, 3, 4].map((n) => chestOf(n, 0, 1))).toEqual(HUNT.chest);
    expect(chestOf(4, 11, 1)).toBe(100);
  });

  it("one piece per shift, a shared pencil, one dig a day", async () => {
    const g = room();
    await g.do({ t: "start" });
    expect(g.state().hunt).toBeNull();
    await g.do({ t: "endDay" });
    await g.shift(2, 3); // however much they hack
    expect(g.state().hunt).toMatchObject({ clues: [g.inner.hunt.clues[0]], holes: [], canDig: true, won: null });
    expect(JSON.stringify(g.state())).not.toContain(g.inner.hunt.clues[3]); // the rest stays on the server
    const treasure = g.inner.hunt.room;
    const wrong = ROOMS.filter((x) => x.id !== treasure).map((x) => x.id);
    await g.do({ t: "mark", room: wrong[0], mark: "x" }, g.ids[1]);
    await g.do({ t: "mark", room: wrong[1], mark: "?" });
    await g.do({ t: "mark", room: "cellar", mark: "x" });
    expect(g.state().hunt!.marks).toEqual({ [wrong[0]]: "x", [wrong[1]]: "?" });
    await g.do({ t: "mark", room: wrong[1], mark: "" });
    const chest = g.state().hunt!.chest;
    await g.do({ t: "dig", room: wrong[0] }, g.ids[1]); // not the host
    expect(g.state().hunt!.holes).toEqual([]);
    await g.do({ t: "dig", room: wrong[0] });
    expect(g.state().hunt).toMatchObject({ holes: [wrong[0]], marks: {}, canDig: false });
    expect(g.state().hunt!.chest).toBeLessThan(chest);
    expect(g.state().chat.some((m) => m.text.includes(roomOf(wrong[0])!.junk.de))).toBe(true);
    await g.do({ t: "dig", room: treasure }); // tomorrow!
    expect(g.state().hunt!.won).toBeNull();
    await g.shift(3);
    const wallet = g.state().wallet;
    const amount = g.state().hunt!.chest;
    await g.do({ t: "dig", room: treasure });
    expect(g.state().hunt).toMatchObject({ won: { room: treasure, amount }, canDig: false });
    expect(g.state().wallet).toBe(wallet + amount);
    // the next one is buried next week
    await g.shift(4);
    expect(g.state().hunt!.won).not.toBeNull();
    await g.shift(7);
    expect(g.state().hunt).toMatchObject({ won: null, holes: [], marks: {} });
    expect(g.inner.hunt.room).not.toBe(treasure);
  });

  it("is kept in the save, and a broken one is thrown away", async () => {
    const g = room(["Leon"]);
    await g.do({ t: "start" });
    await g.shift(2);
    const h = cleanSave(g.save())!.hunt!;
    expect(h).toMatchObject({ room: g.inner.hunt.room, found: 1, won: 0 });
    const with_ = (x: object) => cleanSave({ ...g.save(), hunt: { ...h, ...x } })!.hunt;
    expect(with_({ marks: { loft: "x", cellar: "x", files: "y" }, holes: ["loft", "loft", "moon", h.room] })).toMatchObject({ marks: { loft: "x" }, holes: h.room === "loft" ? [] : ["loft"] });
    for (const bad of [{ room: ROOMS.find((x) => x.id !== h.room)!.id }, { clues: h.clues.slice(1) }, { clues: null }, { clues: ["a", "b", "c", "d"] }]) expect(with_(bad)).toBeNull();
    expect(cleanSave({ ...g.save(), hunt: undefined })!.hunt).toBeNull();
  });

  it("deals bring a piece, too, for those who don't hack", async () => {
    const g = room(["Leon"]);
    await g.do({ t: "start" });
    g.inner.day = 2;
    g.inner.startDay();
    g.eng.flush();
    expect(g.state().hunt).toBeNull();
    g.inner.internWorks = () => {};
    g.inner.queue = [];
    g.inner.spawnCaller();
    g.eng.flush();
    const callId = g.state().queue[0].id;
    await g.do({ t: "answer", callId });
    await g.do({ t: "scheme", callId, schemeId: "toaster" });
    g.inner.deals = HUNT.deals - 1;
    g.inner.io.brain = { respond: async () => ({ reply: "Ja!", delta: 5, hangUp: false, pays: true, amount: 200, notes: [] }) };
    await g.do({ t: "say", callId, text: "Ihr Toaster hustet!" });
    expect(g.state().calls.at(-1)?.outcome).toBe("paid");
    expect(g.state().hunt?.clues).toHaveLength(1);
  });
});
