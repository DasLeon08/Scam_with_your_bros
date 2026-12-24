import { describe, expect, it } from "vitest";
import { FINALE, MOON, SHIP, pack, quotaFor, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import type { StatEvent } from "../../server/src/stats";

function room() {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const stats: StatEvent[] = [];
  const saves: (SaveGame | null)[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t,
    random: () => 0.5,
    brain: new SmartBrain({ random: () => 0.5 }),
    daySecondsOverride: 300,
    happenings: false,
    season: () => null,
    firstCallers: ["gustav"],
    bigClient: "donner",
    stat: (e) => stats.push(e),
    send: (_to, msg) => void (msg.t === "save" && saves.push(msg.save)),
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap", phone: true })!.id;
  const b = eng.join({ name: "Mia", color: "#ffc63b", hair: "cap" })!.id;
  const g = {
    eng, a, b, stats, saves,
    state: () => last!,
    inner: eng as unknown as Record<string, any>,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } },
    /** Plays days until the finale and ends it like this. */
    async week(won: boolean) {
      if (last!.phase === "lobby") await eng.handle(a, { t: "start" });
      while (!last!.finale) {
        if (last!.phase === "day") await eng.handle(a, { t: "endDay" });
        await eng.handle(a, { t: "nextDay" });
      }
      const c = g.inner.calls[0];
      Object.assign(c, { outcome: won ? "paid" : "hangup", amount: 2000, ended: true, endedAt: t });
      g.advance(FINALE.linger + 1);
      expect(last!.phase).toBe("ending");
    },
    async dayAt(branch: string) {
      g.inner.branch = branch;
      await eng.handle(a, { t: "start" });
      const callId = last!.queue[0].id;
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      return callId;
    },
    say: async (text: string) => {
      await eng.handle(a, { t: "say", callId: last!.calls[0].id, text });
      return last!.calls[0].messages.filter((m) => m.from === "player").at(-1)!;
    },
  };
  return g;
}

describe("weeks and branches", () => {
  it("the quota starts lower every week, but higher than the week before", () => {
    const q = (d: number) => quotaFor(d, 2, 360);
    expect([1, 5, 6, 10, 11].map(q)).toEqual([1000, 5050, 1500, 7600, 2000]);
    for (let d = 1; d < 30; d++) expect(q(d + 5)).toBeGreaterThan(q(d));
  });

  it("after a won finale the host moves the office; the next finale comes after another week", async () => {
    const g = room();
    await g.week(true);
    expect(g.state().ending).toMatchObject({ won: true, branch: "office" });
    await g.eng.handle(g.b, { t: "after", what: "moon" }); // not the host
    await g.eng.handle(g.a, { t: "after", what: "office" }); // we are here already
    await g.eng.handle(g.a, { t: "after", what: "mars" as never });
    expect(g.state().phase).toBe("ending");
    await g.eng.handle(g.a, { t: "after", what: "moon" });
    expect(g.state()).toMatchObject({ phase: "shop", branch: "moon", finaleNext: false });
    expect(g.saves.at(-1)).toMatchObject({ branch: "moon", weeks: 1, day: 5 });
    await g.eng.handle(g.a, { t: "nextDay" });
    expect(g.state()).toMatchObject({ day: 6, branch: "moon", quota: quotaFor(6, 2, 360) });
    await g.week(true);
    expect(g.state().day).toBe(10);
    expect(g.state().ending!.days).toHaveLength(5); // this week
    expect(g.state().ending!.branch).toBe("moon");
    await g.eng.handle(g.a, { t: "after", what: "ship" });
    expect(g.state().branch).toBe("ship");
    await g.eng.handle(g.a, { t: "nextDay" });
    expect(g.state()).toMatchObject({ day: 11, branch: "ship" });
  });

  it("a lost finale: try again or go on, but no moving", async () => {
    const g = room();
    await g.week(false);
    await g.eng.handle(g.a, { t: "after", what: "ship" });
    expect(g.state().phase).toBe("ending");
    expect(g.saves.at(-1)).toMatchObject({ weeks: 0, branch: "office" });
    await g.eng.handle(g.a, { t: "after", what: "retry" });
    expect(g.state().finale).not.toBeNull();
    await g.week(false);
    await g.eng.handle(g.a, { t: "after", what: "endless" });
    await g.eng.handle(g.a, { t: "nextDay" });
    expect(g.state()).toMatchObject({ day: 6, branch: "office" });
  });

  it("things of a branch are sold only there, but stay yours", async () => {
    const g = room();
    await g.eng.handle(g.a, { t: "start" });
    await g.eng.handle(g.a, { t: "endDay" });
    await g.eng.handle(g.a, { t: "toShop" });
    g.inner.wallet = 9999;
    await g.eng.handle(g.a, { t: "buy", itemId: "boots" });
    expect(g.state().owned).toEqual([]);
    g.inner.branch = "moon";
    await g.eng.handle(g.a, { t: "buy", itemId: "boots" });
    await g.eng.handle(g.a, { t: "buy", itemId: "anchor" });
    expect(g.state().owned).toEqual(["boots"]);
  });

  it("a saved game remembers where the office is", async () => {
    const g = room();
    await g.week(true);
    await g.eng.handle(g.a, { t: "after", what: "ship" });
    const h = room();
    await h.eng.handle(h.a, { t: "restore", save: JSON.parse(JSON.stringify(g.saves.at(-1))) });
    await h.eng.handle(h.a, { t: "start" });
    expect(h.state()).toMatchObject({ phase: "shop", branch: "ship", finaleNext: false });
    // the shift of the day is always at home
    const d = room();
    await d.eng.handle(d.a, { t: "restore", save: JSON.parse(JSON.stringify(g.saves.at(-1))) });
    await d.eng.handle(d.a, { t: "settings", mode: "daily" });
    await d.eng.handle(d.a, { t: "start" });
    expect(d.state()).toMatchObject({ phase: "day", branch: "office", waveAt: 0 });
    await d.eng.handle(d.a, { t: "endDay" });
    await d.eng.handle(d.a, { t: "daily", do: "lobby" });
    expect(d.state().branch).toBe("ship");
  });
});

