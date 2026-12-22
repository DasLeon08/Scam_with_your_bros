import { beforeEach, describe, expect, it } from "vitest";
import { CHIEF, type RoomState, type ServerMsg } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room() {
  let t = 1_000_000;
  let seed = 7;
  let last: RoomState | null = null;
  const events: any[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t,
    random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    brain: new SmartBrain({ random: () => 0.6 }),
    daySecondsOverride: 120,
    happenings: false,
    season: () => null,
    firstCallers: ["gustav"],
    send: () => {},
    broadcast: (msg: ServerMsg) => void (msg.t === "state" ? (last = msg.state) : msg.t === "event" && events.push(msg.event)),
  });
  const join = (name: string) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id;
  return { eng, join, events, state: () => last!, inner: eng as unknown as Record<string, any>, advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } } };
}

describe("one Bro is the boss", () => {
  let g: ReturnType<typeof room>;
  let a: string, b: string, c: string;
  const energy = (n: number) => (g.inner.chief.energy = n);
  beforeEach(async () => {
    g = room();
    [a, b, c] = ["Leon", "Mia", "Jonas"].map(g.join);
    await g.eng.handle(b, { t: "chair", take: true });
    await g.eng.handle(a, { t: "start" });
  });

  it("the chair takes one, and only its owner gives it back", async () => {
    const h = room();
    const [x, y] = ["Leon", "Mia"].map(h.join);
    await h.eng.handle(x, { t: "chair", take: true });
    await h.eng.handle(y, { t: "chair", take: true });
    await h.eng.handle(y, { t: "chair", take: false });
    expect(h.state().chiefId).toBe(x);
    // two are not enough for a boss: everybody phones
    await h.eng.handle(x, { t: "start" });
    expect(h.state().chief).toBeNull();
    await h.eng.handle(x, { t: "chair", take: false }); // not in the middle of a shift
    expect(h.state().chiefId).toBe(x);
  });

  it("the boss doesn't phone, and the quota counts only the others", async () => {
    expect(g.state().chief).toMatchObject({ playerId: b, energy: CHIEF.energy });
    const two = room();
    const [x] = ["Leon", "Mia"].map(two.join);
    await two.eng.handle(x, { t: "start" });
    expect(g.state().quota).toBe(two.state().quota);
    const q = g.state().queue[0].id;
    await g.eng.handle(b, { t: "answer", callId: q });
    expect(g.state().queue).toHaveLength(1);
    await g.eng.handle(a, { t: "answer", callId: q });
    expect(g.state().calls).toHaveLength(1);
  });

  it("orders cost energy, which comes back; nobody else can give any", async () => {
    await g.eng.handle(a, { t: "chief", act: "overtime" });
    await g.eng.handle(b, { t: "chief", act: "overtime" }); // too expensive
    expect(g.state().chief!.overtimes).toBe(CHIEF.overtimes);
    await g.eng.handle(b, { t: "chief", act: "coffee", playerId: b }); // not for the boss
    expect(g.state().chief!.energy).toBe(CHIEF.energy);
    await g.eng.handle(b, { t: "chief", act: "coffee", playerId: a });
    expect(g.state().chief).toMatchObject({ energy: CHIEF.energy - 1, coffee: { playerId: a } });
    await g.eng.handle(b, { t: "chief", act: "coffee", playerId: c }); // one coffee at a time
    expect(g.state().chief!.energy).toBe(CHIEF.energy - 1);
    g.advance(CHIEF.coffeeSeconds + 1);
    expect(g.state().chief!.coffee).toBeNull();
    g.advance(60);
    expect(g.state().chief!.energy).toBe(CHIEF.maxEnergy);
    for (const act of ["__proto__", "constructor", "nonsense"]) await g.eng.handle(b, { t: "chief", act } as never);
    expect(g.state().chief!.energy).toBe(CHIEF.maxEnergy);
  });

  it("overtime makes the shift longer, twice at most", async () => {
    const end = g.state().dayEndsAt;
    for (let i = 0; i < 4; i++) {
      energy(5);
      await g.eng.handle(b, { t: "chief", act: "overtime" });
    }
    expect(g.state().dayEndsAt).toBe(end + CHIEF.overtimes * CHIEF.overtimeSeconds * 1000);
  });

  it("a shout is on everybody's screen for a while, without links", async () => {
    await g.eng.handle(b, { t: "chief", act: "shout", text: "SCHNELLER, ihr Schnarchnasen! www.example.com" });
    expect(g.state().bossLine).toContain("SCHNELLER");
    expect(g.state().bossLine).not.toContain("example");
    g.inner.setBoss("Bruno");
    expect(g.state().bossLine).toContain("SCHNELLER");
    expect(g.state().chief!.cheerUntil).toBeGreaterThan(0);
    await g.eng.handle(b, { t: "chief", act: "shout", text: "   " });
    expect(g.state().chief!.energy).toBe(CHIEF.energy - 1);
  });

  it("a special order pays when the deal comes in time", async () => {
    await g.eng.handle(b, { t: "chief", act: "order", playerId: a });
    const { reward } = g.state().chief!.order!;
    g.inner.dealForChief(g.inner.players.get(c)); // somebody else's deal
    expect(g.state().chief!.order).not.toBeNull();
    g.inner.dealForChief(g.inner.players.get(a));
    expect(g.inner.bucks).toBe(reward);
    energy(5);
    await g.eng.handle(b, { t: "chief", act: "order", playerId: c });
    g.advance(CHIEF.orderSeconds + 1);
    expect(g.inner.bucks).toBe(reward);
    expect(g.events.some((e) => e.kind === "chief" && !e.good)).toBe(true);
  });

  it("the boss writes the review, one star up or down", async () => {
    g.inner.bucks = g.state().quota; // three stars or so
    g.advance(125);
    expect(g.state().phase).toBe("verdict");
    const v = g.state().verdict!;
    await g.eng.handle(a, { t: "verdict", stars: 5, line: "Ich bin super", bestId: a }); // not the boss
    expect(g.state().phase).toBe("verdict");
    await g.eng.handle(b, { t: "verdict", stars: 99, line: "Kekse für alle!", bestId: c });
    const r = g.state().review!;
    expect(r.stars).toBe(v.max);
    expect(r.line).toBe("Kekse für alle!");
    expect(r.chief).toEqual({ playerId: b, name: "Mia", orders: 0, bestId: c });
    expect(r.rows.find((x) => x.playerId === c)!.award).toContain("Mitarbeiter des Tages");
    expect(r.rows.find((x) => x.playerId === b)!.award).toContain("Boss");
  });

  it("nobody waits forever: time runs out, or the boss leaves; a reload is fine", async () => {
    g.advance(125);
    g.eng.disconnect(b);
    g.advance(3);
    expect(g.state().phase).toBe("verdict");
    g.eng.join({ name: "Mia", color: "", hair: "", token: g.inner.players.get(b).token });
    g.advance(20);
    expect(g.state().phase).toBe("verdict");
    g.advance(CHIEF.verdictSeconds);
    expect(g.state().phase).toBe("review");

    await g.eng.handle(a, { t: "nextDay" });
    expect(g.state().chief!.playerId).toBe(b); // the chair stays taken
    g.advance(125);
    expect(g.state().phase).toBe("verdict");
    g.eng.disconnect(b, true);
    g.advance(1);
    expect(g.state().phase).toBe("review");
  });

  it("a boss without a team goes back to the phone", async () => {
    g.eng.disconnect(a, true);
    g.eng.disconnect(c, true);
    g.advance(1);
    expect(g.state().chief).toBeNull();
    const q = g.state().queue[0];
    await g.eng.handle(b, { t: "answer", callId: q.id });
    expect(g.state().calls.some((x) => x.playerId === b)).toBe(true);
  });

  it("the boss is never the mole", async () => {
    for (let i = 0; i < 12; i++) {
      const h = room();
      const ids = ["Leon", "Mia", "Jonas", "Sam"].map(h.join);
      for (let k = 0; k < i; k++) h.inner.io.random();
      await h.eng.handle(ids[1], { t: "chair", take: true });
      await h.eng.handle(ids[0], { t: "settings", mole: true });
      await h.eng.handle(ids[0], { t: "start" });
      expect(h.inner.mole?.id).toBeTruthy();
      expect(h.inner.mole.id).not.toBe(ids[1]);
    }
  });
});
