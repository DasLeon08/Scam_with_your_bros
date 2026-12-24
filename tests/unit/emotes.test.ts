import { describe, expect, it } from "vitest";
import { EMOTES, FIVE, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names: string[], random = () => 0.5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, firstCallers: ["gustav"], send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); } });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  const fun = () => events.filter((e) => e.kind === "emote" || e.kind === "five");
  return { eng, ids, fun, state: () => last!, wait: (s: number) => void (t += s * 1000), do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); } };
}

describe("gestures", () => {
  it("everybody sees them, but not too many at once, and nothing made up", async () => {
    const g = room(["Leon", "Mia"]);
    g.wait(5);
    await g.do({ t: "emote", id: "dance" });
    await g.do({ t: "emote", id: "wave" }); // too soon
    g.wait(2);
    await g.do({ t: "emote", id: "<script>" });
    expect(g.fun()).toEqual([{ kind: "emote", playerId: g.ids[0], id: "dance" }]);
    expect(new Set(EMOTES.map((x) => x.id)).size).toBe(EMOTES.length);
  });

  it("a high five needs two hands within a few seconds", async () => {
    const g = room(["Leon", "Mia"]);
    const [leon, mia] = g.ids;
    g.wait(5);
    await g.do({ t: "five", to: leon }); // not with yourself
    await g.do({ t: "five", to: "nobody" });
    expect(g.fun()).toEqual([]);
    await g.do({ t: "five", to: mia });
    expect(g.fun().at(-1)).toMatchObject({ hit: false });
    g.wait(FIVE.seconds + 1);
    await g.do({ t: "five", to: leon }, mia); // too late: now it's Mia's hand that is up
    expect(g.fun().at(-1)).toMatchObject({ hit: false, playerId: mia });
    g.wait(2);
    await g.do({ t: "five", to: mia });
    expect(g.fun().at(-1)).toMatchObject({ hit: true, bonus: 0 }); // nobody's on the phone in the lobby
  });

  it("the first one in a shift makes the callers smile, the second one doesn't", async () => {
    const g = room(["Leon", "Mia"]);
    const [leon, mia] = g.ids;
    await g.do({ t: "start" });
    const callId = g.state().queue[0].id;
    await g.do({ t: "answer", callId });
    await g.do({ t: "scheme", callId, schemeId: "toaster" });
    const before = g.state().calls[0].trust;
    const five = async () => { g.wait(2); await g.do({ t: "five", to: mia }); await g.do({ t: "five", to: leon }, mia); };
    await five();
    expect(g.fun().at(-1)).toMatchObject({ hit: true, bonus: FIVE.trust });
    expect(g.state().calls[0].trust).toBe(before + FIVE.trust);
    await five();
    expect(g.fun().at(-1)).toMatchObject({ hit: true, bonus: 0 });
    expect(g.state().calls[0].trust).toBe(before + FIVE.trust);
  });

  it("alone there's Paul, who sometimes hits the lamp", async () => {
    let roll = 0.1;
    const g = room(["Leon"], () => roll);
    g.wait(5);
    await g.do({ t: "five", to: "paul" });
    expect(g.fun().at(-1)).toMatchObject({ hit: false, missed: true });
    roll = 0.9;
    g.wait(2);
    await g.do({ t: "five", to: "paul" });
    expect(g.fun().at(-1)).toMatchObject({ hit: true });
    const two = room(["Leon", "Mia"], () => 0.9);
    two.wait(5);
    await two.do({ t: "five", to: "paul" }); // he isn't there when there are two
    expect(two.fun()).toEqual([]);
  });
});
