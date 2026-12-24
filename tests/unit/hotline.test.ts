import { describe, expect, it } from "vitest";
import { HASH, HOTLINE, HUMAN, KEYS, MENUS, ON_HOLD, STAR, keyName, nextMenu, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { Hotline } from "../../server/src/hotline";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names = ["Leon"], seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, firstCallers: ["gustav", "lotte"], send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!, now: () => t,
    advance(s: number) { for (let i = 0; i < s * 2; i++) { t += 500; eng.tick(); } eng.flush(); },
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    /** The right key, or patience. */
    async right(who = ids[0]) {
      const need = inner.menu.prompt.right;
      g.advance(1);
      if (need === "still") g.advance(HOTLINE.still);
      else await g.do({ t: "join", n: need[0] }, who);
    },
  };
  return g;
}

describe("the hotline", () => {
  it("every menu makes sense for every team, and can be solved from what it says", () => {
    for (let seed = 1; seed < 400; seed++) {
      const random = rng(seed);
      for (const [id, make] of Object.entries(MENUS)) {
        const last = (seed % 12) - 1;
        const w = { players: (seed % 8) + 1, day: (seed % 14) + 1, last, random };
        const m = make(w);
        if (!m) {
          expect(["oneMore", "day", "team"]).toContain(id);
          continue;
        }
        for (const lang of ["de", "en"] as const) expect(m.text[lang], id).not.toMatch(/ß|undefined|NaN/);
        expect(m.text.en).not.toMatch(/[äöü«»]/);
        if (m.right === "still") continue;
        expect(m.right.length && m.right.every((k) => (KEYS as readonly number[]).includes(k)), id).toBeTruthy();
        const [key] = m.right;
        const nums = (m.text.de.match(/\d+/g) ?? []).map(Number);
        if (id === "ducks") for (const [lang, quack] of [["de", /Quak\./g], ["en", /Quack\./g]] as const) expect(m.text[lang].match(quack)).toHaveLength(key);
        if (id === "wish") expect([nums[0], nums[1]]).toEqual([nums[2], key]);
        if (id === "toasters") expect(nums[0] - nums[1]).toBe(key);
        if (id === "flipped") expect(nums[0] + key).toBe(15);
        if (id === "paint") expect(m.right).not.toContain(nums[0]);
        if (id === "oneMore") expect(key).toBe(last + 1);
        if (id === "team") expect(key).toBe(w.players);
        if (id === "day") expect(key).toBe(w.day);
      }
    }
    expect([STAR, HASH, 0].map(keyName)).toEqual(["*", "#", "0"]);
    for (const x of [...ON_HOLD, ...HUMAN]) expect(x.de.length * x.en.length).toBeGreaterThan(1500);
  });

  it("no menu comes twice in one call, and the clock can't be tricked by two hands", () => {
    const used: string[] = [];
    for (let i = 0; i < HOTLINE.steps + 4; i++) used.push(nextMenu({ players: 2, day: 2, last: 3, random: rng(i + 5) }, used).id);
    expect(new Set(used).size).toBe(used.length);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const h = new Hotline("de", () => ({ players: 2, day: 2 }), rng(3), 0) as any;
    h.prompt = { text: { de: "", en: "" }, right: [5] };
    expect(h.press("a", 5, 1000)).toBe(true);
    expect(h.view.n).toBe(1);
    expect(h.press("b", 5, 1100)).toBe(false); // the other one was a blink later
    for (const bad of [-1, 12, 1.5, "5", null, undefined, NaN]) expect(h.press("b", bad, 9000)).toBe(false);
  });

  it("nobody new gets through until there's a human; then the phones ring", async () => {
    const g = room(["Leon", "Mia"]);
    await g.do({ t: "start" });
    g.eng.trigger("hotline");
    g.eng.flush();
    const before = g.state();
    expect(before.happening?.menu).toMatchObject({ n: 0, of: HOTLINE.steps, stage: "menu", wrong: 0 });
    await g.do({ t: "answer", callId: before.queue[0].id });
    expect(g.state().calls).toEqual([]);
    for (let i = 0; i < HOTLINE.steps; i++) {
      expect(g.state().happening?.menu?.n).toBe(i);
      await g.right(g.ids[i % 2]);
    }
    const s = g.state();
    expect(s.happening?.menu?.stage).toBe("human");
    expect(s.bucks).toBe(HOTLINE.reward * 2);
    expect(s.queue.length).toBeGreaterThan(before.queue.length);
    await g.do({ t: "answer", callId: s.queue[0].id });
    expect(g.state().calls).toHaveLength(1);
    g.advance(8);
    expect(g.state().happening).toBeNull();
  });

  it("a wrong key puts you back on hold, with another menu; patience has to be real", async () => {
    const g = room();
    await g.do({ t: "start" });
    g.eng.trigger("hotline");
    g.inner.menu.prompt = { text: { de: "", en: "" }, right: [5] };
    g.advance(1);
    await g.do({ t: "join", n: 4 });
    expect(g.state().happening!.menu).toMatchObject({ n: 0, stage: "hold", key: 4, ok: false, wrong: 1, by: g.ids[0] });
    await g.do({ t: "join", n: 5 }); // nobody is listening
    expect(g.state().happening!.menu!.n).toBe(0);
    g.advance(HOTLINE.hold + 0.5);
    expect(g.state().happening!.menu!.stage).toBe("menu");
    // "press nothing": a finger that can't wait
    Object.assign(g.inner.menu, { prompt: { text: { de: "", en: "" }, right: "still" } });
    g.inner.menu.view.until = g.now() + HOTLINE.still * 1000;
    g.advance(1);
    await g.do({ t: "join", n: 1 });
    expect(g.state().happening!.menu!.wrong).toBe(2);
  });

  it("gives up by itself after a while, without a reward", async () => {
    const g = room();
    await g.do({ t: "start" });
    g.eng.trigger("hotline");
    g.eng.flush();
    const waiting = g.state().queue.map((q) => q.id);
    for (let i = 0; i < HOTLINE.seconds && g.state().happening; i++) {
      if (g.inner.menu.prompt.right === "still") await g.do({ t: "join", n: 1 });
      g.advance(1);
    }
    expect(g.state().happening).toBeNull();
    expect(g.state().bucks).toBe(0);
    expect(g.state().queue.map((q) => q.id)).toEqual(expect.arrayContaining(waiting)); // they have waited, too
    expect(g.state().chat.some((m) => m.text.includes("Gudrun"))).toBe(true);
  });

  it("takes less of a short shift", async () => {
    const g = room();
    await g.do({ t: "settings", daySeconds: 180 });
    await g.do({ t: "start" });
    g.eng.trigger("hotline");
    g.eng.flush();
    const h = g.state().happening!;
    expect((h.endsAt - h.startedAt) / 1000).toBe(Math.round(180 * HOTLINE.share));
    expect(h.menu!.of).toBe(HOTLINE.shortSteps);
  });

  it("waits until somebody who is alone has hung up", async () => {
    const g = room();
    await g.do({ t: "start" });
    await g.do({ t: "answer", callId: g.state().queue[0].id });
    g.inner.plan = [{ at: g.now(), id: "hotline" }];
    g.advance(6);
    expect(g.state().happening).toBeNull();
    await g.do({ t: "hangup", callId: g.state().calls[0].id });
    g.advance(6);
    expect(g.state().happening?.id).toBe("hotline");
  });
});
