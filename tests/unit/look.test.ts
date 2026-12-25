import { beforeAll, describe, expect, it, vi } from "vitest";
import { COLORS, CUTS, FACES, HAIRS, SKINS, TINTS, cleanLook, lookCode, parseLook, randomLook, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

let bro: typeof import("../../client/src/art").bro;
let dress: typeof import("../../client/src/wardrobe").dress;
beforeAll(async () => {
  vi.stubGlobal("document", { documentElement: {}, getElementById: () => null });
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });
  ({ bro } = await import("../../client/src/art"));
  ({ dress } = await import("../../client/src/wardrobe"));
});

describe("what a Bro looks like", () => {
  it("one short code for everything, and the old ones still work", () => {
    for (const h of HAIRS) { expect(cleanLook(h)).toBe(h); expect(parseLook(h)).toEqual({ cut: h, skin: 0, tint: 0, face: 0 }); }
    expect(cleanLook("curls:2:4:1")).toBe("curls:2:4:1");
    expect(cleanLook("curls:0:0:0")).toBe("curls");
    expect(cleanLook("curls:99:-1:x")).toBe("curls"); // nonsense becomes the usual
    for (const junk of [null, 4, "", "wig", "constructor", "cap:".repeat(20), {}, "<b>"]) expect(cleanLook(junk)).toBeNull();
    for (let i = 0; i < 200; i++) { const x = randomLook(Math.random); expect(cleanLook(x)).toBe(x); }
    for (const x of [...CUTS, ...FACES]) expect(`${x.name.de}${x.name.en}`).not.toMatch(/ß/);
    expect(new Set(COLORS).size).toBe(12);
  });

  it("every combination can be drawn, and each part is really visible", () => {
    const plain = bro(COLORS[0], "cap");
    expect(plain).toContain("<svg");
    expect(new Set(CUTS.map((c) => bro(COLORS[0], c.id))).size).toBe(CUTS.length);
    expect(new Set(SKINS.map((_, i) => bro(COLORS[0], lookCode({ cut: "long", skin: i, tint: 0, face: 0 })))).size).toBe(SKINS.length);
    expect(new Set(TINTS.map((_, i) => bro(COLORS[0], lookCode({ cut: "long", skin: 0, tint: i, face: 0 })))).size).toBe(TINTS.length - 1); // long hair is brown anyway
    expect(new Set(FACES.map((_, i) => bro(COLORS[0], lookCode({ cut: "long", skin: 0, tint: 0, face: i })))).size).toBe(FACES.length);
    for (const c of CUTS) for (let i = 0; i < 8; i++) for (const hat of ["none", "party", "shades"]) expect(bro(COLORS[i], `${c.id}:${i}:${i}:${i}`, 40, hat)).not.toMatch(/undefined|NaN/);
    expect(bro(COLORS[0], "<script>")).not.toContain("script"); // whatever comes from outside
  });

  it("dressing changes one thing at a time", () => {
    const me = { color: COLORS[0], hair: "bun:3:2:1" };
    expect(dress(me, "cut", "afro").hair).toBe("afro:3:2:1");
    expect(dress(me, "skin", "5").hair).toBe("bun:5:2:1");
    expect(dress(me, "color", COLORS[7])).toEqual({ color: COLORS[7], hair: "bun:3:2:1" });
    expect(dress(me, "color", "red")).toEqual(me);
  });

  it("the others see it, in the lobby and in the middle of a game", async () => {
    let last: RoomState | null = null;
    const eng = new GameEngine("K7QX2", { now: () => 1_000_000, random: () => 0.4, brain: new SmartBrain({ random: () => 0.4 }), happenings: false, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
    const leon = eng.join({ name: "Leon", color: COLORS[9], hair: "braids:4:3:2" })!.id;
    const mia = eng.join({ name: "Mia", color: "nope", hair: "nope" })!.id;
    await eng.handle(leon, { t: "look", color: COLORS[1], hair: "scarf:2:6:0", hat: "none", level: 1 });
    await eng.handle(mia, { t: "look", color: "x", hair: "x", hat: "none", level: 1 });
    eng.flush();
    expect(last!.players[0]).toMatchObject({ color: COLORS[1], hair: "scarf:2:6:0" });
    expect(HAIRS).toContain(last!.players[1].hair);
    expect(COLORS).toContain(last!.players[1].color);
  });
});
