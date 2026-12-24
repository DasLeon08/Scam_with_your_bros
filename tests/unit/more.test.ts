import { describe, expect, it } from "vitest";
import { STORIES, BRANCHES, FURNITURE, HATS, MISSIONS, OFFICE_BASICS, RULES, SEASONS, SHOP, TASK, VOLCANO, customId, dailyPlan, easter, heatAt, pack, quotaFor, seasonOf, type GameEvent, type MissionDef, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { configFromEnv } from "../../server/src/config";

function room(first: string[] = ["gustav"], players = ["Leon", "Mia"], season: ReturnType<typeof seasonOf> = null) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const events: GameEvent[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.6 }), daySecondsOverride: 480, happenings: false, season: () => season, firstCallers: [...first],
    send: () => {},
    broadcast: (msg) => {
      if (msg.t === "state") last = msg.state;
      if (msg.t === "event") events.push(msg.event);
    },
  });
  const ids = players.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, ids, a: ids[0], b: ids[1], inner, events,
    state: () => last!,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    flush: () => { inner.touch(); eng.flush(); },
    now: () => t,
    async start(owned: string[] = [], branch = "office") {
      Object.assign(inner, { owned, branch });
      await eng.handle(ids[0], { t: "start" });
      Object.assign(inner, { owned, branch, baiters: 9 }); // no scambaiter comes by chance: they never pay
      g.flush();
    },
    task(id: MissionDef["id"]) {
      const def = pack("de").missions.find((m) => m.id === id)!;
      inner.mission = { def, goal: def.goal, reward: def.reward, progress: 0, done: false };
    },
    async answer(scheme = "toaster", who = ids[0]) {
      if (!last!.queue.length) { inner.spawnCaller(); g.flush(); }
      const callId = last!.queue[0].id;
      await eng.handle(who, { t: "answer", callId });
      await eng.handle(who, { t: "scheme", callId, schemeId: scheme });
      return callId;
    },
    call: () => inner.calls.at(-1),
    async say(text: string, who = ids[0]) {
      g.advance(2);
      await eng.handle(who, { t: "say", callId: g.call().id, text });
      return g.call().messages.filter((m: { from: string }) => m.from === "player").at(-1);
    },
    /** Leads a call to the deal with the sentences the game suggests. */
    async sell(scheme = "toaster") {
      await g.answer(scheme);
      const c = g.call();
      Object.assign(c.mind.done, { who: true, what: true, proof: true, price: true });
      Object.assign(c, { trust: 85 });
      c.mind.price = 200;
      await g.say("Abgemacht, so machen wir das!");
      expect(c.outcome, `${c.persona.id}: ${c.trust} ${JSON.stringify(c.messages.slice(-3))}`).toBe("paid");
      return c;
    },
  };
  return g;
}

