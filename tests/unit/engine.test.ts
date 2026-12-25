import { beforeEach, describe, expect, it } from "vitest";
import { HACK_KINDS, PERSONAS, pack, priceFor, quotaFor, roleFit, seasonOf, type RoomState, type ServerMsg, ROLES, ROLE_FIT, ROLE_OFFER, offerRoles } from "../../shared/src";
import { SmartBrain, createMind, voiceOf } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";
import { rightTap, wrongTap } from "../hacker";

function setup(daySeconds = 120, happenings = false, firstCallers: string[] = [], season: "xmas" | null = null, bigClient?: string) {
  let t = 1_000_000;
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sent: { to: string; msg: ServerMsg }[] = [];
  let last: RoomState | null = null;
  const events: ServerMsg[] = [];
  const eng = new GameEngine("K7QX2", {
    now: () => t,
    random,
    brain: new SmartBrain({ random: () => 0.6 }),
    daySecondsOverride: daySeconds,
    happenings,
    season: () => season,
    firstCallers: [...firstCallers],
    bigClient,
    send: (to, msg) => sent.push({ to, msg }),
    broadcast: (msg) => {
      if (msg.t === "state") last = msg.state;
      else events.push(msg);
    },
  });
  return {
    eng,
    sent,
    events,
    state: () => last!,
    advance: (ms: number) => {
      for (let i = 0; i < ms; i += 1000) {
        t += 1000;
        eng.tick();
      }
    },
    skip: (ms: number) => (t += ms),
  };
}

/** Finishes the hack of a player, whatever minigame it is. */
async function hackIt(h: { eng: GameEngine; state: () => RoomState }, id: string) {
  for (let i = 0; i < 12; i++) {
    const hk = h.state().hacks.find((k) => k.playerId === id);
    if (!hk || hk.result) return;
    await h.eng.handle(id, { t: "tap", index: rightTap(hk) });
  }
}

/** Goes on without the finale (for tests that need many days). */
const endless = (h: { eng: GameEngine }) => ((h.eng as unknown as { weeks: number }).weeks = 999);

