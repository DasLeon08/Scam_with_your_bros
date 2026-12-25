import { describe, expect, it } from "vitest";
import { FINALE, pack, type Lang, type Persona, type RoomState } from "../../shared/src";
import { SmartBrain, createMind, viewOf, voiceOf } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(client?: string, lang: Lang = "de", seed = 7) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const eng = new GameEngine("K7QX2", {
    now: () => t,
    random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    brain: new SmartBrain({ random: () => 0.6 }),
    daySecondsOverride: 600,
    happenings: false,
    season: () => null,
    bigClient: client,
    send: () => {},
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const id = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap", lang })!.id;
  return { eng, id, state: () => last!, skip: (ms: number) => (t += ms), tick: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } } };
}
type Room = ReturnType<typeof room>;

async function toFinale(r: Room) {
  await r.eng.handle(r.id, { t: "start" });
  for (let d = 1; d <= 5; d++) {
    await r.eng.handle(r.id, { t: "endDay" });
    if (d === 5) for (const x of (r.eng as unknown as { history: { stars: number }[] }).history) x.stars = 3;
    await r.eng.handle(r.id, { t: "nextDay" });
  }
}
/** Says what the game suggests: one of the sentences that fit the client's mood. */
async function play(r: Room, lang: Lang) {
  const w = pack(lang);
  const sums: string[] = [];
  for (let i = 0; i < 40 && !r.state().calls[0].ended; i++) {
    const c = r.state().calls[0];
    const tips = voiceOf(`${c.personaId}-${r.state().finale!.mood.id}`, lang).proofTips.map((x) => x.replace(/\{things\}/g, w.scheme(c.schemeId!)!.things));
    const text = c.suggest.find((x) => tips.includes(x)) ?? c.suggest.find((x) => x.includes("2000")) ?? c.suggest[0];
    r.skip(2000);
    await r.eng.handle(r.id, { t: "say", callId: c.id, text });
    sums.push(text);
  }
  return sums;
}

describe("the big clients", () => {
  const ids = pack("de").clients.map((c) => c.id);

  it("are four, and each one is complete in both languages", () => {
    expect(ids).toHaveLength(6);
    for (const lang of ["de", "en"] as const) {
      const w = pack(lang);
      expect(w.clients.map((c) => c.id)).toEqual(ids);
      for (const c of w.clients) {
        const b = c.big!;
        expect(b.moods).toHaveLength(FINALE.moods);
        expect(w.scheme(b.scheme)!.amount).toBe(2000);
        expect(c.intel.length).toBe(5);
        for (const x of [b.boss, b.won, b.lost, b.swing, b.trick.hint, b.trick.note, ...b.moods.flatMap((m) => [m.label, m.hint, ...m.enter])]) expect(x, `${lang} ${c.id}`).toBeTruthy();
        // what the hint says is what the team is offered: every mood has its own sentences
        const tips = b.moods.map((m) => voiceOf(`${c.id}-${m.id}`, lang).proofTips.join());
        expect(new Set(tips).size).toBe(3);
      }
    }
  });

  for (const lang of ["de", "en"] as const)
    for (const client of ids)
      it(`${client} (${lang}) can be won over alone, and says goodbye in style`, async () => {
        const r = room(client, lang);
        await toFinale(r);
        const w = pack(lang);
        const c = w.persona(client)!;
        expect(r.state().calls[0].name).toBe(c.name);
        expect(r.state().bossLine).toBe(c.big!.boss);
        await play(r, lang);
        const call = r.state().calls[0];
        expect(call.outcome, call.messages.slice(-4).map((m) => m.text).join(" | ")).toBe("paid");
        expect(call.messages.filter((m) => m.text.includes(c.big!.swing))).toHaveLength(2);
        expect(call.messages.map((m) => m.text).join(" ")).not.toMatch(/undefined|[{}]/);
        r.tick(8);
        expect(r.state().ending).toMatchObject({ won: true, line: c.big!.won, client: { name: c.name } });
      });

  it("every sentence that is offered as proof counts in its mood", () => {
    for (const lang of ["de", "en"] as const)
      for (const c of pack(lang).clients)
        for (const m of c.big!.moods) {
          const sc = pack(lang).scheme(c.big!.scheme)!;
          for (const tip of voiceOf(`${c.id}-${m.id}`, lang).proofTips) {
            const mind = createMind(0.4);
            mind.voiceId = `${c.id}-${m.id}`;
            mind.needed = 6;
            mind.done.who = mind.done.what = true;
            const r = new SmartBrain({ random: () => 0.5 }).respondSync({ persona: c, scheme: sc, trust: 50, turn: 3, history: [], message: tip.replace(/\{things\}/g, sc.things), intelHit: null, mind, playerName: "Leon" });
            expect(mind.proof, `${lang} ${c.id} ${m.id}: ${tip} → ${r.notes}`).toBeGreaterThan(0);
            expect(r.delta, `${lang} ${c.id} ${m.id}: ${tip} → ${r.notes}`).toBeGreaterThan(0);
            expect(r.notes.filter((n) => n.startsWith("−")), tip).toEqual([]);
          }
        }
  });

  it("each one has a trick that pleases them, and nobody else's works", async () => {
    const said: Record<string, string> = { arie: "La la la, einen Moment bitte!", blubb: "Blubb! Einen Moment bitte!", regina: "Einen Moment bitte, Eure Majestät!", prudentia: "Psst, einen Moment bitte!", ulf: "Juhu! Einen Moment bitte!" };
    for (const client of Object.keys(said))
      for (const [whose, text] of Object.entries(said)) {
        const r = room(client);
        await toFinale(r);
        await r.eng.handle(r.id, { t: "say", callId: r.state().calls[0].id, text });
        const notes = r.state().calls[0].messages.find((m) => m.from === "player")!.notes!.join();
        const note = pack("de").persona(client)!.big!.trick.note;
        expect(notes.includes(note), `${client}: ${text} → ${notes}`).toBe(whose === client);
      }
  });

  it("somebody else calls every time; after a lost finale it's the same one again", async () => {
    const seen: string[] = [];
    const r = room();
    for (let game = 0; game < 6; game++) {
      await toFinale(r);
      const id = r.state().calls[0].personaId;
      seen.push(id);
      r.tick(FINALE.seconds + 8); // nobody says anything
      expect(r.state().ending!.won).toBe(false);
      await r.eng.handle(r.id, { t: "after", what: "retry" });
      expect(r.state().calls[0].personaId).toBe(id);
      r.tick(FINALE.seconds + 8);
      await r.eng.handle(r.id, { t: "after", what: "new" });
    }
    expect(new Set(seen)).toEqual(new Set(ids));
  });
});