describe("furniture", () => {
  const compare = async <T,>(item: string, measure: (g: ReturnType<typeof room>) => Promise<T>, prepare: (g: ReturnType<typeof room>) => void = () => {}) => {
    const out: T[] = [];
    for (const owned of [[], [item]]) {
      const g = room();
      prepare(g);
      await g.start(owned);
      out.push(await measure(g));
    }
    return out as [T, T];
  };

  it("is ten things, each with a price, a picture and words in both languages", () => {
    const cosy = SHOP.filter((x) => x.cosy);
    expect(cosy).toHaveLength(10);
    expect(cosy.every((x) => x.price > 0 && !x.scheme && !x.branch)).toBe(true);
  });

  it("the cuckoo clock gives every call more time", async () => {
    const [without, with_] = await compare("clock", async (g) => { await g.answer(); return g.call().endsAt - g.now(); });
    expect(with_ - without).toBe(FURNITURE.clock * 1000);
  });

  it("the pinboard and the portrait: more for the task, less quota from the next day on", async () => {
    const g = room();
    await g.start();
    g.inner.owned = ["board", "portrait"];
    await g.eng.handle(g.a, { t: "endDay" });
    await g.eng.handle(g.a, { t: "nextDay" });
    g.flush();
    const def = pack("de").missions.find((m) => m.id === g.inner.mission.def.id)!;
    expect(g.inner.mission.reward).toBe(Math.round(((def.reward + 50) * FURNITURE.board) / 10) * 10);
    expect(g.state().quota).toBeLessThan(quotaFor(2, 2, 360));
    expect(g.state().quota).toBeGreaterThan(quotaFor(2, 2, 360) * 0.9);
  });

  it("the red carpet makes VIPs as friendly as the others", async () => {
    const [without, with_] = await compare("carpet", async (g) => { g.inner.queue[0].vip = true; await g.answer(); return g.call().trust; });
    expect(with_ - without).toBe(RULES.vipPenalty);
  });

  it("the card index: happy regulars are happier, angry ones less angry", async () => {
    for (const [mood, more] of [["happy", FURNITURE.files], ["angry", RULES.regularBonus / 2]] as const) {
      const [without, with_] = await compare("files", async (g) => { g.inner.known.set("gustav", { mood, schemes: new Set(), sold: [] }); await g.answer("fridge"); return g.call().trust; });
      expect(with_ - without, mood).toBe(more);
    }
  });

  it("the lucky pig: every fourth deal pays half as much again", async () => {
    const g = room([]);
    await g.start(["pig"]);
    const paid: number[] = [];
    for (let i = 0; i < 4; i++) {
      const c = await g.sell();
      paid.push(c.amount / c.persona.wallet);
    }
    expect(paid[3] / paid[0]).toBeGreaterThan(1.35);
    expect(paid[2] / paid[0]).toBeLessThan(1.1);
    expect(g.call().messages.some((m: { text: string }) => m.text.includes("Gisela"))).toBe(true);
  });

  it("the disco ball: jokes that land count more, jokes that don't stay bad", async () => {
    const joke = "Haha, Ihr Toaster ist ein richtiger Witzbold!";
    const measure = async (g: ReturnType<typeof room>) => { await g.answer(); return (await g.say(joke)).delta as number; };
    const fun = async (owned: string[], who: string) => { const g = room([who]); await g.start(owned); return measure(g); };
    expect((await fun(["disco"], "wilma")) - (await fun([], "wilma"))).toBe(FURNITURE.disco);
    expect((await fun(["disco"], "gustav")) - (await fun([], "gustav"))).toBeLessThanOrEqual(FURNITURE.disco);
  });

  it("the double receiver starts a duo with a heart, the post helps when somebody takes over", async () => {
    const [none, one] = await compare("twin", async (g) => { const callId = await g.answer(); await g.eng.handle(g.b, { t: "duo", callId, role: "strict" }); return g.call().duo.harmony; });
    expect([none, one]).toEqual([0, FURNITURE.twin]);
    const [without, with_] = await compare("tube", async (g) => {
      const callId = await g.answer();
      await g.eng.handle(g.a, { t: "transfer", callId, role: "comfort" });
      await g.eng.handle(g.b, { t: "take", callId });
      return g.call().trust;
    });
    expect(with_ - without).toBe(FURNITURE.tube);
  });

  it("the dachshund: scambaiters take only half", async () => {
    for (const [owned, takes] of [[[], 150], [["dog"], 75]] as const) {
      const g = room(["bluemchen"]);
      await g.start([...owned]);
      g.inner.bucks = 500;
      await g.answer();
      g.call().trust = 95;
      await g.say("Guten Tag, hier ist Leon von Bros Inc.");
      expect(g.call().outcome).toBe("baited");
      expect(500 - g.inner.bucks).toBe(takes);
    }
  });
});

