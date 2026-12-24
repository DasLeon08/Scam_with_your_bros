import { describe, expect, it } from "vitest";
import { INGREDIENTS, PAUL_WRITES, POST, POST_STEPS, usesIngredient, type PostView, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import type { StatEvent } from "../../server/src/stats";

const settle = () => new Promise((r) => setTimeout(r, 5));
const GOOD = ["Guten Tag, hier ist Leon von Bros Inc., Abteilung Notfälle.", "Leider ist etwas Schlimmes passiert, es ist ganz traurig.", "Das ist offiziell geprüft, laut Studie sind 87 Prozent betroffen.", "Das kostet nur 200 Bro-Bucks, und der Applaus ist gratis.", "Also abgemacht, machen wir das so?"];

function room(players: string[]) {
  let t = 1_000_000;
  let seed = 9;
  let last: RoomState | null = null;
  const stats: StatEvent[] = [];
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), season: () => null, stat: (e) => stats.push(e), send: () => {}, broadcast: (msg) => void (msg.t === "state" && (last = msg.state)) });
  const ids = players.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  const g = {
    eng, ids, stats, state: () => last!, v: (): PostView => last!.post!,
    async advance(s: number) { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); await settle(); } eng.flush(); },
    async start() { await eng.handle(ids[0], { t: "settings", mode: "post" }); await eng.handle(ids[0], { t: "start" }); return g; },
    async write(text: (id: string, step: number) => string) {
      const step = g.v().step;
      for (const id of ids) await eng.handle(id, { t: "post", do: "write", text: text(id, step) });
      await settle();
      eng.flush();
    },
  };
  return g;
}

