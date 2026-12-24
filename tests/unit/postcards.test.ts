import { describe, expect, it } from "vitest";
import { POSTCARDS, pack, postcardOf } from "../../shared/src";

describe("thank-you post", () => {
  it("everybody in the album writes one, in both languages, and it fits on a card", () => {
    const all = [...pack("de").personas, ...pack("de").pairs, ...pack("de").clients].map((x) => x.id);
    expect(POSTCARDS.map((x) => x.id).sort()).toEqual([...all].sort());
    for (const c of POSTCARDS) for (const lang of ["de", "en"] as const) {
      expect(c.text[lang].length, c.id).toBeGreaterThan(60);
      expect(c.text[lang].length, c.id).toBeLessThan(190);
      expect(c.place[lang].length, c.id).toBeLessThan(36);
      expect(c.text[lang] + c.place[lang]).not.toMatch(/ß/);
      expect(c.text[lang]).not.toMatch(/https?:|www\./);
    }
    for (const lang of ["de", "en"] as const) expect(new Set(POSTCARDS.map((c) => c.place[lang])).size).toBe(POSTCARDS.length);
    expect(postcardOf("nobody")).toBeUndefined();
  });

  it("no two people in the game share a first name (it gets confusing on the phone)", () => {
    for (const lang of ["de", "en"] as const) {
      const p = pack(lang);
      const firsts = [...p.personas.filter((x) => !x.baiter).map((x) => x.name), ...p.clients.map((x) => x.name)].map((n) => n.replace(/^(Prof\. Dr\.|Oma|Granny|Graf|Count|DJ|Butler|Kapitänin|Captain|Madame|Gegenteil-|Contrary|Direktor|Director|Botschafter|Ambassador|Königin|Queen)\s?/, "").split(/[\s-]/)[0]);
      const halves = p.pairs.flatMap((x) => x.pair!.halves.map((h) => h.name));
      const both = halves.filter((x) => firsts.includes(x));
      expect(both, lang).toEqual([]);
      expect(new Set(halves).size).toBe(halves.length);
    }
  });
});