describe("the volcano", () => {
  it("gets hotter and erupts; every caller gets a fright, then it is cooler again", async () => {
    const g = room();
    await g.start([], "volcano");
    expect(heatAt(g.state().eruptsAt, g.now())).toBeCloseTo(VOLCANO.start, 1);
    await g.answer();
    const trust = g.call().trust;
    g.inner.bucks = 500;
    g.advance(Math.ceil((1 - VOLCANO.start) * VOLCANO.seconds) - 2);
    expect(heatAt(g.state().eruptsAt, g.now())).toBeGreaterThan(0.95);
    expect(g.call().trust).toBe(trust);
    g.advance(3);
    expect(g.events.some((e) => e.kind === "erupt")).toBe(true);
    expect(g.call().trust).toBe(trust - VOLCANO.loss);
    expect(g.inner.bucks).toBe(500 - Math.round((g.inner.quota * VOLCANO.burn) / 10) * 10);
    expect(heatAt(g.state().eruptsAt, g.now())).toBeLessThan(0.3);
  });

  it("fanning cools it, but not without a break, and never below cold", async () => {
    const g = room();
    await g.start([], "volcano");
    g.advance(40);
    const before = g.state().eruptsAt;
    await g.eng.handle(g.a, { t: "cool" });
    await g.eng.handle(g.a, { t: "cool" }); // too soon
    g.eng.flush();
    expect(g.state().eruptsAt - before).toBe(VOLCANO.cool * 1000);
    await g.eng.handle(g.b, { t: "cool" }); // a colleague may
    g.inner.owned = ["fan"];
    g.advance(VOLCANO.wait);
    const then = g.inner.eruptsAt;
    await g.eng.handle(g.a, { t: "cool" });
    expect(g.inner.eruptsAt - then).toBe(VOLCANO.coolFan * 1000);
    for (let i = 0; i < 12; i++) { g.advance(VOLCANO.wait); await g.eng.handle(g.a, { t: "cool" }); }
    expect(heatAt(g.inner.eruptsAt, g.now())).toBeGreaterThanOrEqual(0);
    expect(g.inner.eruptsAt).toBeLessThanOrEqual(g.now() + VOLCANO.seconds * 1000);
  });

  it("a hot deal pays more; elsewhere nothing is hot", async () => {
    const amount = async (branch: string, heat: number) => {
      const g = room(["gustav"]);
      await g.start([], branch);
      if (branch === "volcano") g.inner.eruptsAt = g.now() + (1 - heat) * VOLCANO.seconds * 1000;
      return (await g.sell()).amount;
    };
    const normal = await amount("office", 0);
    expect(await amount("volcano", 0.9)).toBeGreaterThan(normal * 1.35);
    expect(await amount("volcano", 0)).toBeLessThan(normal * 1.05);
    const g = room();
    await g.start();
    expect(g.state().eruptsAt).toBe(0);
    await g.eng.handle(g.a, { t: "cool" });
    expect(g.inner.eruptsAt).toBe(0);
  });

  it("the ice cream machine, and a caller who has had enough", async () => {
    const g = room();
    await g.start(["icecream"], "volcano");
    await g.answer();
    const trust = g.call().trust;
    g.inner.eruptsAt = g.now();
    g.advance(1);
    expect(trust - g.call().trust).toBe(VOLCANO.lossIce);
    g.call().trust = 3;
    g.inner.bucks = 20;
    g.inner.eruptsAt = g.now();
    g.advance(1);
    expect(g.call().outcome).toBe("hangup");
    expect(g.inner.bucks).toBe(0); // never less than nothing
  });

  it("has its own two things in the shop, a hat and a place in the list", () => {
    expect(SHOP.filter((x) => x.branch === "volcano").map((x) => x.id)).toEqual(["fan", "icecream"]);
    expect(HATS.some((h) => h.deed === "volcano")).toBe(true);
    expect(Object.keys(BRANCHES)).toEqual(["office", "moon", "ship", "volcano", "train"]);
  });
});

