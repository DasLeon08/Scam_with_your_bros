import { describe, expect, it } from "vitest";
import { FLAVOURS, SEEN, SPOT, SPOT_GRADES, SPOT_PARTS, SPOT_SLOTS, cleanCut, cleanSave, judgeSpot, pack, spotOffer, spotPart, spotPlot, type Flavour, type RoomState, type SpotCut } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const cut = (...f: Flavour[]): SpotCut => Object.fromEntries(SPOT_SLOTS.map((s, i) => [s, SPOT_PARTS.find((x) => x.slot === s && x.flavour === f[i])!.id])) as SpotCut;
async function shop(day = 3) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  let seed = 21;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const events: { kind: string }[] = [];
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 300, happenings: false, evenings: false, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); else if (m.t === "event") events.push(m.event); } });
  const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const go = async (msg: object, who = 0) => { t += 1000; await eng.handle(ids[who], msg as never); eng.flush(); };
  await go({ t: "start" });
  inner.day = day;
  await go({ t: "endDay" });
  inner.wallet = 1000;
  await go({ t: "toShop" });
  return { inner, go, events, state: () => last! };
}

describe("the commercial", () => {
  it("two parts of every flavour for every slot, and any mixture makes a sentence", () => {
    for (const s of SPOT_SLOTS) for (const f of Object.keys(FLAVOURS)) expect(SPOT_PARTS.filter((x) => x.slot === s && x.flavour === f), `${s}/${f}`).toHaveLength(2);
    expect(new Set(SPOT_PARTS.map((x) => `${x.slot}/${x.id}`)).size).toBe(SPOT_PARTS.length);
    for (const x of SPOT_PARTS) { for (const l of ["de", "en"] as const) { expect(x.text[l].length).toBeGreaterThan(5); expect(x.text[l].length).toBeLessThan(50); expect(x.text[l]).not.toMatch(/ß/); } expect(!!x.scene).toBe(x.slot === "place"); }
    expect(spotPlot({ star: "gudrun", place: "zorp", action: "juggle", slogan: "knows" }, "de")).toBe("Taube Gudrun jongliert mit Toastern auf Zorp 7");
    for (const l of ["de", "en"] as const) for (const x of SEEN[l]) expect(x).toContain("{plot}");
    // everybody who calls has a taste
    const fans = new Set(Object.values(FLAVOURS).flatMap((f) => f.fans));
    for (const p of pack("de").personas) if (!p.baiter && !p.complaint) expect(fans.has(p.id), p.id).toBe(true);
    for (const id of fans) expect(pack("de").persona(id), id).toBeTruthy();
  });

  it("the more of one flavour, the better; two halves please two groups, and nothing at all is art", () => {
    expect(judgeSpot(cut("loud", "loud", "loud", "loud"))).toMatchObject({ grade: "cult", flavours: ["loud"], bonus: SPOT.fans[4] });
    expect(judgeSpot(cut("loud", "loud", "cosy", "loud"))).toMatchObject({ grade: "hit", flavours: ["loud"] });
    expect(judgeSpot(cut("loud", "loud", "cosy", "weird")).grade).toBe("nice");
    const both = judgeSpot(cut("loud", "cosy", "cosy", "loud"));
    expect(both.grade).toBe("both");
    expect(both.fans).toEqual(expect.arrayContaining(["dezibel", "lotte"]));
    const art = judgeSpot(cut("loud", "cosy", "weird", "funny"));
    expect(art).toMatchObject({ grade: "art", fans: [], rest: 3 });
    for (const g of Object.values(SPOT_GRADES)) expect(g.says.de.length + g.says.en.length).toBeGreaterThan(60);
    const offer = spotOffer(() => 0.7);
    for (const s of SPOT_SLOTS) expect(new Set(offer[s].map((id) => spotPart(s, id)!.flavour)).size).toBe(5);
  });

  it("everybody chooses, the host shoots it once, and the next day those who like it are half convinced", async () => {
    expect((await shop(2)).state().spot).toBeNull();
    const g = await shop();
    const { offer } = g.state().spot!;
    const loud = Object.fromEntries(SPOT_SLOTS.map((s) => [s, offer[s].find((id) => spotPart(s, id)!.flavour === "loud")!])) as SpotCut;
    for (const [i, s] of SPOT_SLOTS.entries()) await g.go({ t: "spot", do: "pick", slot: s, id: loud[s] }, i % 2);
    for (const junk of [{ slot: "star", id: "nobody" }, { slot: "constructor", id: "x" }, { slot: null, id: null }]) await g.go({ t: "spot", do: "pick", ...junk });
    expect(g.state().spot!.pick).toEqual(loud);
    await g.go({ t: "spot", do: "shoot" }, 1); // only the host says action
    expect(g.state().spot!.shot).toBeNull();
    const before = g.inner.wallet;
    await g.go({ t: "spot", do: "shoot" });
    await g.go({ t: "spot", do: "shoot" });
    expect(g.state().spot!.shot).toEqual(loud);
    expect(g.inner.wallet).toBeLessThan(before);
    expect(g.inner.wallet).toBeGreaterThan(before - 400);
    expect(g.events.filter((e) => e.kind === "spot")).toHaveLength(1);
    await g.go({ t: "spot", do: "pick", slot: "star", id: offer.star.find((x) => x !== loud.star) });
    expect(g.state().spot!.pick).toEqual(loud); // it's a wrap

    g.inner.io.firstCallers = ["dezibel", "lotte"];
    await g.go({ t: "nextDay" });
    expect(g.state().aired).toEqual(loud);
    const persona = (id: string) => g.inner.world.persona(id);
    expect(g.inner.fameWith(persona("dezibel"))).toBe(SPOT.fans[4]);
    expect(g.inner.fameWith(persona("lotte"))).toBe(SPOT.rest[4]);
    expect(g.inner.fameWith(persona("bluemchen"))).toBe(0);
    await g.go({ t: "answer", callId: g.state().queue[0].id });
    await g.go({ t: "scheme", callId: g.state().calls[0].id, schemeId: "toaster" });
    expect(g.state().calls[0].messages.findLast((m) => m.from === "caller")!.text).toContain(spotPlot(loud, "de"));
    // it only runs for one day
    g.inner.day++;
    g.inner.startDay();
    expect(g.inner.aired).toBeNull();
  });

  it("not without money, and the finished spot is in the saved game", async () => {
    const g = await shop();
    g.inner.wallet = 10;
    await g.go({ t: "spot", do: "shoot" });
    expect(g.state().spot!.shot).toBeNull();
    const c = cut("cosy", "cosy", "cosy", "cosy");
    expect(cleanSave({ v: 1, code: "K7QX2", day: 3, spot: c })!.spot).toEqual(c);
    for (const junk of [null, {}, { ...c, star: "me" }, 4]) expect(cleanCut(junk)).toBeNull();
  });
});
