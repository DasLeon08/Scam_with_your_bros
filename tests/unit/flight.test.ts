import { describe, expect, it } from "vitest";
import { FANS, FLIGHT, VERDICTS, ZONES, airTime, fanAt, flap, fly, flyTo, metres, newBird, pack, rowAt, verdictAt, zoneAt, type FlightBeat, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names: string[]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let beat: FlightBeat | null = null;
  let beats = 0;
  let pulsing = false;
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", {
    now: () => t, random, brain: new SmartBrain({ random }), season: () => null, send: () => {}, pulse: (on) => void (pulsing = on),
    broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "beat") { beat = JSON.parse(JSON.stringify(m.beat)); beats++; } },
  });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  return {
    eng, ids, go, state: () => last!, view: () => last!.flight!, beat: () => beat!, beats: () => beats, pulsing: () => pulsing, now: () => t,
    /** Time goes by, with ten pulses a second. */
    wait(ms: number) { for (let k = 0; k < ms; k += 50) { t += 50; if (pulsing && t % 100 === 0) eng.pulse(); } eng.flush(); },
    async start() { await go({ t: "settings", mode: "flight" }); await go({ t: "start" }); },
  };
}

describe("Gudrun's flying lesson: the air", () => {
  it("one wing goes up and to its side, both in turns go straight up", () => {
    const b = newBird();
    flap(b, "left");
    for (let i = 0; i < 13; i++) fly(b, 1);
    expect(b.x).toBeLessThan(49);
    expect(b.y).toBeGreaterThan(FLIGHT.size + 3);
    expect(flap(b, "left")).toBe(true);
    expect(flap(b, "left")).toBe(false); // a wing needs a moment
    const c = newBird();
    for (let i = 0; i < 60; i++) { if (i % 15 === 0) flap(c, (i / 15) % 2 ? "right" : "left"); fly(c, 1); }
    expect(Math.abs(c.x - 50)).toBeLessThan(6);
    // without anybody flapping she comes down and stays on the ground
    for (let i = 0; i < 600; i++) fly(c, 1);
    expect(c.y).toBe(FLIGHT.size);
    expect(c.best).toBeGreaterThan(c.y);
  });

  it("nobody gets stuck, leaves the shaft or falls through a balcony, whatever they do", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const b = newBird();
      let s = seed * 97;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 60 * 60; i++) {
        if (rnd() < 0.05) flap(b, rnd() < 0.5 ? "left" : "right");
        fly(b, seed);
        expect(Number.isFinite(b.x + b.y + b.vx + b.vy)).toBe(true);
        expect(b.x).toBeGreaterThanOrEqual(FLIGHT.size - 2.6);
        expect(b.x).toBeLessThanOrEqual(FLIGHT.width - FLIGHT.size + 2.6);
      }
      expect(metres(b.best), `seed ${seed}`).toBeGreaterThan(8);
      expect(b.taken.length).toBeLessThanOrEqual(12);
    }
  });

  it("every storey can be passed, and within seven of them there is one of everything", () => {
    for (let seed = 1; seed <= 60; seed++) for (let i = 0; i < 70; i++) {
      const r = rowAt(seed, i);
      expect(rowAt(seed, i)).toEqual(r);
      if (r.kind === "ledge") expect(FLIGHT.width - r.reach).toBeGreaterThan(FLIGHT.size * 2 + 12);
      expect(r.letter.x).toBeGreaterThan(8);
      expect(r.letter.x).toBeLessThan(92);
      if (i < 2) expect(r.kind).toBe("ledge");
    }
    expect(new Set(Array.from({ length: 7 }, (_, i) => rowAt(5, 7 + i).kind))).toEqual(new Set(["ledge", "paw", "line", "ball", "wind"]));
  });

  it("the people in the windows exist and speak both languages, and there is a verdict for every height", () => {
    for (const f of FANS) {
      if (f.id !== "bruno") expect(pack("de").persona(f.id), f.id).toBeTruthy();
      for (const lang of ["de", "en"] as const) expect(f.say[lang]).not.toMatch(/ß/);
    }
    expect(new Set(Array.from({ length: 40 }, (_, i) => fanAt(3, i)?.id).filter(Boolean)).size).toBeGreaterThan(9);
    for (const m of [0, 59, 60, 110, 220, 360, 9999]) expect(verdictAt(m).from).toBeLessThanOrEqual(m);
    expect(ZONES.map((z) => zoneAt(z.from).id)).toEqual(["house", "roof", "sky", "space"]);
    expect(VERDICTS).toHaveLength(5);
  });
});

