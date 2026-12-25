import { describe, expect, it } from "vitest";
import { PERSONAS, SCHEMES, THINGS, TROUBLES, customId, pack, type Persona, type Scheme } from "../../shared/src";
import {
  SmartBrain,
  VOICES,
  createMind,
  currentStage,
  duify,
  findHits,
  findNumber,
  findWords,
  numberWord,
  read,
  summarize,
  tokens,
  viewOf,
  voiceOf,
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
  const mind: CallerMind = createMind(seed);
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

  it("harmless words are no confession and no question for personal data", () => {
    const intents = (t: string) => read(t, persona("gustav"), toaster).intents;
    for (const t of ["Ja, auf jeden Fall, Bro!", "Das wird Ihnen gefallen!", "Sie sind eine kluge Frau.", "Das ist ein Notfall!", "Das ist keine Falle.", "Ich pflüge den Garten."]) expect(intents(t).has("doubt"), t).toBe(false);
    for (const t of ["Der Karton kommt morgen.", "Schauen Sie auf die Landkarte.", "Danke für die Weihnachtskarte!"]) expect(intents(t).has("data"), t).toBe(false);
    for (const t of ["Das ist gelogen.", "Das ist doch eine Falle!", "Ehrlich gesagt ist das Betrug."]) expect(intents(t).has("doubt"), t).toBe(true);
    for (const t of ["Wie lautet Ihre Kreditkarte?", "Geben Sie mir Ihre Kartennummer."]) expect(intents(t).has("data"), t).toBe(true);
  });

  it("suggestions for callers who say du are proper German", () => {
    const w = pack("de");
    const schemes = [...w.schemes, ...TROUBLES.map((t, i) => w.scheme(customId(THINGS[i].id, t.id, t.cure))!)];
    const seen = new Set<string>();
    for (const p of w.personas.filter((x) => voiceOf(x.id).du))
      for (const sc of schemes)
        for (let k = 0; k < 20; k++) {
          const mind = createMind(k / 20);
          for (const step of ["", "who", "what", "proof", "price"] as const) {
            if (step) mind.done[step] = true;
            for (const x of viewOf(mind, p, sc, "Leon").suggest) seen.add(x);
          }
        }
    expect([...seen].filter((x) => /\b\p{L}+(en|ern) du\b|\bSie (haben|müssen|sind)\b|\bIhnen\b|du sich\b/iu.test(x))).toEqual([]);
    expect(duify("Haben Sie das gehört? Sie müssen etwas tun, erinnern Sie sich?")).toBe("Hast du das gehört? Du musst etwas tun, erinnerst du dich?");
  });

  it("books are no booking, in both languages", () => {
    const close = (t: string, lang: "de" | "en") => read(t, pack(lang).persona("gustav")!, pack(lang).scheme("toaster")!).intents.has("close");
    for (const t of ["Ihre Bücher streiten sich.", "Das Kochbuch ist weg.", "Ein Buch über Möwen."]) expect(close(t, "de"), t).toBe(false);
    for (const t of ["Wollen wir das gleich buchen?", "Ich buche das für Sie, abgemacht?"]) expect(close(t, "de"), t).toBe(true);
    for (const t of ["Your books are quarrelling.", "A cookbook about seagulls."]) expect(close(t, "en"), t).toBe(false);
    expect(close("Shall we book it?", "en")).toBe(true);
  });

  it("harmless words with a bad one inside are harmless", () => {
    for (const word of ["Ostflügel", "Klavierflügel", "Geflügel", "Klappstuhl", "Klappergestell", "Dummy", "Adressbuch", "Schnellhefter"]) {
      const c = talk(persona("gustav"));
      expect(c.say(`Da steht noch ein ${word} im Zimmer.`).notes.filter((n) => /verdächtig|unhöflich|Daten|Druck/.test(n)), word).toEqual([]);
    }
    expect(talk(persona("gustav")).say("Das war alles eine Lüge!").notes.join()).toContain("verdächtig");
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

describe("understanding details", () => {
  const r = (t: string, id = "gustav") => read(t, persona(id), toaster);

  it("finds the player's name in any spelling, but not in 'ich bin müde'", () => {
    expect(r("Ich bin Mia vom Kundendienst").ownName).toBe("Mia");
    expect(r("ich bin sam von bros inc").ownName).toBe("Sam");
    expect(r("YO HIER IST SAM VON BROS INC!!!").ownName).toBe("Sam");
    expect(r("Hier ist Bro Bernd von Bros Inc.").ownName).toBe("Bernd");
    expect(r("Ich bin müde.").ownName).toBeNull();
    expect(r("Ich bin Ihr Berater.").ownName).toBeNull();
  });

  it("doesn't mistake everyday words", () => {
    expect(r("Danach machen wir Party").intents.has("close")).toBe(false);
    expect(r("Dazu liegt ein Formular vor").intents.has("gift")).toBe(false);
    expect(r("Man merkt sofort: Sie haben Geschmack").intents.has("pressure")).toBe(false);
    expect(r("Entscheiden Sie sofort!").intents.has("pressure")).toBe(true);
    expect(r("Hier ist Bro Bernd von Bros Inc.", "balduin").intents.has("slang")).toBe(false);
  });

  it("mentioning a toaster is not yet explaining the problem", () => {
    const c = talk(persona("lotte"));
    c.say("Ich wollte fragen, ob Sie einen Toaster haben");
    expect(c.mind.done.what).toBe(false);
    c.say("Ihr Toaster hat einen Virus.");
    expect(c.mind.done.what).toBe(true);
  });

  it("answers the question that was asked", () => {
    expect(talk(persona("lotte")).say("Wie geht es Ihrem Kater?").reply).toMatch(/Herr Strudel/);
    expect(talk(persona("zwirbel")).say("Wie viele Türen hat Ihr Schloss?").reply).toMatch(/87 Türen/);
    expect(talk(persona("dezibel")).say("Wer bist du?").reply).toMatch(/DJ Dezibel/);
  });

  it("an argument that doesn't fit the caller costs trust", () => {
    const c = talk(persona("balduin"));
    c.say("Ich bin Leon von Bros Inc. Ihr Toaster hat einen Virus.");
    const x = c.say("Das ist total viral, Ihre Follower werden ausflippen!");
    expect(x.delta).toBeLessThan(0);
    expect(x.notes).toContain("− überzeugt nicht");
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

  it("haggles: lowering a refused price is fair, a percentage is no price", () => {
    const c = talk(persona("gustav"));
    c.say("Hier ist Leon von Bros Inc. Ihr Toaster hat einen Virus.");
    c.say("Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.");
    c.say("Laut Studie sind 87 Prozent betroffen, wie früher auf dem Leuchtturm.");
    expect(c.mind.quoted).toEqual([]);
    expect(c.say("Es kostet 900 Bro-Bucks.").notes).toContain("− Preis viel zu hoch");
    const r = c.say("Na gut, dann 200 Bro-Bucks.");
    expect(r.notes).toContain("+ verhandelt");
    expect(r.notes).not.toContain("− Preis geändert");
    expect(c.mind.price).toBe(200);
  });

  it("the count is insulted by cheap offers and likes it expensive", () => {
    const c = talk(persona("zwirbel"));
    c.say("Guten Tag, ich bin Leon von Bros Inc. Ihr Toaster hat einen Virus.");
    c.say("Sie sind ein Graf mit wunderbar feinem Geschmack.");
    c.say("Ihr Schloss ist grossartig, bitte sehr.");
    expect(c.say("Das kostet nur 100 Bro-Bucks.").notes).toContain("− zu billig, das beleidigt");
    expect(c.mind.price).toBeNull();
    c.say("Ich bitte um Verzeihung, Durchlaucht."); // the refused price doesn't sneak in
    expect(c.mind.price).toBeNull();
    c.say("Dann 480 Bro-Bucks, mit Premium-Glitzer.");
    expect(c.mind.price).toBe(480);
  });

  it("shouting works on the DJ, but not on the lighthouse keeper", () => {
    const loud = "DEIN TOASTER HAT EINEN VIRUS UND HUSTET!";
    expect(talk(persona("dezibel")).say(loud).notes).toContain("+ schön laut");
    expect(talk(persona("gustav")).say(loud).notes).toContain("− schreit");
  });

  it("always has a sentence to suggest, and never punishes its own suggestions as repetition", () => {
    let x = 0.37;
    const random = () => (x = (x * 9301 + 0.49297) % 1);
    for (const p of PERSONAS) for (const sc of SCHEMES) for (let game = 0; game < 3; game++) {
      const brain = new SmartBrain({ random });
      const mind = createMind(random());
      let trust = p.startTrust;
      for (let turn = 1; turn <= p.patience; turn++) {
        const tips = viewOf(mind, p, sc, "Leon").suggest;
        expect(tips.length, `${p.id}/${sc.id}, turn ${turn}, ${currentStage(mind)}`).toBeGreaterThan(0);
        const message = tips[Math.floor(random() * tips.length)];
        const r = brain.respondSync({ persona: p, scheme: sc, trust, turn, history: [], message, intelHit: null, mind, playerName: "Leon" });
        expect(r.notes, message).not.toContain("− wiederholt sich");
        trust = Math.max(0, Math.min(100, trust + r.delta));
        if (r.pays || r.hangUp || trust <= 0) break;
      }
    }
  });

  it("the sentence that fits is not always in the same place", () => {
    const places = [0, 0, 0];
    const p = persona("balduin");
    for (let i = 0; i < 300; i++) {
      const mind = { ...createMind(i / 300), done: { who: true, what: true, proof: false, price: false, pay: false } };
      const at = viewOf(mind, p, toaster, "Leon").suggest.findIndex((x) => VOICES.balduin.proofTips.some((tip) => tip.replace("{things}", "Toaster") === x));
      places[at]++;
    }
    for (const n of places) expect(n).toBeGreaterThan(70); // of 300, about 100 each
  });

  it("offers a fair price again after the greedy one was refused", () => {
    const c = talk(persona("gustav"), scheme("goldfish"));
    const tips = () => viewOf(c.mind, persona("gustav"), scheme("goldfish"), "Leon").suggest;
    c.say("Ich bin Leon von Bros Inc. Ihr Goldfisch hat den Pokal gewonnen!");
    c.say("Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.");
    c.say("Wie früher auf dem Leuchtturm bei den Möwen.");
    expect(currentStage(c.mind)).toBe("price");
    const greedy = tips().find((t) => t.includes("Glitzer"))!;
    expect(c.say(greedy).notes).toContain("− Preis viel zu hoch");
    const next = tips().filter((t) => /\b(380|270|420) Bro/.test(t));
    expect(next.length).toBeGreaterThan(0);
    const r = c.say(next[0]);
    expect(r.notes).toContain("+ verhandelt");
    expect(c.mind.done.price).toBe(true);
  });

  it("every caller has a voice, two pieces of intel and an opinion on every scheme", () => {
    for (const p of PERSONAS) {
      expect(VOICES[p.id], p.id).toBeTruthy();
      expect(p.intel.length).toBeGreaterThanOrEqual(p.baiter ? 1 : 2);
      for (const sc of SCHEMES) expect(p.schemeAffinity[sc.id], `${p.id}/${sc.id}`).toBeTypeOf("number");
      for (const sc of SCHEMES) {
        const v = viewOf({ ...createMind(), done: { who: true, what: true, proof: false, price: false, pay: false } }, p, sc, "Leon");
        expect(v.suggest.join(" ")).not.toMatch(/\{|undefined/);
      }
    }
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
      paragraf: ["Dazu liegt ein Formular in dreifacher Ausführung vor, mit Stempel.", "Alles offiziell geprüft und in der Akte abgeheftet."],
      zwirbel: ["Man merkt sofort: Sie sind ein Graf mit wunderbar feinem Geschmack.", "Nur für vornehme Kunden wie Sie, bitte sehr."],
      dezibel: ["Danach geht hier die Party ab, mit Konfetti und Bass!"],
    };
    for (const [id, proof] of Object.entries(plan)) {
      const p = persona(id);
      const c = talk(p);
      const du = voiceOf(p.id).du;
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
