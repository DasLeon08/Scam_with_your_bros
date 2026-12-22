import { describe, expect, it } from "vitest";
import { DAILY, MISSIONS, PERSONAS, SCHEMES, dailyPlan, dateOf, dayBefore, isDate, shortDate, type RoomState, type SaveGame, type ServerMsg } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(seed = 5, seconds?: number) {
  let t = Date.parse("2026-12-22T10:00:00Z");
  let last: RoomState | null = null;
  const saves: (SaveGame | null)[] = [];
  const events: ServerMsg[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t,
    random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    brain: new SmartBrain({ random: () => 0.6 }),
    daySecondsOverride: seconds,
    season: () => null,
    send: (_to, msg) => void (msg.t === "save" && saves.push(msg.save)),
    broadcast: (msg) => void (msg.t === "state" ? (last = msg.state) : events.push(msg)),
  });
  const join = (name: string) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id;
  return { eng, join, saves, events, state: () => last!, inner: eng as unknown as Record<string, any>, advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } } };
}

describe("the plan of the day", () => {
  it("is the same for everyone, and different every day", () => {
    expect(dailyPlan("2026-12-22")).toEqual(dailyPlan("2026-12-22"));
    const orders = new Set(Array.from({ length: 28 }, (_, i) => dailyPlan(`2027-02-${String(i + 1).padStart(2, "0")}`).callers.join()));
    expect(orders.size).toBe(28);
  });

  it("is playable on every day of two years", () => {
    let date = "2028-12-31";
    for (let i = 0; i < 730; i++, date = dayBefore(date)) {
      const p = dailyPlan(date);
      expect(p.callers).toHaveLength(DAILY.callers);
      const who = p.callers.map((id) => PERSONAS.find((x) => x.id === id)!);
      expect(who.every((x) => x && !x.season)).toBe(true);
      expect(who.filter((x) => x.baiter)).toHaveLength(1);
      expect(who[p.vip].baiter ?? false).toBe(false);
      expect(p.callers.some((id, k) => id === p.callers[k + 1])).toBe(false);
      expect(p.schemes.every((id) => SCHEMES.some((s) => s.id === id && !s.season))).toBe(true);
      expect(new Set(p.schemes).size).toBe(p.schemes.length);
      expect(MISSIONS.find((m) => m.id === p.mission)!.team ?? false).toBe(false); // it can be done alone
      expect(p.events.every((e) => e.at > 0.2 && e.at < 0.8)).toBe(true);
    }
  });

  it("knows its dates, and changes at midnight in Zurich", () => {
    expect(dateOf(Date.parse("2026-12-22T22:59:00Z"))).toBe("2026-12-22");
    expect(dateOf(Date.parse("2026-12-22T23:01:00Z"))).toBe("2026-12-23");
    expect(dateOf(Date.parse("2026-07-01T22:01:00Z"))).toBe("2026-07-02");
    expect(dayBefore("2027-01-01")).toBe("2026-12-31");
    expect(dayBefore("2028-03-01")).toBe("2028-02-29");
    expect(shortDate("2026-01-05")).toBe("5.1.");
    expect(isDate("2026-12-22")).toBe(true);
    expect(isDate("22.12.2026")).toBe(false);
  });
});

describe("playing the shift of the day", () => {
  const callers = async (seed: number) => {
    const g = room(seed);
    const a = g.join("Leon");
    await g.eng.handle(a, { t: "settings", mode: "daily" });
    await g.eng.handle(a, { t: "start" });
    const seen: string[] = [];
    for (let i = 0; i < DAILY.seconds - 5; i++) {
      for (const q of g.state().queue) if (!seen.includes(q.id)) seen.push(q.id), (g.inner.seenPersonas ??= []).push(q.personaId);
      g.advance(1);
    }
    return { ids: g.inner.seenPersonas as string[], state: g.state() };
  };

  it("two rooms with different luck get the same callers, task and schemes", async () => {
    const [one, two] = [await callers(5), await callers(99)];
    const n = Math.min(one.ids.length, two.ids.length);
    expect(n).toBeGreaterThan(6);
    expect(one.ids.slice(0, n)).toEqual(two.ids.slice(0, n));
    expect(one.ids.slice(0, n)).toEqual(dailyPlan("2026-12-22").callers.slice(0, n));
    expect(one.state.mission!.id).toBe(two.state.mission!.id);
    expect(one.state.schemes).toEqual(two.state.schemes);
  });

  it("ends with a result, can be played again, and leaves no trace in the normal game", async () => {
    const g = room(5, 30);
    const a = g.join("Leon");
    const b = g.join("Mia");
    await g.eng.handle(a, { t: "settings", mode: "daily" });
    await g.eng.handle(b, { t: "start" }); // not the host
    expect(g.state().phase).toBe("lobby");
    await g.eng.handle(a, { t: "start" });
    g.inner.bucks = 700;
    g.advance(31);
    expect(g.state().phase).toBe("review");
    expect(g.state().review!.daily).toEqual({ date: "2026-12-22", team: 2, calls: [] });
    expect(g.state().review!.bucks).toBe(700);
    expect(g.state().wallet).toBe(0);
    await g.eng.handle(a, { t: "nextDay" }); // there is no tomorrow
    await g.eng.handle(a, { t: "toShop" });
    expect(g.state().phase).toBe("review");
    await g.eng.handle(b, { t: "daily", do: "again" }); // not the host
    expect(g.state().phase).toBe("review");
    await g.eng.handle(a, { t: "daily", do: "again" });
    expect(g.state().phase).toBe("day");
    expect(g.state().bucks).toBe(0);
    g.advance(31);
    await g.eng.handle(a, { t: "daily", do: "lobby" });
    expect(g.state().phase).toBe("lobby");
    expect(g.state().day).toBe(0);
    expect(g.saves).toEqual([]);
  });

  it("a saved game waits until the shift of the day is over", async () => {
    const g = room(5, 30);
    const a = g.join("Leon");
    await g.eng.handle(a, { t: "start" });
    g.inner.bucks = 900;
    g.inner.players.get(a).stats.wins = 2;
    await g.eng.handle(a, { t: "endDay" });
    const save = g.saves.at(-1)!;
    expect(save.wallet).toBe(900);

    const h = room(6, 30);
    const x = h.join("Leon");
    await h.eng.handle(x, { t: "restore", save });
    await h.eng.handle(x, { t: "settings", mode: "daily" });
    await h.eng.handle(x, { t: "start" });
    expect(h.state().phase).toBe("day"); // not the shop
    expect(h.state().wallet).toBe(0);
    h.inner.bucks = 5000;
    h.advance(31);
    await h.eng.handle(x, { t: "daily", do: "again" });
    h.advance(31);
    await h.eng.handle(x, { t: "daily", do: "lobby" });
    expect(h.state().resume).toMatchObject({ day: 1, wallet: 900 });
    expect(h.inner.players.get(x).total.wins).toBe(2);
    await h.eng.handle(x, { t: "start" });
    expect(h.state().phase).toBe("shop");
    expect(h.state().wallet).toBe(900);
  });
});
