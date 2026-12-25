/** The server is new at once, but a page that was open before stays old until it is reloaded. It must never end up with an empty screen. */
import { describe, expect, it } from "vitest";
import { OLD_MODES, PAIRS, PERSONAS, BIG_CLIENTS, SINCE_3, type Mode, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function room(old: boolean[], seed = 5) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const random = rng(seed * 7919);
  // everything is switched on, as in the real game
  const eng = new GameEngine("K7QX2", { now: () => t, random, brain: new SmartBrain({ random }), daySecondsOverride: 200, season: () => null, send: () => {}, broadcast: (m) => void (m.t === "state" && (last = m.state)) });
  const seats = old.map((x, i) => eng.join({ name: ["Leon", "Mia"][i], color: "", hair: "", old: x })!);
  eng.flush();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  return { eng, seats, inner, state: () => last!, do: async (msg: object) => { await eng.handle(seats[0].id, msg as never); eng.flush(); }, tick: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); } };
}

describe("a page from before 3.0", () => {
  it("only meets callers, clients and events it knows, and no evenings, for two whole weeks", async () => {
    const seen = new Set<string>();
    for (const seed of [1, 2, 3]) {
      const g = room([true, true], seed);
      await g.do({ t: "start" });
      for (let k = 0; k < 60 && g.inner.day < 11; k++) {
        const s = g.state();
        expect(["day", "review", "shop", "ending", "meeting"], s.phase).toContain(s.phase);
        if (s.phase === "day" && !s.finale) {
          for (let i = 0; i < 40; i++) {
            g.tick(5);
            for (const q of g.state().queue) seen.add(q.personaId);
            if (g.state().happening) seen.add(g.state().happening!.id);
            expect(g.state().standin || g.state().redButton || g.state().visitor || g.state().calls.some((c) => c.place)).toBeFalsy();
          }
          await g.do({ t: "endDay" });
        } else if (s.finale) {
          seen.add(g.inner.clientId);
          await g.do({ t: "endDay" });
          g.tick(400);
          if (g.state().phase === "ending") await g.do({ t: "after", what: "on" });
        } else await g.do({ t: "nextDay" });
      }
    }
    expect(seen.size).toBeGreaterThan(20);
    expect([...seen].filter((id) => SINCE_3.has(id))).toEqual([]);
  });

  it("the list names real callers and clients", () => {
    const all = new Set([...PERSONAS, ...PAIRS.de, ...BIG_CLIENTS].map((p) => p.id));
    for (const id of ["sphinx", "gerd", "drache", "wlan", "prudentia", "ulf"]) expect(SINCE_3.has(id) && all.has(id), id).toBe(true);
  });

  it("the newer modes wait until everybody has reloaded, the seat stays", async () => {
    const g = room([false, true]);
    expect(g.state().chat.filter((c) => c.text.includes("Mia hat noch die alte Version"))).toHaveLength(1);
    for (const mode of ["escape", "rush", "flight"] as Mode[]) {
      await g.do({ t: "settings", mode });
      await g.do({ t: "start" });
      expect(g.state().phase, mode).toBe("lobby");
    }
    const back = g.eng.join({ name: "Mia", color: "", hair: "", token: g.seats[1].token })!;
    expect(back.id).toBe(g.seats[1].id);
    await g.do({ t: "start" });
    expect(g.state().phase).toBe("flight");
    expect(OLD_MODES).toEqual(["shift", "swap", "daily"]);
  });

  it("nobody is asked to reload when there is nothing newer to load yet", () => {
    expect(room([true, true]).state().chat.some((c) => c.text.includes("alte Version"))).toBe(false);
    expect(room([false, false]).state().chat.some((c) => c.text.includes("alte Version"))).toBe(false);
  });
});