describe("the moon", () => {
  it("silence makes callers float away, talking brings them back, and trust rises faster", async () => {
    const g = room();
    await g.dayAt("moon");
    const { trust } = g.state().calls[0];
    g.advance(MOON.grace - 1);
    expect(g.state().calls[0]).toMatchObject({ trust, drifting: false });
    g.advance(1 + MOON.every);
    expect(g.state().calls[0].drifting).toBe(true);
    expect(g.state().calls[0].trust).toBe(trust - 2 * MOON.loss);
    const said = await g.say("Guten Tag, hier ist Leon von Bros Inc.");
    expect(said.notes!.join()).toContain("schwerelos");
    expect(g.state().calls[0].drifting).toBe(false);
    g.advance(200);
    expect(g.state().calls.find((c) => c.ended && c.outcome === "hangup") ?? g.state().calls.length === 0).toBeTruthy();
  });

  it("the same sentence is worth more than at home; the boots give more time", async () => {
    const deltas: number[] = [];
    for (const branch of ["office", "moon"]) {
      const g = room();
      await g.dayAt(branch);
      deltas.push((await g.say("Guten Tag, hier ist Leon von Bros Inc.")).delta!);
    }
    expect(deltas[1]).toBe(Math.round(deltas[0] * MOON.gain));
    const g = room();
    await g.dayAt("moon");
    g.inner.owned.push("boots");
    g.advance(MOON.graceBoots - 1);
    expect(g.state().calls[0].drifting).toBe(false);
    g.advance(1);
    expect(g.state().calls[0].drifting).toBe(true);
  });

  it("whoever hacks alone doesn't lose the caller meanwhile", async () => {
    const g = room();
    g.eng.disconnect(g.b);
    const callId = await g.dayAt("moon");
    await g.eng.handle(g.a, { t: "hack", callId });
    g.advance(20);
    expect(g.state().calls[0].drifting).toBe(false);
  });
});

describe("the ship", () => {
  const at = async (wave: boolean, text: string, owned: string[] = []) => {
    const g = room();
    await g.dayAt("ship");
    g.inner.owned.push(...owned);
    g.advance(wave ? SHIP.first + 2 : 3);
    return (await g.say(text)).delta!;
  };
  it("in a wave every sentence counts double, for better or worse", async () => {
    const good = "Guten Tag, hier ist Leon von Bros Inc.";
    const bad = "Du bist ein Idiot!";
    const [calm, rough] = [await at(false, good), await at(true, good)];
    expect(rough).toBe(calm * 2);
    expect(await at(true, bad)).toBe((await at(false, bad)) * 2);
    expect(await at(true, bad, ["anchor"])).toBe(await at(false, bad));
    expect(await at(true, good, ["parrot"])).toBe(rough + SHIP.parrot);
  });

  it("waves come again and again", async () => {
    const g = room();
    await g.dayAt("ship");
    const first = g.state().waveAt;
    g.advance(SHIP.first + SHIP.wave + 1);
    expect(g.state().waveAt).toBe(first + SHIP.every * 1000);
    const home = room();
    await home.dayAt("office");
    expect(home.state().waveAt).toBe(0);
  });
});

describe("the statistics", () => {
  it("tell what gets played, and nothing about who plays", async () => {
    const g = room();
    await g.week(true);
    await g.eng.handle(g.a, { t: "chat", text: "Geheimes Gespräch" });
    g.eng.disconnect(g.a, true);
    g.eng.disconnect(g.b, true);
    g.eng.ended();
    g.eng.ended(); // only once
    expect(g.stats.map((x) => x.e)).toEqual(["start", "day", "day", "day", "day", "day", "finale", "end"]);
    expect(g.stats[0]).toEqual({ e: "start", mode: "shift", players: 2, phones: 1, lang: "de", again: false });
    expect(g.stats[5]).toMatchObject({ day: 5, branch: "office", players: 2 });
    expect(g.stats[6]).toMatchObject({ client: "donner", won: true, week: 1 });
    expect(g.stats[7]).toMatchObject({ phase: "ending", day: 5, most: 2 });
    expect(JSON.stringify(g.stats)).not.toMatch(/Leon|Mia|K7QX2|Geheim/);
  });

  it("a room nobody played in says nothing", () => {
    const g = room();
    g.eng.disconnect(g.a);
    g.eng.disconnect(g.b);
    g.eng.ended();
    expect(g.stats).toEqual([]);
  });

  it("everything that is new exists in both languages", () => {
    for (const lang of ["de", "en"] as const) {
      const w = pack(lang);
      expect(w.shop.filter((x) => x.branch).map((x) => x.branch).sort()).toEqual(["moon", "moon", "ship", "ship", "train", "train", "volcano", "volcano"]);
      for (const place of ["moon", "ship", "volcano", "fasnacht", "valentine"] as const) expect(w.boss[place].length).toBeGreaterThan(3);
    }
  });
});
