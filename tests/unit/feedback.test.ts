import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { configFromEnv } from "../../server/src/config";
import { MAX_FEEDBACK, cleanFeedback } from "../../server/src/feedback";
import { startServer } from "../../server/src/main";

const clean = (x: unknown) => cleanFeedback(JSON.stringify(x));

describe("feedback", () => {
  it("keeps what helps and nothing else", () => {
    expect(clean({ kind: "bad", text: "Der Knopf klemmt", screen: "day", day: 3, players: 2, lang: "de", phone: true, v: "1.9", name: "Leon", code: "K7QX2", ip: "1.2.3.4" })).toEqual({
      kind: "bad", text: "Der Knopf klemmt", screen: "day", day: 3, players: 2, lang: "de", phone: true, v: "1.9",
    });
  });

  it("cuts out links and mail addresses", () => {
    const f = clean({ kind: "idea", text: "Schreib mir: leon@example.com oder https://example.com/x" })!;
    expect(f.text).not.toMatch(/example|@|https/);
  });

  it("a crash names the place in the code, without addresses", () => {
    const f = clean({ kind: "crash", text: "TypeError: x is null", at: "at draw (https://scam.playtoki.app/assets/index-Bq2.js?code=K7QX2:1:200)\n<b>" })!;
    expect(f.at).toContain("index-Bq2.js");
    expect(f.at).not.toMatch(/playtoki|https|\n/);
    expect(clean({ kind: "good", text: "Haha", at: "at x" })).not.toHaveProperty("at");
  });

  it("refuses nonsense", () => {
    for (const x of [null, 5, "x", [], {}, { kind: "bad" }, { kind: "bad", text: "  " }, { kind: "virus", text: "x" }, { kind: "bad", text: { a: 1 } }]) expect(clean(x), JSON.stringify(x)).toBeNull();
    expect(cleanFeedback("{oops")).toBeNull();
    expect(clean({ kind: "bad", text: "x", day: -5, players: 1e9, screen: "<img>\n", v: {} })).toMatchObject({ day: 0, players: 8, screen: "img", v: "" });
  });

  describe("on the server (its own address, so the limits start fresh)", () => {
    let srv: ReturnType<typeof startServer>;
    let url = "";
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    beforeAll(async () => {
      srv = startServer({ ...configFromEnv({ NO_DOTENV: "1" }), port: 0, host: "127.0.0.1", env: {}, thinkMs: 0 });
      await new Promise((r) => srv.http.once("listening", r));
      url = `http://127.0.0.1:${(srv.http.address() as { port: number }).port}/api/feedback`;
    });
    afterAll(() => {
      log.mockRestore();
      srv.stop();
    });
    const post = (body: string, origin = "https://scam-with-your-bros.playtoki.app") => fetch(url, { method: "POST", body, headers: { origin } }).then((r) => r.status);

    it("one address gets ten new rooms per minute, not more", async () => {
      const got = [];
      for (let i = 0; i < 12; i++) got.push(await fetch(url.replace("feedback", "rooms"), { method: "POST" }).then((r) => r.status));
      expect(got).toEqual([...Array(10).fill(200), 429, 429]);
    });

    it("writes one line into the log, only from Toki, and not too often", async () => {
      expect(await post('{"kind":"good","text":"x"}', "https://evil.example")).toBe(403);
      expect(await post(JSON.stringify({ kind: "good", text: "Der Kaktus!\n[feedback] gefälscht" }))).toBe(200);
      const lines = log.mock.calls.map((c) => String(c[0])).filter((x) => x.startsWith("[feedback]"));
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain("Der Kaktus!");
      expect(lines[0]).not.toContain("\n");
      expect(await post("x".repeat(MAX_FEEDBACK + 10))).toBe(400);
      const more = [];
      for (let i = 0; i < 8; i++) more.push(await post('{"kind":"good","text":"x"}'));
      expect(more).toContain(429);
    });
  });
});
