import { describe, expect, it } from "vitest";
import { BRANCHES, HATS, pack, SHOP, STATIONS, TRAIN, TRAIN_ROUND, countWords, stationOf, swallow, trainAt, type RoomState } from "../../shared/src";
import { SmartBrain, read } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 600, happenings: false, season: () => null, firstCallers: ["gustav"], send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, state: () => last!, call: () => last!.calls.at(-1)!,
    advance: (s: number) => { for (let k = 0; k < s; k++) { t += 1000; eng.tick(); } eng.flush(); },
    async start(...owned: string[]) {
      inner.branch = "train";
      inner.owned = owned;
      await eng.handle(a, { t: "start" });
      const callId = last!.queue[0].id;
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      inner.calls[0].endsAt = Infinity;
      return g;
    },
    /** Rides until this part of the round. */
    until(part: string) { for (let i = 0; i < TRAIN_ROUND && last!.train!.part !== part; i++) g.advance(1); expect(last!.train!.part).toBe(part); },
    async say(text: string) { g.advance(2); await eng.handle(a, { t: "say", callId: g.call().id, text }); eng.flush(); return g.call().messages.filter((m) => m.from === "player").at(-1)!; },
  };
  return g;
}

describe("the night train", () => {
  it("belongs to the places: name, rule, two things in the shop, a hat", () => {
    expect(BRANCHES.train.rule.de).toContain("Tunnel");
    expect(SHOP.filter((x) => x.branch === "train")).toHaveLength(2);
    expect(HATS.some((h) => h.deed === "train")).toBe(true);
  });

  it("the timetable: track, tunnel, track, station, and round again", () => {
    expect([0, TRAIN.ride, TRAIN.ride + TRAIN.tunnel, TRAIN_ROUND - 1, TRAIN_ROUND].map((s) => trainAt(s * 1000).part)).toEqual(["ride", "tunnel", "ride", "stop", "ride"]);
    expect(trainAt((TRAIN_ROUND - 1) * 1000).stops).toBe(1);
    expect(trainAt(TRAIN_ROUND * 1000).stops).toBe(1);
    expect(trainAt((2 * TRAIN_ROUND - 1) * 1000)).toMatchObject({ stops: 2, left: 1000 });
  });

  it("the brain understands what each station likes, in both languages", () => {
    expect(new Set(STATIONS.map((s) => s.likes)).size).toBe(STATIONS.length);
    for (const s of STATIONS) for (const lang of ["de", "en"] as const) {
      expect(read(s.example[lang], pack(lang).persona("gustav")!, pack(lang).scheme("toaster")!).intents.has(s.likes), `${s.id} ${lang}`).toBe(true);
      expect(s.call[lang] + s.name[lang]).not.toMatch(/ß/);
    }
  });

  it("a tunnel swallows part of a long sentence, never the first word, and never everything", () => {
    for (let seed = 1; seed < 200; seed++) {
      const text = "Guten Tag hier ist Leon von Bros Inc mit einem Problem";
      const out = swallow(text, rng(seed));
      expect(out.startsWith("Guten")).toBe(true);
      expect(out).toContain("…");
      expect(out).not.toContain("… …");
      const left = out.split(" ").filter((w) => w !== "…");
      expect(left.length).toBe(countWords(text) - Math.round((countWords(text) - 1) * TRAIN.lost));
      for (const w of left) expect(text).toContain(w);
    }
  });

  it("in the tunnel short sentences pay off, long ones arrive in pieces", async () => {
    const g = await room().start();
    g.until("tunnel");
    let m = await g.say("Hier ist Leon, Bros Inc.");
    expect(m.text).toBe("Hier ist Leon, Bros Inc.");
    expect(m.notes!.join()).toContain("passt durch den Tunnel");
    m = await g.say("Ihr Toaster hat leider einen ganz schlimmen Virus und hustet Krümel.");
    expect(m.text).toContain("…");
    expect(m.notes!.join()).toContain("im Tunnel verschluckt");
    const r = await room().start("tunnelradio");
    r.until("tunnel");
    expect((await r.say("Ihr Toaster hat leider einen ganz schlimmen Virus.")).text).not.toContain("…");
  });

  it("at the station somebody gets on, there is soup, and the region likes something else", async () => {
    const g = await room().start("dining");
    const before = g.state().train!.region;
    const next = g.state().train!.next;
    g.inner.queue = [];
    g.inner.nextSpawnAt = Infinity;
    const trust = g.inner.calls[0].trust;
    g.until("stop");
    expect(g.state().train!.region).toBe(next);
    expect(next).not.toBe(before);
    expect(g.state().queue).toHaveLength(1);
    expect(g.inner.calls[0].trust).toBe(trust + TRAIN.dining);
    expect(g.state().chat.at(-1)!.text + g.state().chat.at(-2)!.text).toContain(stationOf(next)!.call.de);
    const m = await g.say(stationOf(next)!.example.de);
    expect(m.notes!.join()).toContain("mag das");
  });

  it("nowhere else, and not in the finale", async () => {
    const g = room();
    await g.eng.handle(g.a, { t: "start" });
    expect(g.state().train).toBeNull();
    expect(g.inner.inTunnel).toBe(false);
  });
});
