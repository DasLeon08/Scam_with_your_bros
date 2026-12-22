import { describe, expect, it } from "vitest";
import { CURES, STORIES, THINGS, TROUBLES, affinity, customId, endingOf, isCustom, isPerfect, pack, type Persona } from "../../shared/src";
import { SmartBrain, createMind, viewOf, voiceOf } from "../../server/src/brain";

const all = THINGS.flatMap((t) => TROUBLES.flatMap((p) => CURES.map((c) => customId(t.id, p.id, c.id))));

describe("the workshop", () => {
  it("every combination is a complete scheme in both languages", () => {
    expect(all).toHaveLength(640);
    for (const lang of ["de", "en"] as const) {
      const w = pack(lang);
      for (const id of all) {
        const sc = w.scheme(id)!;
        const texts = [sc.title, sc.goal, sc.echo, sc.things, sc.dept, ...sc.pitch, ...sc.keywords];
        expect(texts.every((x) => x && !/undefined|[{}]/.test(x)), `${lang} ${id}`).toBe(true);
        expect(sc.pitch.every((x) => x[0] === x[0].toUpperCase()), sc.pitch.join()).toBe(true);
      }
    }
    expect(pack("de").scheme("x-duck-haunted-ghosts")!.pitch[0]).toBe("In Ihrer Gummiente wohnt ein Geist, und er zahlt keine Miete!");
    expect(pack("de").scheme("x-sofa-haunted-ghosts")!.pitch[0]).toContain("In Ihrem Sofa");
  });

  it("nothing else gets through as a scheme", () => {
    for (const id of ["", "x-", "x-sofa", "x-sofa-offended", "x-sofa-offended-apology-more", "x-sofa-offended-<b>", "toaster", "__proto__"]) expect(isCustom(id), id).toBe(false);
    expect(pack("de").scheme("x-sofa-offended-nothing")).toBeUndefined();
  });

  it("the solution that matches the problem pays more; every problem has exactly one", () => {
    for (const t of TROUBLES) expect(CURES.filter((c) => isPerfect(customId("sofa", t.id, c.id)))).toHaveLength(1);
    const w = pack("de");
    expect(w.scheme("x-sofa-offended-apology")!.amount).toBeGreaterThan(w.scheme("x-sofa-offended-tickle")!.amount);
  });

  it("callers have different tastes, and there is something for everyone", () => {
    const known = new Set([...pack("de").personas.map((p) => p.id)]);
    for (const x of [...THINGS, ...TROUBLES, ...CURES]) for (const id of [...x.fans, ...x.foes]) expect(known.has(id), id).toBe(true);
    for (const p of pack("de").personas.filter((x) => !x.baiter)) {
      const marks = all.map((id) => affinity(p, id));
      expect(Math.max(...marks), p.id).toBeGreaterThanOrEqual(10);
      expect(Math.min(...marks), p.id).toBeLessThanOrEqual(-10);
    }
  });

  it("callers understand invented schemes and can be convinced", () => {
    const play = (p: Persona, id: string, lang: "de" | "en") => {
      const sc = pack(lang).scheme(id)!;
      const brain = new SmartBrain({ random: () => 0.5 });
      const mind = createMind(0.3);
      let trust = Math.max(15, p.startTrust + affinity(p, id));
      for (let turn = 1; turn <= p.patience + 4; turn++) {
        const tips = voiceOf(p.id, lang).proofTips.map((x) => x.replace(/\{things\}/g, sc.things));
        const suggest = viewOf(mind, p, sc, "Leon").suggest;
        const message = suggest.find((x) => tips.includes(x)) ?? suggest.find((x) => x.includes(String(sc.amount))) ?? suggest[0];
        const r = brain.respondSync({ persona: p, scheme: sc, trust, turn, history: [], message, intelHit: null, mind, playerName: "Leon" });
        expect(r.reply).not.toMatch(/undefined|[{}]/);
        trust = Math.min(100, trust + r.delta);
        if (r.pays) return true;
        if (r.hangUp || trust <= 0) return false;
      }
      return false;
    };
    for (const lang of ["de", "en"] as const)
      for (const p of pack(lang).personas.filter((x) => !x.baiter)) {
        const best = [...all].filter(isPerfect).sort((a, b) => affinity(p, b) - affinity(p, a)).slice(0, 6);
        expect(best.filter((id) => play(p, id, lang)).length, `${lang} ${p.id}`).toBeGreaterThanOrEqual(5);
      }
  });
});

describe("the stories", () => {
  it("are told by real callers, and both answers always make sense", () => {
    const ids = new Set(pack("de").personas.filter((p) => !p.baiter && !p.season).map((p) => p.id));
    for (const s of STORIES) {
      expect(s.steps).toHaveLength(3);
      for (const [i, step] of s.steps.entries()) {
        expect(ids.has(step.who), `${s.id} ${step.who}`).toBe(true);
        expect(step.choices.map((c) => c.points).sort()).toEqual([0, 1]);
        for (const c of step.choices) {
          expect(c.text.de.length, c.text.de).toBeLessThanOrEqual(70);
          expect(!!c.news, `${s.id} step ${i}`).toBe(i < 2); // the last step is told in the credits
        }
      }
    }
    expect([0, 1, 2, 3].map(endingOf)).toEqual([0, 1, 1, 2]);
  });
});
