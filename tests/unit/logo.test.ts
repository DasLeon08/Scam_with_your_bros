import { describe, expect, it } from "vitest";
import { LOGO, LOGOS, NO_LOGO, PAINTS, cleanLogo, cleanSave, fillLogo, paintAt, paintLogo, pixel, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

describe("the company logo", () => {
  it("templates are real pictures, and the boxy ones are symmetrical", () => {
    expect(new Set(LOGOS.map((x) => x.art)).size).toBe(LOGOS.length);
    for (const x of LOGOS) {
      expect(cleanLogo(x.art), x.id).toBe(x.art);
      expect([...x.art].filter((c) => c !== ".").length, x.id).toBeGreaterThan(90);
      expect(`${x.name.de}${x.name.en}`).not.toMatch(/ß/);
    }
    const rows = (id: string) => LOGOS.find((x) => x.id === id)!.art.match(/.{16}/g)!;
    // the outline is the same on both sides (light and shadow may differ)
    for (const id of ["toaster", "crown", "bruno"]) for (const r of rows(id)) expect([...r].map((c) => c === ".").reverse(), `${id}: ${r}`).toEqual([...r].map((c) => c === "."));
  });

  it("painting: every pixel arrives, junk doesn't", () => {
    expect(PAINTS.length).toBeLessThanOrEqual(16);
    const one = paintLogo(NO_LOGO, [pixel(0, 3), pixel(255, 13), pixel(17, 1)]);
    expect([paintAt(one, 0), paintAt(one, 255), paintAt(one, 17), paintAt(one, 1)]).toEqual([3, 13, 1, 0]);
    expect(paintLogo(one, [pixel(0, 0), pixel(255, 0), pixel(17, 0)])).toBe(NO_LOGO);
    for (const junk of [null, "x", {}, [NaN, -1, 1.5, "3", null, 256 * 16, 1e12, pixel(3, 15), [4]]]) expect(paintLogo(one, junk)).toBe(one);
    for (const junk of [null, 4, "", "x".repeat(256), ".".repeat(255), "e".repeat(256)]) expect(cleanLogo(junk)).toBe(NO_LOGO);
    expect(paintLogo(NO_LOGO, Array.from({ length: 5000 }, () => pixel(9, 2)))).toHaveLength(LOGO.cells);
  });

  it("the bucket fills up to the border, and not around corners", () => {
    // a wall down the middle
    const wall = paintLogo(NO_LOGO, Array.from({ length: 16 }, (_, y) => pixel(y * 16 + 8, 1)));
    expect(fillLogo(wall, 0)).toHaveLength(8 * 16);
    expect(fillLogo(wall, 15)).toHaveLength(7 * 16);
    expect(fillLogo(wall, 8)).toHaveLength(16);
    expect(fillLogo(NO_LOGO, 100)).toHaveLength(256);
  });

  it("everybody paints on the same picture, not during a shift, and it moves with the saved game", async () => {
    let last: RoomState | null = null;
    const eng = new GameEngine("K7QX2", { now: () => 1_000_000, random: () => 0.4, brain: new SmartBrain({ random: () => 0.4 }), happenings: false, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
    const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
    const paint = async (who: number, ...px: number[]) => { await eng.handle(ids[who], { t: "logo", px }); eng.flush(); return last!.logo; };
    await paint(0, pixel(5, 3));
    const both = await paint(1, pixel(6, 4));
    expect([paintAt(both, 5), paintAt(both, 6)]).toEqual([3, 4]);
    await eng.handle(ids[0], { t: "start" });
    expect(await paint(0, pixel(5, 9))).toBe(both);
    expect(cleanSave({ v: 1, code: "K7QX2", day: 3, logo: both })!.logo).toBe(both);
    expect(cleanSave({ v: 1, code: "K7QX2", day: 3 })!.logo).toBe(NO_LOGO);
  });
});
