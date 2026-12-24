/** Every caller has everything the browser needs: a portrait, a voice, a PC. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BIG_CLIENTS, HATS, PAIRS, PERSONAS, SHOP } from "../../shared/src";
import * as art from "../../client/src/art";

const source = (name: string) => readFileSync(new URL(`../../client/src/${name}.ts`, import.meta.url), "utf8");

describe("nobody was forgotten", () => {
  const nobody = art.caller("nobody", 50);
  it("callers have a portrait, a voice and a PC of their own", () => {
    const voice = source("voice");
    const main = source("main");
    for (const p of [...PERSONAS, ...PAIRS.de, ...BIG_CLIENTS]) {
      expect(art.caller(p.avatar, 50), p.id).not.toBe(nobody);
      if (p.baiter) expect(art.caller(p.avatar, 50, true), `${p.id} without the disguise`).not.toBe(art.caller(p.avatar, 50));
      expect(voice, `voice of ${p.id}`).toMatch(new RegExp(`\\b${p.id}: \\{ pitch`));
      expect(main, `PC of ${p.id}`).toMatch(new RegExp(`\\b${p.id}: \\["[^"]+", "`));
    }
  });
  it("both halves of a pair have a face and a voice of their own", () => {
    const voice = source("voice");
    for (const h of PAIRS.de.flatMap((p) => p.pair!.halves)) {
      expect(art.caller(h.avatar, 50), h.id).not.toBe(nobody);
      expect(voice, h.id).toMatch(new RegExp(`\\b${h.id}: \\{ pitch`));
    }
  });
  it("things have a drawing and something to say, hats have a drawing", () => {
    const office = source("office");
    for (const x of SHOP) {
      expect(art.item[x.art], x.id).toBeTruthy();
      expect(office, `lines of ${x.id}`).toMatch(new RegExp(`^  ${x.id}: \\[\\[`, "m"));
      expect(office.match(new RegExp(`"${x.id}"`, "g")), `place of ${x.id}`).not.toBeNull();
    }
    for (const h of HATS.slice(1)) expect(art.hatArt(h.id, 40), h.id).not.toBe(art.hatArt("nobody", 40));
  });
});
