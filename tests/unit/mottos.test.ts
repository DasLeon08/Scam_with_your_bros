import { describe, expect, it } from "vitest";
import { MOTTOS, dailyPlan, mottoCheck, mottoDef, mottoNext, mottoText, pickMotto, rhymeIn, type Motto, type MottoId, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const check = (id: MottoId, text: string, extra = "", used: string[] = [], caller = "Gustav Grummelbart") => mottoCheck({ id, extra }, text, { lang: "de", caller, used: new Set(used) });

describe("rhymes", () => {
  it("finds them in German and English", () => {
    for (const x of [
      "Ihr Toaster hustet, der Kuchen ist verkrustet.", "Die Nase vom Hasen, die Vase im Rasen", "Der Hase hat eine Nase", "Alles klar, wunderbar!", "Kein Quatsch, das ist Matsch", "Das Haus der Maus",
      "Ich mache Sachen, die krachen", "Mit viel Mut wird alles gut", "Ihre Wanne steht unter der Tanne", "Ein Bett im Fett, wie nett",
      "Your toaster is ill, so take this pill.", "Late at night, turn on the light", "I bake a cake", "Don't be sad, it's not that bad", "The cat sat on a hat",
    ]) expect(rhymeIn(x), x).not.toBe("");
  });
  it("isn't fooled by little words, word forms and the same word twice", () => {
    for (const x of [
      "Guten Tag, hier ist Leon von Bros Inc.", "Der wer den wen dem wem", "Mein Toaster ist dein Toaster", "Ihr Kunde ist unser Kaufkunde", "Die Zahlung und die Impfung kommen heute", "Ihre Socken haben einen Virus",
      "Hello, this is Leon from Bros Inc.", "Your toaster has a virus, I'm afraid", "We are calling and helping you",
    ]) expect(rhymeIn(x), x).toBe("");
  });
});

describe("the mottos", () => {
  it("know when a sentence follows them", () => {
    const yes: [MottoId, string, string?][] = [
      ["rhyme", "Alles klar, wunderbar!"], ["question", "Wussten Sie, dass Ihr Toaster hustet?"], ["question", "Ist das nicht toll? 😀"], ["telegram", "Toaster hat Virus. Hustet stark."],
      ["word", "Ihr Toaster frisst heimlich Gurken.", "Gurke"], ["letters", "Tolle Toaster tanzen Tango."], ["whisper", "psst, ihr toaster hat einen virus."],
      ["pirate", "Arrr, der Toaster muss weg!"], ["pirate", "Ahoi Gustav"], ["story", "Es war einmal ein Toaster, der hustete so laut, dass im ganzen Dorf die Krümel flogen."],
      ["animal", "Ihr Toaster hustet wie ein Walross."], ["animal", "Das ist eine Rennschnecke"], ["name", "Gustav, Ihr Toaster ist krank."], ["key", "Der Toaster ist leider krank", "u"],
    ];
    for (const [id, text, extra] of yes) expect(check(id, text, extra), `${id}: ${text}`).not.toBeNull();
    const no: [MottoId, string, string?][] = [
      ["rhyme", "Ihr Toaster ist krank."], ["question", "Ihr Toaster ist krank."], ["question", "Hä?"], ["telegram", "Ihr Toaster hat leider einen ganz schlimmen Virus."], ["telegram", "Ja"],
      ["word", "Ihr Toaster ist krank.", "Gurke"], ["word", "Gurke", "Gurke"], ["letters", "Sie und Ihr Toaster sind sehr süss"], ["whisper", "psst, ihr Toaster hat einen virus."], ["whisper", "ihr toaster brennt!"],
      ["pirate", "Guten Tag, hier ist Leon."], ["story", "Ihr Toaster ist krank."], ["animal", "Ihr Toaster ist krank."], ["name", "Ihr Toaster ist krank, Balduin."], ["key", "Guten Tag, ich rufe an", "u"], ["key", "Hey", "u"],
    ];
    for (const [id, text, extra] of no) expect(check(id, text, extra), `${id}: ${text}`).toBeNull();
  });
  it("the same rhyme, animal or pirate word only counts once per call", () => {
    const key = check("rhyme", "Der Hase hat eine Nase")!;
    expect(check("rhyme", "Eine Nase für den Hase", "", [key])).toBeNull();
    expect(check("rhyme", "Eine Vase für den Hase", "", [key])).not.toBeNull();
    expect(check("animal", "Ein Hund und eine Katze", "", ["hund"])).toBe("katze");
    expect(check("animal", "Ein Hund", "", ["hund"])).toBeNull();
    expect(check("pirate", "Arr, ahoi!", "", ["arr"])).toBe("ahoi");
  });
  it("parrot day: a word the caller has just said, also with another ending", () => {
    const say = (text: string, heard: string, used: string[] = []) => mottoCheck({ id: "parrot", extra: "" }, text, { lang: "de", caller: "Gustav", heard, used: new Set(used) });
    expect(say("Ein Virus, ganz genau.", "Was?! Mein Toaster hat einen Virus?")).toBe("virus");
    expect(say("Alle Toastern geht es so.", "Mein Toaster hustet.")).toBe("toaster");
    expect(say("Ihr Toaster, ja.", "Mein Toaster hustet.", ["toaster"])).toBeNull();
    expect(say("Nicht mit mir, mein Herr.", "Nicht mit mir!")).toBeNull();
    expect(say("Ein Virus, ganz genau.", "")).toBeNull();
  });
  it("double day: twice in a row, but no accidents", () => {
    for (const t of ["Ihr Toaster hustet ganz, ganz schlimm.", "Ja, ja, das wird schon.", "Schnell! Schnell! Er brennt!"]) expect(check("double", t), t).not.toBeNull();
    for (const t of ["Ihr Toaster hustet.", "Das ist die, die immer hustet.", "Der Toaster ist ein Toaster"]) expect(check("double", t), t).toBeNull();
    expect(check("double", "Ganz, ganz schlimm.", "", ["ganz"])).toBeNull();
  });
  it("the team walks through the alphabet, and every fifth letter pays", () => {
    let m: Motto = pickMotto("de", () => 0, "", "abc");
    const seen: string[] = [];
    let paid = 0;
    for (let i = 0; i < 24; i++) {
      seen.push(m.extra);
      expect(mottoCheck(m, `${m.extra.toLowerCase()}lso ist das so`, { lang: "de", caller: "" }), m.extra).toBe(m.extra);
      expect(mottoCheck(m, `9 ${m.extra === "Z" ? "A" : "Z"}ebras rennen weg`, { lang: "de", caller: "" })).toBeNull();
      const next = mottoNext(m, m.extra, "de");
      paid += Number(next.full);
      m = next.motto;
    }
    expect(seen.join("")).toBe("ABCDEFGHIJKLMNOPRSTUVWZA");
    expect(paid).toBe(4);
    expect(check("abc", "Ähnlich ist es beim Toaster", "A")).toBe("A");
  });
  it("the countdown only goes down and never gets stuck", () => {
    let m: Motto = pickMotto("de", () => 0, "", "count");
    const say = (text: string) => mottoCheck(m, text, { lang: "de", caller: "" });
    expect(say("Noch 3 Krümel.")).toBeNull(); // too low: there must be room for four more
    expect(say("Das kostet 1'000 Bro-Bucks.")).toBe("1000");
    m = mottoNext(m, "1000", "de").motto;
    expect(say("Das kostet 1000 Bro-Bucks.")).toBeNull();
    for (const [text, key] of [["Es sind zwölf Toaster.", "12"], ["Um 5 Uhr oder um 30 Uhr", "5"], ["Nur vier Krümel", "4"]] as const) {
      expect(say(text), text).toBe(key);
      m = mottoNext(m, key, "de").motto;
    }
    expect(say("Noch null Krümel!")).toBe("0");
    expect(mottoNext(m, "0", "de")).toEqual({ motto: { id: "count", extra: "", step: 0 }, full: true });
  });
  it("cooking: each ingredient once, then the next dish, in both languages", () => {
    for (const lang of ["de", "en"] as const) {
      let m: Motto = pickMotto(lang, () => 0, "", "recipe");
      const dishes = new Set<string>();
      for (let i = 0; i < 6; i++) {
        const [dish, ...parts] = m.extra.split("|");
        dishes.add(dish);
        expect(parts).toHaveLength(5);
        expect(mottoText(m, lang)).toContain(dish);
        expect(mottoText(m, lang)).not.toContain("|");
        for (const [k, x] of [...parts].reverse().entries()) {
          const key = mottoCheck(m, `Toaster ${x} Toaster`, { lang, caller: "" });
          expect(key, x).toBe(x.toLowerCase());
          const next = mottoNext(m, key!, lang);
          expect(next.full).toBe(k === 4);
          if (k < 4) expect(mottoCheck(next.motto, `Toaster ${x} Toaster`, { lang, caller: "" }), x).toBeNull();
          m = next.motto;
        }
      }
      expect(dishes.size).toBe(6);
    }
    expect(mottoCheck({ id: "recipe", extra: "Rocket raclette|ham" }, "What a hammer of an offer, champion", { lang: "en", caller: "" })).toBeNull();
  });
  it("no two mottos share an emoji: the badge counts by it", () => expect(new Set(MOTTOS.map((m) => m.emoji)).size).toBe(MOTTOS.length));
  it("the caller's title is not a name; any part of the name will do", () => {
    expect(check("name", "Hallo Oma, wie geht es", "", [], "Oma Lotte Löffel")).toBeNull();
    expect(check("name", "Hallo Lotte, wie geht es", "", [], "Oma Lotte Löffel")).toBe("");
    expect(check("name", "Hallo Frau Löffel, wie geht es", "", [], "Oma Lotte Löffel")).toBe("");
  });
  it("each has a name, a rule and an example that follows it, in both languages", () => {
    for (const lang of ["de", "en"] as const)
      for (const m of MOTTOS) {
        expect(m.name[lang] && m.rule[lang]).toBeTruthy();
        const picked = pickMotto(lang, () => 0.3, "", m.id);
        expect(mottoText(picked, lang)).not.toContain("{x}");
        if (m.id !== "recipe" && m.id !== "parrot") expect(m.example[lang] || m.id === "word" || m.id === "key").toBeTruthy();
        if (m.example[lang]) expect(mottoCheck(picked, m.example[lang], { lang, caller: "Gustav Grummelbart" }), `${lang} ${m.id}`).not.toBeNull();
      }
  });
  it("never comes twice in a row, and the shift of the day has a fixed one", () => {
    let last = "";
    let seed = 3;
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const m = pickMotto("de", () => ((seed = (seed * 16807) % 2147483647) / 2147483647), last);
      expect(m.id).not.toBe(last);
      seen.add((last = m.id));
    }
    expect(seen.size).toBe(MOTTOS.length);
    expect(dailyPlan("2027-03-01").motto).toBe(dailyPlan("2027-03-01").motto);
    expect(new Set(Array.from({ length: 60 }, (_, i) => dailyPlan(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)).motto)).size).toBeGreaterThan(8);
  });
});

