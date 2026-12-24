import { describe, expect, it } from "vitest";
import { BOMBS, PHOTO, POSES, PROPS, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names = ["Leon", "Mia"]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const random = rng(11);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); } });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  return { ids, state: () => last!, photos: () => events.flatMap((e) => (e.kind === "photo" ? [e] : [])), wait: (s: number) => void (t += s * 1000), do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); } };
}

describe("the team photo", () => {
  it("poses, props and mishaps are complete", () => {
    for (const all of [POSES, PROPS] as const) {
      expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
      for (const x of all) expect(x.name.de.length * x.name.en.length * x.emoji.length).toBeGreaterThan(0);
    }
    for (const b of BOMBS) expect(b.says.de + b.says.en).not.toMatch(/ß/);
  });

  it("everybody sees how I stand, and nonsense is ignored", async () => {
    const g = room();
    await g.do({ t: "pose", pose: "head", prop: "duck" }, g.ids[1]);
    expect(g.state().players.map((p) => p.pose)).toEqual([["stand", "none"], ["head", "duck"]]);
    for (const bad of [{ pose: "nope", prop: "duck" }, { pose: "head" }, { pose: ["head"], prop: {} }, { pose: "constructor", prop: "none" }]) await g.do({ t: "pose", ...bad });
    expect(g.state().players[0].pose).toEqual(["stand", "none"]);
  });

  it("the camera needs a moment, and never has the same mishap twice in a row", async () => {
    const g = room();
    await g.do({ t: "photo" });
    await g.do({ t: "photo" }, g.ids[1]); // the film isn't wound on yet
    expect(g.photos()).toHaveLength(1);
    for (let i = 0; i < 60; i++) {
      g.wait(PHOTO.pause + 1);
      await g.do({ t: "photo" });
    }
    const bombs = g.photos().map((e) => e.bomb);
    expect(bombs).toHaveLength(61);
    expect(bombs.every((b, i) => !i || b !== bombs[i - 1])).toBe(true);
    expect(new Set(bombs).size).toBe(BOMBS.length);
    // not in the middle of the shift
    g.wait(20);
    await g.do({ t: "start" });
    await g.do({ t: "photo" });
    expect(g.photos()).toHaveLength(61);
  });
});
