import { describe, expect, it } from "vitest";
import { DUO, DUO_LINES, PAUL_LINES, RULES, duoLine, pack, type DuoRole, type RoomState } from "../../shared/src";
import { SmartBrain, voiceOf } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names: string[], random = 0.5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let roll = random;
  const eng = new GameEngine("K7QX2", {
    now: () => t,
    random: () => roll,
    brain: new SmartBrain({ random: () => 0.5 }),
    daySecondsOverride: 600,
    happenings: false,
    season: () => null,
    firstCallers: ["gustav"],
    send: () => {},
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const ids = names.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  const g = {
    eng,
    ids,
    state: () => last!,
    call: () => last!.calls[0],
    inner: eng as unknown as Record<string, any>,
    luck: (x: number) => (roll = x),
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } },
    say: async (id: string, text: string) => {
      t += 2000;
      await eng.handle(id, { t: "say", callId: last!.calls[0].id, text });
      return last!.calls[0].messages.filter((m) => m.from === "player").at(-1)!;
    },
    async begin() {
      await eng.handle(ids[0], { t: "start" });
      const callId = last!.queue[0].id;
      await eng.handle(ids[0], { t: "answer", callId });
      await eng.handle(ids[0], { t: "scheme", callId, schemeId: "toaster" });
      return callId;
    },
  };
  return g;
}

describe("two on one call", () => {
  it("a free colleague joins in a role, both can talk, and both are busy", async () => {
    const g = room(["Leon", "Mia", "Jonas"]);
    const [a, b, c] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(b, { t: "duo", callId, role: "boss" as never });
    expect(g.call().duo).toBeNull();
    await g.eng.handle(b, { t: "duo", callId, role: "strict" });
    expect(g.call().duo).toMatchObject({ id: b, role: "strict", harmony: 0 });
    await g.eng.handle(c, { t: "duo", callId, role: "kind" }); // full
    expect(g.call().duo!.id).toBe(b);
    await g.eng.handle(b, { t: "hack", callId }); // busy now
    expect(g.state().hacks).toEqual([]);
    expect((await g.say(a, "Guten Tag, hier ist Leon von Bros Inc.")).playerId).toBe(a);
    expect((await g.say(b, "Unsere Messung zeigt: 99 Prozent Fieber im Toaster, garantiert!")).playerId).toBe(b);
    await g.say(c, "Ich will auch!");
    expect(g.call().messages.some((m) => m.playerId === c)).toBe(false);
  });

  it("taking turns and staying in the role brings trust and harmony; talking twice in a row doesn't", async () => {
    const g = room(["Leon", "Mia"]);
    const [a, b] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(b, { t: "duo", callId, role: "strict" });
    const first = await g.say(a, "Ich verstehe Sie, lassen Sie sich Zeit.");
    expect(first.notes!.join()).toContain("passt zur Rolle");
    expect(first.notes!.join()).not.toContain("im Wechsel");
    const second = await g.say(b, "Das ist offiziell geprüft, garantiert.");
    expect(second.notes!.join()).toContain("im Wechsel");
    expect(g.call().duo!.harmony).toBe(1);
    const third = await g.say(b, "Ganz in Ruhe, das ist ja nett.");
    expect(third.notes!.join()).not.toMatch(/im Wechsel|passt zur Rolle/);
    expect(g.call().duo!.harmony).toBe(1);
  });

  it("two different prices sound fishy", async () => {
    const g = room(["Leon", "Mia"]);
    const [a, b] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(b, { t: "duo", callId, role: "strict" });
    g.inner.calls[0].duo.harmony = 4;
    await g.say(a, "Das kostet 200 Bro-Bucks.");
    const clash = await g.say(b, "Das kostet 300 Bro-Bucks!");
    expect(clash.notes![0]).toContain("200 oder 300");
    expect(g.call().duo!.harmony).toBe(0);
    const same = await g.say(a, "Genau, das kostet 300 Bro-Bucks.");
    expect(same.notes!.join()).not.toContain("widerspricht");
  });

  it("the deal pays more with harmony, and the two share", async () => {
    const pay = async (harmony: number, duo: boolean) => {
      const g = room(["Leon", "Mia"]);
      const [a, b] = g.ids;
      const callId = await g.begin();
      if (duo) await g.eng.handle(b, { t: "duo", callId, role: "strict" });
      const c = g.inner.calls[0];
      if (duo) c.duo.harmony = harmony;
      Object.assign(c.mind.done, { who: true, what: true, proof: true, price: true });
      c.mind.agreed = c.mind.price = 200;
      c.trust = 95;
      await g.say(a, "Abgemacht? Dann überweisen Sie bitte.");
      expect(g.call().outcome).toBe("paid");
      return { g, amount: g.call().amount!, stats: g.state().players.map((p) => p.stats), a, b };
    };
    const alone = await pay(0, false);
    const both = await pay(DUO.harmony, true);
    expect(both.amount / alone.amount).toBeCloseTo(1 + DUO.harmony * DUO.payEach, 1);
    expect(both.stats[0].bucks + both.stats[1].bucks).toBe(both.amount);
    expect(Math.abs(both.stats[0].bucks - both.stats[1].bucks)).toBeLessThanOrEqual(1);
    expect(both.stats.map((s) => [s.calls, s.wins])).toEqual([[1, 1], [1, 1]]);
    expect(alone.stats.map((s) => s.wins)).toEqual([1, 0]);
    expect(both.g.inner.players.get(both.b).callId).toBeNull(); // free again
  });

  it("hanging up: the second one only leaves, the first one ends it; if the first one is gone, the second one goes on", async () => {
    const g = room(["Leon", "Mia"]);
    const [a, b] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(b, { t: "duo", callId, role: "kind" });
    await g.eng.handle(b, { t: "hangup", callId });
    expect(g.call()).toMatchObject({ ended: false, duo: null, playerId: a });
    await g.eng.handle(b, { t: "duo", callId, role: "kind" });
    await g.eng.handle(a, { t: "transfer", callId, role: "comfort" }); // not both at once
    expect(g.call().offer).toBeNull();
    g.eng.disconnect(a);
    g.advance(2);
    expect(g.call().playerId).toBe(a); // maybe only a reload
    g.advance(4);
    expect(g.call()).toMatchObject({ ended: false, duo: null, playerId: b });
    expect((await g.say(b, "Hallo, hier ist Mia von Bros Inc.")).playerId).toBe(b);
    g.eng.join({ name: "Leon", color: "", hair: "", token: g.inner.players.get(a).token });
    await g.eng.handle(a, { t: "duo", callId, role: "strict" });
    await g.eng.handle(b, { t: "hangup", callId });
    expect(g.call().ended).toBe(true);
    expect([a, b].map((x) => g.inner.players.get(x).callId)).toEqual([null, null]);
  });

  it("the second one loses the line: the call goes on", async () => {
    const g = room(["Leon", "Mia"]);
    const [, b] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(b, { t: "duo", callId, role: "kind" });
    g.eng.disconnect(b);
    g.advance(RULES.callGrace + 1);
    expect(g.call()).toMatchObject({ ended: false, duo: null });
  });
});

