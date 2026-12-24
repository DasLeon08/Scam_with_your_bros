import { describe, expect, it } from "vitest";
import { CALENDAR, DAY_KINDS, RADIO, dayKind, dayName, offerDays, weekday, type DayId, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names = ["Leon"], seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: true, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!,
    advance: (s: number) => { for (let k = 0; k < s; k++) { t += 1000; eng.tick(); } eng.flush(); },
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    vote: (choice: number, who = ids[0]) => g.do({ t: "evening", do: "vote", choice }, who),
    async start() { await g.do({ t: "start" }); return g; },
    /** Ends day 1 with these two sheets on offer. */
    async sheets(...days: DayId[]) {
      await g.do({ t: "endDay" });
      inner.lastDays = DAY_KINDS.map((x) => x.id).filter((id) => !days.includes(id));
      inner.io.radio = true;
      for (let i = 0; i < 4; i++) inner.known.set(["gustav", "lotte", "kiki", "ronny"][i], { mood: "happy", sold: ["toaster"] });
      await g.do({ t: "nextDay" });
      expect([...last!.evening!.days].sort()).toEqual([...days].sort());
      return (id: DayId) => last!.evening!.days.indexOf(id);
    },
    /** Who calls in the course of this day. */
    callers(n = 30) {
      const ids: string[] = [];
      let vips = 0;
      Object.assign(inner, { spawned: 0, baiters: 0, vips: 0, pairCalled: true, ritaWeek: 99 });
      for (let i = 0; i < n; i++) { inner.queue = []; inner.spawnCaller(); const q = inner.queue[0]; if (q) { ids.push(q.personaId); if (q.vip) vips++; } }
      return { ids, vips };
    },
  };
  return g;
}

describe("the calendar", () => {
  it("every kind of day has something good and a catch, in both languages", () => {
    expect(new Set(DAY_KINDS.map((x) => x.id)).size).toBe(DAY_KINDS.length);
    expect(new Set(DAY_KINDS.map((x) => x.emoji)).size).toBe(DAY_KINDS.length);
    for (const k of DAY_KINDS) for (const lang of ["de", "en"] as const) {
      expect([k.good[lang], k.bad[lang]].every((s) => s.length > 10 && !/ß/.test(s)), k.id).toBe(true);
      expect(dayName(k, 4, lang)).toContain(weekday(4, lang));
    }
    expect([1, 2, 5, 6].map((d) => weekday(d, "de"))).toEqual(["Montag", "Dienstag", "Freitag", "Montag"]);
  });

  it("offers two different ones that make sense, never the ones from last time", () => {
    for (let seed = 1; seed < 200; seed++) {
      const a = offerDays({ regulars: 0, radio: false, events: false, last: ["vip", "odd"] }, rng(seed));
      expect(new Set(a).size).toBe(2);
      for (const id of a) expect(["vip", "odd", "regulars", "radio", "chaos", "calm"]).not.toContain(id);
    }
  });

  it("after the first day the team tears off a sheet, and the day begins at once", async () => {
    const g = await room(["Leon", "Mia"]).start();
    const at = await g.sheets("sale", "vip");
    expect(g.state().phase).toBe("evening");
    await g.vote(at("vip"));
    expect(g.state().evening!.votes[at("vip")]).toEqual([g.ids[0]]);
    await g.vote(at("vip"), g.ids[1]);
    expect(g.state()).toMatchObject({ phase: "day", day: 2, evening: null });
    expect(g.state().omen).toMatchObject({ day: "vip", trust: -5 });
    expect(g.state().chat.some((m) => m.text.includes("VIP-Dienstag"))).toBe(true);
    // one day only
    await g.do({ t: "endDay" });
    await g.do({ t: "nextDay" });
    expect(g.state().evening!.days).toEqual([]); // after the second day there's a story
  });

  it("each kind really is different", async () => {
    const day = async (id: DayId, other: DayId = id === "sale" ? "vip" : "sale") => {
      const g = await room().start();
      const at = await g.sheets(id, other);
      const seconds = g.inner.daySeconds;
      await g.vote(at(id));
      expect(g.state().omen!.day).toBe(id);
      return { g, seconds };
    };
    const normal = await (async () => { const g = await room().start(); g.inner.day = 2; g.inner.startDay(); g.eng.flush(); return g; })();
    let { g, seconds } = await day("chaos");
    expect(g.inner.plan.length).toBe(normal.inner.plan.length + CALENDAR.events);
    ({ g } = await day("calm"));
    expect(g.inner.plan).toEqual([]);
    ({ g, seconds } = await day("long"));
    expect((g.state().dayEndsAt - g.state().now) / 1000).toBeCloseTo(seconds * 1.25, 0);
    expect(g.state().quota).toBeGreaterThan(normal.state().quota);
    ({ g, seconds } = await day("half"));
    expect((g.state().dayEndsAt - g.state().now) / 1000).toBeCloseTo(seconds * 0.75, 0);
    expect(g.state().quota).toBeLessThan(normal.state().quota);
    ({ g } = await day("radio"));
    expect(g.inner.air.contests).toHaveLength(CALENDAR.contests.length);
    expect(CALENDAR.contests.length).toBeGreaterThan(RADIO.contests.length);
    ({ g } = await day("vip"));
    expect(g.callers().vips).toBe(CALENDAR.vips);
    expect(normal.callers().vips).toBe(1);
    ({ g } = await day("odd"));
    const odd = (ids: string[]) => ids.filter((x) => ["minka", "ottokar", "navina", "sphinx", "gerd", "murmel"].includes(x)).length;
    expect(odd(g.callers().ids)).toBeGreaterThan(odd(normal.callers().ids) + 5);
    ({ g } = await day("regulars"));
    expect(g.callers().ids.filter((x) => ["gustav", "lotte", "kiki", "ronny"].includes(x)).length).toBeGreaterThan(15);
    ({ g } = await day("detective"));
    const baiters = g.callers().ids.filter((x) => ["bluemchen", "teekanne", "bargeld", "warteschleife", "neuling"].includes(x)).length;
    expect(baiters).toBe(CALENDAR.baiters);
  });

  it("whoever sleeps gets a sheet, too", async () => {
    const g = await room().start();
    await g.sheets("sale", "odd");
    g.advance(80);
    expect(g.state().phase).toBe("day");
    expect(dayKind(g.state().omen!.day)).toBeDefined();
  });
});
