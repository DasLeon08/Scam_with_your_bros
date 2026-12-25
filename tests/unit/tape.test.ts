import { describe, expect, it } from "vitest";
import { CALLED_BACK, NEEDS, POCKET, SCHEMES, TAPE, TRAPS, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { lastNight, type Message } from "../../server/src/tape";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names = ["Leon"], seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, tape: true, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event); } });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  return {
    eng, ids, inner, state: () => last!, wait: (s: number) => void (t += s * 1000),
    tapes: () => events.filter((e) => e.kind === "tape"),
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async day(n: number) { await eng.handle(ids[0], { t: "start" }); inner.day = n; inner.startDay(); eng.flush(); },
    /** Only this message is on the tape. */
    only(m: Partial<Message>) { inner.tape = [{ id: "x", kind: "need", personaId: "lotte", avatar: "lotte", emoji: "", name: "Lotte", text: "…", time: 100, want: "toaster", ...m }]; },
  };
}

describe("the answering machine", () => {
  it("has messages for every normal scheme, in both languages, and never says the word itself", () => {
    expect(Object.keys(NEEDS).sort()).toEqual(SCHEMES.filter((s) => !s.season).map((s) => s.id).sort());
    const taboo: Record<string, RegExp> = { toaster: /toaster/i, fridge: /kühlschrank|fridge/i, socks: /socken|socks/i, cloud: /wolke|cloud/i, goldfish: /goldfisch|goldfish/i, gnome: /zwerg|gnome/i, vacuum: /staubsauger|vacuum/i, shadow: /schatten|shadow/i, stairs: /treppe|stufe|stair|\bsteps\b/i, echo: /echo/i, monday: /montag|monday/i, wifi: /wlan|wi-?fi|router/i };
    expect(Object.keys(taboo).sort()).toEqual(Object.keys(NEEDS).sort());
    for (const [id, all] of Object.entries(NEEDS)) for (const x of all) for (const lang of ["de", "en"] as const) expect(x[lang], id).not.toMatch(taboo[id]);
    for (const x of [...Object.values(NEEDS).flat(), ...POCKET, ...TRAPS.map((y) => y.text)]) for (const lang of ["de", "en"] as const) {
      expect(x[lang].length, x.de).toBeGreaterThan(50);
      expect(x[lang]).not.toMatch(/ß|https?:|www\.|\d{5}/);
      if (lang === "en") expect(x.en).not.toMatch(/[«»äöü]/);
    }
    expect(CALLED_BACK.de.length).toBe(CALLED_BACK.en.length);
  });

  it("different people want different things, and exactly one message isn't what it seems", () => {
    for (let seed = 1; seed < 150; seed++) {
      const night = lastNight({ day: 3, lang: "de", players: seed % 4, schemes: ["toaster", "fridge", "socks", "cloud"], boss: "Bruno", callers: () => ["lotte", "kiki", "ronny"].map((id) => ({ id, name: id, avatar: id })), random: rng(seed) });
      expect(night).toHaveLength(TAPE.count + (seed % 4 >= 3 ? 1 : 0));
      const needs = night.filter((m) => m.kind === "need");
      expect(night.length - needs.length).toBe(1);
      expect(new Set(needs.map((m) => m.want)).size).toBe(needs.length);
      expect(new Set(needs.map((m) => m.personaId)).size).toBe(needs.length);
      expect(night.every((m, i) => m.time < 8 * 60 && (!i || m.time > night[i - 1].time))).toBe(true);
    }
  });

  it("isn't there on the first day, and never tells what is a trap", async () => {
    const g = room();
    await g.do({ t: "start" });
    expect(g.state().tape).toEqual([]);
    await g.day(2);
    expect(g.state().tape).toHaveLength(TAPE.count);
    for (const m of g.state().tape) expect(Object.keys(m).sort()).toEqual(["avatar", "emoji", "id", "name", "text", "time", "voice"]);
  });

  it("calling back: the right scheme pleases them, another one doesn't", async () => {
    for (const [scheme, by] of [["toaster", TAPE.right], ["fridge", -TAPE.wrong], ["x-hat-cold-tea", 0]] as const) {
      const g = room();
      await g.day(2);
      g.only({});
      await g.do({ t: "tape", do: "call", id: "x" });
      expect(g.state().tape).toEqual([]);
      const call = g.state().calls[0];
      expect(call).toMatchObject({ personaId: "lotte", playerId: g.ids[0] });
      expect(JSON.stringify(g.state())).not.toContain('"want":"toaster"');
      await g.do({ t: "scheme", callId: call.id, schemeId: scheme });
      if (by === 0) {
        expect(g.tapes()).toEqual([]);
        continue;
      }
      expect(g.tapes().at(-1)).toMatchObject({ what: by > 0 ? "right" : "wrong", amount: by });
      expect(CALLED_BACK.de).toContain(g.state().calls[0].messages.filter((m) => m.from === "caller").at(-1)!.text);
    }
  });

  it("a swindler: calling costs, throwing away pays; Bruno pays for silence", async () => {
    const g = room();
    await g.day(2);
    g.inner.bucks = 25;
    g.only({ kind: "trap", personaId: "", name: "Graf Goldregen" });
    await g.do({ t: "tape", do: "call", id: "x" });
    expect(g.state()).toMatchObject({ bucks: 0, tape: [], calls: [] }); // never below zero
    expect(g.tapes().at(-1)).toMatchObject({ what: "trap", amount: 25 });
    g.only({ kind: "trap", personaId: "" });
    await g.do({ t: "tape", do: "delete", id: "x" });
    expect(g.state().bucks).toBe(TAPE.smart);
    await g.do({ t: "tape", do: "delete", id: "x" }); // gone is gone
    expect(g.state().bucks).toBe(TAPE.smart);
    g.only({ kind: "bruno", personaId: "" });
    await g.do({ t: "tape", do: "call", id: "x" });
    expect(g.state().bucks).toBe(TAPE.smart + TAPE.hush);
    g.only({});
    await g.do({ t: "tape", do: "delete", id: "x" });
    expect(g.state().bucks).toBe(TAPE.smart + TAPE.hush);
  });

  it("one call at a time, and whoever is on the phone already is engaged", async () => {
    const g = room(["Leon", "Mia"]);
    await g.day(2);
    g.only({});
    await g.do({ t: "tape", do: "call", id: "x" });
    g.only({ want: "fridge" });
    await g.do({ t: "tape", do: "call", id: "x" }); // Leon is busy
    expect(g.inner.tape).toHaveLength(1);
    await g.do({ t: "tape", do: "call", id: "x" }, g.ids[1]); // Lotte is
    expect(g.tapes().at(-1)).toMatchObject({ what: "busy" });
    expect(g.state().calls).toHaveLength(1);
  });

  it("whoever waits for a call back doesn't call themselves", async () => {
    for (let seed = 1; seed < 12; seed++) {
      const g = room(["Leon"], seed);
      await g.day(3);
      const waiting = g.inner.tape.map((m: Message) => m.personaId).filter(Boolean);
      for (let i = 0; i < 25; i++) {
        g.inner.queue = [];
        g.inner.spawnCaller();
        expect(waiting).not.toContain(g.inner.queue[0]?.personaId);
      }
    }
  });
});