describe("Paul on the phone", () => {
  it("alone: he plays the other role, butts in after your sentences, and doesn't hack meanwhile", async () => {
    const g = room(["Leon"]);
    const [a] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(a, { t: "duo", callId, role: "strict" });
    expect(g.call().duo).toMatchObject({ id: "paul", role: "kind" });
    await g.say(a, "Guten Tag, hier ist Leon von Bros Inc.");
    const before = g.call();
    g.advance(DUO.paulSeconds + 1);
    const paul = g.call().messages.at(-1)!;
    expect(paul.playerId).toBe("paul");
    expect(PAUL_LINES.de.kind).toContain(paul.text);
    expect(g.call().trust).toBe(before.trust + DUO.turn);
    expect(g.call().turns).toBe(before.turns); // no patience lost
    g.advance(30);
    expect(g.call().messages.filter((m) => m.playerId === "paul")).toHaveLength(1); // only after you have said something
    expect(g.call().intel).toEqual([]);
    expect(g.state().intern).toContain("Telefoniert");
    const mine = await g.say(a, "Das ist offiziell geprüft, garantiert.");
    expect(mine.notes!.join()).toContain("im Wechsel");
    expect(g.call().duo!.harmony).toBe(2);
  });

  it("sometimes it goes wrong; he can be sent away, and he leaves when a friend comes", async () => {
    const g = room(["Leon"], 0.1);
    const [a] = g.ids;
    const callId = await g.begin();
    await g.eng.handle(a, { t: "duo", callId, role: "kind" });
    await g.say(a, "Guten Tag, hier ist Leon von Bros Inc.");
    const { trust } = g.call();
    g.advance(DUO.paulSeconds + 1);
    expect(PAUL_LINES.de.oops).toContain(g.call().messages.at(-1)!.text);
    expect(g.call().trust).toBe(trust - DUO.paulLoss);
    await g.eng.handle(a, { t: "duo", callId, role: "" });
    expect(g.call().duo).toBeNull();
    await g.eng.handle(a, { t: "duo", callId, role: "kind" });
    expect(g.call().duo!.id).toBe("paul");
    g.eng.join({ name: "Mia", color: "", hair: "" });
    g.advance(1);
    expect(g.call().duo).toBeNull();
    await g.eng.handle(a, { t: "duo", callId, role: "kind" }); // not with yourself
    expect(g.call().duo).toBeNull();
  });
});

describe("the sentences for the roles", () => {
  it("fit their role for every caller, in both languages", async () => {
    for (const lang of ["de", "en"] as const)
      for (const role of ["kind", "strict"] as DuoRole[])
        for (const du of [false, true])
          for (let n = 0; n < 4; n++) {
            const g = room(["Leon", "Mia"]);
            await g.eng.handle(g.ids[0], { t: "settings", lang });
            g.inner.io.firstCallers = [du ? "kiki" : "gustav"];
            const callId = await g.begin();
            expect(voiceOf(g.call().personaId).du).toBe(du);
            await g.eng.handle(g.ids[1], { t: "duo", callId, role });
            const text = duoLine(lang, role, du, n).replace("{things}", pack(lang).scheme("toaster")!.things).replace(/\{name\}/g, "Leon");
            expect(text).not.toMatch(/[{}]/);
            const said = await g.say(g.ids[1], text);
            expect(said.notes!.join(), `${lang} ${role} ${text}`).toMatch(/passt zur Rolle|fits the role/);
            expect(said.notes!.filter((x) => x.startsWith("−") && /verdächtig|unhöflich|suspicious|rude|Daten/.test(x)), text).toEqual([]);
          }
    expect(DUO_LINES.de.kind.du).toHaveLength(DUO_LINES.de.kind.sie.length);
  });
});
