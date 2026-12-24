import { beforeEach, describe, expect, it } from "vitest";
import { BADGES, BadgeWatcher, HORNS, badgeCount, badgeOf, cleanBook, emptyBook, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { medal } from "../../client/src/art";

/** A real room, and a watcher that sees what the browser of the first player would see. */
function room(seed = 5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let hour = 12;
  let a = "";
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const w = new BadgeWatcher(emptyBook(), () => "2026-03-01");
  const won: string[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, firstCallers: ["gustav", "lotte", "drache", "streithahn", "pferd"], send: () => {},
    broadcast: (m) => {
      if (m.t === "state") won.push(...w.state((last = JSON.parse(JSON.stringify(m.state)) as RoomState), a, hour).map((x) => x.id));
      if (m.t === "event") won.push(...w.event(m.event as GameEvent, a).map((x) => x.id));
    },
  });
  a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, w, won, state: () => last!, setHour: (h: number) => void (hour = h),
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    async start() { await eng.handle(a, { t: "start" }); return g; },
    async call() {
      for (let i = 0; i < 200 && !last!.queue.length; i++) g.advance(1);
      const callId = last!.queue[0].id;
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      eng.flush();
    },
    async say(text: string) {
      g.advance(3);
      await eng.handle(a, { t: "say", callId: last!.calls.at(-1)!.id, text });
      eng.flush();
    },
    /** The caller is ready to pay this price; the next sentence closes the deal. */
    ready(price = 200) {
      const c = inner.calls.at(-1);
      for (const m of [c.mind, ...(c.pair?.halves.map((h: { mind: object }) => h.mind) ?? [])]) { Object.assign(m.done, { who: true, what: true, proof: true, price: true }); m.price = price; }
      for (const h of c.pair?.halves ?? []) h.trust = 95;
      c.trust = 95;
      if (c.pair) c.pair.shown = 95;
    },
  };
  return g;
}

describe("the wall of badges", () => {
  let g: ReturnType<typeof room>;
  beforeEach(async () => void (g = await room().start()));

  it("every badge has both languages, a drawing, and the secret ones a riddle", () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(35);
    expect(new Set(BADGES.map((x) => x.id)).size).toBe(BADGES.length);
    expect(new Set(BADGES.map((x) => x.emoji)).size).toBe(BADGES.length);
    for (const x of BADGES) {
      for (const lang of ["de", "en"] as const) expect(x[lang].title.length * x[lang].how.length, x.id).toBeGreaterThan(10);
      expect(!!x.riddle, x.id).toBe(x.group === "secret");
      expect(x.de.how, x.id).not.toMatch(/ß/);
      expect(medal(x, 50)).toContain(x.emoji);
      if (x.group === "secret") expect(medal(x, 50, false, true)).not.toContain(x.emoji);
    }
  });

  it("the first deal, in few words of your own", async () => {
    await g.call();
    await g.say("Moin, hier spricht der Leon!");
    await g.say("Es geht um das Röstgerät.");
    g.ready(90);
    await g.say("Abgemacht, so machen wir das!");
    expect(g.state().calls.at(-1)!.outcome).toBe("paid");
    expect(g.won).toEqual(expect.arrayContaining(["first", "quick", "bargain", "freestyle"]));
    expect(g.won).not.toContain("wins");
    expect(g.w.book.won.first).toBe("2026-03-01");
    expect(badgeCount(g.w.book, badgeOf("wins")!)).toBe(1);
  });

  it("a suggestion spoils the freestyle; manners and capitals are secrets", async () => {
    await g.call();
    await g.say(g.state().calls.at(-1)!.suggest[0]);
    await g.say("Bitte bleiben Sie dran!");
    g.ready();
    await g.say("Danke, abgemacht, so machen wir das!");
    expect(g.won).toContain("manners");
    expect(g.won).not.toContain("freestyle");
    await g.call();
    await g.say("GUTEN TAG!");
    await g.say("IHR TOASTER HUSTET!");
    g.ready();
    await g.say("ABGEMACHT, SO MACHEN WIR DAS!");
    expect(g.won).toContain("caps");
  });

  it("from the brink, and three pairs", async () => {
    await g.call();
    await g.say("Guten Tag!");
    g.inner.calls.at(-1).trust = 6;
    g.inner.touch();
    g.eng.flush();
    g.ready();
    await g.say("Abgemacht, so machen wir das!");
    expect(g.won).toContain("abyss");
    for (const who of ["lotte", "drache", "streithahn", "pferd"]) {
      await g.call();
      expect(g.state().calls.at(-1)!.personaId).toBe(who);
      g.ready();
      await g.say("Abgemacht, so machen wir das!");
      expect(g.won.includes("pairs")).toBe(who === "pferd");
    }
  });

  it("the office: pigeon, horns, and a shift without a single Bro-Buck in the middle of the night", async () => {
    for (let i = 0; i < 25; i++) { g.advance(5); await g.eng.handle(g.a, { t: "poke", id: "pigeon" }); }
    expect(g.won).toEqual(["pigeon"]);
    for (let i = 0; i < 50; i++) { g.advance(5); await g.eng.handle(g.a, { t: "horn", id: HORNS[0].id }); }
    expect(g.won).toContain("horns");
    g.setHour(2);
    await g.eng.handle(g.a, { t: "endDay" });
    g.eng.flush();
    expect(g.state().phase).toBe("review");
    expect(g.won).toEqual(expect.arrayContaining(["zero", "night"]));
    expect(g.won).not.toContain("clean");
    // the same review again brings nothing
    const n = g.won.length;
    g.inner.touch();
    g.eng.flush();
    expect(g.won).toHaveLength(n);
  });

  it("whoever joins in the middle, or comes back, gets nothing for what happened before", async () => {
    await g.call();
    g.ready();
    await g.say("Abgemacht, so machen wir das!");
    const w = new BadgeWatcher(emptyBook(), () => "x");
    expect(w.state(g.state(), g.a, 12)).toEqual([]);
    expect(w.book.tally).toEqual({});
  });

  it("the book survives nonsense in the storage, and a pin has to exist", async () => {
    expect(cleanBook({ tally: { wins: 3, x: "y", z: -1 }, sets: { langs: ["de", "de", 4], bad: 7 }, won: { first: "2026-01-01", nope: "2026-01-01" } })).toEqual({ tally: { wins: 3 }, sets: { langs: ["de"] }, won: { first: "2026-01-01" } });
    expect(cleanBook("quatsch")).toEqual(emptyBook());
    await g.eng.handle(g.a, { t: "look", color: "#ffc63b", hair: "cap", hat: "none", level: 1, pin: "first" });
    g.eng.flush();
    expect(g.state().players[0].pin).toBe("first");
    await g.eng.handle(g.a, { t: "look", color: "#ffc63b", hair: "cap", hat: "none", level: 1, pin: "<b>" });
    g.eng.flush();
    expect(g.state().players[0].pin).toBe("");
  });
});
