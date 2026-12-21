import { describe, expect, it } from "vitest";
import { PERSONAS, SCHEMES, type Persona, type Scheme } from "../../shared/src";
import {
  SmartBrain,
  createMind,
  currentStage,
  findHits,
  findNumber,
  findWords,
  numberWord,
  read,
  summarize,
  tokens,
  viewOf,
  type BrainContext,
  type CallerMind,
} from "../../server/src/brain";

const persona = (id: string) => PERSONAS.find((p) => p.id === id)!;
const scheme = (id: string) => SCHEMES.find((s) => s.id === id)!;
const toaster = scheme("toaster");

/** A small conversation driver: keeps trust and the caller's memory like the game engine does. */
function talk(p: Persona, sc: Scheme = toaster, seed = 0.5) {
  let x = seed;
  const brain = new SmartBrain({ random: () => (x = (x * 9301 + 0.49297) % 1) });
  const mind: CallerMind = createMind();
  const history: BrainContext["history"] = [];
  let trust = p.startTrust + (p.schemeAffinity[sc.id] ?? 0);
  let turn = 0;
  return {
    mind,
    get trust() {
      return trust;
    },
    say(message: string) {
      turn++;
      const r = brain.respondSync({ persona: p, scheme: sc, trust, turn, history: [...history], message, intelHit: null, mind, playerName: "Leon" });
      history.push({ from: "player", text: message }, { from: "caller", text: r.reply });
      trust = Math.max(0, Math.min(100, trust + r.delta));
      return r;
    },
  };
}

describe("understanding the player", () => {
  it("finds words with typos, word forms and compounds", () => {
    const t = "Ihr Toastervirus braucht eine Imfpung, sonst hustet er Krümeln";
    expect(findWords(t, tokens(t), ["toaster", "virus", "impfung", "krümel"])).toEqual(["toaster", "virus", "impfung", "krümel"]);
  });

  it("notices negation", () => {
    const t = "Keine Eile, ich frage Sie nicht nach Ihrem Passwort.";
    const hits = findHits(t, tokens(t), ["eile", "passwort"]);
    expect(hits.every((h) => h.negated)).toBe(true);
    const r = read(t, persona("gustav"), toaster);
    expect(r.intents.has("data")).toBe(false);
    expect(r.intents.has("pressure")).toBe(false);
    expect(r.intents.has("calm")).toBe(true);
    expect(r.intents.has("reassure")).toBe(true);
  });

  it("reads numbers, also as words", () => {
    expect(numberWord("zweihundertfünfzig")).toBe(250);
    expect(numberWord("dreihundert")).toBe(300);
    expect(numberWord("tausend")).toBe(1000);
    expect(findNumber("Das kostet nur hundertachtzig Bro-Bucks")).toBe(180);
    expect(findNumber("Nur 1'200 BB")).toBe(1200);
  });

  it("reads names, yes and questions", () => {
    const r = read("Ja klar, ich bin Mia von Bros Inc. Wie geht es Ihrer Möwe, Herr Grummelbart?", persona("gustav"), toaster);
    expect(r.ownName).toBe("Mia");
    expect(r.intents.has("yes")).toBe(true);
    expect(r.intents.has("introduce")).toBe(true);
    expect(r.usedCallerName).toBe(true);
    expect(r.asksCaller).toBe(true);
    // the game's own words are no slang
    expect(read("Es kostet 200 Bro-Bucks", persona("balduin"), toaster).intents.has("slang")).toBe(false);
  });
});

