import { describe, expect, it } from "vitest";
import { QUESTIONS, QUIZ, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { Quiz, ShiftNotes, questions, type QuizWorld } from "../../server/src/quiz";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const world = (seed: number, players = ["Leon", "Mia"]): QuizWorld => ({ lang: "de", players, callers: ["Gustav", "Lotte", "Kiki", "Ronny", "Balduin"], schemes: ["Toaster", "Kühlschrank", "Socken", "Wolke"], mottos: ["Reim-Tag", "Fragen-Tag", "Flüster-Tag"], events: ["Stromausfall!", "Ansturm!", "Schluckauf!", "Hotline!"], files: (c) => [`${c} mag Tee.`, `${c} hat einen Hamster.`], random: rng(seed) });
const day = () => {
  const n = new ShiftNotes();
  n.calls = [
    { id: "1", caller: "Gustav", player: "Leon", scheme: "Toaster", amount: 220, outcome: "paid" },
    { id: "2", caller: "Lotte", player: "Mia", scheme: "", amount: 0, outcome: "hangup" },
    { id: "3", caller: "Kiki", player: "Mia", scheme: "Socken", amount: 150, outcome: "paid" },
    { id: "4", caller: "Kiki", player: "Leon", scheme: "", amount: 0, outcome: "dropped" },
  ];
  n.lines = [{ player: "Mia", caller: "Lotte", text: "Ihre Socken sind leider abgelaufen." }, { player: "Leon", caller: "Gustav", text: "Hallo" }];
  n.files = [{ caller: "Gustav", label: "Gustav mag Tee." }];
  n.events = ["Ansturm!"];
  n.motto = "Reim-Tag";
  n.words = 88;
  return n;
};

describe("Bruno's quiz", () => {
  it("every question has exactly one right answer among different ones", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 400; seed++) {
      const qs = questions(day(), world(seed));
      expect(qs).toHaveLength(QUIZ.questions);
      expect(new Set(qs.map((q) => q.text)).size).toBe(qs.length);
      for (const q of qs) {
        expect(new Set(q.options).size, q.text).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.text).not.toMatch(/\{|undefined/);
        const right = q.options[q.right];
        const is = (id: keyof typeof QUESTIONS, c = "", s = "") => q.text === QUESTIONS[id].de.replace("{c}", c).replace("{s}", s);
        seen.add(Object.entries(QUESTIONS).find(([, x]) => q.text.startsWith(x.de.split("{")[0]))![0]);
        if (is("first")) expect(right).toBe("Gustav");
        if (is("who", "Gustav")) expect(right).toBe("Leon");
        if (is("who", "Lotte")) expect(right).toBe("Mia");
        expect(is("who", "Kiki"), "Kiki spoke to both of them").toBe(false);
        if (is("bought", "Gustav")) expect(right).toBe("Toaster");
        if (is("paid", "Gustav")) expect(right).toBe("220");
        if (is("hungup")) expect(right).toBe("Lotte");
        if (is("said", "", "Ihre Socken sind leider abgelaufen.")) expect(right).toBe("Mia");
        if (is("heard", "", "Ihre Socken sind leider abgelaufen.")) expect(right).toBe("Lotte");
        if (is("calls")) expect(right).toBe("4");
        if (is("event")) expect(right).toBe("Ansturm!");
        if (is("motto")) expect(right).toBe("Reim-Tag");
        if (is("file", "Gustav")) expect(right).toBe("Gustav mag Tee.");
        if (is("words")) expect(right).toBe("88");
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(QUESTIONS).sort());
  });

  it("alone, nobody is asked who it was; and after an empty day there is no quiz", () => {
    for (let seed = 1; seed < 100; seed++) for (const q of questions(day(), world(seed, ["Leon"]))) expect(q.text).not.toMatch(/^Wer hat (mit|das)/);
    expect(questions(new ShiftNotes(), world(3))).toEqual([]);
  });

  it("everybody has one answer, the truth comes afterwards", () => {
    const quiz = new Quiz([{ text: "?", options: ["a", "b"], right: 1 }, { text: "!", options: ["c", "d"], right: 0 }], 25, 0);
    expect(quiz.answer("leon", 1)).toBe(true);
    expect(quiz.answer("leon", 0)).toBe(false);
    for (const bad of [2, -1, 0.5, "1", null]) expect(quiz.answer("mia", bad)).toBe(false);
    expect(quiz.tick(1000, ["leon", "mia"])).toBe(false);
    expect(quiz.view()).toMatchObject({ right: -1, picks: {}, done: ["leon"] });
    expect(quiz.answer("mia", 0)).toBe(true);
    expect(quiz.tick(1500, ["leon", "mia"])).toBe(true);
    expect(quiz.view()).toMatchObject({ right: 1, picks: { leon: 1, mia: 0 }, scores: { leon: 1 } });
    expect(quiz.answer("mia", 1)).toBe(false);
    quiz.tick(1500 + QUIZ.reveal * 1000, ["leon", "mia"]);
    expect(quiz.view()).toMatchObject({ n: 1, right: -1, picks: {}, done: [] });
    quiz.tick(60_000, ["leon", "mia"]); // too slow, both of them
    quiz.tick(90_000, ["leon", "mia"]);
    expect(quiz.view()).toMatchObject({ over: true, prize: 25, scores: { leon: 1 } });
  });

  it("runs in the report, pays into the wallet once, and is gone the next day", async () => {
    let t = 1_000_000;
    let last: RoomState | null = null;
    const random = rng(9);
    const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, evenings: false, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
    const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inner = eng as unknown as Record<string, any>;
    const go = async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); };
    await go({ t: "start" });
    for (const who of ids) {
      inner.queue = [];
      inner.spawnCaller();
      const callId = inner.queue[0].id;
      await go({ t: "answer", callId }, who);
      await go({ t: "scheme", callId, schemeId: "toaster" }, who);
      t += 3000;
      await go({ t: "say", callId, text: `Guten Tag, hier ist ${who === ids[0] ? "Leon" : "Mia"} von Bros Inc.` }, who);
    }
    await go({ t: "endDay" });
    expect(last!.quizReady).toBe(true);
    await go({ t: "quiz", do: "start" }, ids[1]); // not the host
    expect(last!.quiz).toBeNull();
    const wallet = last!.wallet;
    await go({ t: "quiz", do: "start" });
    expect(JSON.stringify(last!.quiz)).not.toContain('"right":0'); // the answer isn't in the network traffic
    expect(last!.quiz!.right).toBe(-1);
    for (let i = 0; i < last!.quiz!.of; i++) {
      for (const who of ids) await go({ t: "quiz", do: "answer", option: inner.asked[i].right }, who);
      expect(last!.quiz!.right).toBe(inner.asked[i].right);
      t += QUIZ.reveal * 1000 + 100;
      eng.tick();
      eng.flush();
    }
    expect(last!.quiz).toMatchObject({ over: true });
    expect(last!.quiz!.prize).toBeGreaterThan(0);
    expect(last!.wallet).toBe(wallet + last!.quiz!.prize);
    await go({ t: "quiz", do: "start" }); // only once
    expect(last!.quiz!.over).toBe(true);
    await go({ t: "nextDay" });
    expect(last!).toMatchObject({ phase: "day", quiz: null, quizReady: false });
  });
});
