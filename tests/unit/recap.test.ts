import { describe, expect, it } from "vitest";
import { FINALE, SLIDES, slideText, type RoomState, type Slide } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { WeekLog } from "../../server/src/recap";

const leon = { id: "p1", name: "Leon" };
const mia = { id: "p2", name: "Mia" };
const gustav = { id: "gustav", name: "Gustav" };
const lotte = { id: "lotte", name: "Lotte" };
const ids = (l: Slide[]) => l.map((s) => s.id);

describe("the week in pictures", () => {
  it("every slide is complete in both languages, and no gap stays open", () => {
    for (const [id, x] of Object.entries(SLIDES)) for (const lang of ["de", "en"] as const) {
      expect(x.title[lang].length * x.text[lang].length, id).toBeGreaterThan(100);
      expect(x.title[lang] + x.text[lang]).not.toMatch(/ß/);
    }
  });

  it("tells what was special, and leaves out what wasn't", () => {
    const quiet = new WeekLog();
    expect(quiet.slides()).toEqual([]);
    quiet.said(leon, gustav, "Guten Tag", 5);
    expect(ids(quiet.slides())).toEqual(["start", "end"]);
    const log = new WeekLog();
    for (const c of [gustav, gustav, lotte]) log.answered(c);
    for (let i = 0; i < 30; i++) log.said(i % 3 ? mia : leon, gustav, "Ein ganz normaler Satz.", 3);
    log.said(leon, lotte, "Zahlen Sie sofort!", -11);
    log.said(leon, lotte, "Hallo?", -9);
    log.hangup(leon, lotte, "Hallo?");
    log.deal(leon, gustav, 200, 6, 90);
    log.deal(mia, lotte, 640, 12, 40);
    for (let i = 0; i < 4; i++) log.hacked(mia);
    log.day("VIP-Dienstag");
    log.day("Chaos-Donnerstag");
    log.refunded(120);
    log.calmed(mia); // a miracle beats the bill
    log.curio("Posaune");
    const s = log.slides();
    expect(ids(s)).toEqual(["start", "big", "quick", "long", "oops", "worst", "fan", "chatter", "hacker", "days", "rita", "curios", "sorry", "end"]);
    const by = Object.fromEntries(s.map((x) => [x.id, x]));
    expect(by.big).toMatchObject({ p: "Mia", c: "Lotte", n: 640 });
    expect(by.worst).toMatchObject({ t: "Zahlen Sie sofort!", n: -11 });
    expect(by.oops).toMatchObject({ t: "Hallo?", p: "Leon" });
    expect(by.fan).toMatchObject({ c: "Gustav", n: 2 });
    expect(by.chatter).toMatchObject({ p: "Mia", n: 80 });
    expect(by.days.t).toBe("VIP-Dienstag + Chaos-Donnerstag");
    for (const x of s) for (const lang of ["de", "en"] as const) expect(slideText(x, lang), x.id).not.toMatch(/[{}?]\w*\}|undefined|\?$/);
  });

  it("comes with the credits, and every week starts afresh", async () => {
    let t = 1_000_000;
    let last: RoomState | null = null;
    const eng = new GameEngine("K7QX2", { now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.5 }), daySecondsOverride: 300, happenings: false, season: () => null, firstCallers: ["gustav"], bigClient: "donner", send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
    const a = eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inner = eng as unknown as Record<string, any>;
    await eng.handle(a, { t: "start" });
    const callId = last!.queue[0].id;
    await eng.handle(a, { t: "answer", callId });
    await eng.handle(a, { t: "scheme", callId, schemeId: "toaster" });
    t += 3000;
    await eng.handle(a, { t: "say", callId, text: "Guten Tag, hier ist Leon von Bros Inc." });
    while (!last!.finale) {
      if (last!.phase === "day") await eng.handle(a, { t: "endDay" });
      await eng.handle(a, { t: "nextDay" });
    }
    Object.assign(inner.calls[0], { outcome: "paid", amount: 2000, ended: true, endedAt: t });
    for (let i = 0; i < FINALE.linger + 1; i++) { t += 1000; eng.tick(); }
    eng.flush();
    expect(last!.phase).toBe("ending");
    expect(ids(last!.ending!.recap)).toEqual(["start", "end"]);
    expect(last!.ending!.recap[0].n).toBe(1);
    await eng.handle(a, { t: "after", what: "moon" });
    await eng.handle(a, { t: "nextDay" });
    expect(last!.day).toBe(6);
    expect(inner.log.slides()).toEqual([]);
  });
});