describe("the new callers", () => {
  const fresh = ["vesper", "blechbert", "buh", "kompass", "yeti"];
  it("their proof sentences count, in both languages", () => {
    for (const lang of ["de", "en"] as const)
      for (const id of fresh) {
        const p = pack(lang).persona(id) as Persona;
        for (const sc of pack(lang).schemes.slice(0, 4))
          for (const tip of voiceOf(id, lang).proofTips) {
            const mind = createMind(0.4);
            mind.done.who = mind.done.what = true;
            const r = new SmartBrain({ random: () => 0.5 }).respondSync({ persona: p, scheme: sc, trust: 50, turn: 3, history: [], message: tip.replace(/\{things\}/g, sc.things), intelHit: null, mind, playerName: "Leon" });
            expect(mind.proof, `${lang} ${id}: ${tip} → ${r.notes}`).toBeGreaterThan(0);
            expect(r.notes.filter((n) => n.startsWith("−")), `${lang} ${id}: ${tip}`).toEqual([]);
          }
      }
  });

  it("can be sold every scheme with the suggested sentences, most of the time", () => {
    for (const lang of ["de", "en"] as const)
      for (const id of fresh) {
        const p = pack(lang).persona(id) as Persona;
        let paid = 0;
        const all = pack(lang).schemes;
        for (const [k, sc] of all.entries()) {
          let seed = k + 3;
          const brain = new SmartBrain({ random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647) });
          const mind = createMind(0.3);
          let trust = Math.max(5, p.startTrust + (p.schemeAffinity[sc.id] ?? 0));
          for (let turn = 1; turn <= p.patience; turn++) {
            const tips = voiceOf(id, lang).proofTips.map((x) => x.replace(/\{things\}/g, sc.things));
            const v = viewOf(mind, p, sc, "Leon");
            const message = v.suggest.find((x) => tips.includes(x)) ?? v.suggest.find((x) => x.includes(String(sc.amount))) ?? v.suggest[0];
            const r = brain.respondSync({ persona: p, scheme: sc, trust, turn, history: [], message, intelHit: null, mind, playerName: "Leon" });
            expect(r.reply, `${lang} ${id}`).not.toMatch(/undefined|[{}]/);
            trust = Math.max(0, Math.min(100, trust + r.delta));
            if (r.pays) { paid++; break; }
            if (r.hangUp || trust <= 0) break;
          }
        }
        expect(paid, `${lang} ${id} buys ${paid} of ${all.length}`).toBeGreaterThanOrEqual(all.length - 2);
      }
  });
});
