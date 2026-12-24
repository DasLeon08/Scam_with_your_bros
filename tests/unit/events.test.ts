import { beforeEach, describe, expect, it } from "vitest";
import { EVENTS, HAPPENINGS, type HappeningId, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(happenings = false) {
  let t = 1_000_000;
  let seed = 7;
  let last: RoomState | null = null;
  const eng = new GameEngine("K7QX2", {
    evenings: false,
    now: () => t,
    random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    brain: new SmartBrain({ random: () => 0.6 }),
    daySecondsOverride: 400,
    happenings,
    season: () => null,
    firstCallers: ["gustav"],
    send: () => {},
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const join = (name: string) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id;
  return { eng, join, state: () => last!, inner: eng as unknown as Record<string, any>, advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } } };
}

describe("things that happen in the office", () => {
  let g: ReturnType<typeof room>;
  let a: string, b: string, call: string;
  const start = (id: HappeningId) => {
    g.eng.trigger(id);
    g.inner.touch();
    g.eng.flush();
  };
  const say = async (text: string) => {
    g.advance(2);
    await g.eng.handle(a, { t: "say", callId: call, text });
    return g.state().calls[0].messages.filter((m) => m.from === "player").at(-1)!;
  };
  beforeEach(async () => {
    g = room();
    [a, b] = ["Leon", "Mia"].map(g.join);
    await g.eng.handle(a, { t: "start" });
    call = g.state().queue[0].id;
    await g.eng.handle(a, { t: "answer", callId: call });
    await g.eng.handle(a, { t: "scheme", callId: call, schemeId: "toaster" });
  });

  it("money: every banknote can be caught once, by anybody, also during a call", async () => {
    start("money");
    const n = EVENTS.notes + 2 * EVENTS.notesPerPlayer;
    expect(g.state().happening!.notes).toHaveLength(n);
    await g.eng.handle(a, { t: "join", n: 0 });
    await g.eng.handle(b, { t: "join", n: 0 }); // gone
    await g.eng.handle(b, { t: "join", n: 99 });
    await g.eng.handle(b, { t: "join", n: "1" as never });
    await g.eng.handle(b, { t: "join" });
    const one = g.state().bucks;
    expect(one).toBeGreaterThan(0);
    expect(one).toBe(g.state().happening!.worth);
    await g.eng.handle(b, { t: "join", n: 5 });
    expect(g.state().bucks).toBe(2 * one);
    expect(g.state().players.map((p) => p.stats.bucks)).toEqual([one, one]);
    for (let i = 0; i < n; i++) await g.eng.handle(b, { t: "join", n: i });
    g.advance(1);
    expect(g.state().happening).toBeNull(); // all caught: over
    expect(g.state().chat.at(-1)!.text).toContain(String(n * one));
    await g.eng.handle(b, { t: "join", n: 3 });
    expect(g.state().bucks).toBe(n * one);
  });

  it("pigeon: no phone works until she gives up, and nobody loses time", async () => {
    const before = g.state().calls[0];
    start("pigeon");
    expect(g.state().calls[0].endsAt).toBe(before.endsAt + HAPPENINGS.pigeon.seconds * 1000);
    await g.eng.handle(a, { t: "say", callId: call, text: "Hallo, hier ist Leon von Bros Inc." });
    expect(g.state().calls[0].messages.filter((m) => m.from === "player")).toEqual([]);
    g.advance(5);
    const taps = g.state().happening!.taps!;
    expect(taps).toBe(EVENTS.pigeon + 2 * EVENTS.pigeonPerPlayer);
    for (let i = 0; i < taps; i++) await g.eng.handle(i % 2 ? a : b, { t: "join" });
    const after = g.state().calls[0];
    expect(after.trust).toBe(before.trust + EVENTS.pigeonTrust);
    expect(after.endsAt).toBe(before.endsAt + 5000); // exactly the time she had the receiver
    g.advance(1);
    expect(g.state().happening).toBeNull();
    expect((await say("Hallo, hier ist Leon von Bros Inc.")).text).toContain("Leon");
  });

  it("pigeon: gets bored by herself, too", async () => {
    start("pigeon");
    g.advance(HAPPENINGS.pigeon.seconds + 1);
    expect(g.state().happening).toBeNull();
    expect((await say("Hallo, hier ist Leon von Bros Inc.")).delta).toBeGreaterThan(0);
  });

  it("lift: mistakes cost half as much", async () => {
    const insult = "Du bist ein Idiot!";
    const usual = (await say(insult)).delta!;
    const h = room();
    const x = h.join("Leon");
    h.join("Mia");
    await h.eng.handle(x, { t: "start" });
    const id = h.state().queue[0].id;
    await h.eng.handle(x, { t: "answer", callId: id });
    await h.eng.handle(x, { t: "scheme", callId: id, schemeId: "toaster" });
    h.eng.trigger("lift");
    h.advance(2);
    await h.eng.handle(x, { t: "say", callId: id, text: insult });
    const mine = h.state().calls[0].messages.find((m) => m.from === "player")!;
    expect(usual).toBeLessThan(-5);
    expect(mine.delta).toBe(Math.round(usual / 2));
  });

  it("backwards and hiccups: silly words, more trust, and the caller still understands", async () => {
    start("backwards");
    const first = await say("Guten Tag, hier ist Leon von Bros Inc.");
    expect(first.notes!.join()).toContain("trotzdem verstanden");
    const reply = g.state().calls[0].messages.at(-1)!;
    expect(reply.from).toBe("caller");
    expect([...reply.text].reverse().join("")).toMatch(/Bros Inc|Leon/);
    expect(g.state().calls[0].stages[0].done).toBe(true);
    g.advance(HAPPENINGS.backwards.seconds);
    start("hiccup");
    const second = await say("Ihr Toaster hat einen Virus.");
    expect(second.text).toContain("*hicks*");
    expect(second.text.replace(" *hicks*", "")).toBe("Ihr Toaster hat einen Virus.");
    expect(g.state().calls[0].stages[1].done).toBe(true);
    g.advance(HAPPENINGS.hiccup.seconds);
    expect((await say("Ich verstehe Ihre Sorge.")).text).toBe("Ich verstehe Ihre Sorge.");
  });

  it("cake: everybody congratulates once, with the button or in the chat", async () => {
    await g.eng.handle(b, { t: "chat", text: "Alles Gute zum Geburtstag!" }); // too early
    expect(g.state().bucks).toBe(0);
    start("cake");
    await g.eng.handle(b, { t: "chat", text: "Ruhe da drüben" });
    expect(g.state().bucks).toBe(0);
    await g.eng.handle(b, { t: "chat", text: "Alles Gute, Chef!" });
    await g.eng.handle(b, { t: "chat", text: "Happy Birthday nochmal" });
    expect(g.state().bucks).toBe(EVENTS.wish);
    await g.eng.handle(a, { t: "join" });
    expect(g.state().bucks).toBe(2 * EVENTS.wish);
    expect(g.state().happening!.wished).toEqual([b, a]);
  });

  it("every event comes once before one repeats, and Bruno's own not when a Bro is the boss", async () => {
    const plan = (h: ReturnType<typeof room>) => (h.inner.plan as { id: HappeningId }[]).map((x) => x.id);
    const h = room(true);
    const ids = ["Leon", "Mia", "Jonas"].map(h.join);
    h.inner.weeks = 999;
    const seen: HappeningId[] = [];
    await h.eng.handle(ids[0], { t: "start" });
    for (let d = 0; d < 3; d++) {
      seen.push(...plan(h));
      await h.eng.handle(ids[0], { t: "endDay" });
      await h.eng.handle(ids[0], { t: "nextDay" });
    }
    expect(seen).toHaveLength(9);
    expect(new Set(seen).size).toBe(9);
    await h.eng.handle(ids[0], { t: "endDay" });
    await h.eng.handle(ids[1], { t: "chair", take: true });
    for (let d = 0; d < 8; d++) {
      await h.eng.handle(ids[0], { t: "nextDay" });
      const today = plan(h);
      expect(today).toHaveLength(3);
      expect(new Set(today).size).toBe(3);
      expect(today.filter((x) => x === "boss" || x === "lift" || x === "cake")).toEqual([]);
      await h.eng.handle(ids[0], { t: "endDay" });
      await h.eng.handle(ids[1], { t: "verdict", stars: 3, line: "", bestId: "" });
    }
  });
});
