import { describe, expect, it } from "vitest";
import {
  ANIMALS, APPLIANCES, BUTTONS, CUSTOMER, GHOST_NAMES, LINGO, MODULES, REPAIR, RHYTHMS, dialText, dialValue, fuseRuleHolds, fuseText, lookText, makePuzzle, meaningText, permutations,
  type ClientMsg, type DeviceModule, type DialId, type ManualPage, type RepairView, type RoomState,
} from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import type { StatEvent } from "../../server/src/stats";

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Solves a module only with what the two sides see and tell each other. Returns the messages to send. */
export function solve(m: number, d: DeviceModule, page: ManualPage): ClientMsg[] {
  if (d.kind === "fuses" && page.kind === "fuses") {
    const fits = permutations(d.order).filter((o) => page.rules.every((r) => fuseRuleHolds(r, o)));
    expect(fits).toHaveLength(1);
    const now = [...d.order];
    const out: ClientMsg[] = [];
    fits[0].forEach((c, i) => {
      const j = now.indexOf(c);
      if (j === i) return;
      [now[i], now[j]] = [now[j], now[i]];
      out.push({ t: "repair", do: "swap", m, i, j });
    });
    return [...out, { t: "repair", do: "try", m }];
  }
  if (d.kind === "ghost" && page.kind === "ghost") {
    const hits = page.entries.filter((e) => lookText(e.look, "de") === lookText(d.look, "de"));
    expect(hits).toHaveLength(1);
    return [{ t: "repair", do: "try", m, i: d.names.indexOf(hits[0].name) }];
  }
  if (d.kind === "dials" && page.kind === "dials") {
    const values: Partial<Record<DialId, number>> = {};
    for (const r of [...page.rules].sort((a, b) => Number(a.k === "like") - Number(b.k === "like"))) values[r.dial] = dialValue(r, d.plate, values);
    return [...d.ids.flatMap((id, i) => Array.from({ length: (values[id]! - d.values[i] + 10) % 10 }, () => ({ t: "repair" as const, do: "dial" as const, m, i, by: 1 as const }))), { t: "repair", do: "try", m }];
  }
  if (d.kind === "lamp" && page.kind === "lamp") {
    // nobody knows where the blinking starts: compare it turned in every way
    const turns = d.rhythm.split("").map((_, i) => d.rhythm.slice(i) + d.rhythm.slice(0, i));
    const hits = page.rows.filter((r) => turns.includes(r.rhythm));
    expect(hits).toHaveLength(1);
    return [{ t: "repair", do: "try", m, i: d.animals.indexOf(hits[0].animal) }];
  }
  if (d.kind === "lingo" && page.kind === "lingo") {
    const said = d.words.map((x) => page.entries.find((e) => e.word === x)!.meaning);
    let c = said.find((x) => x.k === "colour")!.c;
    let n = said.find((x) => x.k === "count")!.n;
    const t = said.find((x) => x.k === "twist")!.t;
    if (t === "double") n *= 2;
    if (t === "less") n--;
    if (t === "right") c = BUTTONS[(BUTTONS.indexOf(c) + 1) % 4];
    return [...Array.from({ length: n }, () => ({ t: "repair" as const, do: "press" as const, m, c })), { t: "repair", do: "try", m }];
  }
  throw new Error("wrong page");
}

