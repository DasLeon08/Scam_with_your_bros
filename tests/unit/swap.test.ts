import { beforeEach, describe, expect, it } from "vitest";
import { QUIRKS, SWAP, type ServerMsg, type SwapCard } from "../../shared/src";
import { SwapGame } from "../../server/src/swap";

function setup(names: string[]) {
  let t = 1_000_000;
  let seed = 11;
  const crew = names.map((name) => ({ id: name.toLowerCase(), name, connected: true }));
  const cards = new Map<string, SwapCard | null>();
  const game = new SwapGame({
    now: () => t,
    random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    lang: () => "de",
    crew: () => crew,
    send: (id, msg: ServerMsg) => void (msg.t === "card" && cards.set(id, msg.card)),
    touch: () => {},
  });
  return {
    game,
    crew,
    cards,
    v: () => game.view(),
    say: (id: string, msg: Record<string, unknown>, host = false) => game.handle(id, msg, host),
    wait: (s: number) => {
      for (let i = 0; i < s; i++) {
        t += 1000;
        game.tick();
      }
    },
    points: (id: string) => game.view().scores.find((x) => x.playerId === id)!.points,
  };
}

describe("role swap", () => {
  let g: ReturnType<typeof setup>;
  beforeEach(() => (g = setup(["Leon", "Mia", "Jonas"])));

  /** Everyone writes, the caller decides by text. */
  const question = (gold: string, silver = "") => {
    const caller = g.v().callerId;
    for (const p of g.crew.filter((x) => x.connected && x.id !== caller)) g.say(p.id, { do: "answer", text: `Satz von ${p.name}` });
    expect(g.v().stage).toBe("judge");
    const slot = (id: string) => (id ? g.v().answers.find((a) => a.text === `Satz von ${g.crew.find((p) => p.id === id)!.name}`)!.id : "");
    g.say(caller, { do: "judge", gold: slot(gold), silver: slot(silver), bad: "", done: true });
    expect(g.v().stage).toBe("reveal");
  };

  it("a whole round: card, three questions, the guess, the points", () => {
    expect(g.v()).toMatchObject({ stage: "card", callerId: "leon", round: 1, rounds: 3, personaId: "" });
    expect(g.cards.get("leon")!.options).toHaveLength(3);
    g.say("mia", { do: "card", index: 1 }); // not the caller
    expect(g.v().stage).toBe("card");
    g.say("leon", { do: "card", index: 1 });
    const card = g.cards.get("leon")!;
    expect(g.v()).toMatchObject({ stage: "write", personaId: card.personaId, question: 1, questions: 3 });
    question("mia", "jonas");
    expect([g.points("mia"), g.points("jonas"), g.points("leon")]).toEqual([3, 1, 0]);
    g.wait(SWAP.seconds.reveal);
    expect(g.v()).toMatchObject({ stage: "write", question: 2 });
    question("jonas");
    g.wait(SWAP.seconds.reveal);
    question("mia");
    g.wait(SWAP.seconds.reveal);
    expect(g.v().stage).toBe("guess");
    expect(g.v().options).toHaveLength(4);
    expect(g.v().options).toContain(card.quirkId);
    g.say("mia", { do: "guess", quirk: card.quirkId });
    g.say("jonas", { do: "guess", quirk: g.v().options.find((x) => x !== card.quirkId) });
    expect(g.v()).toMatchObject({ stage: "score", quirkId: card.quirkId });
    expect([g.points("mia"), g.points("jonas"), g.points("leon")]).toEqual([8, 4, 1]);
    g.wait(SWAP.seconds.score);
    expect(g.v()).toMatchObject({ stage: "card", callerId: "mia", round: 2, rounds: 3 });
  });

  it("nobody sees the card or who wrote what too early", () => {
    g.say("leon", { do: "card", index: 0 });
    const card = g.cards.get("leon")!;
    expect(g.cards.get("mia")).toBeNull();
    const secretWords = [card.quirkId, QUIRKS.find((q) => q.id === card.quirkId)!.card.de];
    const hidden = () => secretWords.every((w) => !JSON.stringify({ ...g.v(), options: [] }).includes(`"${w}"`));
    expect(hidden()).toBe(true);
    g.say("mia", { do: "answer", text: "Geheimer Satz" });
    expect(JSON.stringify(g.v())).not.toContain("Geheimer Satz");
    expect(g.v().ready).toEqual(["mia"]);
    g.say("jonas", { do: "answer", text: "Noch einer" });
    expect(g.v().answers.every((a) => a.playerId === undefined && a.points === undefined)).toBe(true);
    expect(hidden()).toBe(true);
  });

  it("goes on by itself when people are slow, and counts what was chosen so far", () => {
    g.wait(SWAP.seconds.card);
    expect(g.v().stage).toBe("write");
    g.say("mia", { do: "answer", text: "Nur ich" });
    g.wait(SWAP.seconds.write);
    expect(g.v().stage).toBe("judge");
    g.say("leon", { do: "judge", gold: g.v().answers[0].id, silver: "", bad: "", done: false });
    g.wait(SWAP.seconds.judge);
    expect(g.points("mia")).toBe(3);
    // nobody writes anything: the next question comes at once
    g.wait(SWAP.seconds.reveal + SWAP.seconds.write);
    expect(g.v()).toMatchObject({ stage: "write", question: 3 });
  });

  it("refuses nonsense: answers from the caller, double medals, links", () => {
    g.say("leon", { do: "card", index: 7 });
    expect(g.v().stage).toBe("card");
    g.say("leon", { do: "card", index: 0 });
    g.say("leon", { do: "answer", text: "Ich finde mich toll" });
    expect(g.v().ready).toEqual([]);
    g.say("mia", { do: "answer", text: "Schau auf www.example.com vorbei" });
    g.say("jonas", { do: "answer", text: "Hallo" });
    expect(g.v().answers.some((a) => a.text.includes("example"))).toBe(false);
    const [a] = g.v().answers;
    g.say("leon", { do: "judge", gold: a.id, silver: a.id, bad: "", done: true });
    expect(g.v().stage).toBe("judge");
    g.say("mia", { do: "judge", gold: a.id, silver: "", bad: "", done: true });
    expect(g.v().stage).toBe("judge");
  });

  it("a caller who leaves is skipped; the game ends after everyone's turn", () => {
    g.crew[0].connected = false;
    g.wait(13);
    expect(g.v()).toMatchObject({ stage: "card", callerId: "mia" });
    g.crew[1].connected = false;
    g.wait(13);
    expect(g.v().stage).toBe("end"); // one Bro alone can't play
    expect(g.cards.get("mia")).toBeNull();
  });

  it("the host can finish early; the best sentences are in the credits", () => {
    g.say("leon", { do: "card", index: 0 });
    question("jonas");
    g.say("jonas", { do: "stop" }, false);
    expect(g.v().stage).toBe("reveal");
    g.say("leon", { do: "stop" }, true);
    expect(g.v()).toMatchObject({ stage: "end", golds: [{ name: "Jonas", text: "Satz von Jonas", caller: "Leon" }] });
    g.wait(100);
    expect(g.v().stage).toBe("end");
  });
});