describe("GameEngine", () => {
  let g: ReturnType<typeof setup>;
  let a: string, b: string;
  beforeEach(() => {
    g = setup(120, false, ["gustav"]);
    a = g.eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
    b = g.eng.join({ name: "Mia", color: "#ff5d8f", hair: "bun" })!.id;
  });

  it("first player is host, only the host starts", async () => {
    expect(g.state().hostId).toBe(a);
    await g.eng.handle(b, { t: "start" }); // not host
    expect(g.state().phase).toBe("lobby");
    await g.eng.handle(a, { t: "start" });
    expect(g.state().phase).toBe("day");
    expect(g.state().queue.length).toBe(1);
  });

  it("rejects a 9th player and gives a seat back by token", () => {
    const tokens: string[] = [];
    for (let i = 0; i < 6; i++) tokens.push(g.eng.join({ name: `P${i}`, color: "", hair: "" })!.token);
    expect(g.eng.join({ name: "Nine", color: "", hair: "" })).toBeNull();
    const seat = g.eng.join({ name: "?", color: "", hair: "", token: tokens[0] });
    expect(seat?.token).toBe(tokens[0]);
  });

  it("a whole day: call, hack intel, pay, quota, review, shop, next day", async () => {
    await g.eng.handle(a, { t: "start" });
    // make sure Gustav is in the queue
    let q = g.state().queue.find((x) => x.personaId === "gustav");
    for (let i = 0; !q && i < 40; i++) {
      g.advance(1000);
      q = g.state().queue.find((x) => x.personaId === "gustav");
      const other = g.state().queue.find((x) => x.personaId !== "gustav");
      if (!q && other) {
        await g.eng.handle(b, { t: "answer", callId: other.id });
        await g.eng.handle(b, { t: "hangup", callId: other.id });
      }
    }
    expect(q).toBeTruthy();
    await g.eng.handle(a, { t: "answer", callId: q!.id });
    let call = g.state().calls.find((c) => c.id === q!.id)!;
    expect(call.playerId).toBe(a);
    await g.eng.handle(a, { t: "scheme", callId: call.id, schemeId: "cloud" }); // not unlocked yet
    expect(g.state().calls[0].schemeId).toBeNull();
    await g.eng.handle(a, { t: "scheme", callId: call.id, schemeId: "toaster" });
    call = g.state().calls.find((c) => c.id === q!.id)!;
    expect(call.schemeId).toBe("toaster");
    expect(call.messages.at(-1)!.from).toBe("caller");

    // Mia hacks Gustav's computer
    await g.eng.handle(b, { t: "hack", callId: call.id });
    const hack = g.state().hacks.find((h) => h.playerId === b)!;
    await g.eng.handle(b, { t: "tap", index: hack.grid.indexOf(hack.sequence[0]) === 0 ? 1 : 0 }); // a miss costs time
    expect(g.state().hacks[0].endsAt).toBe(hack.endsAt - 2000);
    for (const code of hack.sequence) await g.eng.handle(b, { t: "tap", index: hack.grid.indexOf(code) });
    const done = g.state().hacks.find((h) => h.playerId === b)!;
    expect(done.result).toBe("win");
    call = g.state().calls.find((c) => c.id === q!.id)!;
    expect(call.intel[0].label).toContain("Knabberton");

    // Leon talks Gustav into it, using the intel
    const lines = [
      "Guten Tag Herr Grummelbart, hier ist Leon von Bros Inc. Ihr Toaster hat einen Virus, er hustet Krümel!",
      "Sir Knabberton war gefährlich nah am Toaster, die Möwe Helga hat es gesehen.",
      "Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe, wie früher auf dem Leuchtturm.",
      "Die Toaster-Impfung kostet nur 200 Bro-Bucks.",
      "Abgemacht? Dann überweisen Sie bitte die 200 Bro-Bucks.",
      "Sind wir uns einig? Dann überweisen Sie jetzt.",
    ];
    for (const text of lines) {
      if (g.state().calls.find((c) => c.id === q!.id)!.ended) break;
      g.skip(2000);
      await g.eng.handle(a, { t: "say", callId: call.id, text });
    }
    call = g.state().calls.find((c) => c.id === q!.id)!;
    expect(call.outcome).toBe("paid");
    expect(call.intel[0].used).toBe(true);
    expect(g.state().bucks).toBeGreaterThan(0);
    expect(g.events.some((e) => e.t === "event" && e.event.kind === "paid")).toBe(true);

    // chat filter
    await g.eng.handle(b, { t: "chat", text: "Gratis-Code: ABCD-1234-EFGH auf free.gift.com" });
    expect(g.state().chat.at(-1)!.text).not.toMatch(/ABCD|gift\.com/);

    // the day runs out
    g.advance(130_000);
    const s = g.state();
    expect(s.phase).toBe("review");
    expect(s.review!.stars).toBeGreaterThanOrEqual(1);
    expect(s.review!.rows.find((r) => r.playerId === a)!.award).toBe("🍞 Goldener Toaster");
    expect(s.review!.rows.find((r) => r.playerId === b)!.award).toBe("💻 Hacker-Hamster");
    expect(s.wallet).toBe(s.review!.bucks);

    // shop: only the host buys, and only what the wallet allows
    await g.eng.handle(a, { t: "toShop" });
    expect(g.state().phase).toBe("shop");
    await g.eng.handle(b, { t: "vote", itemId: "earmuffs" });
    expect(g.state().votes.earmuffs).toEqual([b]);
    await g.eng.handle(b, { t: "buy", itemId: "earmuffs" });
    expect(g.state().owned).toEqual([]);
    await g.eng.handle(a, { t: "buy", itemId: "scheme_goldfish" }); // too expensive
    expect(g.state().owned).toEqual([]);
    const before = g.state().wallet;
    await g.eng.handle(a, { t: "buy", itemId: "earmuffs" });
    expect(g.state().owned).toEqual(["earmuffs"]);
    expect(g.state().wallet).toBe(before - 150);
    await g.eng.handle(a, { t: "nextDay" });
    expect(g.state().phase).toBe("day");
    expect(g.state().day).toBe(2);
    expect(g.state().quota).toBe(1500);
  });

  it("the scambaiter strikes back, or gets exposed with the hacked badge", async () => {
    const baiter = PERSONAS.find((p) => p.baiter)!;
    const run = async (expose: boolean) => {
      const h = setup(120, false, [baiter.id]);
      const x = h.eng.join({ name: "A", color: "", hair: "" })!.id;
      const y = h.eng.join({ name: "B", color: "", hair: "" })!.id;
      await h.eng.handle(x, { t: "start" });
      let q;
      for (let i = 0; i < 200 && !q; i++) {
        h.advance(1000);
        for (const item of h.state().queue) {
          if (item.personaId === baiter.id) q = item;
          else if (!h.state().calls.some((c) => !c.ended && c.playerId === y)) {
            await h.eng.handle(y, { t: "answer", callId: item.id });
            await h.eng.handle(y, { t: "hangup", callId: item.id });
          }
        }
      }
      expect(q).toBeTruthy();
      await h.eng.handle(x, { t: "answer", callId: q!.id });
      await h.eng.handle(x, { t: "scheme", callId: q!.id, schemeId: "toaster" });
      if (expose) {
        await h.eng.handle(y, { t: "hack", callId: q!.id });
        await hackIt(h, y);
        h.skip(2000);
        await h.eng.handle(x, { t: "say", callId: q!.id, text: "Wir wissen es: Sie sind Agent Brösel!" });
      } else {
        for (let i = 0; i < 6; i++) {
          h.skip(2000);
          await h.eng.handle(x, { t: "say", callId: q!.id, text: "Ihr Garten mit den Rosen und Tomaten braucht Dünger und eine Toaster-Impfung!" });
        }
      }
      return h.state().calls.find((c) => c.id === q!.id)!.outcome;
    };
    expect(await run(false)).toBe("baited");
    expect(await run(true)).toBe("exposed");
  });

  it("colleagues listen in and whisper tips; a used tip counts", async () => {
    await g.eng.handle(a, { t: "start" });
    const q = g.state().queue[0];
    await g.eng.handle(a, { t: "answer", callId: q.id });
    await g.eng.handle(b, { t: "whisper", callId: q.id, text: "Stell dich zuerst vor!" }); // no scheme yet
    expect(g.state().calls[0].whispers).toEqual([]);
    await g.eng.handle(a, { t: "scheme", callId: q.id, schemeId: "toaster" });
    await g.eng.handle(a, { t: "whisper", callId: q.id, text: "Ich flüstere mir selbst" }); // not to yourself
    await g.eng.handle(b, { t: "whisper", callId: q.id, text: "Sag: Hier ist Leon von Bros Inc." });
    await g.eng.handle(b, { t: "whisper", callId: q.id, text: "Zu schnell hintereinander" }); // cooldown
    await g.eng.handle(b, { t: "whisper", callId: q.id, text: "www.example.com" }); // filtered (and still in cooldown)
    let call = g.state().calls[0];
    expect(call.whispers.map((w) => w.text)).toEqual(["Sag: Hier ist Leon von Bros Inc."]);
    g.skip(2000);
    await g.eng.handle(a, { t: "say", callId: q.id, text: "Sag: Hier ist Leon von Bros Inc." });
    call = g.state().calls[0];
    const mine = call.messages.filter((m) => m.from === "player").at(-1)!;
    expect(mine.notes).toContain("+ Tipp von Mia");
    expect(call.whispers[0].used).toBe(true);
    expect(g.state().players.find((p) => p.id === b)!.stats.tips).toBe(1);
  });

  it("office events: blackout pauses everything, the boss doubles the pay", async () => {
    await g.eng.handle(a, { t: "start" });
    const q = g.state().queue[0];
    await g.eng.handle(a, { t: "answer", callId: q.id });
    await g.eng.handle(a, { t: "scheme", callId: q.id, schemeId: "toaster" });
    const ends = g.state().calls[0].endsAt;
    g.eng.trigger("blackout");
    g.eng.flush();
    expect(g.state().happening?.id).toBe("blackout");
    expect(g.state().calls[0].endsAt).toBe(ends + 8000);
    const before = g.state().calls[0].messages.length;
    g.skip(2000);
    await g.eng.handle(a, { t: "say", callId: q.id, text: "Hallo?" });
    expect(g.state().calls[0].messages.length).toBe(before); // nobody can type
    g.advance(9000);
    expect(g.state().happening).toBeNull();

    g.eng.trigger("rush");
    g.eng.flush();
    expect(g.state().queue.length).toBeGreaterThanOrEqual(3);
    g.advance(7000);

    g.eng.trigger("boss");
    const lines = [
      "Guten Tag, hier ist Leon von Bros Inc. Ihr Toaster hat einen Virus, er hustet Krümel.",
      "Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.",
      "Wie früher auf dem Leuchtturm: Auf gute Geräte muss man aufpassen, wie bei Ihren Möwen.",
      "Das macht nur 200 Bro-Bucks.",
      "Abgemacht? Dann überweisen Sie bitte.",
    ];
    for (const text of lines) {
      if (g.state().calls[0].ended) break;
      g.skip(2000);
      await g.eng.handle(a, { t: "say", callId: q.id, text });
    }
    const call = g.state().calls[0];
    expect(call.outcome).toBe("paid");
    expect(call.messages.some((m) => m.text.includes("doppelt"))).toBe(true);
  });

  it("plans random office events during the day", () => {
    const h = setup(360, true);
    const x = h.eng.join({ name: "A", color: "", hair: "" })!.id;
    h.eng.join({ name: "B", color: "", hair: "" });
    void h.eng.handle(x, { t: "start" });
    const seen = new Set<string>();
    for (let i = 0; i < 340; i++) {
      h.advance(1000);
      const id = h.state().happening?.id;
      if (id) seen.add(id);
    }
    expect(seen.size).toBe(3);
  });

  /** Sells the toaster story to the caller in the queue; returns the finished call. */
  async function sell(h: ReturnType<typeof setup>, who: string, personaId: string, scheme = "toaster") {
    const q = h.state().queue.find((x) => x.personaId === personaId)!;
    expect(q, `${personaId} should ring`).toBeTruthy();
    await h.eng.handle(who, { t: "answer", callId: q.id });
    await h.eng.handle(who, { t: "scheme", callId: q.id, schemeId: scheme });
    const what = { toaster: "Ihr Toaster hat einen Virus, er hustet Krümel.", socks: "Ihre Socken sind leider abgelaufen." }[scheme]!;
    for (const text of [
      `Guten Tag, hier ist Leon von Bros Inc. ${what}`,
      "Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.",
      "Wie früher auf dem Leuchtturm: Da gab es noch Möwen und gute Geräte.",
      "Das macht nur 200 Bro-Bucks.",
      "Abgemacht? Dann überweisen Sie bitte.",
      "Einverstanden? Dann machen wir das so, bitte.",
    ]) {
      if (h.state().calls.find((c) => c.id === q.id)!.ended) break;
      h.skip(2000);
      await h.eng.handle(who, { t: "say", callId: q.id, text });
    }
    return h.state().calls.find((c) => c.id === q.id)!;
  }

  it("callers remember: a happy regular knows you, but won't buy the same thing twice", async () => {
    const h = setup(600, false, ["gustav", "gustav", "gustav"]);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    h.eng.join({ name: "Mia", color: "", hair: "" });
    await h.eng.handle(x, { t: "start" });
    const first = await sell(h, x, "gustav");
    expect(first.outcome).toBe("paid");
    expect(first.regular).toBeNull();

    h.advance(9000); // he rings again
    const q = h.state().queue.find((c) => c.personaId === "gustav")!;
    expect(q.regular).toBe("happy");
    await h.eng.handle(x, { t: "answer", callId: q.id });
    let again = h.state().calls.find((c) => c.id === q.id)!;
    expect(again.trust).toBe(first.trust > 0 ? 38 : 0); // 30 + 8
    expect(again.sold).toEqual(["toaster"]);
    await h.eng.handle(x, { t: "scheme", callId: q.id, schemeId: "toaster" });
    again = h.state().calls.find((c) => c.id === q.id)!;
    expect(again.trust).toBe(38 + 10 - 15); // likes the toaster, but has it already
    expect(again.stages[0].done).toBe(true); // knows who is calling
    expect(again.messages.at(-1)!.text).toMatch(/Toaster-Impfung/);
    await h.eng.handle(x, { t: "hangup", callId: q.id });

    // insult him: next time he is still angry
    h.advance(9000);
    const q2 = h.state().queue.find((c) => c.personaId === "gustav")!;
    await h.eng.handle(x, { t: "answer", callId: q2.id });
    await h.eng.handle(x, { t: "scheme", callId: q2.id, schemeId: "socks" });
    for (let i = 0; i < 3; i++) {
      h.skip(2000);
      await h.eng.handle(x, { t: "say", callId: q2.id, text: ["Du Idiot!", "Halt die Klappe, du Trottel!", "Depp!"][i] });
    }
    expect(h.state().calls.find((c) => c.id === q2.id)!.outcome).toBe("hangup");
    for (let i = 0; i < 200 && !h.state().queue.some((c) => c.personaId === "gustav"); i++) {
      h.advance(1000);
      const o = h.state().queue.find((c) => c.personaId !== "gustav");
      if (o) {
        await h.eng.handle(x, { t: "answer", callId: o.id });
        await h.eng.handle(x, { t: "hangup", callId: o.id });
      }
    }
    expect(h.state().queue.find((c) => c.personaId === "gustav")!.regular).toBe("angry");
  });

  it("has one VIP from day 2 on, who pays double", async () => {
    const h = setup(300, false, ["kiki", "wilma", "gustav", "kiki", "wilma", "gustav"]);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    h.eng.join({ name: "Mia", color: "", hair: "" });
    await h.eng.handle(x, { t: "start" });
    h.advance(25_000);
    expect(h.state().queue.some((q) => q.vip)).toBe(false); // not on day 1
    await h.eng.handle(x, { t: "endDay" });
    await h.eng.handle(x, { t: "nextDay" });
    h.advance(25_000);
    expect(h.state().queue.filter((q) => q.vip).map((q) => q.personaId)).toEqual(["gustav"]);
    const call = await sell(h, x, "gustav");
    expect(call.vip).toBe(true);
    expect(call.outcome).toBe("paid");
    expect(call.amount).toBe(400);
  });

  it("gives the team a daily task and pays the bonus once", async () => {
    const h = setup(600);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    const y = h.eng.join({ name: "Mia", color: "", hair: "" })!.id;
    await h.eng.handle(x, { t: "start" });
    endless(h);
    // skip days until the task is about hacking; no task comes twice in a row
    let last = "";
    for (let d = 0; d < 200 && !h.state().mission!.title.startsWith("Hackt"); d++) {
      const m = h.state().mission!;
      expect(m.title).not.toContain("{");
      expect(m.title).not.toBe(last);
      last = m.title;
      await h.eng.handle(x, { t: "endDay" });
      expect(h.state().review!.notes[0]).toBe(`− Tagesaufgabe verpasst: ${m.title}`);
      await h.eng.handle(x, { t: "nextDay" });
    }
    const m = h.state().mission!;
    expect(m).toMatchObject({ title: "Hackt 3 Dateien", goal: 3, progress: 0, done: false });
    let hacked = 0;
    (h.eng as unknown as { ritaWeek: number }).ritaWeek = 9999; // nobody wants money back today
    for (let i = 0; i < 60 && hacked < 4; i++) {
      h.advance(5000); // also closes the last hack window
      const q = h.state().queue[0];
      if (!q) continue;
      await h.eng.handle(x, { t: "answer", callId: q.id });
      await h.eng.handle(y, { t: "hack", callId: q.id });
      const hk = h.state().hacks.find((k) => k.playerId === y);
      await hackIt(h, y);
      if (hk) hacked++;
      await h.eng.handle(x, { t: "hangup", callId: q.id });
    }
    expect(h.state().mission).toMatchObject({ progress: 3, done: true });
    expect(h.state().bucks).toBe(m.reward);
    expect(h.events.filter((e) => e.t === "event" && e.event.kind === "mission")).toHaveLength(1);
    await h.eng.handle(x, { t: "endDay" });
    expect(h.state().review!.notes[0]).toContain("Tagesaufgabe geschafft");
  });

  it("the first hack is simple; then every minigame comes once before one repeats, and all can be won", async () => {
    const h = setup(3000);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    const y = h.eng.join({ name: "Mia", color: "", hair: "" })!.id;
    await h.eng.handle(x, { t: "start" });
    const kinds: string[] = [];
    const n = HACK_KINDS.length;
    for (let i = 0; i < 300 && kinds.length < 2 * n + 1; i++) {
      h.advance(5000);
      const q = h.state().queue[0];
      if (!q) continue;
      await h.eng.handle(x, { t: "answer", callId: q.id });
      await h.eng.handle(y, { t: "hack", callId: q.id });
      const hk = h.state().hacks.find((k) => k.playerId === y && !k.result);
      if (hk) {
        kinds.push(hk.kind);
        await h.eng.handle(y, { t: "tap", index: wrongTap(hk) });
        const after = h.state().hacks.find((k) => k.playerId === y)!;
        expect(after.endsAt, hk.kind).toBe(hk.endsAt - (hk.kind === "password" ? 4000 : 2000));
        expect(after.progress).toBe(0);
        await hackIt(h, y);
        expect(h.state().hacks.find((k) => k.playerId === y)!.result, hk.kind).toBe("win");
      }
      await h.eng.handle(x, { t: "hangup", callId: q.id });
    }
    expect(kinds[0]).toBe("codes");
    expect(new Set(kinds.slice(1, n + 1)).size).toBe(n);
    expect(new Set(kinds.slice(n + 1, 2 * n + 1)).size).toBe(n);
    expect(kinds.some((k, i) => k === kinds[i + 1])).toBe(false);
  });

  it("alone: you can hack during your own call, and Paul watches; in a team you can't", async () => {
    const h = setup(600, false, ["gustav"]);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    await h.eng.handle(x, { t: "start" });
    const id = h.state().queue[0].id;
    await h.eng.handle(x, { t: "hack", callId: id }); // still ringing
    await h.eng.handle(x, { t: "answer", callId: id });
    await h.eng.handle(x, { t: "hack", callId: id }); // no scheme yet
    expect(h.state().hacks).toEqual([]);
    await h.eng.handle(x, { t: "scheme", callId: id, schemeId: "toaster" });
    await h.eng.handle(x, { t: "hack", callId: id });
    h.advance(20_000);
    expect(h.state().calls[0].intel).toEqual([]); // Paul didn't take it away
    await hackIt(h, x);
    expect(h.state().calls[0].intel).toHaveLength(1);
    expect(h.state().players[0].stats.hacks).toBe(1);
    h.advance(3000);
    expect(h.state().hacks).toEqual([]); // the window closes quickly
    h.eng.join({ name: "Mia", color: "", hair: "" });
    await h.eng.handle(x, { t: "hack", callId: id });
    expect(h.state().hacks).toEqual([]);
  });

  it("sounds and pokes reach everybody, but not too often, and only for things that are there", async () => {
    const seen = () => g.events.flatMap((e) => (e.t === "event" && (e.event.kind === "horn" || e.event.kind === "poke") ? [`${e.event.kind} ${e.event.id}`] : []));
    g.skip(5000);
    await g.eng.handle(a, { t: "horn", id: "duck" }); // in the lobby, too
    await g.eng.handle(a, { t: "horn", id: "drums" }); // too soon
    await g.eng.handle(b, { t: "horn", id: "drums" }); // somebody else, but at the same moment
    g.skip(3000);
    await g.eng.handle(b, { t: "horn", id: "bomb" as never });
    await g.eng.handle(b, { t: "poke", id: "cactus" }); // not bought
    await g.eng.handle(b, { t: "poke", id: { x: 1 } as never });
    await g.eng.handle(b, { t: "poke", id: "printer" });
    (g.eng as unknown as { owned: string[] }).owned.push("cactus");
    g.skip(3000);
    await g.eng.handle(b, { t: "poke", id: "cactus" });
    expect(seen()).toEqual(["horn duck", "poke printer", "poke cactus"]);
  });

  it("quota and prices fit the team and the length of the shift", async () => {
    expect([1, 2, 3].map((d) => quotaFor(d, 2, 360))).toEqual([1000, 1500, 2250]);
    expect(quotaFor(1, 2, 180)).toBe(500);
    expect(quotaFor(1, 8, 360)).toBe(3400);
    // the lobby shows it live, the shop charges it
    expect(g.state().quota).toBe(1000);
    for (const name of ["Tim", "Lea"]) g.eng.join({ name, color: "", hair: "" });
    expect(g.state().quota).toBe(1800);
    await g.eng.handle(a, { t: "start" });
    expect(g.state().quota).toBe(1800);
    expect(g.state().priceFactor).toBeCloseTo(1.8);
    expect(priceFor(150, g.state().priceFactor)).toBe(270);
  });

  it("alone: the intern finds the intel, until a friend joins", async () => {
    const h = setup(600, false, ["gustav", "wilma"]);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    expect(h.state().quota).toBe(600);
    await h.eng.handle(x, { t: "start" });
    expect(h.state().phase).toBe("day");
    expect(h.state().intern).toBeTruthy();
    const q = h.state().queue[0];
    h.advance(50_000); // alone, callers have more patience …
    expect(h.state().queue.some((c) => c.id === q.id)).toBe(true);
    expect(h.state().queue.length).toBeLessThanOrEqual(2); // … and fewer phones ring
    await h.eng.handle(x, { t: "answer", callId: q.id });
    await h.eng.handle(x, { t: "scheme", callId: q.id, schemeId: "toaster" });
    const call = () => h.state().calls.find((c) => c.id === q.id)!;
    h.advance(3000);
    expect(h.state().intern).toBe("💻 Hackt Gustavs PC");
    expect(call().intel).toEqual([]);
    for (let i = 0; i < 120 && !call().intel.length; i++) h.advance(1000);
    expect(call().intel[0].by).toBe("Praktikant Paul");
    expect(h.state().players[0].stats.hacks).toBe(0); // it's not the player's hack
    // a friend joins in the middle of the shift: the intern has a break
    const y = h.eng.join({ name: "Mia", color: "", hair: "" })!.id;
    h.advance(2000);
    expect(h.state().intern).toBeNull();
    h.eng.disconnect(y);
    h.advance(2000);
    expect(h.state().intern).toBeTruthy();
  });

  it("alone: no daily task that needs a colleague", async () => {
    const h = setup(600);
    const x = h.eng.join({ name: "Leon", color: "", hair: "" })!.id;
    await h.eng.handle(x, { t: "start" });
    endless(h);
    for (let d = 0; d < 25; d++) {
      expect(h.state().mission!.title).not.toMatch(/Hackt|Flüster/);
      await h.eng.handle(x, { t: "endDay" });
      await h.eng.handle(x, { t: "nextDay" });
    }
  });

  it("a short disconnect keeps the call, a long one ends it", async () => {
    await g.eng.handle(a, { t: "start" });
    const token = g.eng.join({ name: "Tim", color: "", hair: "" })!;
    const q = g.state().queue[0];
    await g.eng.handle(token.id, { t: "answer", callId: q.id });
    g.eng.disconnect(token.id);
    g.advance(10_000);
    expect(g.state().calls.find((c) => c.id === q.id)!.ended).toBe(false);
    expect(g.eng.join({ name: "Tim", color: "", hair: "", token: token.token })!.id).toBe(token.id);
    g.advance(15_000);
    expect(g.state().calls.find((c) => c.id === q.id)!.ended).toBe(false);
    g.eng.disconnect(token.id);
    g.advance(21_000);
    expect(g.state().calls.find((c) => c.id === q.id)?.ended ?? true).toBe(true);
  });

  it("host leaves: the next player becomes host", async () => {
    await g.eng.handle(a, { t: "start" });
    g.eng.disconnect(a);
    expect(g.state().hostId).toBe(b);
  });

  describe("finale", () => {
    type H = ReturnType<typeof setup>;
    /** Plays up to the finale with empty days; the stars set the reputation. */
    async function toFinale(names: string[], stars = 4, client = "donner"): Promise<{ h: H; ids: string[] }> {
      const h = setup(600, false, [], null, client);
      const ids = names.map((name) => h.eng.join({ name, color: "", hair: "" })!.id);
      await h.eng.handle(ids[0], { t: "start" });
      for (let d = 1; d <= 5; d++) {
        expect(h.state().day).toBe(d);
        await h.eng.handle(ids[0], { t: "endDay" });
        expect(h.state().finaleNext).toBe(d === 5);
        if (d < 5) await h.eng.handle(ids[0], { t: "nextDay" });
      }
      for (const d of (h.eng as unknown as { history: { stars: number }[] }).history) d.stars = stars;
      await h.eng.handle(ids[0], { t: "nextDay" });
      return { h, ids };
    }
    const call = (h: H) => h.state().calls[0];
    /** Says something that fits the client's mood and the step he is at. */
    const answer = (h: H) => {
      const c = call(h);
      const now = c.stages.find((s) => s.current)!.id;
      const n = c.turns;
      if (now === "who") return "Guten Tag, hier ist Leon von Bros Inc.";
      if (now === "what") return "Alle Ihre Geräte sind krank, die Toaster haben Fieber!";
      if (now === "price") return "Das kostet 2000 Bro-Bucks.";
      if (now === "pay") return "Abgemacht? Dann überweisen Sie bitte.";
      return {
        streng: [`Unsere Statistik zeigt ${90 + n} Prozent Erfolg, offiziell geprüft.`],
        gelangweilt: [`Haha, Witz Nummer ${n}: Ihr Toaster tanzt Tango! Schnell, gratis dazu!`],
        geruehrt: [`Ich verstehe Sie gut. Früher, vor ${n} Jahren, war das schöner, erinnern Sie sich?`],
      }[h.state().finale!.mood.id]![0];
    };
    const play = async (h: H, max = 40) => {
      const talkers: string[] = [];
      for (let i = 0; i < max && !call(h).ended; i++) {
        h.skip(2000);
        talkers.push(call(h).playerId);
        await h.eng.handle(call(h).playerId, { t: "say", callId: call(h).id, text: answer(h) });
      }
      return talkers;
    };

    it("the phone goes round, the mood changes twice, and the team wins", async () => {
      const { h, ids } = await toFinale(["Leon", "Mia", "Sam"]);
      expect(h.state().phase).toBe("day");
      expect(h.state().finale).toMatchObject({ moodIndex: 0, moods: 3, nextId: ids[1] });
      expect(call(h).trust).toBe(10 + 4 * 6);
      const talkers = await play(h);
      expect(talkers.slice(0, 6)).toEqual([...ids, ...ids]);
      expect(call(h).outcome).toBe("paid");
      expect(call(h).messages.filter((m) => m.text.includes("Stimmungswechsel"))).toHaveLength(2);
      h.advance(7000);
      const e = h.state().ending!;
      expect(h.state().phase).toBe("ending");
      expect(e).toMatchObject({ won: true, amount: 2000, deals: 1 });
      expect(e.days).toHaveLength(5);
      expect(e.best!.delta).toBeGreaterThan(5);
      expect(new Set(e.rows.map((r) => r.title)).size).toBeGreaterThan(1);
      // on without end: shop, then day 6 like any other day
      await h.eng.handle(ids[1], { t: "after", what: "endless" }); // not the host
      expect(h.state().phase).toBe("ending");
      await h.eng.handle(ids[0], { t: "after", what: "endless" });
      expect(h.state()).toMatchObject({ phase: "shop", wallet: 2000, finaleNext: false });
      await h.eng.handle(ids[0], { t: "nextDay" });
      expect(h.state()).toMatchObject({ phase: "day", day: 6, finale: null });
      expect(h.state().mission).not.toBeNull();
    });

    it("silence costs trust and passes the phone; a lost finale can be tried again", async () => {
      const { h, ids } = await toFinale(["Leon", "Mia"], 1);
      const start = call(h).trust;
      h.advance(46_000);
      expect(call(h).trust).toBe(start - 5);
      expect(call(h).playerId).toBe(ids[1]);
      await h.eng.handle(ids[1], { t: "hangup", callId: call(h).id }); // nobody hangs up on him
      await h.eng.handle(ids[0], { t: "endDay" });
      expect(call(h).ended).toBe(false);
      h.eng.disconnect(ids[1]); // gone: the phone moves on at once
      h.advance(1000);
      expect(call(h).playerId).toBe(ids[0]);
      h.advance(260_000);
      expect(h.state().ending).toMatchObject({ won: false, amount: 0 });
      await h.eng.handle(ids[0], { t: "after", what: "retry" });
      expect(h.state()).toMatchObject({ phase: "day", ending: null });
      expect(h.state().finale).not.toBeNull();
    });

    it("works alone, and a new game starts from scratch", async () => {
      const { h, ids } = await toFinale(["Leon"]);
      expect(h.state().finale!.nextId).toBe("");
      await play(h);
      expect(call(h).outcome).toBe("paid");
      h.advance(7000);
      await h.eng.handle(ids[0], { t: "after", what: "new" });
      expect(h.state()).toMatchObject({ phase: "lobby", day: 0, wallet: 0, bucks: 0, owned: [], quota: 600, ending: null, review: null });
      expect(h.state().players[0].stats.wins).toBe(0);
      await h.eng.handle(ids[0], { t: "start" });
      expect(h.state()).toMatchObject({ phase: "day", day: 1, game: 2 }); // its days count for the career again
    });
  });

  describe("putting a call through", () => {
    const BROS = ["Leon", "Mia", "Jonas"];
    const start = async (caller: string, names = BROS) => {
      const h = setup(300, false, [caller]);
      const ids = names.map((name) => h.eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
      await h.eng.handle(ids[0], { t: "start" });
      const callId = h.state().queue[0].id;
      await h.eng.handle(ids[0], { t: "answer", callId });
      await h.eng.handle(ids[0], { t: "scheme", callId, schemeId: "toaster" });
      return { h, ids, callId, call: () => h.state().calls.find((c) => c.id === callId)! };
    };

    it("a colleague takes over in a role that suits, and both get the credit", async () => {
      const { h, ids, callId, call } = await start("gustav");
      const before = call().trust;
      await h.eng.handle(ids[0], { t: "transfer", callId, role: "comfort" });
      expect(call().offer).toMatchObject({ byId: ids[0], role: { id: "comfort" } });
      await h.eng.handle(ids[0], { t: "say", callId, text: "Hallo, noch da?" }); // on hold: nobody hears that
      expect(call().messages.some((m) => m.from === "player")).toBe(false);
      await h.eng.handle(ids[1], { t: "take", callId });
      await h.eng.handle(ids[2], { t: "take", callId }); // too late
      expect(call()).toMatchObject({ playerId: ids[1], offer: null, trust: before + 10, role: { id: "comfort", fit: "good", playerId: ids[1] } });
      expect(call().suggest[0]).toContain("Mia vom Trost-Telefon");
      await h.eng.handle(ids[1], { t: "say", callId, text: call().suggest[0] });
      const said = call().messages.find((m) => m.from === "player")!;
      expect(said.as).toContain("Trost-Telefon");
      expect(said.notes![0]).toContain("passt zur Rolle");
      // only once per call
      await h.eng.handle(ids[1], { t: "transfer", callId, role: "show" });
      expect(call().offer).toBeNull();
      for (let i = 0; i < 20 && !call().ended; i++) {
        h.skip(2000);
        const tips = ["Lassen Sie sich Zeit", "Meer", "früher", "Leuchtturm"];
        await h.eng.handle(ids[1], { t: "say", callId, text: call().suggest.find((x) => tips.some((t) => x.includes(t))) ?? call().suggest.find((x) => x.includes("220")) ?? call().suggest[0] });
      }
      expect(call().outcome).toBe("paid");
      expect(h.state().players.map((p) => [p.stats.wins, p.stats.handovers])).toEqual([[0, 1], [1, 0], [0, 0]]);
      await h.eng.handle(ids[0], { t: "answer", callId: h.state().queue[0]?.id ?? "" }); // Leon is free again
    });

    it("the wrong role annoys, nobody taking over costs a little, and it can be cancelled", async () => {
      const { h, ids, callId, call } = await start("gustav");
      const before = call().trust;
      await h.eng.handle(ids[0], { t: "transfer", callId, role: "show" });
      const endsAt = call().endsAt;
      h.advance(13_000);
      expect(call()).toMatchObject({ offer: null, playerId: ids[0], trust: before - 3 });
      expect(call().endsAt).toBeGreaterThan(endsAt); // time on hold doesn't count
      await h.eng.handle(ids[0], { t: "transfer", callId, role: "show" });
      await h.eng.handle(ids[0], { t: "transfer", callId, role: "" });
      expect(call()).toMatchObject({ offer: null, trust: before - 3 });
      await h.eng.handle(ids[0], { t: "transfer", callId, role: "show" });
      await h.eng.handle(ids[2], { t: "take", callId });
      expect(call()).toMatchObject({ playerId: ids[2], trust: before - 11, role: { fit: "bad" } });
    });

    it("alone, you put on a voice yourself", async () => {
      const { h, ids, callId, call } = await start("kiki", ["Leon"]);
      await h.eng.handle(ids[0], { t: "transfer", callId, role: "show" });
      expect(call()).toMatchObject({ playerId: ids[0], offer: null, role: { fit: "good", playerId: ids[0] } });
      expect(call().suggest[0]).toMatch(/du bekommst|Du bekommst/); // Kiki says du
    });

    it("eight roles, four on offer: at least one suits the caller, and one doesn't have to", () => {
      expect(ROLES.de.map((r) => r.id)).toEqual(ROLES.en.map((r) => r.id));
      expect(new Set(ROLES.de.map((r) => r.emoji)).size).toBe(8);
      const seen = new Set<string>();
      for (const p of pack("de").personas.filter((x) => !x.baiter && !x.complaint)) for (let i = 0; i < 12; i++) {
        let s = i * 99 + 7;
        const offer = offerRoles(p.id, () => ((s = (s * 16807) % 2147483647) / 2147483647));
        expect(new Set(offer).size, p.id).toBe(ROLE_OFFER);
        const good = offer.filter((r) => roleFit(r, p.id) === "good").length;
        expect(good, p.id).toBeGreaterThan(0);
        expect(good, p.id).toBeLessThan(3);
        offer.forEach((r) => seen.add(r));
      }
      expect(seen.size).toBe(8);
      expect(offerRoles("nobody", () => 0.5)).toHaveLength(ROLE_OFFER); // two on one line, big clients
      // nobody is both
      for (const f of Object.values(ROLE_FIT)) expect(f.good.filter((x) => f.bad.includes(x))).toEqual([]);
    });

    it("every caller has a role that convinces them, in both languages", async () => {
      for (const lang of ["de", "en"] as const) {
        const w = pack(lang);
        for (const p of w.personas.filter((x) => !x.baiter)) {
          const good = w.roles.filter((r) => roleFit(r.id, p.id) === "good");
          expect(good.length, p.id).toBeGreaterThan(0);
          for (const r of good) {
            // the role's first sentence counts as proof for this caller
            const mind = createMind(0.4);
            mind.done.who = mind.done.what = true;
            const hello = (voiceOf(p.id).du && r.helloDu) || r.hello;
            const said = new SmartBrain().respondSync({ persona: p, scheme: w.schemes[0], trust: 50, turn: 3, history: [], message: hello.replace("{things}", w.schemes[0].things).replace("{player}", "Mia"), intelHit: null, mind, playerName: "Mia" });
            expect(said.delta, `${lang} ${p.id} ${r.id}: ${said.notes}`).toBeGreaterThan(4);
            expect(mind.proof, `${lang} ${p.id} ${r.id}`).toBeGreaterThan(0);
          }
        }
      }
    });
  });

  describe("the mole", () => {
    const shift = async (n = 4, on = true) => {
      const h = setup(300, false, ["gustav", "kiki"]);
      const ids = Array.from({ length: n }, (_, i) => h.eng.join({ name: `Bro${i}`, color: "#ffc63b", hair: "cap" })!.id);
      if (on) await h.eng.handle(ids[0], { t: "settings", mole: true });
      await h.eng.handle(ids[0], { t: "start" });
      const secrets = h.sent.filter((x) => x.msg.t === "secret").map((x) => ({ to: x.to, secret: (x.msg as Extract<ServerMsg, { t: "secret" }>).secret }));
      const mole = secrets.find((x) => x.secret?.mole)?.to ?? "";
      return { h, ids, mole, honest: ids.filter((x) => x !== mole), secrets };
    };

    it("only the mole knows; the public state never gives it away", async () => {
      const { h, ids, mole, secrets } = await shift();
      expect(secrets.filter((x) => x.secret?.mole)).toHaveLength(1);
      expect(secrets.map((x) => x.to).sort()).toEqual([...ids].sort());
      const state = JSON.stringify(h.state());
      expect(h.state().moleActive).toBe(true);
      expect(state).not.toMatch(/"mole":|secret/);
      expect(state.split(`"${mole}"`).length).toBe(state.split(`"${ids.find((x) => x !== mole && x !== h.state().hostId)}"`).length + (mole === h.state().hostId ? 1 : 0));
    });

    it("needs three players and the host's setting", async () => {
      expect((await shift(2)).mole).toBe("");
      const off = await shift(4, false);
      expect(off.mole).toBe("");
      await off.h.eng.handle(off.ids[0], { t: "endDay" });
      expect(off.h.state().phase).toBe("review");
    });

    it("disrupts from the desk only; whoever was on the phone is innocent", async () => {
      const { h, mole, honest } = await shift();
      const callId = h.state().queue[0].id;
      await h.eng.handle(honest[0], { t: "answer", callId });
      await h.eng.handle(honest[0], { t: "scheme", callId, schemeId: "toaster" });
      const before = h.state().calls[0].trust;
      await h.eng.handle(mole, { t: "sabotage", kind: "pipes" }); // too early
      await h.eng.handle(honest[1], { t: "sabotage", kind: "pipes" }); // not the mole
      h.advance(20_000);
      expect(h.state().disruptions).toEqual([]);
      await h.eng.handle(mole, { t: "sabotage", kind: "pipes" });
      h.advance(5000);
      expect(h.state().calls[0].trust).toBe(Math.max(5, before - 12));
      expect(h.state().disruptions).toHaveLength(1);
      const name = (id: string) => h.state().players.find((p) => p.id === id)!.name;
      expect(h.state().disruptions[0].suspects).toContain(name(mole));
      expect(h.state().disruptions[0].suspects).not.toContain(name(honest[0]));
      // on the phone, the mole is harmless
      h.advance(25_000);
      await h.eng.handle(mole, { t: "answer", callId: h.state().queue[0].id });
      await h.eng.handle(mole, { t: "sabotage", kind: "cable" });
      h.advance(5000);
      expect(h.state().disruptions).toHaveLength(1);
    });

    it("is busted by the vote: bonus for the team", async () => {
      const { h, ids, mole, honest } = await shift();
      await h.eng.handle(ids[0], { t: "endDay" });
      expect(h.state()).toMatchObject({ phase: "meeting", review: null });
      await h.eng.handle(mole, { t: "accuse", playerId: mole }); // not yourself
      expect(h.state().meeting!.voted).toEqual([]);
      for (const x of honest) await h.eng.handle(x, { t: "accuse", playerId: mole });
      expect(JSON.stringify(h.state().meeting)).toBe(JSON.stringify({ endsAt: h.state().meeting!.endsAt, voted: honest }));
      await h.eng.handle(mole, { t: "accuse", playerId: honest[0] });
      expect(h.state().phase).toBe("review");
      expect(h.state().review!.mole).toMatchObject({ playerId: mole, caught: true, amount: 270 });
      expect(h.state().bucks).toBe(270);
      expect(h.state().moleActive).toBe(false);
    });

    it("gets away with a tie or without votes, and the day goes on normally", async () => {
      const { h, ids, mole, honest } = await shift();
      (h.eng as unknown as { bucks: number }).bucks = 500;
      await h.eng.handle(ids[0], { t: "endDay" });
      await h.eng.handle(honest[0], { t: "accuse", playerId: mole });
      await h.eng.handle(mole, { t: "accuse", playerId: honest[0] });
      h.advance(61_000);
      expect(h.state().review!.mole).toMatchObject({ caught: false, amount: -180 });
      expect(h.state().review!.bucks).toBe(320);
      await h.eng.handle(ids[0], { t: "nextDay" });
      expect(h.state()).toMatchObject({ phase: "day", day: 2, moleActive: true, disruptions: [] });
    });

    it("a mole who leaves for good doesn't block the evening", async () => {
      const { h, ids, mole } = await shift(3);
      h.eng.disconnect(mole);
      await h.eng.handle(ids.find((x) => x === h.state().hostId)!, { t: "endDay" });
      expect(h.state().phase).toBe("review");
      expect(h.state().review!.mole).toBeUndefined();
    });
  });

  describe("Christmas", () => {
    it("the reindeer calls once per shift, and the tree scheme is open", async () => {
      const h = setup(300, false, [], "xmas");
      endless(h);
      const id = h.eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
      h.eng.join({ name: "Mia", color: "#ffc63b", hair: "cap" });
      await h.eng.handle(id, { t: "start" });
      expect(h.state().schemes).toContain("tree");
      const seen = new Map<string, string>();
      for (let i = 0; i < 280; i++) {
        h.advance(1000);
        for (const q of h.state().queue) seen.set(q.id, q.personaId);
      }
      expect([...seen.values()].filter((x) => x === "rentier")).toHaveLength(1);
    });

    it("outside the season both stay away", async () => {
      const h = setup(300);
      const id = h.eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
      await h.eng.handle(id, { t: "start" });
      expect(h.state().season).toBeNull();
      expect(h.state().schemes).not.toContain("tree");
      const callId = h.state().queue[0].id;
      await h.eng.handle(id, { t: "answer", callId });
      await h.eng.handle(id, { t: "scheme", callId, schemeId: "tree" });
      expect(h.state().calls[0].schemeId).toBeNull();
    });

    it("lasts from December to the first week of January", () => {
      const on = (y: number, m: number, d: number) => seasonOf(new Date(y, m - 1, d));
      expect([on(2026, 11, 30), on(2026, 12, 1), on(2026, 12, 29), on(2027, 1, 2), on(2027, 1, 6), on(2027, 1, 7)]).toEqual([null, "xmas", "xmas", "xmas", "xmas", null]);
      expect([on(2026, 12, 30), on(2026, 12, 31), on(2027, 1, 1)]).toEqual(["newyear", "newyear", "newyear"]);
    });
  });

  describe("stories, inventions and role swap in the room", () => {
    it("a caller asks for advice; the answer has consequences the next day and in the credits", async () => {
      const h = setup(300, false, ["gustav", "gustav", "lotte"]);
      const id = h.eng.join({ name: "Leon", color: "#ffc63b", hair: "cap" })!.id;
      h.eng.join({ name: "Mia", color: "#ffc63b", hair: "cap" });
      const talk = async () => {
        const q = h.state().queue[0];
        await h.eng.handle(id, { t: "answer", callId: q.id });
        await h.eng.handle(id, { t: "scheme", callId: q.id, schemeId: "x-umbrella-haunted-ghosts" });
        const call = () => h.state().calls.find((c) => c.id === q.id)!;
        for (let i = 0; i < 2; i++) {
          h.skip(2000);
          await h.eng.handle(id, { t: "say", callId: q.id, text: call().suggest[0] });
        }
        return { q, call };
      };
      await h.eng.handle(id, { t: "start" });
      const one = await talk();
      expect(one.q.story).toBe(true);
      expect(one.call().schemeId).toBe("x-umbrella-haunted-ghosts");
      expect(one.call().story).toMatchObject({ id: "love" });
      const before = one.call().trust;
      await h.eng.handle(id, { t: "story", callId: one.q.id, choice: 7 });
      expect(one.call().story).not.toBeNull();
      await h.eng.handle(id, { t: "story", callId: one.q.id, choice: 1 }); // "Better not"
      await h.eng.handle(id, { t: "story", callId: one.q.id, choice: 0 }); // too late
      expect(one.call()).toMatchObject({ story: null, trust: before + 4 });
      await h.eng.handle(id, { t: "hangup", callId: one.q.id });
      // the same day Gustav has nothing more to ask, and neither has Lotte
      h.advance(4000);
      const again = await talk();
      expect(again.q.story).toBe(false);
      expect(again.call().story).toBeNull();
      await h.eng.handle(id, { t: "endDay" });
      await h.eng.handle(id, { t: "nextDay" });
      expect(h.state().paper).toEqual(["💞 Möwe bewacht Bäckerei. Niemand weiss, warum."]);
      expect(h.state().queue[0]).toMatchObject({ personaId: "lotte", story: true });
      const two = await talk();
      expect(two.call().messages.at(-1)!.text).toContain("zwei Stück Kuchen"); // not the version with the toast
      const eng = h.eng as unknown as { endings(): { id: string; level: number }[]; stories: Map<string, unknown> };
      expect(eng.endings()).toMatchObject([{ id: "love", level: 0 }]);
      eng.stories.set("love", { step: 3, points: 3, day: 2 });
      eng.stories.set("fame", { step: 2, points: 2, day: 2 });
      expect(eng.endings().map((x) => [x.id, x.level])).toEqual([["love", 2], ["fame", 1]]);
    });

    it("role swap: the host's choice, from three players, with a secret card", async () => {
      const h = setup(300);
      const ids = ["Leon", "Mia"].map((name) => h.eng.join({ name, color: "#ffc63b", hair: "cap" })!.id);
      await h.eng.handle(ids[1], { t: "settings", mode: "swap" });
      expect(h.state().mode).toBe("shift");
      await h.eng.handle(ids[0], { t: "settings", mode: "swap" });
      await h.eng.handle(ids[0], { t: "start" });
      expect(h.state().phase).toBe("lobby"); // two are not enough
      ids.push(h.eng.join({ name: "Jonas", color: "#ffc63b", hair: "cap" })!.id);
      await h.eng.handle(ids[0], { t: "start" });
      expect(h.state()).toMatchObject({ phase: "swap", game: 1, swap: { stage: "card", callerId: ids[0] } });
      expect(h.sent.filter((x) => x.msg.t === "card" && x.msg.card).map((x) => x.to)).toEqual([ids[0]]);
      h.eng.disconnect(ids[2]);
      expect(h.state().players).toHaveLength(3); // the seat waits
      await h.eng.handle(ids[0], { t: "swap", do: "lobby" });
      expect(h.state().phase).toBe("swap"); // only after the awards
      await h.eng.handle(ids[0], { t: "swap", do: "stop" });
      await h.eng.handle(ids[1], { t: "swap", do: "lobby" });
      expect(h.state().phase).toBe("swap");
      await h.eng.handle(ids[0], { t: "swap", do: "lobby" });
      expect(h.state()).toMatchObject({ phase: "lobby", swap: null });
      expect(h.state().players).toHaveLength(2);
      await h.eng.handle(ids[0], { t: "settings", mode: "shift" });
      await h.eng.handle(ids[0], { t: "start" });
      expect(h.state()).toMatchObject({ phase: "day", day: 1, game: 2 });
    });
  });

  it("leaving and coming back under the same name gives you your seat; a lost line keeps it for you alone", async () => {
    const h = setup(300);
    const join = (name: string) => h.eng.join({ name, color: "#ffc63b", hair: "cap" })!;
    const leon = join("Leon");
    const mia = join("Mia");
    await h.eng.handle(leon.id, { t: "start" });
    h.eng.disconnect(mia.id, true);
    expect(join("mia").id).toBe(mia.id);
    expect(h.state().players).toHaveLength(2);
    h.eng.disconnect(mia.id); // only the line dropped: another Mia is another player
    expect(join("Mia").id).not.toBe(mia.id);
    expect(h.state().players.map((p) => p.name)).toEqual(["Leon", "Mia", "Mia 2"]);
  });
});
