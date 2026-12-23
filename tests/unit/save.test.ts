import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { MAX_SAVE_BYTES, SHOP, cleanSave, type RoomState, type SaveGame, type ServerMsg } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { configFromEnv } from "../../server/src/config";
import { GameEngine } from "../../server/src/engine";
import { startServer } from "../../server/src/main";

function room(code = "K7QX2", season: "newyear" | null = null) {
  let t = 1_000_000;
  let seed = 5;
  let last: RoomState | null = null;
  const saves: { to: string; save: SaveGame | null }[] = [];
  const eng = new GameEngine(code, {
    now: () => t,
    random: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
    brain: new SmartBrain({ random: () => 0.6 }),
    happenings: false,
    season: () => season,
    send: (to, msg) => void (msg.t === "save" && saves.push({ to, save: msg.save && JSON.parse(JSON.stringify(msg.save)) })),
    broadcast: (msg) => void (msg.t === "state" && (last = msg.state)),
  });
  const join = (name: string) => eng.join({ name, color: "#ffc63b", hair: "cap" })!.id;
  return { eng, join, saves, state: () => last!, inner: eng as unknown as Record<string, any>, advance: (s: number) => { for (let i = 0; i < s; i++) { t += 1000; eng.tick(); } } };
}

/** Two players, two days, something bought, a story begun. */
async function played() {
  const g = room();
  const a = g.join("Leon");
  const b = g.join("Mia");
  await g.eng.handle(a, { t: "settings", daySeconds: 180, mole: true });
  await g.eng.handle(a, { t: "start" });
  g.inner.players.get(a).stats.wins = 3;
  g.inner.players.get(b).stats.hacks = 2;
  g.inner.bucks = 1500;
  g.inner.known.set("gustav", { mood: "happy", sold: ["toaster", "x-sofa-offended-apology"] });
  g.inner.stories.set("love", { step: 1, points: 1, day: 1 });
  g.inner.news.push(["love", 0, 0]);
  await g.eng.handle(a, { t: "endDay" });
  await g.eng.handle(a, { t: "toShop" });
  await g.eng.handle(a, { t: "buy", itemId: SHOP.find((x) => x.scheme)!.id });
  return { g, a, b };
}

describe("saved games", () => {
  it("every player gets the game after the day and after buying something", async () => {
    const { g, a, b } = await played();
    expect(g.saves.map((x) => x.to)).toEqual([a, b, a, b]);
    const save = g.saves.at(-1)!.save!;
    expect(save).toMatchObject({ v: 1, code: "K7QX2", day: 1, mole: true, daySeconds: 180, weeks: 0, branch: "office" });
    expect(save.wallet).toBeLessThan(1500);
    expect(cleanSave(save)).toEqual(save); // the check changes nothing in an honest save
    expect(JSON.stringify(save).length).toBeLessThan(MAX_SAVE_BYTES / 4);
  });

  it("goes on in another room: shop first, then the next day with everything as it was", async () => {
    const { g } = await played();
    const save = g.saves.at(-1)!.save!;
    const h = room();
    const mia = h.join("mia"); // other seat, other spelling
    await h.eng.handle(mia, { t: "restore", save });
    expect(h.state()).toMatchObject({ phase: "lobby", resume: { day: 1, wallet: save.wallet, names: ["Leon"] }, daySeconds: 180, moleMode: true });
    const leon = h.join("Leon");
    expect(h.state().resume!.names).toEqual([]);
    await h.eng.handle(leon, { t: "start" }); // not the host
    expect(h.state().phase).toBe("lobby");
    await h.eng.handle(mia, { t: "start" });
    expect(h.state()).toMatchObject({ phase: "shop", wallet: save.wallet, owned: save.owned, resume: null });
    await h.eng.handle(mia, { t: "nextDay" });
    expect(h.state()).toMatchObject({ phase: "day", day: 2, game: 1, paper: ["💞 Leuchtturmwärter mit gebügeltem Bart beim Bäcker gesichtet."] });
    expect(h.state().schemes).toContain(SHOP.find((x) => x.scheme)!.scheme);
    expect(h.inner.known.get("gustav")).toEqual({ mood: "happy", sold: ["toaster", "x-sofa-offended-apology"] });
    expect(h.inner.players.get(leon).total.wins).toBe(3);
    expect(h.inner.players.get(mia).total.hacks).toBe(2);
  });

  it("day 5 goes on with the finale; a lost finale can be tried again, a won one is over", async () => {
    const { g } = await played();
    const save = { ...g.saves.at(-1)!.save!, day: 5 };
    const phase = async (x: SaveGame) => {
      const h = room();
      const id = h.join("Leon");
      await h.eng.handle(id, { t: "restore", save: x });
      await h.eng.handle(id, { t: "start" });
      await h.eng.handle(id, { t: "nextDay" });
      return h;
    };
    const h = await phase(save);
    expect(h.state().finale).not.toBeNull();
    h.advance(400);
    expect(h.state().phase).toBe("ending");
    expect(h.saves.at(-1)!.save).toMatchObject({ day: 5, weeks: 0 });
    // a save from before there were weeks
    const { weeks: _w, branch: _b, ...old } = save;
    expect((await phase({ ...old, finaleDone: true } as never)).state()).toMatchObject({ day: 6, finale: null });
    expect((await phase({ ...save, weeks: 1 })).state()).toMatchObject({ day: 6, finale: null });
  });

  it("only the host in the lobby can bring a game back, and can change their mind", async () => {
    const { g } = await played();
    const save = g.saves.at(-1)!.save!;
    const h = room();
    const a = h.join("Leon");
    const b = h.join("Mia");
    await h.eng.handle(b, { t: "restore", save });
    expect(h.state().resume).toBeNull();
    await h.eng.handle(a, { t: "restore", save });
    expect(h.state().resume).not.toBeNull();
    await h.eng.handle(a, { t: "restore", save: null });
    expect(h.state()).toMatchObject({ resume: null, wallet: 0, owned: [], quota: 500 });
    await h.eng.handle(a, { t: "start" });
    expect(h.state()).toMatchObject({ phase: "day", day: 1 });
    await h.eng.handle(a, { t: "restore", save });
    expect(h.state().day).toBe(1);
  });

  it("believes nothing that makes no sense", async () => {
    for (const bad of [null, 5, "x", [], {}, { v: 2, code: "K7QX2", day: 3 }, { v: 1, code: "nope!", day: 3 }, { v: 1, code: "K7QX2", day: 0 }]) expect(cleanSave(bad)).toBeNull();
    const wild = cleanSave({
      v: 1, code: "k7qx2", day: 3.7, wallet: 1e99, daySeconds: 5, game: -4, lang: "fr", mole: "yes",
      owned: ["headset", "headset", "gold", 7], history: [{ day: 1, stars: 99, bucks: "x" }], known: { gustav: { mood: "wild" }, kiki: { mood: "happy", sold: ["toaster", "<img>"] }, evil: { mood: "happy", sold: [] } },
      stories: { love: { step: 99, points: 99, day: 99 }, constructor: { step: 1 } }, news: [["love", 0, 1], ["love", 9, 9], ["x"], "y"],
      best: { name: "<b>x</b>", caller: "Gustav", text: "Schau auf www.example.com", delta: 1e9 }, totals: [{ name: "Leon", stats: { wins: "viele", hacks: 3 } }],
    })!;
    expect(wild).toMatchObject({ code: "K7QX2", day: 3, wallet: 9_999_999, daySeconds: 360, game: 1, lang: "de", mole: false, owned: ["headset"], news: [["love", 0, 1]] });
    expect(wild.history[0].stars).toBe(5);
    expect(Object.keys(wild.known)).toEqual(["kiki"]);
    expect(wild.known.kiki.sold).toEqual(["toaster"]);
    expect(wild.stories).toEqual({ love: { step: 3, points: 3, day: 3 } });
    expect(wild.best!.text).not.toContain("example");
    expect(wild.totals[0].stats).toMatchObject({ wins: 0, hacks: 3 });
  });
});

