import { describe, expect, it } from "vitest";
import { COURSE, COURSES, MOTTOS, RULES, cleanSave, offerCourses, quotaFor, type CourseId, type RoomState, type SaveGame } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(players = ["Leon", "Mia"], first = ["gustav"]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const saves: (SaveGame | null)[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t, random: () => 0.5, brain: new SmartBrain({ random: () => 0.6 }), daySecondsOverride: 480, happenings: false, season: () => null, firstCallers: [...first],
    send: (_to, msg) => void (msg.t === "save" && saves.push(msg.save)),
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const ids = players.map((name) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inner = eng as unknown as Record<string, any>;
  const g = {
    eng, inner, saves, a: ids[0], b: ids[1], ids, state: () => last!, now: () => t,
    advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } eng.flush(); },
    flush: () => { inner.touch(); eng.flush(); },
    async start(courses: CourseId[] = []) {
      inner.courses = [...courses];
      await eng.handle(ids[0], { t: "start" });
      inner.baiters = 9;
      g.flush();
      return g;
    },
    async answer(who = ids[0], scheme = "toaster") {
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
      return g.call().messages.filter((m: { from: string }) => m.from === "player").at(-1) as { delta: number; notes: string[] };
    },
    async sell() {
      await g.answer();
      const c = g.call();
      Object.assign(c.mind.done, { who: true, what: true, proof: true, price: true });
      c.trust = 85;
      c.mind.price = 200;
      await g.say("Abgemacht, so machen wir das!");
      expect(c.outcome, c.persona.id).toBe("paid");
      return c.amount / c.persona.wallet;
    },
  };
  return g;
}
/** The same thing without and with a course. */
async function both<T>(id: CourseId, measure: (g: ReturnType<typeof room>) => Promise<T>, first = ["gustav"]): Promise<[T, T]> {
  return [await measure(await room(undefined, first).start()), await measure(await room(undefined, first).start([id]))];
}

describe("choosing a course", () => {
  it("every course says what is good about it and what the catch is, in both languages", () => {
    expect(COURSES).toHaveLength(16);
    expect(new Set(COURSES.map((c) => c.emoji)).size).toBe(16);
    for (const c of COURSES) for (const lang of ["de", "en"] as const) expect(c.name[lang] && c.good[lang] && c.catch[lang], c.id).toBeTruthy();
  });

  it("offers three new ones; when all are taken there are none left", () => {
    let seed = 5;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const have: CourseId[] = [];
    for (;;) {
      const offer = offerCourses(have, random);
      expect(new Set(offer).size).toBe(offer.length);
      expect(offer.some((x) => have.includes(x))).toBe(false);
      if (!offer.length) break;
      have.push(offer[0]);
    }
    expect(have).toHaveLength(COURSES.length);
  });

  it("the team votes after the shift; the most votes win, nobody has to", async () => {
    const g = await room(["Leon", "Mia", "Sam"]).start();
    await g.eng.handle(g.a, { t: "endDay" });
    const [x, y] = g.state().courseOffer;
    expect(g.state().courseOffer).toHaveLength(3);
    await g.eng.handle(g.a, { t: "course", id: x });
    await g.eng.handle(g.b, { t: "course", id: y });
    await g.eng.handle(g.ids[2], { t: "course", id: x });
    await g.eng.handle(g.ids[2], { t: "course", id: y }); // changed their mind
    await g.eng.handle(g.a, { t: "course", id: "hacking" as CourseId });
    expect(g.state().courseVotes[y]).toHaveLength(2);
    await g.eng.handle(g.a, { t: "toShop" });
    expect(g.state().courseVotes[y]).toHaveLength(2); // still open in the shop
    await g.eng.handle(g.a, { t: "nextDay" });
    expect(g.state().courses).toEqual([y]);
    expect(g.state().courseOffer).toEqual([]);
    await g.eng.handle(g.a, { t: "endDay" });
    expect(g.state().courseOffer).not.toContain(y);
    await g.eng.handle(g.a, { t: "nextDay" });
    expect(g.state().courses).toEqual([y]); // no votes, no course
  });

  it("is part of a saved game; the shift of the day has none", async () => {
    const g = await room().start(["zen"]);
    await g.eng.handle(g.a, { t: "endDay" });
    const save = cleanSave(JSON.parse(JSON.stringify(g.saves.at(-1))))!;
    expect(save.courses).toEqual(["zen"]);
    expect(save.courseOffer).toEqual(g.state().courseOffer);
    expect(cleanSave({ ...save, courses: ["zen", "zen", "x", 7], courseOffer: ["zen", "sweet"] })).toMatchObject({ courses: ["zen"], courseOffer: ["sweet"] });
    const { courses: _c, courseOffer: _o, ...old } = save;
    expect(cleanSave(old)).toMatchObject({ courses: [], courseOffer: [] }); // games from before
    const h = room();
    await h.eng.handle(h.a, { t: "restore", save });
    expect(h.inner.courses).toEqual(["zen"]);
    const d = room();
    d.inner.courses = ["greedy", "nightowl"];
    await d.eng.handle(d.a, { t: "settings", mode: "daily" });
    await d.eng.handle(d.a, { t: "start" });
    expect(d.state().courses).toEqual([]);
    expect(d.inner.has("greedy")).toBe(false);
  });
});

