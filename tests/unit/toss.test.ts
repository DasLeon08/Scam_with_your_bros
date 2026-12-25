import { describe, expect, it } from "vitest";
import { TOSS, TOSS_SIGNS, tossAll, tossScene, tossSign, type RoomState, type TossScene } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const dice = (seed: number) => { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) r(); return r; };
/** How many of these pulls go in? (Angle and strength on a grid, the moving bin right now.) */
const chances = (s: TossScene) => {
  let hits = 0, all = 0;
  for (let a = 20; a <= 80; a += 2.5) for (let p = 50; p <= TOSS.pull; p += 5) {
    all++;
    if (tossAll(s, Math.cos((a * Math.PI) / 180) * p, -Math.sin((a * Math.PI) / 180) * p, 0.4).end === "hit") hits++;
  }
  return hits / all;
};

describe("the break room", () => {
  it("every throw can be made, and it gets harder", () => {
    const random = dice(9);
    const mean = (n: number) => { let sum = 0; for (let i = 0; i < 25; i++) { const c = chances(tossScene(n, random)); expect(c, `streak ${n}`).toBeGreaterThan(0.004); sum += c; } return sum / 25; };
    const [easy, middle, hard] = [mean(0), mean(6), mean(20)];
    expect(easy).toBeGreaterThan(middle);
    expect(middle).toBeGreaterThan(hard);
    expect(easy).toBeGreaterThan(0.06);
  });

  it("the ball always comes to rest, wherever it is thrown", () => {
    const random = dice(4);
    for (let i = 0; i < 400; i++) {
      const f = tossAll(tossScene(i % 30, random), (random() - 0.5) * 900, (random() - 0.5) * 900, random() * 9);
      expect(["hit", "miss"]).toContain(f.end);
      expect(Number.isFinite(f.x + f.y)).toBe(true);
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x).toBeLessThanOrEqual(TOSS.w);
    }
    expect(tossAll(tossScene(0, random), 0, 0).end).toBe("miss");
  });

  it("the streak belongs to the team, a miss ends it, and nobody can throw during a shift", async () => {
    let t = 1_000_000;
    let last: RoomState | null = null;
    const random = dice(2);
    const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), happenings: false, season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); } });
    const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
    const toss = async (who: number, hit: unknown, wait = 1000) => { t += wait; await eng.handle(ids[who], { t: "toss", hit } as never); eng.flush(); return last!.toss; };
    expect(await toss(0, true)).toEqual({ streak: 1, best: 1, n: 1, by: ids[0], hit: true });
    expect(await toss(1, true)).toMatchObject({ streak: 2, best: 2, by: ids[1] });
    expect(await toss(1, true, 10)).toMatchObject({ streak: 2, n: 2 }); // faster than anybody can throw
    expect(await toss(0, "yes")).toMatchObject({ streak: 0, best: 2, n: 3, hit: false });
    await eng.handle(ids[0], { t: "start" });
    expect(await toss(0, true)).toMatchObject({ n: 3 });
  });

  it("Bruno's notice changes his mind", () => {
    expect(tossSign(0).de).toContain("VERBOTEN");
    expect(tossSign(11).en).toContain("CAN I");
    for (const x of TOSS_SIGNS) for (const lang of ["de", "en"] as const) expect(x.text[lang]).not.toMatch(/ß/);
  });
});