describe("a room after a restart", () => {
  let srv: ReturnType<typeof startServer>;
  let base = "";
  beforeAll(async () => {
    srv = startServer({ ...configFromEnv({ NO_DOTENV: "1" }), port: 0, host: "127.0.0.1", env: {}, thinkMs: 0 });
    await new Promise((r) => srv.http.once("listening", r));
    base = `127.0.0.1:${(srv.http.address() as { port: number }).port}`;
  });
  afterAll(() => srv.stop());
  const create = async (body?: string) => (await (await fetch(`http://${base}/api/rooms`, { method: "POST", body })).json()).code as string;

  it("is opened again with its old code, only once; nonsense gives a new code", async () => {
    expect(await create('{"code":"k7qx2"}')).toBe("K7QX2");
    const room = srv.rooms.get("K7QX2");
    expect(await create('{"code":"K7QX2"}')).toBe("K7QX2");
    expect(srv.rooms.get("K7QX2")).toBe(room);
    for (const body of ['{"code":"I0O"}', "{broken", '{"code":{"a":1}}', undefined]) expect(await create(body)).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);
  });

  it("a long message is only accepted for a saved game", async () => {
    const code = await create();
    const ws = new WebSocket(`ws://${base}/ws/${code}`);
    const msgs: ServerMsg[] = [];
    ws.on("message", (d) => msgs.push(JSON.parse(d.toString())));
    await new Promise((r) => ws.on("open", r));
    const until = async (fn: () => boolean) => { for (let i = 0; i < 100 && !fn(); i++) await new Promise((r) => setTimeout(r, 20)); return fn(); };
    ws.send(JSON.stringify({ t: "hello", name: "Leon", color: "", hair: "" }));
    expect(await until(() => msgs.some((m) => m.t === "welcome"))).toBe(true);
    ws.send(JSON.stringify({ t: "chat", text: "a".repeat(3000) }));
    ws.send(JSON.stringify({ t: "restore", save: { v: 1, code, day: 4, wallet: 77, pad: "x".repeat(5000) } }));
    expect(await until(() => msgs.some((m) => m.t === "state" && m.state.resume?.wallet === 77))).toBe(true);
    expect(msgs.some((m) => m.t === "state" && m.state.chat.some((c) => c.playerId))).toBe(false);
    ws.close();
  });
});

describe("New Year", () => {
  it("the rocket calls, and the resolutions have run away", async () => {
    const g = room("K7QX2", "newyear");
    const id = g.join("Leon");
    g.join("Mia");
    await g.eng.handle(id, { t: "start" });
    expect(g.state().schemes).toContain("vows");
    expect(g.state().schemes).not.toContain("tree");
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      g.advance(1);
      for (const q of g.state().queue) seen.add(q.personaId);
    }
    expect(seen.has("zisch")).toBe(true);
    expect(seen.has("rentier")).toBe(false);
  });
});
