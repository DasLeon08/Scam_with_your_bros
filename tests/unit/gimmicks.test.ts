import { describe, expect, it } from "vitest";
import { CAT_WORDS, GIMMICK, MODERN, OLD_WORDS, WAYS, gimmickCheck, gimmickWords, pack, type GimmickState, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const state = (id: GimmickState["id"], want = "", used: string[] = []): GimmickState => ({ id, want, used });

function room(who: string, lang: "de" | "en" = "de", seed = 5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 900, happenings: false, season: () => null, firstCallers: [who], send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, state: () => last!, call: () => last!.calls.at(-1)!,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    async start() {
      await eng.handle(a, { t: "settings", lang });
      await eng.handle(a, { t: "start" });
      const callId = last!.queue[0].id;
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "socks" });
      if (!last!.calls.at(-1)!.schemeId) await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      eng.flush();
      return g;
    },
    async say(text: string) {
      g.advance(3);
      await eng.handle(a, { t: "say", callId: g.call().id, text });
      eng.flush();
      return { mine: g.call().messages.filter((m) => m.from === "player").at(-1)!, answer: g.call().messages.filter((m) => m.from === "caller").at(-1)!.text };
    },
  };
  return g;
}

describe("callers with a rule of their own", () => {
  it("the cat: cat words count once each, also stretched or in compounds", () => {
    const check = (text: string, used: string[] = []) => gimmickCheck(state("cat", "", used), text, "de");
    expect(check("Miaaaau, hier ist Leon")).toMatchObject({ delta: GIMMICK.cat, good: ["Miau"] });
    expect(check("Ich habe Fischstäbchen")).toMatchObject({ good: ["Fisch"] });
    expect(check("Fisch!", ["Fisch"]).delta).toBe(GIMMICK.catMiss);
    expect(check("Ihr Toaster hat einen Virus").delta).toBe(GIMMICK.catMiss);
    expect(check("Fisch, Karton, Milch, Maus und Wolle").delta).toBe(GIMMICK.cat + 4); // no lists
    expect(gimmickCheck(state("cat"), "A nice cardboard box with fish", "en").good.sort()).toEqual(["Cardboard", "Fish"]);
  });

  it("1890: old words please, modern ones confuse; the name of the company is fine", () => {
    const check = (text: string) => gimmickCheck(state("old"), text, "de");
    expect(check("Werter Herr, ich schicke ein Telegramm")).toMatchObject({ delta: GIMMICK.old + 2, bad: [] });
    expect(check("Hier ist Leon von Bros Inc., das kostet 200 Bro-Bucks")).toEqual({ delta: 0, good: [], bad: [] });
    expect(check("Schauen Sie ins Internet, okay?")).toMatchObject({ delta: 2 * GIMMICK.modern, good: [] });
    expect(check("Computerprogramm")).toMatchObject({ bad: ["computer"] });
    expect(check("Wir appellieren an Ihre Ehre, das ist oktroyiert").bad).toEqual([]); // no "app", no "ok"
    expect(gimmickCheck(state("old"), "Good sir, check your email", "en")).toMatchObject({ good: ["Good sir"], bad: ["email"] });
    for (const lang of ["de", "en"] as const) for (const [word, line] of Object.entries(MODERN[lang])) expect(line.length, word).toBeGreaterThan(8);
  });

  it("the satnav: her direction has to be in the sentence, in any form", () => {
    const check = (want: string, text: string, lang: "de" | "en" = "de") => gimmickCheck(state("navi", want), text, lang).delta;
    expect(check("left", "Links neben dem Toaster!")).toBe(GIMMICK.navi);
    expect(check("left", "Auf der linken Seite")).toBe(GIMMICK.navi);
    expect(check("left", "Rechts!")).toBe(GIMMICK.naviMiss);
    expect(check("turn", "Make a U-turn, please", "en")).toBe(GIMMICK.navi);
    expect(check("right", "Alright then", "en")).toBe(GIMMICK.naviMiss);
    for (const way of Object.values(WAYS)) for (const lang of ["de", "en"] as const) for (const say of way.say[lang]) expect(way.words[lang].some((w) => say.toLowerCase().includes(w))).toBe(true);
  });

  it("the buttons offer words that still count", () => {
    for (const lang of ["de", "en"] as const) for (const [id, all] of [["cat", CAT_WORDS], ["old", OLD_WORDS]] as const) {
      const used: string[] = [];
      for (let i = 0; i < all[lang].length; i++) {
        const [next] = gimmickWords(state(id, "", used), lang);
        const r = gimmickCheck(state(id, "", used), `Und ${next}!`, lang);
        expect(r.good, `${lang} ${next}`).toContain(next);
        expect(r.bad, `${lang} ${next}`).toEqual([]);
        used.push(...r.good);
        if (used.length >= all[lang].length) break;
      }
    }
    expect(gimmickWords(state("navi", "circle"), "de")).toEqual(["Kreisel"]);
  });

  it("in a call: miaows with a translator, puzzled questions, and a new direction every time", async () => {
    let g = await (await room("minka").start());
    expect(g.call().gimmick).toEqual({ id: "cat", want: "", used: [] });
    let r = await g.say("Miau, hier ist Leon von Bros Inc. mit einem Fisch!");
    expect(r.mine.notes!.join()).toContain("Katzisch: Miau, Fisch");
    expect(r.answer).toMatch(/🐾 Übersetzer, zu \d+ % sicher: «.+»/);
    expect(g.call().gimmick!.used).toEqual(["Miau", "Fisch"]);
    r = await g.say("Miau, das ist offiziell geprüft.");
    expect(r.mine.notes!.join()).toContain("kein Katzenwort");
    g = await (await room("ottokar").start());
    r = await g.say("Hey, hier ist Leon, ich habe Sie im Internet gefunden!");
    expect(r.answer).toMatch(/Internat|Heu/);
    expect(r.mine.notes!.join()).toContain("kennt er nicht");
    g = await (await room("navina").start());
    for (let i = 0; i < 5; i++) {
      const want = g.call().gimmick!.want;
      expect(g.call().messages.filter((m) => m.from === "caller").at(-1)!.text.toLowerCase()).toContain(WAYS[want].words.de[0]);
      r = await g.say(`Guten Tag, ${WAYS[want].words.de[0]} ist Leon von Bros Inc., das ist geprüft.`);
      expect(r.mine.notes!.join()).toContain("Richtung stimmt");
      expect(g.call().gimmick!.want).not.toBe(want);
    }
  });

  it("can be convinced by somebody who plays along, in both languages", async () => {
    for (const lang of ["de", "en"] as const)
      for (const who of ["minka", "ottokar", "navina"]) {
        let won = 0;
        for (let seed = 1; seed <= 24; seed++) {
          const g = await (await room(who, lang, seed * 37).start());
          for (let i = 0; i < 16 && !g.call().ended; i++) {
            const c = g.call();
            const [word] = gimmickWords(c.gimmick!, lang);
            const text = c.suggest[0] ?? "";
            await g.say(gimmickCheck(c.gimmick!, text, lang).delta > 0 || !word ? text : `${word}! ${text}`);
          }
          if (g.call().outcome === "paid") won++;
        }
        expect(won, `${who} ${lang}`).toBeGreaterThanOrEqual(14);
      }
  });

  it("they don't call on the very first day, and not in the modes that speak for them", () => {
    for (const p of pack("de").personas.filter((x) => x.gimmick)) expect(p.fromDay).toBe(2);
    expect(pack("en").persona("minka")).toMatchObject({ name: "Mittens", gimmick: "cat", fromDay: 2 });
    const g = room("gustav");
    const seen = new Set<string>();
    for (const day of [1, 2]) {
      g.inner.day = day;
      for (let i = 0; i < 300; i++) { g.inner.queue = []; g.inner.spawned = 0; g.inner.io.firstCallers = []; g.inner.spawnCaller(); if (g.inner.queue[0]) seen.add(`${day}:${g.inner.queue[0].personaId}`); }
    }
    for (const id of ["minka", "ottokar", "navina"]) expect([seen.has(`1:${id}`), seen.has(`2:${id}`)], id).toEqual([false, true]);
  });
});