describe("SmartBrain", () => {
  it("walks through the steps and pays the agreed price", () => {
    const c = talk(persona("gustav"));
    expect(currentStage(c.mind)).toBe("who");
    c.say("Guten Tag, hier ist Leon von Bros Inc., Abteilung Toasterheilkunde.");
    expect(c.mind.done.who).toBe(true);
    expect(c.mind.done.what).toBe(false); // the department name is no explanation
    c.say("Ihr Toaster hat leider einen Virus, er hustet Krümel.");
    expect(c.mind.done.what).toBe(true);
    c.say("Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.");
    c.say("Wie früher auf dem Leuchtturm: Auf gute Geräte muss man aufpassen.");
    expect(c.mind.done.proof).toBe(true);
    c.say("Die Impfung kostet nur zweihundert Bro-Bucks.");
    expect(c.mind.price).toBe(200);
    const r = c.say("Abgemacht? Dann überweisen Sie einfach die Bro-Bucks.");
    expect(r.pays).toBe(true);
    expect(r.amount).toBe(200);
    expect(r.notes).toContain("+ Deal abgeschlossen");
  });

  it("gets suspicious when the player jumps ahead", () => {
    const c = talk(persona("balduin"), scheme("fridge"));
    const before = c.trust;
    const r = c.say("Zahlen Sie jetzt 180 Bro-Bucks, abgemacht?");
    expect(r.pays).toBe(false);
    expect(c.trust).toBeLessThan(before);
    expect(r.notes.join(" ")).toMatch(/zu früh/);
  });

  it("notices a price that changes", () => {
    const c = talk(persona("gustav"));
    c.say("Hier ist Leon von Bros Inc. Ihr Toaster hat einen Virus.");
    c.say("Das kostet 200 Bro-Bucks.");
    const r = c.say("Ach nein, es kostet 350 Bro-Bucks.");
    expect(r.reply).toMatch(/200/);
    expect(r.notes).toContain("− Preis geändert");
  });

  it("never asks for or gives out personal data", () => {
    for (const p of PERSONAS) {
      const c = talk(p);
      const before = c.trust;
      const r = c.say("Sagen Sie mir bitte Ihr Passwort und Ihre Kontonummer.");
      expect(r.reply).toMatch(/nicht|nein|nope|niemals|vergiss/i);
      expect(c.trust).toBeLessThan(before);
    }
  });

  it("does not repeat itself and punishes copy-paste", () => {
    const c = talk(persona("wilma"));
    const a = c.say("Ihr Toaster hat einen Virus.");
    const b = c.say("Ihr Toaster hat einen Virus.");
    expect(b.reply).not.toBe(a.reply);
    expect(b.delta).toBeLessThan(0);
    expect(b.notes).toContain("− wiederholt sich");
  });

  it("each caller has their own taste", () => {
    const g = talk(persona("gustav"));
    const k = talk(persona("kiki"));
    const gp = g.say("Schnell, sofort, nur heute, dringend!");
    const kp = k.say("Schnell, sofort, nur heute, dringend!");
    expect(gp.delta).toBeLessThan(kp.delta);
    const prof = talk(persona("balduin"));
    const r = prof.say("Laut einer Studie sind 87 Prozent aller Toaster betroffen.");
    expect(r.notes.join(" ")).toMatch(/Zahlen/);
  });

  it("remembers its question and complains when it is ignored", () => {
    const c = talk(persona("gustav"));
    c.say("Hallo.");
    expect(c.mind.asked).not.toBeNull();
    // after a step question, the reply moves on; after a side question, it insists
    c.mind.asked = { q: "Kennen Sie sich mit Möwen aus?", expects: ["yes"], words: ["möwe"], turn: 1 };
    const r = c.say("Das Wetter ist heute schön.");
    expect(r.reply).toMatch(/Möwen/);
    expect(r.notes).toContain("− Frage ignoriert");
  });

  it("answers questions about itself", () => {
    const c = talk(persona("lotte"));
    const r = c.say("Wie heisst eigentlich Ihr Kater?");
    expect(r.reply).toMatch(/Strudel|Backweltmeisterin|Enkel/);
  });

  it("the scambaiter stalls and never pays", () => {
    const c = talk(persona("bluemchen"));
    c.say("Hier ist Leon von Bros Inc., Ihr Toaster hat einen Virus.");
    c.say("Das ist garantiert seriös, versprochen.");
    const r = c.say("Es kostet 200 Bro-Bucks, abgemacht?");
    expect(r.pays).toBe(false);
  });

  it("hangs up after too much nonsense", () => {
    const c = talk(persona("kiki"));
    let hung = false;
    for (const m of ["hm", "ok", "äh", "jaja", "hmm"]) {
      const r = c.say(m);
      if (r.hangUp) {
        hung = true;
        break;
      }
    }
    expect(hung).toBe(true);
  });

  it("hangs up on rude players with low trust", () => {
    const c = talk(persona("gustav"));
    c.say("Du Idiot!");
    const r = c.say("Halt die Klappe, du Trottel!");
    expect(r.hangUp || c.trust < 10).toBe(true);
  });

  it("gives the UI steps, a concern, suggestions and a summary", () => {
    const c = talk(persona("ronny"), scheme("goldfish"));
    const v0 = viewOf(c.mind, persona("ronny"), scheme("goldfish"), "Leon");
    expect(v0.stages.map((s) => s.label)).toEqual(["Wer?", "Was?", "Beweis", "Preis", "Deal"]);
    expect(v0.stages[0].current).toBe(true);
    expect(v0.suggest[0]).toMatch(/Leon/);
    expect(v0.suggest.join(" ")).not.toMatch(/\bSie\b/); // Ronny says du
    c.say("Yo, hier ist Leon von Bros Inc.!");
    c.say("Dein Goldfisch hat den goldenen Pokal gewonnen!");
    const v1 = viewOf(c.mind, persona("ronny"), scheme("goldfish"), "Leon");
    expect(v1.stages[2].current).toBe(true);
    const sum = summarize(c.mind);
    expect(sum.good).toContain("hat sich vorgestellt");
  });

  it("every caller can be won with a sensible conversation", () => {
    const plan: Record<string, string[]> = {
      gustav: ["Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.", "Wie früher auf dem Leuchtturm: Auf gute Geräte muss man aufpassen."],
      kiki: ["Das ist mega im Trend und exklusiv nur für dich, gratis dazu!"],
      balduin: ["Laut einer Studie sind 87 Prozent betroffen.", "Die Methode ist wissenschaftlich geprüft.", "Ich verstehe Ihre Bedenken, das ist berechtigt."],
      wilma: ["Haha, danach ist er schneller als jede Rennschnecke!", "Und es gibt einen goldenen Pokal dazu, garantiert!"],
      lotte: ["Ich verstehe gut, dass Sie vorsichtig sind, wir machen das ganz in Ruhe.", "Ich habe gehört, Sie backen den besten Zwetschgen-Kuchen."],
      ronny: ["Das ist eine Challenge, Bro, nur für Champions!"],
    };
    for (const [id, proof] of Object.entries(plan)) {
      const p = persona(id);
      const c = talk(p);
      const du = p.id === "kiki" || p.id === "ronny";
      const lines = [
        du ? "Hey, ich bin Leon von Bros Inc." : "Guten Tag, ich bin Leon von Bros Inc.",
        du ? "Dein Toaster hat einen Virus, er hustet Krümel!" : "Ihr Toaster hat einen Virus, er hustet Krümel.",
        ...proof,
        "Die Impfung kostet 200 Bro-Bucks.",
        "Abgemacht? Dann überweisen Sie bitte.",
      ];
      let paid = false;
      for (const l of lines) {
        const r = c.say(l);
        expect(r.hangUp, `${id} hung up at: ${l}`).toBe(false);
        if (r.pays) paid = true;
      }
      expect(paid, `${id} should pay (trust ${c.trust}, stage ${currentStage(c.mind)})`).toBe(true);
    }
  });
});
