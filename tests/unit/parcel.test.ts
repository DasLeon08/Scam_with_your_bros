import { describe, expect, it } from "vitest";
import { CONTENTS, PARCEL, SENSES, contentOf, effectChips, fits, packParcel, signOf, testsEach, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { ParcelGame } from "../../server/src/parcel";

const dice = (seed: number) => { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) r(); return r; };

async function evening(names = ["Leon", "Mia"], day = 4) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = dice(77);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 300, happenings: false, evenings: true, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  inner.day = day;
  await go({ t: "endDay" });
  await go({ t: "nextDay" });
  expect(last!.phase).toBe("evening");
  return { eng, ids, inner, go, state: () => last!, view: () => last!.evening!.parcel!, wait: (s: number) => { t += s * 1000; eng.tick(); eng.flush(); } };
}

describe("the parcel without a sender", () => {
  it("fourteen things, all different, complete in both languages", () => {
    expect(CONTENTS.length).toBeGreaterThanOrEqual(14);
    expect(new Set(CONTENTS.map((x) => x.signs.join())).size).toBe(CONTENTS.length);
    expect(new Set(CONTENTS.map((x) => x.emoji)).size).toBe(CONTENTS.length);
    const signs = SENSES.flatMap((s) => Object.values(s.signs).map((x) => x.emoji));
    expect(new Set(signs).size).toBe(signs.length); // a picture never means two things
    for (const x of CONTENTS) {
      SENSES.forEach((s, i) => expect(s.signs[x.signs[i]], `${x.id}/${s.id}`).toBeTruthy());
      for (const lang of ["de", "en"] as const) {
        for (const end of [x.right, x.wrong]) {
          expect(end.text[lang].length, x.id).toBeGreaterThan(50);
          expect(end.text[lang]).not.toMatch(/ß/);
          if (end.effect.wallet) expect(end.text[lang]).toContain(String(end.effect.wallet));
        }
        // knowing pays, a surprise never does
        expect(effectChips(x.right.effect, lang).every((c) => c.good), x.id).toBe(true);
        expect(effectChips(x.right.effect, lang).length).toBeGreaterThan(0);
        expect(effectChips(x.wrong.effect, lang).some((c) => c.good), x.id).toBe(false);
      }
    }
    // every result comes up at least twice, otherwise it would give the thing away
    SENSES.forEach((s, i) => { for (const k of Object.keys(s.signs)) expect(CONTENTS.filter((x) => x.signs[i] === k).length, `${s.id}/${k}`).toBeGreaterThanOrEqual(2); });
  });

  it("can be solved with two good questions, and hardly ever with one", () => {
    const random = dice(5);
    let one = 0, two = 0;
    for (let g = 0; g < 600; g++) {
      const { was, list } = packParcel(PARCEL.list, [], random);
      expect(list).toHaveLength(PARCEL.list);
      expect(new Set(list).size).toBe(PARCEL.list);
      expect(list).toContain(was);
      const it = contentOf(was)!;
      const left = (...s: number[]) => list.filter((x) => fits(contentOf(x)!, s.map((k) => ({ sense: SENSES[k].id, sign: signOf(it, SENSES[k].id) })))).length;
      if (SENSES.some((_, a) => left(a) === 1)) one++;
      if (SENSES.some((_, a) => SENSES.some((__, b) => left(a, b) === 1))) two++;
      expect(left(0, 1, 2, 3, 4, 5)).toBe(1);
    }
    expect(two).toBeGreaterThan(560);
    expect(one).toBeLessThan(180);
  });

  it("everybody examines it once, crosses out, and it opens when all agree", async () => {
    const g = await evening();
    expect(g.state().phase).toBe("evening");
    expect(g.view().was).toBe(""); // nobody can peek
    const it = contentOf(g.inner.evening.parcel.was)!;
    await g.go({ t: "parcel", do: "test", id: "smell" });
    await g.go({ t: "parcel", do: "test", id: "shake" }); // only once each
    await g.go({ t: "parcel", do: "test", id: "smell" }, 1); // and every way only once
    await g.go({ t: "parcel", do: "test", id: "constructor" }, 1);
    expect(g.view().tests).toEqual([{ by: g.ids[0], sense: "smell", sign: signOf(it, "smell") }]);
    await g.go({ t: "parcel", do: "test", id: "lamp" }, 1);
    expect(g.view().tests).toHaveLength(2);
    const wrong = g.view().list.find((x) => x !== it.id)!;
    await g.go({ t: "parcel", do: "pick", id: wrong }, 1);
    await g.go({ t: "parcel", do: "cross", id: wrong });
    expect(g.view().crossed).toEqual({ [wrong]: g.ids[0] });
    expect(g.view().picks).toEqual({}); // crossed out means nobody opens it as that
    await g.go({ t: "parcel", do: "pick", id: wrong }, 1);
    expect(g.view().picks).toEqual({});
    for (const junk of [undefined, null, 4, "__proto__", "nope", {}]) for (const what of ["test", "cross", "pick", "lift", "constructor"]) await g.go({ t: "parcel", do: what, id: junk });
    expect(g.view().crossed).toEqual({ [wrong]: g.ids[0] });
    await g.go({ t: "parcel", do: "cross", id: wrong }, 1); // take it back
    expect(g.view().crossed).toEqual({});
    await g.go({ t: "parcel", do: "pick", id: it.id });
    expect(g.state().evening!.stage).toBe("vote");
    await g.go({ t: "parcel", do: "pick", id: it.id }, 1);
    expect(g.state().evening!.stage).toBe("result");
    expect(g.view()).toMatchObject({ was: it.id, said: it.id });
    expect(g.inner.tomorrow).toEqual(it.right.effect);
    await g.go({ t: "evening", do: "go" });
    expect(g.state()).toMatchObject({ phase: "day", day: 5 });
  });

  it("nobody says anything: Gudrun opens it, and a wrong guess has funny consequences", async () => {
    const g = await evening(["Leon"]);
    for (const id of ["smell", "lamp", "lift"]) await g.go({ t: "parcel", do: "test", id });
    expect(g.view().tests).toHaveLength(testsEach(1));
    const it = contentOf(g.inner.evening.parcel.was)!;
    await g.go({ t: "parcel", do: "cross", id: it.id });
    g.wait(PARCEL.solo + 1);
    expect(g.state().evening).toMatchObject({ stage: "result", coin: true, ending: 1 });
    expect(g.view().said).not.toBe(it.id); // she only points at what is left
    expect(g.inner.tomorrow).toEqual(it.wrong.effect);
    g.wait(40);
    expect(g.state().phase).toBe("day");
  });

  it("whoever leaves doesn't hold up the others; it comes once a week, and never the same twice in a row", async () => {
    const g = await evening(["Leon", "Mia", "Ben"]);
    const id = g.view().list[0];
    await g.go({ t: "parcel", do: "pick", id }, 0);
    await g.go({ t: "parcel", do: "pick", id }, 1);
    expect(g.inner.evening.parcel.agreed).toBe(false);
    g.inner.players.get(g.ids[2]).connected = false;
    expect(g.inner.evening.parcel.agreed).toBe(true);
    expect((await evening(["Leon"], 2)).view()).toBeNull(); // week one: a story on Tuesday …
    expect((await evening(["Leon"], 7)).view()).toBeTruthy(); // … week two: the parcel comes on Tuesday
    expect((await evening(["Leon"], 9)).view()).toBeNull();
    const random = dice(3);
    const seen: string[] = [];
    for (let i = 0; i < 9; i++) seen.push(new ParcelGame(() => ["a"], seen, random).was);
    expect(new Set(seen).size).toBe(9);
  });
});