describe("pass it on", () => {
  it("everybody writes on another sheet every time and only sees the sentence before", async () => {
    const g = await room(["Leon", "Mia", "Sam"]).start();
    expect(g.v().sheets).toBe(3);
    for (let step = 0; step < 5; step++) {
      expect(g.v()).toMatchObject({ stage: "write", step });
      const desks = g.v().desks;
      expect(desks).toHaveLength(3);
      for (const d of desks) {
        expect(!!d.last).toBe(step > 0);
        expect(!!d.schemeId).toBe(step < 2); // later nobody knows any more what it was about
        if (step > 0) expect(d.last.startsWith(g.state().players.find((p) => p.id === d.playerId)!.name)).toBe(false); // never your own
      }
      expect(g.v().stories).toEqual([]);
      await g.write((id, s) => `${g.state().players.find((p) => p.id === id)!.name} sagt: ${GOOD[s]}`);
    }
    expect(g.v().stage).toBe("read");
    // the first story, sentence by sentence
    expect(g.v().stories).toHaveLength(1);
    expect(g.v().stories[0].lines).toHaveLength(1);
    expect(g.v().stories[0].lines[0]).toMatchObject({ reply: "", delta: null });
    while (g.v().stage === "read") await g.eng.handle(g.ids[0], { t: "post", do: "next" });
    expect(g.v().stage).toBe("heart");
    const story = g.v().stories[0];
    expect(story.lines).toHaveLength(5);
    expect(new Set(story.lines.map((l) => l.playerId)).size).toBe(3);
    expect(story.lines.every((l, i) => i === 0 || l.playerId !== story.lines[i - 1].playerId)).toBe(true);
  });

  it("hearts: one each, not for your own sentence; the statistics have no texts", async () => {
    const g = await room(["Leon", "Mia"]).start();
    for (let i = 0; i < 5; i++) await g.write((_, s) => GOOD[s]);
    while (g.v().stage === "read") await g.eng.handle(g.ids[0], { t: "post", do: "next" });
    const lines = g.v().stories[0].lines;
    const own = lines.findIndex((l) => l.playerId === g.ids[0]);
    const other = lines.findIndex((l) => l.playerId === g.ids[1]);
    await g.eng.handle(g.ids[0], { t: "post", do: "heart", line: own });
    expect(g.v().stories[0].lines[own].hearts).toEqual([]);
    await g.eng.handle(g.ids[0], { t: "post", do: "heart", line: other });
    expect(g.v().stories[0].lines[other].hearts).toEqual([g.ids[0]]);
    await g.eng.handle(g.ids[0], { t: "post", do: "heart", line: 99 });
    await g.eng.handle(g.ids[0], { t: "post", do: "heart", line: other }); // taken back
    expect(g.v().stories[0].lines[other].hearts).toEqual([]);
    for (let i = 0; g.v().stage !== "end" && i < 60; i++) await g.eng.handle(g.ids[0], { t: "post", do: "next" });
    expect(g.v().stories).toHaveLength(2);
    expect(g.v().stories.every((s) => s.done && s.lines.length === 5)).toBe(true);
    const stat = g.stats.find((e) => e.e === "post")!;
    expect(stat).toMatchObject({ stories: 2, players: 2 });
    expect(JSON.stringify(g.stats)).not.toMatch(/Leon|Guten Tag/);
    await g.eng.handle(g.ids[0], { t: "post", do: "again" });
    expect(g.v()).toMatchObject({ stage: "write", step: 0 });
  });

  it("alone, Paul writes, too; whoever is too slow gets a sentence from him", async () => {
    const g = await room(["Nora"]).start();
    expect(g.v().sheets).toBe(2);
    expect(g.v().desks).toHaveLength(1);
    await g.write((_, s) => GOOD[s]);
    expect(PAUL_WRITES.who.de).toContain(g.v().desks[0].last);
    await g.advance(POST.write + 1); // asleep
    expect(g.v().step).toBe(2);
    for (let i = 0; i < 3; i++) await g.write((_, s) => GOOD[s]);
    await g.advance(200); // reads itself, votes itself, and ends
    expect(g.v().stage).toBe("end");
    const by = g.v().stories.flatMap((s) => s.lines.map((l) => l.playerId));
    expect(by.filter((x) => x === "paul")).toHaveLength(6);
    expect(by.filter((x) => x === g.ids[0])).toHaveLength(4);
  });

  it("a good story gets paid, links are cut out, the ingredient counts", async () => {
    let paid = 0;
    for (let n = 0; n < 6; n++) {
      const g = await room(["Leon", "Mia"].slice(0, 1 + (n % 2))).start();
      for (let i = 0; i < 5; i++) {
        const x = INGREDIENTS[g.v().desks[0].ingredient].de;
        const scheme = g.state().post!.desks[0].schemeId;
        expect(scheme === "").toBe(i >= 2);
        await g.write((_, s) => (s === 0 ? `${GOOD[0]} Mein ${x} grüsst.` : GOOD[s]));
      }
      for (let i = 0; g.v().stage !== "end" && i < 80; i++) await g.eng.handle(g.ids[0], { t: "post", do: "next" });
      paid += g.v().stories.filter((s) => s.paid > 0).length;
      expect(g.v().stories.flatMap((s) => s.lines).some((l) => l.ingredient >= 0)).toBe(true);
    }
    expect(paid).toBeGreaterThan(2);
    const g = await room(["Leon"]).start();
    await g.write(() => "Besuch uns auf gratis-geld.com!");
    for (let i = 0; i < 4; i++) await g.write((_, s) => GOOD[s]);
    for (let i = 0; g.v().stage !== "end" && i < 80; i++) await g.eng.handle(g.ids[0], { t: "post", do: "next" });
    expect(JSON.stringify(g.v().stories)).not.toContain("gratis-geld.com");
  });

  it("the texts are complete, and ingredients are found in plurals and compounds", () => {
    expect(POST_STEPS.map((s) => s.id)).toEqual(["who", "what", "proof", "price", "deal"]);
    for (const s of POST_STEPS) for (const lang of ["de", "en"] as const) expect(PAUL_WRITES[s.id][lang].length, s.id).toBe(PAUL_WRITES[s.id].de.length);
    const gurke = INGREDIENTS.find((x) => x.de === "Gurke")!;
    expect(usesIngredient("Ein Gurkensalat bitte", gurke, "de")).toBe(true);
    expect(usesIngredient("Zwei Gurken", gurke, "de")).toBe(true);
    expect(usesIngredient("Ein Salat", gurke, "de")).toBe(false);
    expect(usesIngredient("Meine Zähne", INGREDIENTS.find((x) => x.de === "Zahn")!, "de")).toBe(true);
    expect(new Set(INGREDIENTS.map((x) => x.emoji)).size).toBe(INGREDIENTS.length);
  });
});