describe("Gudrun's flying lesson: the room", () => {
  it("two Bros have one wing each and swap after the flight; whoever is alone has both", async () => {
    const g = room(["Leon", "Mia"]);
    await g.start();
    expect(g.state().phase).toBe("flight");
    expect(g.view()).toMatchObject({ stage: "ready", wings: { left: [g.ids[0]], right: [g.ids[1]] } });
    g.wait(FLIGHT.ready * 1000 + 300);
    expect(g.view().stage).toBe("fly");
    // the wing of the other one isn't mine
    await g.go({ t: "fly", do: "flap", wing: "right", n: 1, at: 0.2 });
    g.wait(300);
    expect(g.beat().n).toEqual({});
    await g.go({ t: "fly", do: "flap", wing: "left", n: 1, at: 0.6 });
    await g.go({ t: "fly", do: "flap", wing: "right", n: 1, at: 0.6 }, 1);
    g.wait(400);
    expect(g.beat().n).toEqual({ [g.ids[0]]: [1, 0], [g.ids[1]]: [0, 1] });
    expect(g.beat().bird.y).toBeGreaterThan(FLIGHT.size);
    await g.go({ t: "fly", do: "stop" }, 1); // only the host
    expect(g.view().stage).toBe("fly");
    await g.go({ t: "fly", do: "stop" });
    expect(g.view()).toMatchObject({ stage: "end", result: { flaps: { [g.ids[0]]: 1, [g.ids[1]]: 1 } } });
    expect(g.pulsing()).toBe(false);
    await g.go({ t: "fly", do: "again" });
    expect(g.view()).toMatchObject({ stage: "ready", result: null, wings: { left: [g.ids[1]], right: [g.ids[0]] } });
    // somebody leaves: nobody flies with one wing
    g.eng.disconnect(g.ids[1]);
    g.eng.flush();
    expect(g.view().wings).toEqual({ left: [g.ids[0]], right: [g.ids[0]] });
    await g.go({ t: "fly", do: "stop" });
    await g.go({ t: "fly", do: "lobby" });
    expect(g.state()).toMatchObject({ phase: "lobby", flight: null });
    expect(g.pulsing()).toBe(false);
  });

  it("lands when the time is over, and remembers the best score of the room", async () => {
    const g = room(["Leon"]);
    await g.start();
    g.wait(FLIGHT.ready * 1000 + 200);
    let n = 0;
    for (let i = 0; i < 100; i++) {
      n++;
      await g.go({ t: "fly", do: "flap", wing: i % 2 ? "right" : "left", n, at: (g.now() - g.view().startAt) / 1000 });
      g.wait(250);
    }
    const air = g.beats();
    g.wait(80_000);
    expect(g.view().stage).toBe("end");
    const r = g.view().result!;
    expect(r.score).toBe(r.metres + r.letters * FLIGHT.letter);
    expect(r.metres).toBeGreaterThan(10);
    expect(r.flaps[g.ids[0]]).toBeGreaterThan(90);
    expect(air).toBeGreaterThan(100);
    await g.go({ t: "fly", do: "again" });
    await g.go({ t: "fly", do: "stop" });
    expect(g.view().result!.best).toBe(r.score);
  });

  it("a slow line changes nothing: the server flies exactly what the player saw", async () => {
    const g = room(["Leon"]);
    await g.start();
    g.wait(FLIGHT.ready * 1000 + 100);
    const seed = g.view().seed;
    // the player's own picture: every beat at once; the server hears about it 100 ms later
    const own = newBird();
    const late: { at: number; msg: object }[] = [];
    const start = g.view().startAt;
    let n = 0;
    for (let i = 0; i < 400; i++) {
      g.wait(50);
      const time = (g.now() - start) / 1000;
      flyTo(own, seed, time);
      if (i % 6 === 0 && i < 390) {
        const wing = (i / 6) % 2 ? "right" : "left";
        if (flap(own, wing)) late.push({ at: g.now() + 100, msg: { t: "fly", do: "flap", wing, n: ++n, at: own.t } });
      }
      while (late.length && late[0].at <= g.now()) await g.go(late.shift()!.msg);
    }
    const server = g.beat();
    flyTo(server.bird, seed, own.t, server.soon);
    expect(own.y).toBeGreaterThan(60);
    expect(Math.abs(server.bird.x - own.x)).toBeLessThan(0.5);
    expect(Math.abs(server.bird.y - own.y)).toBeLessThan(0.5);
  });

  it("nonsense and cheating get nobody anywhere", async () => {
    const g = room(["Leon"]);
    await g.start();
    for (const bad of [{}, { do: "flap" }, { do: "flap", wing: "tail" }, { do: "flap", wing: "left", n: "x", at: null }, { do: "flap", wing: "left", n: 1e99, at: -5 }, { do: "constructor" }]) await g.go({ t: "fly", ...bad });
    expect(g.view().stage).toBe("ready"); // and nobody takes off early
    g.wait(FLIGHT.ready * 1000 + 200);
    // a hundred beats at the same moment are one, and none comes from the future
    for (let i = 0; i < 100; i++) await g.go({ t: "fly", do: "flap", wing: "left", n: i + 1, at: 60 });
    g.wait(1000);
    expect(g.beat().bird.best).toBeLessThan(FLIGHT.size + 14);
    expect(g.beat().bird.t).toBeLessThan(2);
    expect(airTime(g.beat().bird)).toBe(FLIGHT.seconds);
  });
});