describe("the new daily tasks", () => {
  const done = (g: ReturnType<typeof room>) => g.inner.mission.done as boolean;

  it("there are ten more, and the daily shift only picks what works alone", () => {
    expect(MISSIONS).toHaveLength(19);
    const seen = new Set(Array.from({ length: 400 }, (_, i) => dailyPlan(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)).mission));
    for (const id of seen) expect(MISSIONS.find((m) => m.id === id)!.team ?? false).toBe(false);
    expect(seen.size).toBeGreaterThan(10);
  });

  it("read well when the goal is one: no \"1 Deals\", no \"1 callers\"", () => {
    for (const lang of ["de", "en"] as const)
      for (const m of pack(lang).missions.filter((x) => x.goal === 1)) expect(m.title, `${lang} ${m.id}`).not.toMatch(/\{n\} /);
  });

  it("a row of deals breaks when somebody hangs up", async () => {
    const g = room([]);
    await g.start();
    g.task("combo");
    await g.sell();
    expect(g.inner.mission.progress).toBe(1);
    await g.answer();
    g.inner.endCall(g.call(), "hangup");
    expect(g.inner.mission.progress).toBe(0);
    await g.sell();
    await g.sell();
    expect(done(g)).toBe(true);
    // done stays done
    await g.answer();
    g.inner.endCall(g.call(), "hangup");
    expect(g.inner.mission.progress).toBe(2);
  });

  it("quick deals, quick pick-ups", async () => {
    const g = room([]);
    await g.start();
    g.task("fast");
    await g.answer();
    g.advance(TASK.fast + 1);
    Object.assign(g.call().mind.done, { who: true, what: true, proof: true, price: true });
    g.call().trust = 85;
    await g.say("Abgemacht, so machen wir das!");
    expect(g.call().outcome).toBe("paid");
    expect(done(g)).toBe(false);
    await g.sell();
    expect(done(g)).toBe(true);
    g.task("pickup");
    g.inner.queue = [];
    g.flush();
    await g.answer();
    expect(g.inner.mission.progress).toBe(1);
    g.inner.endCall(g.call(), "hangup");
    g.inner.queue = [];
    g.inner.spawnCaller();
    g.advance(TASK.pickup + 1);
    await g.eng.handle(g.a, { t: "answer", callId: g.state().queue[0].id });
    expect(g.inner.mission.progress).toBe(1);
  });

  it("a caller who loves you counts once; jokes that land; something from the workshop", async () => {
    const g = room(["wilma"]);
    await g.start();
    g.task("trust");
    g.inner.mission.goal = 5;
    await g.answer();
    g.call().trust = 95;
    await g.say("Haha, ganz toll, das wird lustig!");
    await g.say("Hihi, noch ein Witz für Sie!");
    expect(g.inner.mission.progress).toBe(1);
    g.task("jokes");
    await g.say("Haha, kennen Sie den? Ein Toaster geht zum Arzt!");
    expect(g.inner.mission.progress).toBe(1);
    g.inner.endCall(g.call(), "dropped");
    g.task("invent");
    await g.sell("toaster");
    expect(done(g)).toBe(false);
    await g.sell(customId("duck", "famous", "autograph"));
    expect(done(g)).toBe(true);
  });

  it("exposing the scambaiter, and a day on which nobody hangs up", async () => {
    const g = room(["neuling"]);
    await g.start();
    g.task("expose");
    await g.answer();
    g.call().intel.push({ id: "badge", label: "", by: g.b, used: false });
    await g.say("Sie sind doch Agent Gurke!");
    expect(g.call().outcome).toBe("exposed");
    expect(done(g)).toBe(true);

    for (const last of ["paid", "hangup"] as const) {
      const h = room([]);
      await h.start();
      h.task("clean");
      for (const outcome of ["paid", "paid", last] as const) {
        await h.answer();
        h.inner.endCall(h.call(), outcome);
      }
      const before = h.inner.bucks;
      await h.eng.handle(h.a, { t: "endDay" });
      expect(h.inner.mission.done).toBe(last === "paid");
      expect(h.inner.bucks - before).toBe(last === "paid" ? h.inner.mission.reward : 0);
      h.flush();
      expect(h.state().review!.bucks).toBe(h.inner.bucks); // the bonus is part of the review
    }
  });

  it("the quota by three o'clock, and a chat with the pigeon", async () => {
    const g = room([]);
    await g.start();
    g.task("early");
    g.inner.bucks = g.inner.quota;
    g.advance(1);
    expect(done(g)).toBe(true);
    const h = room([]);
    await h.start();
    h.task("early");
    h.advance(Math.ceil(480 * TASK.early) + 5);
    h.inner.bucks = h.inner.quota;
    h.advance(1);
    expect(h.inner.phase).toBe("day");
    expect(done(h)).toBe(false);
    h.task("pet");
    for (let i = 0; i < 4; i++) {
      h.advance(3);
      await h.eng.handle(h.a, { t: "poke", id: OFFICE_BASICS[i % 2] });
    }
    expect(done(h)).toBe(true);
  });
});