describe("the puzzles", () => {
  it("can always be solved with the manual, and only in one way", () => {
    const random = rng(7);
    for (let i = 0; i < 400; i++)
      for (const kind of MODULES) {
        const p = makePuzzle(kind, random, ["Gustav", "Kiki", "Balduin", "Lotte"][i % 4]);
        const steps = solve(0, p.device, p.page);
        expect(steps.length).toBeGreaterThan(0);
        expect(steps.length).toBeLessThan(35);
        if (p.page.kind === "fuses") expect(p.page.rules.length).toBeLessThanOrEqual(5);
        if (p.page.kind === "dials") for (const r of p.page.rules) expect(dialText(r, "en")).toBeTruthy();
      }
  });
  it("have words in both languages, and names that are easy to mix up but never the same", () => {
    const random = rng(3);
    for (const kind of MODULES) {
      const { page } = makePuzzle(kind, random, "Gustav");
      const texts = (lang: "de" | "en") =>
        page.kind === "fuses" ? page.rules.map((r) => fuseText(r, lang)) : page.kind === "ghost" ? page.entries.map((e) => lookText(e.look, lang)) : page.kind === "dials" ? page.rules.map((r) => dialText(r, lang)) : page.kind === "lingo" ? page.entries.map((e) => meaningText(e.meaning, lang)) : ["-"];
      for (const lang of ["de", "en"] as const) expect(texts(lang).every(Boolean)).toBe(true);
      if (kind !== "lamp") expect(texts("de")).not.toEqual(texts("en"));
    }
    for (const names of GHOST_NAMES) expect(new Set(names).size).toBe(6);
    expect(new Set(LINGO).size).toBe(LINGO.length);
    expect(new Set(APPLIANCES.map((a) => a.id)).size).toBe(8);
    expect(ANIMALS).toHaveLength(8);
    for (const k of Object.values(CUSTOMER)) expect(k.de.length).toBe(k.en.length);
    // no rhythm is another one that started later
    const turned = RHYTHMS.map((r) => r.split("").map((_, i) => r.slice(i) + r.slice(0, i)).sort()[0]);
    expect(new Set(turned).size).toBe(RHYTHMS.length);
  });
});

