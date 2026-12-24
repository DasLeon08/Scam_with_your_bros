import { describe, expect, it } from "vitest";
import { COIN_PLACES, ESCAPE, ESC_ROOMS, ESC_THINGS, KEY_PLACES, PAUL_HELPS, escRank, escThing, nightTime, type EscColour, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function night(names = ["Leon", "Mia"], seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "settings", mode: "escape" });
  await go({ t: "start" });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const secret = () => (eng as unknown as Record<string, any>).escape;
  const g = {
    eng, ids, go, secret, state: () => last!, view: () => last!.escape!,
    wait: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    /** Goes there and touches it. */
    async touch(id: string, who = 0) {
      await go({ t: "escape", do: "go", room: escThing(id)!.room }, who);
      await go({ t: "escape", do: "touch", id }, who);
      return g.view().log.at(-1)!;
    },
  };
  g.wait(ESCAPE.intro + 1);
  return g;
}

describe("locked in", () => {
  it("every room has things to touch, with a name and a joke in both languages", () => {
    for (const r of ESC_ROOMS) expect(ESC_THINGS.filter((x) => x.room === r.id).length).toBeGreaterThanOrEqual(6);
    expect(new Set(ESC_THINGS.map((x) => x.id)).size).toBe(ESC_THINGS.length);
    for (const x of ESC_THINGS) for (const lang of ["de", "en"] as const) {
      expect(x.name[lang].length).toBeGreaterThan(3);
      for (const y of [...x.say, ...(x.found ? [x.found] : [])]) expect(y[lang]).not.toMatch(/ß/);
    }
    for (const id of [...COIN_PLACES, ...KEY_PLACES]) expect(escThing(id)!.found, id).toBeTruthy();
    // the three hiding places are in three different rooms, so it pays to split up
    for (const places of [COIN_PLACES, KEY_PLACES]) expect(new Set(places.map((id) => escThing(id)!.room)).size).toBe(3);
    expect([nightTime(0), nightTime(0.5), nightTime(1), nightTime(7)]).toEqual(["02:00", "04:00", "06:00", "06:00"]);
    expect(escRank(60).emoji).not.toBe(escRank(500).emoji);
  });

  it("can always be solved with what can be seen, and the code is never given away", async () => {
    const codes = new Set<string>();
    const hidden = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const g = await night(["Leon"], seed * 101);
      const code: string = g.secret().code;
      codes.add(code);
      hidden.add(`${g.secret().coinAt}/${g.secret().keyAt}`);
      expect(code).toMatch(/^\d{4}$/);
      expect(g.view()).toMatchObject({ stage: "play", green: null, wanted: null, result: null });
      expect(JSON.stringify(g.state())).not.toContain(`"${code}"`);
      // like a player: look everywhere, use what turns up, and only believe one's own eyes
      for (const id of [...COIN_PLACES, ...KEY_PLACES]) await g.touch(id);
      await g.touch("machine");
      expect((await g.touch("pigeon")).text.de).toContain("🔵");
      expect((await g.touch("drawer")).text.de).toContain("🟡");
      expect(g.view().items).toEqual([]);
      await g.touch("fuses");
      for (const [i, up] of g.view().binders.entries()) if (up) await g.go({ t: "escape", do: "switch", i });
      expect(g.view().done).toContain("uv");
      await g.touch("portrait");
      const v = g.view();
      const digit: Record<EscColour, number> = { red: v.birds.office + v.birds.archive + v.birds.boss, yellow: v.hour, green: v.green!, blue: v.wanted! - 1 };
      const mine = v.mugs.map((c) => digit[c]).join("");
      expect(mine, `seed ${seed}`).toBe(code);
      await g.go({ t: "escape", do: "go", room: "office" });
      await g.go({ t: "escape", do: "code", code: mine });
      expect(g.view()).toMatchObject({ stage: "end", result: { won: true, code } });
    }
    expect(codes.size).toBeGreaterThan(55);
    expect(hidden.size).toBeGreaterThan(5); // nine combinations of hiding places
  });

  it("whoever finds something finds it for all, but one has to be in the room", async () => {
    const g = await night();
    expect(g.view().where).toEqual({ [g.ids[0]]: "office", [g.ids[1]]: "office" });
    await g.go({ t: "escape", do: "touch", id: "clock" }, 1); // that's in the archive
    expect(g.view().log).toEqual([]);
    const coin: string = g.secret().coinAt;
    const found = await g.touch(coin, 1);
    expect(found).toMatchObject({ by: g.ids[1], text: escThing(coin)!.found });
    expect(g.view().items).toEqual(["coin"]);
    await g.touch(coin, 1);
    expect(g.view().items).toEqual(["coin"]); // only one of them
    await g.touch("machine"); // Leon uses what Mia has found
    expect(g.view().items).toEqual(["biscuit"]);
    await g.go({ t: "escape", do: "go", room: "boss" }, 1);
    await g.go({ t: "escape", do: "switch", i: 0 }, 1); // too far away
    expect(g.view().switches).toEqual(Array(ESCAPE.binders).fill(false));
  });

  it("wrong codes and calls to Paul cost time, and at six the cleaners come", async () => {
    const g = await night();
    const ends = g.view().endsAt;
    const wrong = g.secret().code === "1234" ? "4321" : "1234";
    await g.go({ t: "escape", do: "code", code: wrong });
    expect(g.view()).toMatchObject({ tries: 1, endsAt: ends - ESCAPE.wrong * 1000 });
    for (const bad of ["12", "abcd", 1234, null]) await g.go({ t: "escape", do: "code", code: bad });
    expect(g.view().tries).toBe(1);
    // Paul always talks about the next thing, and in the end about the door
    const steps: string[] = [];
    const ask = async () => { await g.go({ t: "escape", do: "hint" }); steps.push(Object.keys(PAUL_HELPS).find((k) => PAUL_HELPS[k].de === g.view().log.at(-1)!.text.de)!); };
    await ask();
    await g.touch(g.secret().coinAt); await ask();
    await g.touch("machine"); await ask();
    await g.touch("pigeon"); await ask();
    await g.touch(g.secret().keyAt); await ask();
    await g.touch("drawer"); await ask();
    await g.touch("fuses");
    for (const [i, up] of g.view().binders.entries()) if (up) await g.go({ t: "escape", do: "switch", i });
    await ask();
    await g.touch("portrait"); await ask(); await ask(); await ask();
    expect(steps).toEqual(["coin", "machine", "pigeon", "key", "drawer", "fuses", "portrait", "clock", "count", "door"]);
    expect(g.view().hints).toBe(10);
    g.wait(ESCAPE.minutes * 60);
    expect(g.view()).toMatchObject({ stage: "end", result: { won: false } });
    await g.go({ t: "escape", do: "again" }, 1);
    expect(g.view().stage).toBe("end"); // the host decides
    await g.go({ t: "escape", do: "again" });
    expect(g.view()).toMatchObject({ stage: "intro", hints: 0, items: [] });
    await g.go({ t: "escape", do: "stop" });
    await g.go({ t: "escape", do: "lobby" });
    expect(g.state()).toMatchObject({ phase: "lobby", escape: null });
  });
});
