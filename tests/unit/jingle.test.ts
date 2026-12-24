import { describe, expect, it } from "vitest";
import { CELLS, COLS, EMPTY_JINGLE, ROWS, STYLES, cleanJingle, cleanSave, hasNote, setNotes, styleDef, styleOf, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

/** One line per row: x = note. */
const grid = (...rows: string[]) => setNotes(EMPTY_JINGLE, rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === "x" ? [y * COLS + x] : []))), []);
const EXAMPLES = {
  silence: grid("x", "x"),
  ducks: grid("", "", "x", "", "", "", "x.x.x"),
  march: grid("", "x...x", "", "", "", "x.x.x.x."),
  earworm: grid("", "x...x...", ".x...x..", "..x...x."),
  rocket: grid("......x", "....x", "..x", ".x", "x"),
  lullaby: grid("", "", "x", "..x..x", "...x...x"),
  lift: grid("x..x", ".x..x"),
  noise: grid("xxxxxxxx", "xxxxxxxx", "xxxxxxxx"),
};

function room() {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let save: SaveGame | null = null;
  const eng = new GameEngine("K7QX2", { now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.5 }), happenings: false, season: () => null, firstCallers: ["gustav"], send: (_, m) => void (m.t === "save" && (save = m.save)), broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  return { eng, a, inner, state: () => last!, save: () => save, wait: (s: number) => void (t += s * 1000), do: async (msg: object) => { await eng.handle(a, msg as never); eng.flush(); } };
}
const paint = (j: string) => Array.from({ length: CELLS }, (_, c) => c).filter((c) => hasNote(j, c));

describe("the hold music", () => {
  it("notes come and go, and nonsense changes nothing", () => {
    const one = setNotes(EMPTY_JINGLE, [0, 9, CELLS - 1], []);
    expect(paint(one)).toEqual([0, 9, CELLS - 1]);
    expect(setNotes(one, [], [0, 9, CELLS - 1])).toBe(EMPTY_JINGLE);
    expect(setNotes(one, [-1, CELLS, 0.5, NaN, "3" as never], [999])).toBe(one);
    expect(cleanJingle(one)).toBe(one);
    for (const x of [null, "", "zz", one + "00", one.toUpperCase() + "x", {}]) expect(cleanJingle(x)).toBe(EMPTY_JINGLE);
    expect(one).toHaveLength(ROWS.length * 2);
  });

  it("every style can be composed", () => {
    for (const [id, j] of Object.entries(EXAMPLES)) expect(styleOf(j), id).toBe(id);
    expect(STYLES.map((s) => s.id).sort()).toEqual(Object.keys(EXAMPLES).filter((x) => x !== "silence").sort());
  });

  it("every style is complete, and what's written is what happens", () => {
    for (const s of STYLES) for (const lang of ["de", "en"] as const) {
      expect([...s.critic, ...s.heard].length, s.id).toBeGreaterThanOrEqual(4);
      for (const x of [s.effect, ...s.critic, ...s.heard]) expect(x[lang]).not.toMatch(/ß/);
      const text = s.effect[lang];
      const wait = Math.round(Math.abs(s.wait - 1) * 100);
      const pay = Math.round(Math.abs(s.pay - 1) * 100);
      if (wait) expect(text, s.id).toMatch(new RegExp(`${wait} ?%`));
      if (pay) expect(text, s.id).toMatch(new RegExp(`${pay} ?%`));
      if (s.trust) expect(text, s.id).toContain(`${s.trust > 0 ? "+" : "−"}${Math.abs(s.trust)} `);
      // everything has two sides, only the lift doesn't
      if (s.id !== "lift") expect([s.wait > 1, s.trust > 0, s.pay > 1].some(Boolean) && [s.wait < 1, s.trust < 0, s.pay < 1].some(Boolean), s.id).toBe(true);
    }
  });

  it("composed in the lobby, heard in the shift, kept in the save", async () => {
    const plain = room();
    await plain.do({ t: "start" });
    const base = plain.state().queue[0].expiresAt;
    expect(plain.state().hold).toBe("");
    const g = room();
    await g.do({ t: "notes", on: paint(EXAMPLES.lullaby), off: [] });
    expect(g.state().jingle).toBe(EXAMPLES.lullaby);
    await g.do({ t: "start" });
    expect(g.state().hold).toBe("lullaby");
    expect((g.state().queue[0].expiresAt - 1_000_000) / (base - 1_000_000)).toBeCloseTo(1.6, 2);
    expect(g.state().chat.some((m) => m.text.includes("Schlaflied"))).toBe(true);
    // not during the shift
    await g.do({ t: "notes", on: [0, 1, 2], off: [] });
    expect(g.state().jingle).toBe(EXAMPLES.lullaby);
    g.wait(9);
    const callId = g.state().queue[0].id;
    await g.do({ t: "answer", callId });
    await g.do({ t: "scheme", callId, schemeId: "toaster" });
    const hello = g.state().calls[0].messages.at(-1)!.text;
    expect(styleDef("lullaby")!.heard.some((x) => hello.startsWith(x.de))).toBe(true);
    await g.do({ t: "endDay" });
    expect(cleanSave(g.save())!.jingle).toBe(EXAMPLES.lullaby);
    expect(cleanSave({ ...g.save(), jingle: undefined })!.jingle).toBe(EMPTY_JINGLE);
  });

  it("trust and pay change as promised", async () => {
    const trust = async (j: string) => {
      const g = room();
      await g.do({ t: "notes", on: paint(j), off: [] });
      await g.do({ t: "start" });
      await g.do({ t: "answer", callId: g.state().queue[0].id });
      return g.state().calls[0].trust;
    };
    const normal = await trust(EMPTY_JINGLE);
    expect((await trust(EXAMPLES.ducks)) - normal).toBe(styleDef("ducks")!.trust);
    expect((await trust(EXAMPLES.noise)) - normal).toBe(styleDef("noise")!.trust);
  });
});