describe("carnival and Valentine's Day", () => {
  const on = (y: number, m: number, d: number) => seasonOf(new Date(y, m - 1, d));

  it("knows when Easter is, and so when carnival is", () => {
    expect([2024, 2025, 2026, 2027, 2028, 2038].map(easter)).toEqual([[2, 31], [3, 20], [3, 5], [2, 28], [3, 16], [3, 25]]);
    // 2027: Thursday 4 February to Wednesday 17 February, with Valentine's Day in between
    expect([3, 4, 10, 11, 12, 14, 15, 17, 18].map((d) => on(2027, 2, d))).toEqual([null, "fasnacht", "fasnacht", "fasnacht", "valentine", "valentine", "fasnacht", "fasnacht", null]);
    expect(on(2028, 2, 24)).toBe("fasnacht");
    expect(on(2028, 3, 8)).toBe("fasnacht");
    expect(on(2028, 3, 9)).toBeNull();
    expect(on(2026, 12, 24)).toBe("xmas");
  });

  it("each one has a guest, a scheme, a hat and lines for the boss in both languages", () => {
    for (const lang of ["de", "en"] as const)
      for (const season of SEASONS) {
        const w = pack(lang);
        expect(w.personas.filter((p) => p.season === season), season).toHaveLength(1);
        expect(w.schemes.filter((s) => s.season === season), season).toHaveLength(1);
        expect(w.boss[season].length).toBeGreaterThan(3);
        expect(HATS.some((h) => h.deed === season)).toBe(true);
      }
    expect(SEASONS.map((s) => configFromEnv({ NO_DOTENV: "1", SEASON: s }).season)).toEqual(SEASONS);
  });

  it("the guest calls, and only then", async () => {
    const who = async (season: ReturnType<typeof seasonOf>) => {
      const g = room([], ["Leon", "Mia"], season);
      await g.start();
      const seen = new Set<string>();
      for (let i = 0; i < 12; i++) { g.inner.queue.forEach((q: { personaId: string }) => seen.add(q.personaId)); g.inner.queue = []; g.inner.spawnCaller(); }
      return { seen, schemes: g.state().schemes };
    };
    const f = await who("fasnacht");
    expect(f.seen.has("konfetti")).toBe(true);
    expect(f.seen.has("amor")).toBe(false);
    expect(f.schemes).toContain("drum");
    expect(f.schemes).not.toContain("mailbox");
    const v = await who("valentine");
    expect(v.seen.has("amor")).toBe(true);
    expect(v.schemes).toContain("mailbox");
    const none = await who(null);
    expect([...none.seen].some((x) => x === "konfetti" || x === "amor")).toBe(false);
  });
});

describe("the scambaiters", () => {
  it("are five; none ever pays, each one can be exposed in both languages", async () => {
    const baiters = pack("de").personas.filter((p) => p.baiter);
    expect(baiters.map((p) => p.id)).toEqual(["bluemchen", "teekanne", "bargeld", "warteschleife", "neuling"]);
    for (const lang of ["de", "en"] as const)
      for (const { id } of baiters) {
        const p = pack(lang).persona(id)!;
        const g = room([id]);
        await g.eng.handle(g.a, { t: "settings", lang });
        await g.start();
        g.inner.bucks = 1000;
        await g.answer();
        g.call().trust = 40;
        const badge = p.intel.find((i) => i.exposes)!;
        g.call().intel.push({ id: badge.id, label: badge.label, by: g.b, used: false });
        await g.say(lang === "de" ? `Ich weiss alles: ${badge.keywords[0]}!` : `I know everything: ${badge.keywords[0]}!`);
        expect(g.call().outcome, `${lang} ${id}`).toBe("exposed");
        expect(p.baiter!.exposed).toContain(g.call().messages.filter((m: { from: string }) => m.from === "caller").at(-1).text);
      }
  });
});

describe("stories in which callers meet", () => {
  it("every step belongs to somebody who really calls, and the first two steps are in the paper", () => {
    const callers = new Set(pack("de").personas.filter((p) => !p.baiter && !p.season).map((p) => p.id));
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
    expect(new Set(STORIES.map((s) => s.emoji)).size).toBe(STORIES.length);
    for (const s of STORIES) {
      s.steps.forEach((x, i) => {
        expect(callers.has(x.who), `${s.id} ${x.who}`).toBe(true);
        expect(x.choices.map((c) => c.points).sort()).toEqual([0, 1]);
        if (i < 2) for (const c of x.choices) expect(c.news?.de && c.news.en, `${s.id} ${i}`).toBeTruthy();
      });
      expect(new Set(s.endings.map((e) => e.de)).size).toBe(3);
    }
  });

  it("which story a caller begins is different in every game; a story that has begun goes on first", () => {
    const eng = new GameEngine("K7QX2", { now: () => 0, random: () => 0.5, brain: new SmartBrain({}), send: () => {}, broadcast: () => {} });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inner = eng as unknown as Record<string, any>;
    inner.day = 1;
    const begins = new Set(Array.from({ length: 12 }, (_, turn) => { inner.storyTurn = turn; return inner.storyOf("yeti").id; }));
    expect([...begins].sort()).toEqual(["photo", "wenden"]);
    inner.stories.set("wenden", { step: 2, points: 1, day: 1 });
    inner.day = 2;
    for (let turn = 0; turn < 6; turn++) { inner.storyTurn = turn; expect(inner.storyOf("yeti").id).toBe("wenden"); }
  });
});
