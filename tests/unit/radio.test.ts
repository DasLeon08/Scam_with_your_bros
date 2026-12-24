import { describe, expect, it } from "vitest";
import { FILLERS, RADIO, REPORTS, WORDS, contestText, saysWord, type GameEvent, type Moment, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { Radio } from "../../server/src/radio";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const random = rng(seed);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 300, happenings: false, radio: true, season: () => null, firstCallers: ["gustav"], send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event") events.push(m.event as GameEvent); } });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, events, state: () => last!,
    advance: (s: number, look = () => {}) => { for (let k = 0; k < s; k++) { t += 1000; eng.tick(); eng.flush(); look(); } },
    async start() { await eng.handle(a, { t: "start" }); return g; },
    async call() {
      const callId = last!.queue[0].id;
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      return callId;
    },
    async say(text: string) { g.advance(3); await eng.handle(a, { t: "say", callId: last!.calls.at(-1)!.id, text }); eng.flush(); },
  };
  return g;
}

describe("Radio Coo", () => {
  it("the programme is complete in both languages, and every gap gets filled", () => {
    const needs = { paid: "pctn", big: "pctn", quick: "pctn", pair: "pctn", vip: "pctn", hangup: "pc", baited: "pc", exposed: "p", curio: "pt", missed: "c", hack: "pc", won: "p", calmed: "p", refund: "n", trapped: "pt", human: "p", played: "pct" } as Partial<Record<Moment, string>>;
    for (const [kind, lines] of Object.entries(REPORTS)) for (const x of lines) for (const lang of ["de", "en"] as const) {
      expect(x[lang].length, kind).toBeGreaterThan(20);
      expect(x[lang], kind).not.toMatch(/ß/);
      for (const [, gap] of x[lang].matchAll(/\{(\w)\}/g)) expect(needs[kind as Moment] ?? "", `${kind}: ${x[lang]}`).toContain(gap);
    }
    expect(new Set(FILLERS.map((x) => x.id)).size).toBe(FILLERS.length);
    for (const x of FILLERS) for (const lang of ["de", "en"] as const) expect(x.text[lang].replaceAll("{p}", "")).not.toContain("{");
    for (const w of WORDS) for (const lang of ["de", "en"] as const) {
      expect(saysWord(`Haben Sie ${w.word[lang]}?`, w, lang), w.word[lang]).toBe(true);
      expect(saysWord("Guten Tag, hier ist Leon, how are you?", w, lang)).toBe(false);
      expect(contestText(w, 70, lang)).toContain(w.word[lang]);
    }
    expect(saysWord("Zwei Pfannkuchen!", WORDS[0], "de")).toBe(true);
  });

  it("real news first, and nothing twice before everything has been on", () => {
    const radio = new Radio(rng(3));
    radio.note("paid", 0, { p: "Leon", c: "Gustav", t: "Toaster-Impfung", n: "200" });
    radio.note("won", 1000, { p: "Mia" });
    expect(radio.next("de", "office", ["Leon"])).toContain("Mia");
    const seen: string[] = [];
    radio.clear();
    const here = FILLERS.filter((x) => !x.place).length;
    for (let i = 0; i < here; i++) seen.push(radio.next("de", "office", ["Leon"]));
    expect(new Set(seen).size).toBe(here);
    expect(seen.join()).not.toMatch(/Mond: keins|Seewetter|Vulkan/);
    expect(seen.join()).not.toContain("{");
    // ten times the same news doesn't mean ten times the same sentence
    for (let i = 0; i < 10; i++) radio.note("hangup", i, { p: "Leon", c: "Gustav" });
    const next = Array.from({ length: 8 }, () => radio.next("en", "moon", ["Leon"]));
    expect(new Set(next).size).toBe(8);
  });

  it("is on air every now and then, with a word of the hour twice a shift", async () => {
    const g = await room().start();
    const shows = new Set<string>();
    const words = new Set<string>();
    g.advance(290, () => {
      if (g.state().radio) shows.add(g.state().radio!.text);
      if (g.state().contest) words.add(g.state().contest!.word);
    });
    expect(shows.size).toBeGreaterThanOrEqual(5);
    expect(words.size).toBe(RADIO.contests.length);
    expect(g.inner.air.contests).toEqual([]);
  });

  it("the word wins Bro-Bucks once, and Gudrun talks about it", async () => {
    const g = await room().start();
    await g.call();
    g.inner.air.contests = [0];
    g.advance(1);
    const { word, prize } = g.state().contest!;
    expect(g.state().radio!.text).toContain(word);
    const before = g.state().bucks;
    await g.say(`${word}!`); // that would be too easy
    expect(g.state().bucks).toBe(before);
    expect(g.state().contest).not.toBeNull();
    await g.say(`Guten Tag, hier ist Leon mit einem ${word}!`);
    expect(g.state().bucks).toBe(before + prize);
    expect(g.state().contest).toBeNull();
    expect(g.events).toContainEqual(expect.objectContaining({ kind: "word", playerId: g.a, prize }));
    expect(g.state().calls[0].messages.filter((m) => m.from === "player")[1].notes!.join()).toContain(word);
    await g.say(`Noch ein ${word}!`);
    expect(g.state().bucks).toBe(before + prize);
    let told = false;
    g.advance(RADIO.every + RADIO.show, () => (told ||= !!g.state().radio?.text.includes("Leon")));
    expect(told).toBe(true);
  });

  it("nobody says it: the word goes away; no radio in the finale or when surprises are off", async () => {
    const g = await room().start();
    g.inner.air.contests = [0];
    g.advance(2);
    expect(g.state().contest).not.toBeNull();
    g.advance(RADIO.contest);
    expect(g.state().contest).toBeNull();
    g.inner.finale = {};
    expect(g.inner.radioOn).toBe(false);
    g.inner.finale = null;
    g.inner.io.radio = undefined;
    expect(g.inner.radioOn).toBe(false);
  });
});
