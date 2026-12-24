import { describe, expect, it } from "vitest";
import { EGG, EGG_SAYS, PETS, cleanSave, hatch, noStyles, petPerks, type PetId, type PlayStyle, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names = ["Leon"]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let save: SaveGame | null = null;
  const random = () => 0.5;
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, evenings: false, season: () => null, firstCallers: Array.from({ length: 9 }, () => "gustav"), send: (_, m) => void (m.t === "save" && (save = m.save)), broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!, save: () => save,
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async next() { await g.do({ t: "endDay" }); await g.do({ t: "nextDay" }); },
    async warm(times = EGG.taps) { for (let i = 0; i < times; i++) { t += 3000; await g.do({ t: "poke", id: "egg" }); } },
  };
  return g;
}

describe("the egg", () => {
  it("every animal is complete, and every way of playing has one", () => {
    expect(new Set(PETS.map((p) => p.id)).size).toBe(PETS.length);
    expect(new Set(PETS.map((p) => p.style)).size).toBe(PETS.length);
    for (const p of PETS) for (const lang of ["de", "en"] as const) {
      expect([p.kind[lang], p.name[lang], p.why[lang], p.perk[lang]].every((x) => x.length > 3)).toBe(true);
      expect(p.name[lang].length).toBeLessThanOrEqual(EGG.nameLength);
      expect(p.says.length).toBeGreaterThanOrEqual(3);
    }
    expect(JSON.stringify([PETS, EGG_SAYS])).not.toMatch(/ß/);
  });

  it("what you do the most decides, and nothing hatches twice", () => {
    for (const p of PETS.filter((x) => x.style)) expect(hatch({ ...noStyles(), talk: 90, [p.style as PlayStyle]: p.style === "talk" ? 700 : 12 }, []).id, p.id).toBe(p.id);
    expect(hatch(noStyles(), []).id).toBe("dino");
    expect(hatch({ ...noStyles(), joke: 1, hack: 2, talk: 100 }, []).id).toBe("dino");
    const have: PetId[] = [];
    for (let i = 0; i < PETS.length; i++) have.push(hatch({ ...noStyles(), joke: 20, hack: 3 }, have).id);
    expect(new Set(have).size).toBe(PETS.length);
  });

  it("two warm shifts, then it hatches in the report and gets a name", async () => {
    const g = room(["Leon", "Mia"]);
    await g.do({ t: "start" });
    expect(g.state().nest.egg).toBeNull();
    await g.next();
    expect(g.state().nest.egg).toEqual({ taps: 0, warm: 0 });
    await g.warm(EGG.taps + 4);
    expect(g.state().nest.egg).toEqual({ taps: EGG.taps, warm: 1 });
    await g.next();
    expect(g.state().nest.egg).toEqual({ taps: 0, warm: 1 });
    await g.warm(1);
    await g.next(); // too cold today: it simply takes a day longer
    expect(g.state().nest).toMatchObject({ egg: { taps: 0, warm: 1 }, pets: [] });
    await g.warm();
    g.inner.styles.joke = 9;
    await g.do({ t: "endDay" });
    expect(g.state().nest).toMatchObject({ egg: null, pets: [{ id: "duck", name: "Gacki" }], fresh: { index: 0, n: 9 } });
    await g.do({ t: "petname", index: 0, name: "  Quietsch https://x.y  " }, g.ids[1]);
    expect(g.state().nest.pets[0].name).toMatch(/^Quietsch/);
    expect(g.state().nest.pets[0].name).not.toContain("http");
    const kept = g.state().nest.pets[0].name;
    for (const bad of [{ index: 1, name: "X" }, { index: 0, name: "" }, { index: "0", name: "X" }, { index: 0, name: {} }]) await g.do({ t: "petname", ...bad });
    expect(g.state().nest.pets).toEqual([{ id: "duck", name: kept }]);
    expect(cleanSave(g.save())).toMatchObject({ egg: -1, eggWeek: 1, pets: [{ id: "duck", name: kept }] });
    expect(cleanSave({ ...g.save(), egg: undefined, pets: [{ id: "cat" }, { id: "owl" }], styles: null })).toMatchObject({ egg: -1, pets: [{ id: "owl", name: "Pixel" }], styles: noStyles() });
    // one egg a week
    await g.do({ t: "nextDay" });
    expect(g.state().nest).toMatchObject({ egg: null, fresh: null });
  });

  it("every animal helps in its own way, except on the shift of the day", async () => {
    const nothing = petPerks([]);
    expect(nothing).toEqual({ joke: 0, hack: 0, trust: 0, seconds: 0, wait: 1, pay: 1 });
    for (const p of PETS) expect(petPerks([{ id: p.id, name: "" }]), p.id).not.toEqual(nothing);
    const first = async (pets: PetId[], daily = false) => {
      const g = room();
      if (daily) await g.do({ t: "settings", mode: "daily" });
      g.inner.pets = [];
      await g.do({ t: "start" });
      g.inner.pets = pets.map((id) => ({ id, name: id }));
      g.inner.queue = [];
      g.inner.spawnCaller();
      g.eng.flush();
      const q = g.state().queue[0];
      await g.do({ t: "answer", callId: q.id });
      const c = g.state().calls[0];
      return { wait: q.expiresAt - q.since, trust: c.trust, time: c.endsAt };
    };
    const a = await first([]);
    const b = await first(["swan", "goose", "parrot"]);
    expect(b.trust - a.trust).toBe(3);
    expect(b.time - a.time).toBe(12_000);
    expect(b.wait / a.wait).toBeCloseTo(1.2, 2);
    expect(await first(["swan", "goose", "parrot"], true)).toEqual(await first([], true));
  });
});