function room(players: string[]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const stats: StatEvent[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t, random: rng(11), brain: new SmartBrain({ random: () => 0.5 }), season: () => null, stat: (e) => stats.push(e),
    send: () => {}, broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const ids = players.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  const g = {
    eng, ids, stats, state: () => last!, v: (): RepairView => last!.repair!,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    async start() { await eng.handle(ids[0], { t: "settings", mode: "repair" }); await eng.handle(ids[0], { t: "start" }); return g; },
    async fix() {
      if (g.v().stage === "brief") await eng.handle(ids[0], { t: "repair", do: "go" });
      for (let m = 0; g.v().stage === "fix" && m < g.v().modules.length; m++) {
        const { device } = g.v().modules[m];
        for (const msg of solve(m, structuredClone(device), g.v().pages.find((p) => p.page.kind === device.kind)!.page)) await eng.handle(g.v().techId, msg);
        if (g.v().stage === "fix") expect(g.v().modules[m].solved).toBe(true);
      }
    },
  };
  return g;
}

describe("the emergency service", () => {
  it("two Bros take turns, the appliances get harder, and at the end everything works again", async () => {
    const g = await room(["Leon", "Mia"]).start();
    const techs: string[] = [];
    const sizes: number[] = [];
    while (g.v().stage !== "end") {
      techs.push(g.v().techId);
      sizes.push(g.v().modules.length);
      // the one with the manual has all the pages of the other one's appliance
      expect(new Set(g.v().pages.map((p) => p.reader))).toEqual(new Set([g.ids.find((id) => id !== g.v().techId)]));
      await g.fix();
      expect(g.v().results.at(-1)).toMatchObject({ won: true, strikes: 0, techId: techs.at(-1) });
      await g.eng.handle(g.ids[0], { t: "repair", do: "go" });
    }
    expect(techs).toEqual([g.ids[0], g.ids[1], g.ids[0], g.ids[1]].map((_, i) => techs[i]));
    expect(new Set(techs).size).toBe(2);
    expect(techs[0]).not.toBe(techs[1]);
    expect(sizes).toEqual(REPAIR.modules);
    expect(new Set(g.v().results.map((r) => r.appliance)).size).toBe(4);
    expect(g.stats.find((e) => e.e === "repair")).toEqual({ e: "repair", rounds: 4, won: 4, players: 2 });
    await g.eng.handle(g.ids[1], { t: "repair", do: "again" }); // only the host
    expect(g.v().stage).toBe("end");
    await g.eng.handle(g.ids[0], { t: "repair", do: "lobby" });
    expect(g.state().phase).toBe("lobby");
    expect(g.state().repair).toBeNull();
  });

  it("with more Bros everybody has some of the pages, the ones that matter are spread out", async () => {
    const g = await room(["Leon", "Mia", "Sam"]).start();
    const need = g.v().modules.map((m) => g.v().pages.find((p) => p.page.kind === m.device.kind)!.reader);
    expect(new Set(need).size).toBe(2);
    expect(g.v().rounds).toBe(3);
  });

  it("mistakes cost time; after three the appliance gives up", async () => {
    const g = await room(["Leon", "Mia"]).start();
    await g.eng.handle(g.v().techId, { t: "repair", do: "go" });
    const m = g.v().modules.findIndex((x) => x.device.kind === "ghost" || x.device.kind === "lamp");
    const at = m >= 0 ? m : 0;
    const wrong = async () => {
      const { device } = g.v().modules[at];
      const page = g.v().pages.find((p) => p.page.kind === device.kind)!.page;
      const right = solve(at, structuredClone(device), page).at(-1) as { i?: number };
      await g.eng.handle(g.v().techId, right.i === undefined ? { t: "repair", do: "try", m: at } : { t: "repair", do: "try", m: at, i: (right.i + 1) % 6 });
    };
    const before = g.v().endsAt;
    await wrong();
    expect(g.v().strikes).toBe(1);
    expect(before - g.v().endsAt).toBe(REPAIR.penalty * 1000);
    await wrong();
    await wrong();
    expect(g.v().stage).toBe("result");
    expect(g.v().results[0]).toMatchObject({ won: false, points: 0, strikes: 3 });
  });

  it("only the technician can touch the appliance, and only with sense", async () => {
    const g = await room(["Leon", "Mia"]).start();
    const tech = g.v().techId;
    const other = g.ids.find((x) => x !== tech)!;
    await g.eng.handle(tech, { t: "repair", do: "try", m: 0 }); // still in the briefing
    expect(g.v().strikes).toBe(0);
    await g.eng.handle(tech, { t: "repair", do: "go" });
    const snap = JSON.stringify(g.v().modules);
    for (const msg of [{ do: "try", m: 0, i: 0 }, { do: "swap", m: 0, i: 0, j: 1 }, { do: "press", m: 0, c: "red" }]) await g.eng.handle(other, { t: "repair", ...msg } as ClientMsg);
    for (const msg of [{ do: "try", m: 9 }, { do: "try", m: "0" }, { do: "swap", m: 0, i: -1, j: 99 }, { do: "dial", m: 0, i: 0, by: 5 }, { do: "press", m: 0, c: "pink" }, { do: "x", m: 0 }]) await g.eng.handle(tech, { t: "repair", ...msg } as unknown as ClientMsg);
    expect(JSON.stringify(g.v().modules)).toBe(snap);
    expect(g.v().strikes).toBeLessThanOrEqual(1); // "try" on a module with nothing set is a mistake at most
  });

  it("time runs out; alone you get both sides and less time; whoever loses the line hands over the screwdriver", async () => {
    const solo = await room(["Leon"]).start();
    expect(solo.v().rounds).toBe(3);
    expect(solo.v().pages.every((p) => p.reader === solo.ids[0])).toBe(true);
    solo.advance(REPAIR.brief + 1);
    expect(solo.v().stage).toBe("fix");
    const secs = (REPAIR.base + REPAIR.perModule * 2) * REPAIR.solo;
    solo.advance(secs + 1);
    expect(solo.v().stage).toBe("result");
    expect(solo.v().results[0].won).toBe(false);
    solo.advance(REPAIR.result + 1);
    expect(solo.v()).toMatchObject({ stage: "brief", round: 2 });

    const g = await room(["Leon", "Mia"]).start();
    await g.eng.handle(g.ids[0], { t: "repair", do: "go" });
    const tech = g.v().techId;
    g.eng.disconnect(tech);
    g.advance(5);
    expect(g.v().techId).toBe(tech);
    g.advance(10);
    expect(g.v().techId).not.toBe(tech);
  });
});