describe("what the courses do", () => {
  const trust = async (g: ReturnType<typeof room>) => { await g.answer(); return g.call().trust as number; };
  it("cold start and luxury sales change how a call begins", async () => {
    let [a, b] = await both("coldcall", trust);
    expect(b - a).toBe(COURSE.coldcall);
    [a, b] = await both("greedy", trust);
    expect(a - b).toBe(COURSE.greedyTrust);
  });

  it("cold start: only the first bad sentence counts double", async () => {
    const bad = async (g: ReturnType<typeof room>) => { await g.answer(); g.call().trust = 80; const one = (await g.say("Zahlen Sie sofort, aber schnell!")).delta; return [one, g.call().stumbled]; };
    const [plain, cold] = await both("coldcall", bad);
    expect(cold[0]).toBe((plain[0] as number) * 2);
    expect(cold[1]).toBe(true);
  });

  it("compliments and jokes: for those who like them", async () => {
    const say = (text: string) => async (g: ReturnType<typeof room>) => { await g.answer(); return (await g.say(text)).delta; };
    let [a, b] = await both("sweet", say("Sie sind ja so klug und charmant!"), ["kiki"]);
    expect(b - a).toBe(COURSE.sweet);
    [a, b] = await both("joker", say("Haha, ein Witz über Ihren Toaster!"), ["wilma"]);
    expect(b - a).toBe(COURSE.joker);
    [a, b] = await both("joker", say("Haha, ein Witz über Ihren Toaster!"), ["paragraf"]);
    expect(b - a).toBe(-COURSE.joker);
  });

  it("deals: luxury, insurance, breathing, quick ones, the last and the first minute", async () => {
    const pay = async (g: ReturnType<typeof room>) => { g.advance(70); return g.sell(); };
    const ratio = async (id: CourseId, m = pay) => { const [a, b] = await both(id, m); return b / a; };
    expect(await ratio("greedy")).toBeCloseTo(COURSE.greedyPay, 1);
    expect(await ratio("insurance")).toBeCloseTo(COURSE.insurancePay, 1);
    expect(await ratio("zen")).toBeCloseTo(COURSE.zenPay, 1);
    expect(await ratio("speed")).toBeCloseTo(COURSE.speedPay, 1);
    expect(await ratio("sprint")).toBe(1);
    expect(await ratio("sprint", (g) => g.sell())).toBeCloseTo(COURSE.sprintSlow, 1);
    expect(await ratio("sprint", async (g) => { g.inner.dayEndsAt = g.now() + 40_000; return g.sell(); })).toBeCloseTo(COURSE.sprintPay, 1);
  });

  it("a deep breath: once per call nobody hangs up", async () => {
    const g = await room().start(["zen"]);
    await g.answer();
    g.call().trust = 2;
    await g.say("Zahlen Sie sofort, Sie Trottel!");
    expect(g.call().outcome).toBeUndefined();
    expect(g.call().trust).toBe(COURSE.zenTrust);
    g.call().trust = 2;
    await g.say("Schnell, Sie Trottel, jetzt sofort zahlen!");
    expect(g.call().outcome).toBe("hangup");
  });

  it("insurance and being on a roll", async () => {
    const g = await room().start(["insurance", "rush"]);
    await g.answer();
    g.inner.endCall(g.call(), "hangup");
    expect(g.inner.bucks).toBe(COURSE.insurance);
    await g.answer();
    const text = "Guten Tag, hier ist Leon von Bros Inc.";
    expect((await g.say(text)).notes.join()).toContain("Kater");
    g.inner.endCall(g.call(), "dropped");
    await g.sell();
    await g.answer();
    expect((await g.say(text)).notes.join()).toContain("Siegesrausch");
    g.inner.endCall(g.call(), "dropped");
    g.advance(COURSE.rushSeconds + 1);
    await g.answer();
    expect((await g.say(text)).notes.join()).not.toMatch(/Kater|Siegesrausch/);
  });

  it("hacked info, time for hacking, and the end of the shift", async () => {
    const intel = async (g: ReturnType<typeof room>) => {
      await g.answer();
      g.call().intel.push({ id: "hamster", label: "", by: g.b, used: false });
      return (await g.say("Wie geht es Sir Knabberton?")).delta;
    };
    const [a, b] = await both("nerd", intel);
    expect(b - a).toBe(COURSE.nerd);
    const time = async (g: ReturnType<typeof room>) => { const callId = await g.answer(); await g.eng.handle(g.b, { t: "hack", callId }); return g.inner.hacks.get(g.b).endsAt - g.now(); };
    const [c, d] = await both("nerd", time);
    expect(c - d).toBe(COURSE.nerdLess * 1000);
    const night = await room().start(["nightowl"]);
    expect(night.inner.dayEndsAt - night.now()).toBe((480 + COURSE.nightSeconds) * 1000);
    expect(night.state().quota).toBe(Math.round((quotaFor(1, 2, RULES.defaultDaySeconds) * COURSE.nightQuota) / 50) * 50);
  });

  it("two VIPs, two labelled scambaiters, patient callers", async () => {
    const calls = async (courses: CourseId[], day = 2) => {
      const g = room(undefined, []);
      let seed = 11;
      g.inner.io.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      g.inner.courses = courses;
      await g.eng.handle(g.a, { t: "start" });
      while (g.inner.day < day) { await g.eng.handle(g.a, { t: "endDay" }); await g.eng.handle(g.a, { t: "nextDay" }); }
      const seen = [...g.inner.queue];
      for (let i = 0; i < 25; i++) { g.inner.queue = []; g.inner.spawnCaller(); seen.push(...g.inner.queue); }
      return { vips: seen.filter((q) => q.vip).length, suspects: seen.filter((q) => q.suspect).length, wait: seen[0].expiresAt - seen[0].since };
    };
    const [plain, all] = [await calls([]), await calls(["vipclub", "detective", "patience"])];
    expect(plain).toMatchObject({ vips: 1, suspects: 0 });
    expect(all).toMatchObject({ vips: 2, suspects: 2 });
    expect(all.wait).toBe(plain.wait * COURSE.patience);
  });

  it("the detective class pays more for exposing somebody", async () => {
    const expose = async (g: ReturnType<typeof room>) => {
      await g.answer();
      g.call().intel.push({ id: "badge", label: "", by: g.b, used: false });
      await g.say("Sie sind doch Agent Brösel!");
      return g.call().amount;
    };
    expect(await both("detective", expose, ["bluemchen"])).toEqual([50, COURSE.expose]);
  });

  it("voice training: no role is wrong; rhetoric: the motto counts twice, or costs", async () => {
    const fit = async (g: ReturnType<typeof room>) => { const callId = await g.answer(); await g.eng.handle(g.a, { t: "transfer", callId, role: "show" }); await g.eng.handle(g.b, { t: "take", callId }); return g.call().role.fit; };
    expect(await both("mime", fit)).toEqual(["bad", "ok"]);
    const motto = (text: string) => async (g: ReturnType<typeof room>) => { g.inner.motto = { id: "question", extra: "" }; await g.answer(); return (await g.say(text)).delta; };
    let [a, b] = await both("rhetoric", motto("Wissen Sie, dass hier Bros Inc. ist?"));
    expect(b - a).toBe(MOTTOS.find((m) => m.id === "question")!.trust);
    [a, b] = await both("rhetoric", motto("Hier ist Bros Inc."));
    expect(a - b).toBe(COURSE.rhetoricMiss);
  });
});
