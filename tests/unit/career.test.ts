import { beforeEach, describe, expect, it, vi } from "vitest";
import { LEVELS } from "../../shared/src";

const store = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
/** The career as a freshly opened page sees it. */
const open = async () => {
  vi.resetModules();
  return import("../../client/src/career");
};

describe("career", () => {
  beforeEach(() => store.clear());

  it("pays every day only once, also after a reload", async () => {
    let c = await open();
    expect(c.earn("K7QX2:1", 120)).toMatchObject({ xp: 120, levelUp: 2 });
    expect(c.earn("K7QX2:1", 120).xp).toBe(120); // the same screen drawn again
    expect(c.career.xp).toBe(120);
    c = await open();
    expect(c.earn("K7QX2:1", 120).xp).toBe(0);
    expect(c.career.xp).toBe(120);
    expect(c.level()).toBe(2);
  });

  it("unlocks hats by level and deed; locked ones can't be worn", async () => {
    const c = await open();
    expect(c.wear("party")).toBe(false);
    expect(c.earn("a:1", LEVELS[1].xp).hats.map((h) => h.id)).toEqual(["party"]);
    expect(c.wear("party")).toBe(true);
    expect(c.wear("cat")).toBe(false);
    expect(c.exposedBaiter("bluemchen")).toBe(true);
    expect(c.exposedBaiter("bluemchen")).toBe(false);
    expect(c.wear("cat")).toBe(true);
    expect(c.wear("storm")).toBe(false);
    expect(c.earn("a:1:5:won", 10, true).hats.map((h) => h.id)).toEqual(["storm"]);
    c.earn("a:1:5:won", 10, true);
    expect(c.career.finales).toBe(1);
    expect(c.wear("storm")).toBe(true);
    expect(c.wear("elf")).toBe(false);
    expect(c.earn("a:2:1", 10, false, ["xmas"]).hats.map((h) => h.id)).toEqual(["elf"]);
    expect(c.wear("mole")).toBe(false);
    expect((await open()).wornHat()).toBe("storm");
  });

  it("collects callers and secrets, each secret once", async () => {
    const c = await open();
    c.convinced("gustav");
    c.convinced("gustav");
    c.foundIntel("gustav", "helga");
    c.foundIntel("gustav", "helga");
    expect(c.career.callers).toEqual({ gustav: 2 });
    expect(c.career.intel).toEqual(["gustav/helga"]);
  });

  it("remembers inventions and endings, and gives the hats for them once", async () => {
    const c = await open();
    expect(c.invented("x-sofa-offended-tickle", 190)).toBe(false);
    expect(c.wear("bulb")).toBe(false);
    expect(c.invented("x-sofa-offended-apology", 260)).toBe(true);
    expect(c.invented("x-duck-haunted-ghosts", 260)).toBe(false);
    expect(c.wear("bulb")).toBe(true);
    c.invented("x-sofa-offended-apology", 520);
    c.invented("x-sofa-offended-apology", 100);
    c.storiesEnded([{ id: "love", level: 2 }, { id: "fame", level: 0 }]);
    c.storiesEnded([{ id: "love", level: 2 }]);
    const again = await open();
    expect(again.career.inventions["x-sofa-offended-apology"]).toBe(520);
    expect(again.career.endings).toEqual(["love:2", "fame:0"]);
  });

  it("survives broken storage", async () => {
    store.set("bros.career", '{"xp":"viel","paid":5,"callers":[1],"hat":7}');
    const c = await open();
    expect(c.level()).toBe(1);
    expect(c.wornHat()).toBe("none");
    store.set("bros.career", "kaputt");
    expect((await open()).career.xp).toBe(0);
  });
});