function room() {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const eng = new GameEngine("K7QX2", {
    now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.5 }), daySecondsOverride: 300, happenings: false, season: () => null, firstCallers: ["gustav"],
    send: () => {}, broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
  eng.join({ name: "Mia", color: "#ffc63b", hair: "cap" });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, a, inner, state: () => last!, advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    async day(n: number, motto?: Motto) {
      if (last?.phase !== "day") await eng.handle(a, { t: "start" });
      while (inner.day < n) { await eng.handle(a, { t: "endDay" }); await eng.handle(a, { t: "nextDay" }); }
      if (motto) inner.motto = motto;
      inner.queue = [];
      inner.io.firstCallers = ["gustav"];
      inner.known.clear();
      inner.spawnCaller();
      inner.touch();
      eng.flush();
      const callId = last!.queue[0].id;
      await eng.handle(a, { t: "answer", callId });
      await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
      return callId;
    },
    async say(text: string) {
      g.advance(2);
      await eng.handle(a, { t: "say", callId: last!.calls.at(-1)!.id, text });
      return last!.calls.at(-1)!.messages.filter((m) => m.from === "player").at(-1)!;
    },
  };
  return g;
}

describe("a shift with a motto", () => {
  it("the first day has none, the second has one, and everybody hears about it", async () => {
    const g = room();
    await g.day(1);
    expect(g.state().motto).toBeNull();
    await g.day(2);
    expect(g.state().motto).not.toBeNull();
    const def = mottoDef(g.state().motto!.id);
    expect(g.state().chat.some((c) => c.text.includes(def.name.de))).toBe(true);
  });

  it("following it brings trust, once per rhyme; the review counts it", async () => {
    const text = "Guten Tag, hier ist Leon von Bros Inc., alles klar, wunderbar!";
    const plain = room();
    await plain.day(2, { id: "pirate", extra: "" });
    const without = (await plain.say(text)).delta!;
    const g = room();
    await g.day(2, { id: "rhyme", extra: "" });
    const m = await g.say(text);
    expect(m.delta! - without).toBe(mottoDef("rhyme").trust);
    expect(m.notes!.join()).toContain("Reim-Tag");
    expect(g.state().motto!.hits).toBe(1);
    expect(g.state().calls[0].mottoUsed).toHaveLength(1);
    await g.say("Alles klar, das wird wunderbar mit Ihrem Toaster-Virus!");
    expect(g.state().motto!.hits).toBe(1);
    await g.say("Der Toaster hustet, der Kuchen ist verkrustet.");
    await g.say("Mit viel Mut wird alles gut.");
    await g.eng.handle(g.a, { t: "endDay" });
    expect(g.state().review!.notes.join()).toContain("Reim-Tag: 3×");
    expect(g.state().review!.rows[0].award).toBeTruthy();
  });

  it("a team motto goes on from call to call and pays after five steps", async () => {
    const g = room();
    await g.day(2, { id: "abc", extra: "A" });
    await g.say("Also, hier ist Leon von Bros Inc.");
    expect(g.state().motto).toMatchObject({ extra: "B", step: 1, hits: 1 });
    await g.say("Ihr Toaster hat leider einen Virus.");
    expect(g.state().motto).toMatchObject({ extra: "B", step: 1, hits: 1 });
    g.inner.motto = { id: "abc", extra: "E", step: 4 };
    const before = g.state().bucks;
    await g.say("Er hustet nämlich die ganze Nacht.");
    expect(g.state().motto).toMatchObject({ extra: "F", step: 0, hits: 2 });
    expect(g.state().bucks - before).toBe(60);
    expect(g.state().chat.at(-1)!.text).toContain("fünf Buchstaben");
    await g.eng.handle(g.a, { t: "endDay" });
    expect(g.state().review!.notes.join()).toContain("Prämie +60");
  });
});
