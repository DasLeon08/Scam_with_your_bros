import { describe, expect, it } from "vitest";
import { CAT_WORDS, DENIALS, GIMMICK, THINGY, foreseen, saysIt, undeny, MODERN, OLD_WORDS, RIDDLES, WAYS, gimmickCheck, gimmickWords, pack, riddleOf, type GimmickState, type RoomState } from "../../shared/src";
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

  it("the contrary one: only a denial is understood the right way round", async () => {
    const check = (text: string, lang: "de" | "en" = "de") => gimmickCheck(state("flip"), text, lang);
    for (const x of ["Ihr Toaster hat keinen Virus", "Das kostet nicht 220 Bro-Bucks", "Nein, niemals!", "Auf keinen Fall", "Das ist unmöglich"]) expect(check(x), x).toMatchObject({ delta: GIMMICK.flip, flip: false });
    for (const x of ["Ihr Toaster hat einen Virus", "Unter uns, das ist günstig", "Und nun?", "Kleine Knie", ""]) expect(check(x), x).toMatchObject({ delta: 0, flip: true });
    for (const x of ["Your toaster doesn't have a virus", "No way", "I would never lie", "It can’t be"]) expect(check(x, "en"), x).toMatchObject({ delta: GIMMICK.flip });
    for (const x of ["Your toaster has a virus", "Note this down", "Another knot"]) expect(check(x, "en"), x).toMatchObject({ flip: true });
    for (const lang of ["de", "en"] as const) for (const w of DENIALS[lang].offer) expect(check(`Ja ${w} hier`, lang).delta, w).toBe(GIMMICK.flip);
    // he hears the opposite of a denial, so the caller still understands what it is about
    expect(undeny("Ihr Toaster hat keinen Virus!", "de")).toBe("Ihr Toaster hat einen Virus!");
    expect(undeny("Das kostet auf keinen Fall 220 Bro-Bucks.", "de")).toBe("Das kostet auf jeden Fall 220 Bro-Bucks.");
    expect(undeny("Your toaster doesn't have a virus", "en")).toBe("Your toaster does have a virus");
    expect(undeny("Kleine Nichte, unter uns", "de")).toBe("Kleine Nichte, unter uns");
    expect(undeny("nicht", "de")).toBe("nicht");
    // kind words hurt him, and an insult makes him happy, as long as nothing is denied
    const g = await room("gerd").start();
    const brain = (delta: number) => (g.inner.io.brain = { respond: async () => ({ reply: "Aha.", delta, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) });
    brain(8);
    let r = await g.say("Sie sind sehr klug.");
    expect(r.mine.delta).toBe(-8);
    expect(r.answer).toMatch(/Umgekehrt heisst das: «Aha\.»/);
    expect((await g.say("Sie sind nicht klug.")).mine.delta).toBe(8 + GIMMICK.flip);
    brain(-12);
    r = await g.say("Sie sind doof!");
    expect(r.mine.delta).toBe(6);
  });

  it("the fortune teller foresees two words you were about to say, and is amazed if you don't", async () => {
    const g = await room("murmel").start();
    for (let i = 0; i < 6; i++) {
      const c = g.call();
      const words = foreseen(c.gimmick!);
      expect(words.length).toBeGreaterThan(0);
      expect(words.length).toBeLessThan(3);
      const suggested = c.suggest.join(" ").toLowerCase();
      for (const w of words) {
        expect(suggested).toContain(w.toLowerCase());
        expect(c.messages.filter((m) => m.from === "caller").at(-1)!.text).toContain(`«${w}»`);
        expect(["leon", "bros"]).not.toContain(w.toLowerCase());
      }
      g.inner.io.brain = { respond: async () => ({ reply: "Aha.", delta: 1, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
      const r = await g.say(i % 2 ? `Ach, ${words[0].toLowerCase()} und so` : "Das Dingsbums hat etwas ganz anderes");
      expect(r.mine.delta).toBe(1 + (i % 2 ? GIMMICK.tabooMiss : GIMMICK.taboo));
      expect(g.call().gimmick!.want).not.toBe(c.gimmick!.want);
    }
    const t = state("taboo", "Toaster|leider");
    expect(gimmickCheck(t, "Die Toasterheilkunde sagt leider nein", "de")).toMatchObject({ delta: 2 * GIMMICK.tabooMiss, bad: ["Toaster", "leider"] });
    expect(gimmickCheck(t, "Ihr Brotröster ist krank", "de").delta).toBe(GIMMICK.taboo);
    expect(gimmickCheck(t, "Ja.", "de").delta).toBe(0); // saying nothing isn't clever
    expect(saysIt("Das Leiden Ihres Tees", "leider")).toBe(false);
  });

  it("the fortune teller believes whatever her globe didn't foresee", async () => {
    const g = await room("murmel").start();
    g.inner.io.brain = { respond: async () => ({ reply: "Aha.", delta: 1, hangUp: true, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
    Object.assign(g.inner.calls[0].mind.done, { who: true, what: true });
    const r = await g.say("Das Dingsbums hat etwas ganz anderes");
    expect(r.answer).toContain("Dann muss es WAHR sein");
    expect(r.mine.notes!.join()).toContain("überzeugt");
    expect(g.call().stages.find((x) => x.id === "proof")!.done).toBe(true);
    expect(g.call().ended).toBe(false);
  });

  it("the sphinx: every riddle has one answer, two wrong ones and a hint, in both languages", () => {
    expect(new Set(RIDDLES.map((r) => r.id)).size).toBe(RIDDLES.length);
    for (const r of RIDDLES) for (const lang of ["de", "en"] as const) {
      const g = state("riddle", r.id);
      expect(r.ask[lang] + r.hint[lang]).not.toMatch(/ß/);
      const all = gimmickWords(g, lang);
      expect(new Set(all).size, r.id).toBe(3);
      for (const w of r.words[lang]) expect(gimmickCheck(g, `Ist es ${w.toLowerCase()}?`, lang), `${r.id} ${w}`).toEqual({ delta: GIMMICK.riddle, good: [r.words[lang][0]], bad: [] });
      for (const w of r.wrong[lang]) expect(gimmickCheck(g, `Ein ${w}!`, lang), `${r.id} ${w}`).toEqual({ delta: GIMMICK.riddleMiss, good: [], bad: [w] });
      expect(gimmickCheck(g, "Keine Ahnung, no idea", lang).delta).toBe(0);
      // the riddle and its hint don't give the word away
      for (const w of r.words[lang]) expect(`${r.ask[lang]} ${r.hint[lang]}`.toLowerCase().split(/[^\p{L}]+/u), `${r.id} ${w}`).not.toContain(w.toLowerCase());
    }
    // the answer isn't always at the same place
    expect(new Set(RIDDLES.map((r) => gimmickWords(state("riddle", r.id), "de").indexOf(r.words.de[0]))).size).toBe(3);
    expect(gimmickCheck(state("riddle", "egg"), "Ein Eimer voll Eile", "de").delta).toBe(0);
  });

  it("the sphinx: a wrong guess gets a hint, a right one the next riddle, and three of them pay more", async () => {
    const paid = async (solve: boolean) => {
      const g = await room("sphinx", "de", 11).start();
      const first = g.call().gimmick!.want;
      expect(g.call().messages.find((m) => m.from === "caller")!.text).toContain(riddleOf(first)!.ask.de);
      g.inner.io.brain = { respond: async () => ({ reply: "Aha.", delta: 4, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
      let r = await g.say(`Ist es ${riddleOf(first)!.wrong.de[0]}?`);
      expect(r.mine).toMatchObject({ delta: 4 + GIMMICK.riddleMiss });
      expect(r.answer).toContain(riddleOf(first)!.hint.de);
      expect(g.call().gimmick).toMatchObject({ want: first, used: [] });
      const seen = [first];
      for (let i = 0; solve && i < GIMMICK.riddles; i++) {
        const now = g.call().gimmick!.want;
        r = await g.say(`Ganz klar: ${riddleOf(now)!.words.de[0]}!`);
        expect(r.mine).toMatchObject({ delta: 4 + GIMMICK.riddle });
        expect(g.call().gimmick!.used).toHaveLength(i + 1);
        const next = g.call().gimmick!.want;
        expect(seen).not.toContain(next);
        expect(r.answer).toContain(riddleOf(next)!.ask.de);
        seen.push(next);
      }
      g.inner.io.brain = { respond: async () => ({ reply: "Gut.", delta: 9, hangUp: false, pays: true, amount: 200, notes: [], landed: [], flopped: [] }) };
      await g.say("Dann sind wir uns einig.");
      const all = g.call().messages.map((m) => m.text).join(" ");
      expect(all.includes("Drei Rätsel gelöst")).toBe(solve);
      return g.call().amount!;
    };
    const [plain, wise] = [await paid(false), await paid(true)];
    expect(wise / plain).toBeGreaterThan(1.2);
    expect(wise / plain).toBeLessThan(1.4);
  });

  it("can be convinced by somebody who plays along, in both languages", async () => {
    for (const lang of ["de", "en"] as const)
      for (const who of ["minka", "ottokar", "navina", "sphinx", "gerd", "murmel"]) {
        let won = 0;
        for (let seed = 1; seed <= 24; seed++) {
          const g = await (await room(who, lang, seed * 37).start());
          for (let i = 0; i < 16 && !g.call().ended; i++) {
            const c = g.call();
            const word = who === "sphinx" ? riddleOf(c.gimmick!.want)!.words[lang][0] : gimmickWords(c.gimmick!, lang)[0];
            const text = c.suggest[0] ?? "";
            // she has foreseen it: say it in other words
            const other = text.split(" ").map((w) => (foreseen(c.gimmick!).some((x) => saysIt(w, x)) ? THINGY[lang] : w)).join(" ");
            await g.say(who === "murmel" ? other : gimmickCheck(c.gimmick!, text, lang).delta > 0 || !word ? text : `${word}! ${text}`);
          }
          if (g.call().outcome === "paid") won++;
        }
        expect(won, `${who} ${lang}`).toBeGreaterThanOrEqual(14);
      }
  });

  it("they don't call on the very first day, and not in the modes that speak for them", () => {
    for (const p of pack("de").personas.filter((x) => x.gimmick)) expect(p.fromDay).toBe(({ sphinx: 3, gerd: 4, murmel: 6 } as Record<string, number>)[p.id] ?? 2);
    expect(pack("en").persona("minka")).toMatchObject({ name: "Mittens", gimmick: "cat", fromDay: 2 });
    const g = room("gustav");
    const seen = new Set<string>();
    for (const day of [1, 2, 3, 4, 6]) {
      g.inner.day = day;
      for (let i = 0; i < 300; i++) { g.inner.queue = []; g.inner.spawned = 0; g.inner.io.firstCallers = []; g.inner.spawnCaller(); if (g.inner.queue[0]) seen.add(`${day}:${g.inner.queue[0].personaId}`); }
    }
    for (const id of ["minka", "ottokar", "navina"]) expect([seen.has(`1:${id}`), seen.has(`2:${id}`)], id).toEqual([false, true]);
    expect([1, 2, 3].map((d) => seen.has(`${d}:sphinx`))).toEqual([false, false, true]);
    expect([3, 4].map((d) => seen.has(`${d}:gerd`))).toEqual([false, true]);
    expect([4, 6].map((d) => seen.has(`${d}:murmel`))).toEqual([false, true]);
  });
});
