import { describe, expect, it } from "vitest";
import { STANDINS, sayLike, standinDay, type RoomState, type StandinId } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(names = ["Leon", "Mia"], lang: "de" | "en" = "de", seed = 3) {
  let last: RoomState | null = null;
  const random = rng(seed * 7919);
  const eng = new GameEngine("K7QX2", { now: () => 1_000_000, random, brain: new SmartBrain({ random }), happenings: false, evenings: false, standins: true, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = JSON.parse(JSON.stringify(m.state)))) });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, inner, state: () => last!,
    do: async (msg: object, who = ids[0]) => { await eng.handle(who, msg as never); eng.flush(); },
    async day(n: number, who?: StandinId) {
      if (!last) { await g.do({ t: "settings", lang }); await g.do({ t: "start" }); }
      if (who) inner.lastStandins = STANDINS.map((x) => x.id).filter((x) => x !== who);
      inner.queue = [];
      inner.calls = [];
      for (const p of inner.players.values()) p.callId = null;
      inner.day = n;
      const slice = inner.lastStandins.slice;
      if (who) inner.lastStandins.slice = () => inner.lastStandins; // only this one is left
      inner.startDay();
      if (who) inner.lastStandins.slice = slice;
      eng.flush();
    },
  };
  return g;
}

describe("standing in for Bruno", () => {
  it("everybody has a rule with something good and a catch, and what it says is what happens", () => {
    expect(STANDINS.map((x) => x.id).sort()).toEqual(["granny", "paul", "robot", "yoga"]);
    for (const x of STANDINS) for (const lang of ["de", "en"] as const) {
      const text = x.rule[lang];
      if (x.trust) expect(text, x.id).toContain(`${x.trust > 0 ? "+" : "−"}${Math.abs(x.trust)}`);
      for (const f of [x.pay, x.wait, x.quota]) if (f !== 1) expect(text, x.id).toMatch(new RegExp(`${Math.round(Math.abs(f - 1) * 100)} ?%`));
      if (x.seconds) expect(text).toContain(String(Math.abs(x.seconds)));
      const signs = [Math.sign(x.trust), Math.sign(x.pay - 1), Math.sign(x.wait - 1), Math.sign(x.seconds), Math.sign(1 - x.quota)];
      expect(signs.includes(1) && signs.includes(-1), x.id).toBe(true);
      expect(x.ends[lang].length).toBeGreaterThanOrEqual(4);
      expect(JSON.stringify(x)).not.toMatch(/ß/);
    }
  });

  it("nobody but Bruno yells", () => {
    const lines = ["WO sind die HÖRER?! Und warum gurrt es hier?!", "Das war NICHTS! Gar nichts!", "Ein SCHATZ?! In MEINER Firma?! … Halbe-halbe?", "Hallo."];
    for (const x of STANDINS) for (const line of lines) for (let n = 0; n < 4; n++) {
      const said = sayLike(x.id, line, "de", n);
      expect(said, x.id).not.toContain("!");
      expect(said).not.toMatch(/\p{Lu}{3,}/u);
      expect(x.ends.de.some((end) => said.endsWith(end))).toBe(true);
    }
    expect(sayLike("granny", "ICH SEHE DICH! 50 BB für den VIP!", "de", 0)).toMatch(/^Ich Sehe dich\. 50 BB für den VIP\./);
    expect(sayLike("robot", "I SEE YOU! NOW!", "en", 0)).toMatch(/^Beep\. I see you\. Now\./);
  });

  it("comes on the fourth day, later twice a week, and never two days in a row", async () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14].filter(standinDay)).toEqual([4, 7, 9, 12, 14]);
    const g = room();
    const seen: string[] = [];
    for (let d = 1; d <= 30; d++) {
      await g.day(d);
      expect(!!g.state().standin, `day ${d}`).toBe(standinDay(d));
      if (g.state().standin) seen.push(g.state().standin);
    }
    expect(seen.every((x, i) => !i || x !== seen[i - 1])).toBe(true);
    expect(new Set(seen).size).toBe(4);
    // alone, Paul already has a job
    const solo = room(["Leon"]);
    for (let d = 1; d <= 40; d++) {
      await solo.day(d);
      expect(solo.state().standin).not.toBe("paul");
    }
  });

  it("the rule counts for one day, and the words are theirs", async () => {
    const at = async (d: number, who?: StandinId) => {
      const g = room();
      await g.day(d, who);
      expect(g.state().standin).toBe(who ?? "");
      const s = g.state();
      const q = s.queue[0];
      await g.do({ t: "answer", callId: q.id });
      return { g, quota: s.quota, wait: q.expiresAt - q.since, time: g.state().calls[0].endsAt - 1_000_000 };
    };
    const yoga = await at(4, "yoga");
    const robot = await at(4, "robot");
    const bruno = await at(5);
    expect(yoga.wait / bruno.wait).toBeCloseTo(1.4, 2);
    expect(yoga.time - robot.time).toBe(65_000);
    expect(yoga.quota / robot.quota).toBeCloseTo(1.1, 1);
    expect(robot.g.state().bossLine).toContain("Arbeitseinheiten");
    robot.g.inner.setBoss("Das GEHT so nicht!");
    robot.g.eng.flush();
    expect(robot.g.state().bossLine).toMatch(/^Piep\. Das .*geht so nicht\./i);
    await robot.g.do({ t: "endDay" });
    expect(robot.g.state().review!.line).toMatch(/^Piep\. /);
    expect(robot.g.state().review!.line.match(/Piep\./g)).toHaveLength(1);
    expect(robot.g.state().standin).toBe("robot");
    await robot.g.do({ t: "nextDay" });
    expect(robot.g.state()).toMatchObject({ day: 5, standin: "" });
    expect(robot.g.state().bossLine).not.toContain("Piep");
  });

  it("not when a Bro is the boss, and no Bruno in the lift while he is away", async () => {
    const g = room(["Leon", "Mia", "Tim"]);
    await g.do({ t: "chair", take: true });
    await g.day(4);
    expect(g.state().chief).not.toBeNull();
    expect(g.state().standin).toBe("");
    const h = room();
    await h.day(4, "granny");
    h.inner.io.happenings = true;
    for (let i = 0; i < 60; i++) expect(h.inner.planHappenings(0, 360).map((x: { id: string }) => x.id).filter((x: string) => ["boss", "lift", "cake"].includes(x))).toEqual([]);
  });
});
