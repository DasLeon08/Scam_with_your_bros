import { describe, expect, it } from "vitest";
import { CURES, QUIRKS, STORIES, THINGS, TROUBLES, pack, sanitizeText, type Persona, type Scheme } from "../../shared/src";
import { SmartBrain, createMind, read, viewOf, voiceOf } from "../../server/src/brain";

const de = pack("de");
const en = pack("en");
const everyone = [...en.personas, ...en.clients];
const GERMAN = /[äöüßÄÖÜ«»]|\b(und|der|das|ist|nicht|Sie|Ihr|Ihre|ich|wir|für|mit|ein|eine|noch|auch|aber|Anrufer|Masche|Beweis|Preis)\b/;

/** A call in which the player always takes the sentence that fits. Returns everything that was said. */
function call(p: Persona, sc: Scheme, moods: string[] = []) {
  let x = 0.37;
  const brain = new SmartBrain({ random: () => (x = (x * 9301 + 0.49297) % 1) });
  const mind = createMind(0.4);
  if (moods.length) mind.needed = moods.length * 2;
  const said: string[] = [];
  let trust = Math.max(20, p.startTrust + (p.schemeAffinity[sc.id] ?? 0));
  for (let turn = 1; turn <= 25; turn++) {
    if (moods.length) mind.voiceId = moods[Math.min(moods.length - 1, Math.floor(mind.proof / 2))]; // the big client's mood swings
    const tips = voiceOf(mind.voiceId ?? p.id, "en").proofTips.map((x) => x.replace(/\{things\}/g, sc.things));
    const view = viewOf(mind, p, sc, "Leon");
    said.push(...view.suggest, view.concern, ...view.stages.map((s) => s.label));
    if (!view.suggest.length) return { paid: false, stuck: true, said };
    const message = view.suggest.find((s) => tips.includes(s)) ?? view.suggest.find((s) => s.includes(String(sc.amount))) ?? view.suggest[0];
    const r = brain.respondSync({ persona: p, scheme: sc, trust, turn, history: [], message, intelHit: null, mind, playerName: "Leon" });
    said.push(r.reply, r.mood, ...(r.notes ?? []));
    trust = Math.max(5, Math.min(100, trust + r.delta));
    if (r.pays) return { paid: true, stuck: false, said };
  }
  return { paid: false, stuck: false, said };
}

describe("both languages", () => {
  it("every reaction shown below a message has a text", () => {
    const lines = {
      de: ["Laut einer Studie sind 87 Prozent betroffen.", "Entschuldigung, tut mir leid!", "Haha, gratis Bonus, Alter!", "Früher war alles besser.", "Ganz in Ruhe, ich verstehe Sie."],
      en: ["A study says 87 percent are affected.", "Sorry, I apologise!", "Haha, a free bonus, dude!", "Everything used to be better.", "Take your time, I understand."],
    };
    for (const lang of ["de", "en"] as const) {
      const w = pack(lang);
      const cast: [Persona, string | undefined][] = [...w.personas.map((p) => [p, undefined] as [Persona, undefined]), ...w.clients.flatMap((c) => c.big!.moods.map((m) => [c, `${c.id}-${m.id}`] as [Persona, string]))];
      for (const [p, voiceId] of cast)
        for (const message of lines[lang]) {
          const mind = createMind(0.4);
          mind.voiceId = voiceId;
          mind.done.who = mind.done.what = true;
          const r = new SmartBrain().respondSync({ persona: p, scheme: w.schemes[0], trust: 60, turn: 3, history: [], message, intelHit: null, mind, playerName: "Leon" });
          for (const n of r.notes ?? []) expect(n, `${p.name}: ${message}`).toMatch(/^[+−·] \S/);
        }
    }
  });
});

describe("the English version", () => {
  it("has the same callers, schemes and shop items as the German one", () => {
    expect(en.personas.map((p) => p.id)).toEqual(de.personas.map((p) => p.id));
    expect(en.schemes.map((s) => [s.id, s.amount])).toEqual(de.schemes.map((s) => [s.id, s.amount]));
    expect(en.shop.map((i) => [i.id, i.price])).toEqual(de.shop.map((i) => [i.id, i.price]));
    for (const [i, p] of en.personas.entries()) expect(p.intel.map((x) => x.id)).toEqual(de.personas[i].intel.map((x) => x.id));
  });

  it("contains no German texts", () => {
    const texts: string[] = [];
    const collect = (x: unknown) => {
      if (typeof x === "string") texts.push(x);
      else if (Array.isArray(x)) x.forEach(collect);
      else if (x && typeof x === "object") Object.values(x).forEach(collect);
    };
    collect([en.personas, en.schemes, en.shop, en.missions, en.intern, en.boss, en.happenings, en.clients, en.bigSchemes, en.roles]);
    collect(STORIES.map((x) => [x.title.en, x.endings.map((e) => e.en), x.steps.map((q) => [q.ask.en, q.askWell?.en, q.choices.map((c) => [c.text.en, c.say.en, c.news?.en])])]));
    collect(QUIRKS.map((q) => [q.name.en, q.card.en]));
    collect([THINGS, TROUBLES, CURES].map((parts) => parts.map((x) => x.en)));
    expect(texts.filter((t) => GERMAN.test(t))).toEqual([]);
  });

  it("the player understands and is understood", () => {
    const gustav = en.persona("gustav")!;
    const toaster = en.scheme("toaster")!;
    const hello = read("Hello, I'm Mia from Bros Inc. How is your seagull?", gustav, toaster);
    expect(hello.ownName).toBe("Mia");
    expect(hello.intents.has("introduce")).toBe(true);
    expect(read("No rush, I won't ask for your password.", gustav, toaster).intents.has("pressure")).toBe(false);
    expect(read("Hurry up, you have to pay right now!", gustav, toaster).intents.has("pressure")).toBe(true);
  });

  for (const p of everyone.filter((x) => !x.baiter)) {
    it(`${p.name} can be convinced in English`, () => {
      const schemes = p.big ? [en.scheme(p.big.scheme)!] : en.schemes;
      const calls = schemes.map((sc) => call(p, sc, p.big?.moods.map((m) => `${p.id}-${m.id}`)));
      expect(calls.some((c) => c.stuck)).toBe(false);
      expect(calls.filter((c) => c.paid).length).toBeGreaterThanOrEqual(Math.ceil(schemes.length * 0.6));
      expect(calls.flatMap((c) => c.said).filter((t) => GERMAN.test(t) || /undefined|NaN|\{/.test(t))).toEqual([]);
    });
  }

  it("leaves everyday words alone, but still swaps brands and blocks links", () => {
    const clean = (s: string) => sanitizeText(s, 200, "en").text;
    expect(clean("My apple pie is under full steam")).toBe("My apple pie is under full steam");
    expect(clean("Here is Apple Support")).toBe("Here is Fantasy Corp Support");
    expect(clean("Pay with PayPal or a steam card")).toBe("Pay with Fantasy Corp or a Fantasy Corp card");
    expect(clean("Visit www.example.com now")).not.toContain("example");
    expect(clean("code ABCD-1234-EFGH")).not.toContain("1234");
  });
});
