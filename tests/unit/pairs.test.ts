import { describe, expect, it } from "vitest";
import { PAIR, PAIRS, cleanSave, pack, type RoomState } from "../../shared/src";
import { SmartBrain, voiceOf } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(id = "streithahn", lang: "de" | "en" = "de", seed = 5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, firstCallers: [id], send: () => {}, broadcast: (msg) => void (msg.t === "state" && (last = msg.state)) });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  eng.join({ name: "Mia", color: "#ffc63b", hair: "cap" });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, state: () => last!, call: () => last!.calls.at(-1)!, real: () => inner.calls.at(-1),
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    async start() {
      await eng.handle(a, { t: "settings", lang });
      await eng.handle(a, { t: "start" });
      const callId = last!.queue[0].id;
      expect(last!.queue[0].pair).toBe(true);
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      return g;
    },
    async say(text: string) {
      g.advance(2);
      await eng.handle(a, { t: "say", callId: g.call().id, text });
      return g.call().messages.filter((m) => m.from === "player").at(-1)!;
    },
  };
  return g;
}

describe("two callers on one line", () => {
  it("are complete in both languages, with a voice for each half", () => {
    for (const lang of ["de", "en"] as const) {
      expect(PAIRS[lang].map((p) => p.id)).toEqual(PAIRS.de.map((p) => p.id));
      for (const p of PAIRS[lang]) {
        expect(pack(lang).persona(p.id)).toBe(p);
        expect(p.pair!.halves).toHaveLength(2);
        expect(p.intel).toHaveLength(2);
        for (const h of p.pair!.halves) {
          expect(voiceOf(h.id, lang), h.id).not.toBe(voiceOf("gustav", lang));
          expect(h.lines.greet.length + h.lines.hangup.length).toBeGreaterThan(1);
        }
        for (const x of [...p.pair!.bicker, ...p.pair!.almost]) expect(x.length).toBeGreaterThan(1);
      }
    }
  });

  it("there are enough of them that the same two don't call every day", () => {
    expect(PAIRS.de.length).toBeGreaterThanOrEqual(5);
    // what pleases one half annoys the other, or it wouldn't be a pair
    for (const p of PAIRS.de) {
      const [a, b] = p.pair!.halves;
      expect(a.dislikes.some((x) => b.likes.includes(x)) || b.dislikes.some((x) => a.likes.includes(x)), p.id).toBe(true);
    }
  });

  it("have two trust bars; what one likes annoys the other, and the lower one counts", async () => {
    const g = await (await room().start());
    expect(g.call().pair!.map((h) => h.name)).toEqual(["Hilde", "Horst"]);
    expect(g.call().messages.filter((m) => m.from === "caller").map((m) => m.half)).toEqual([0, 1]);
    await g.say("Guten Tag, hier ist Leon von Bros Inc.");
    const [hilde, horst] = g.call().pair!.map((h) => h.trust);
    const m = await g.say("Hahaha, kennen Sie den Witz vom Toaster-Virus? Gratis dazu!");
    const [hilde2, horst2] = g.call().pair!.map((h) => h.trust);
    expect(horst2).toBeGreaterThan(horst);
    expect(hilde2 - hilde).toBeLessThan(horst2 - horst);
    expect(g.call().trust).toBe(Math.min(hilde2, horst2));
    expect(m.notes!.some((n) => n.includes("Hilde:")) && m.notes!.some((n) => n.includes("Horst:"))).toBe(true);
  });

  it("only pay when both agree, and then twice as much", async () => {
    const g = await (await room().start());
    const c = g.real();
    for (const h of c.pair.halves) { Object.assign(h.mind.done, { who: true, what: true, proof: true, price: true }); h.mind.price = 200; h.trust = 90; }
    c.pair.halves[1].trust = 20;
    c.trust = c.pair.shown = 20;
    await g.say("Abgemacht, so machen wir das!");
    expect(g.call().outcome).toBeUndefined(); // Horst isn't there yet
    const said = g.call().messages.filter((m) => m.from === "caller").slice(-2);
    expect(PAIRS.de[0].pair!.almost[0]).toContain(said[0].text);
    for (const h of c.pair.halves) h.trust = 90;
    c.trust = c.pair.shown = 90;
    await g.say("Einverstanden, dann machen wir das so!");
    expect(g.call().outcome).toBe("paid");
    expect(g.call().amount).toBe(200 * PAIR.pay);
    expect(g.call().pair!.map((h) => h.trust)).toEqual([100, 100]);
  });

  it("what happens around them counts for both; one who has had enough hangs up for both", async () => {
    const g = await (await room("drache").start());
    const before = g.call().pair!.map((h) => h.trust);
    g.real().trust += 10; // a wave, coffee, a colleague …
    g.inner.touch();
    g.advance(1);
    expect(g.call().pair!.map((h) => h.trust)).toEqual(before.map((x) => x + 10));
    const c = g.real();
    c.pair.halves[0].trust = 1;
    c.trust = c.pair.shown = 1;
    await g.say("Zahlt sofort, ihr Trottel, sonst gibt es Kampf und Feuer!");
    expect(g.call().outcome).toBe("hangup");
    expect(g.call().messages.at(-1)).toMatchObject({ half: 0 });
  });

  it("can be won with the suggested sentences, in both languages", async () => {
    let won = 0;
    let tries = 0;
    for (const lang of ["de", "en"] as const)
      for (const p of PAIRS.de)
        for (let seed = 1; seed <= 6; seed++) {
          const g = await (await room(p.id, lang, seed * 31).start());
          tries++;
          for (let i = 0; i < 16 && !g.call().ended; i++) {
            // somebody who has understood it: the sentences for both of them, otherwise the first one
            const tips = pack(lang).persona(p.id)!.pair!.tips;
            await g.say(g.call().suggest.find((x) => tips.includes(x)) ?? g.call().suggest[0]);
          }
          if (g.call().outcome === "paid") won++;
        }
    expect(won / tries).toBeGreaterThan(0.6);
  });

  it("call once per shift from the third day on, and are remembered in a saved game", async () => {
    const g = room();
    g.inner.io.firstCallers = [];
    await g.eng.handle(g.a, { t: "start" });
    const pairs = (day: number) => {
      g.inner.day = day;
      Object.assign(g.inner, { spawned: 0, pairCalled: false });
      let n = 0;
      for (let i = 0; i < 20; i++) { g.inner.queue = []; g.inner.spawnCaller(); n += g.inner.queue.filter((q: { pair: boolean }) => q.pair).length; }
      return n;
    };
    expect(pairs(2)).toBe(0);
    expect(pairs(3)).toBe(1);
    g.inner.day = 1;
    g.inner.known.set("drache", { mood: "happy", sold: ["toaster"] });
    expect(cleanSave(JSON.parse(JSON.stringify(g.inner.saveGame())))!.known.drache).toEqual({ mood: "happy", sold: ["toaster"] });
  });
});
