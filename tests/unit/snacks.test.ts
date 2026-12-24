import { describe, expect, it } from "vitest";
import { SNACK, SNACKS, snackOf, type RoomState, type SnackId } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

async function call(delta = 4) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const heard: string[] = [];
  const random = () => 0.5;
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, firstCallers: ["gustav"], send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const a = eng.join({ name: "Leon", color: "", hair: "" })!.id;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object) => { await eng.handle(a, msg as never); eng.flush(); };
  await go({ t: "start" });
  inner.motto = null;
  inner.owned = ["snacks"];
  inner.bucks = 100;
  await go({ t: "answer", callId: last!.queue[0].id });
  await go({ t: "scheme", callId: last!.calls[0].id, schemeId: "toaster" });
  inner.io.brain = { respond: async (x: { message: string }) => (heard.push(x.message), { reply: "Aha.", delta, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
  return { inner, go, heard, state: () => last!, mine: () => last!.calls[0].messages.filter((m) => m.from === "player").at(-1)!, say: async (text = "Ihr Toaster hat einen Virus.") => { t += 3000; await go({ t: "say", callId: last!.calls[0].id, text }); } };
}

describe("the snack machine", () => {
  it("every snack is complete, does what it says, and can be heard", () => {
    expect(new Set(SNACKS.map((x) => x.id)).size).toBe(6);
    for (const x of SNACKS) for (const lang of ["de", "en"] as const) {
      if (x.trust) expect(x.effect[lang], x.id).toContain(`+${x.trust}`);
      if (x.seconds) expect(x.effect[lang], x.id).toContain(String(Math.abs(x.seconds)));
      expect(x.effect[lang] + x.name[lang]).not.toMatch(/ß/);
      const text = lang === "de" ? "Guten Tag, Ihr Toaster hat leider einen Virus." : "Good day, your toaster has a terrible virus.";
      expect(x.say(text, () => 0.5), x.id).not.toBe(text);
      for (const odd of ["", "🦆", "...", "a", "12 34", "x".repeat(200)]) expect(typeof x.say(odd, () => 0.99)).toBe("string");
    }
    expect(snackOf("twister")!.say("Der Toaster hat Virus", () => 0)).toBe("Der Voaster hat Tirus");
    expect(snackOf("chili")!.say("Hallo.", () => 0)).toBe("HALLO!!! 🔥");
  });

  it("the caller understands the sentence, everybody reads what came out", async () => {
    // a sentence that lands gives a little more time anyway
    const plain = await call();
    const started = plain.state().calls[0].endsAt;
    const times: number[] = [];
    for (let i = 0; i <= SNACK.lasts; i++) { await plain.say(); times.push(plain.state().calls[0].endsAt - started); }
    for (const id of SNACKS.map((x) => x.id)) {
      const g = await call();
      await g.go({ t: "snack", id });
      expect(g.state().bucks).toBe(100 - SNACK.price);
      expect(g.state().players[0].snack).toEqual({ id, left: SNACK.lasts });
      const x = snackOf(id)!;
      const before = g.state().calls[0];
      await g.say();
      expect(g.heard).toEqual(["Ihr Toaster hat einen Virus."]);
      expect(g.mine().text).not.toBe("Ihr Toaster hat einen Virus.");
      expect(g.mine().delta, id).toBe(4 + x.trust);
      expect(g.state().calls[0].endsAt - before.endsAt).toBe(x.seconds * 1000 + times[0]);
      for (let i = 1; i < SNACK.lasts; i++) await g.say();
      expect(g.state().players[0].snack).toBeNull();
      await g.say();
      expect(g.mine()).toMatchObject({ text: "Ihr Toaster hat einen Virus.", delta: 4 });
      expect(g.state().calls[0].endsAt - before.endsAt).toBe(x.seconds * 1000 + times.at(-1)!); // only once
    }
  });

  it("the ice-cold gum softens what goes down badly", async () => {
    const g = await call(-9);
    await g.go({ t: "snack", id: "mint" });
    await g.say();
    expect(g.mine().delta).toBe(-3);
  });

  it("one at a time, two a day, and only with a machine and some money", async () => {
    const g = await call();
    const eat = (id: unknown) => g.go({ t: "snack", id });
    for (const bad of ["pizza", null, "constructor"]) await eat(bad);
    g.inner.owned = [];
    await eat("chili");
    expect(g.state().players[0].snack).toBeNull();
    g.inner.owned = ["snacks"];
    g.inner.bucks = SNACK.price - 1;
    await eat("chili");
    expect(g.state().players[0].snack).toBeNull();
    g.inner.bucks = 500;
    const finish = async () => { for (let i = 0; i < SNACK.lasts; i++) await g.say(); };
    await eat("chili");
    await eat("fizz"); // mouth is full
    expect(g.state().players[0]).toMatchObject({ snack: { id: "chili" as SnackId }, snacksLeft: 1 });
    await finish();
    await eat("fizz");
    await finish();
    await eat("mint");
    expect(g.state().players[0]).toMatchObject({ snack: null, snacksLeft: 0 });
    await g.go({ t: "endDay" });
    await g.go({ t: "nextDay" });
    expect(g.state().players[0].snacksLeft).toBe(SNACK.perShift);
  });
});
