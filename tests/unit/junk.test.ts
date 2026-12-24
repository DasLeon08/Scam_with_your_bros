import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

const src = readFileSync(new URL("../../shared/src/protocol.ts", import.meta.url), "utf8");
const client = src.slice(src.indexOf("ClientMsg ="), src.indexOf("ServerMsg ="));
const all = (re: RegExp) => [...new Set([...client.matchAll(re)].map((m) => m[1]))];

/** Whatever somebody sends: the game goes on for everybody else. */
describe("broken messages", () => {
  const types = all(/t: "(\w+)"/g);
  const fields = all(/[;{] (\w+)\??:/g).filter((x) => x !== "t");
  const words = all(/"(\w+)"/g);
  it.each(["shift", "daily", "swap", "repair", "post", "paper"])("in the mode %s", async (mode) => {
    expect(types.length).toBeGreaterThan(40);
    let seed = 4711;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pick = <T,>(x: T[]) => x[Math.floor(rnd() * x.length)];
    let t = 1_000_000_000;
    const eng = new GameEngine("K7QX2", { now: () => t, random: rnd, brain: new SmartBrain({ random: rnd }), daySecondsOverride: 75, happenings: true, season: () => null, send: () => {}, broadcast: () => {} });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inner = eng as any;
    const ids = ["Leon", "Mia"].map((name) => eng.join({ name, color: "", hair: "" })!.id);
    await eng.handle(ids[0], { t: "settings", mode } as never);
    await eng.handle(ids[0], { t: "start" });
    for (let i = 0; i < 900; i++) {
      t += rnd() < 0.5 ? 200 : 2500;
      eng.tick();
      eng.flush();
      const callId = inner.calls[0]?.id;
      for (const id of ids) {
        const junk = () => pick<unknown>([undefined, null, NaN, Infinity, -1, 0, 1, 1e99, "", "constructor", "__proto__", {}, [], [1], true, "x".repeat(3000), "<b>", pick(words), pick(words), pick(ids), callId, inner.queue[0]?.id, "toaster", "paul"]);
        const msg: Record<string, unknown> = { t: pick(types) };
        for (const f of fields) if (rnd() < 0.8) msg[f] = junk();
        if (rnd() < 0.5) msg.callId = callId;
        if (rnd() < 0.2) Object.assign(msg, { t: "answer", callId: inner.queue[0]?.id });
        await expect(eng.handle(id, msg as never), JSON.stringify(msg).slice(0, 200)).resolves.not.toThrow();
      }
      expect(Number.isFinite(inner.wallet + inner.bucks + inner.quota)).toBe(true);
    }
  });
});
