/**
 * The published parts together: the build Toki gets and the server bundle Render runs, with the settings
 * from render.yaml and .env.production, under their real addresses. Requests to those addresses are
 * answered locally, so nothing leaves this machine.
 */
import { execSync, spawn, type ChildProcess } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import WebSocket from "ws";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const PORT = 8795;
const LOCAL = `http://127.0.0.1:${PORT}`;
const GAME = "https://scam-with-your-bros.playtoki.app";
const SERVER = readFileSync(join(ROOT, ".env.production"), "utf8").match(/^VITE_SERVER_URL=(\S+)/m)![1];
const yaml = readFileSync(join(ROOT, "render.yaml"), "utf8");
const ORIGINS = yaml.match(/key: ALLOWED_ORIGINS\s+value: (\S+)/)![1];
const HEALTH = yaml.match(/healthCheckPath: (\S+)/)![1];
const MIME: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };

let server: ChildProcess;

test.beforeAll(async () => {
  test.setTimeout(90_000);
  execSync("npm run build && node scripts/prepare-toki-build.mjs && npm run build:server", { cwd: ROOT, stdio: "pipe" });
  server = spawn("node", ["dist/main.js"], { cwd: join(ROOT, "server"), env: { ...process.env, PORT: String(PORT), NO_DOTENV: "1", ALLOWED_ORIGINS: ORIGINS, THINK_MS: "50", TEST_DAY_SECONDS: "" }, stdio: "pipe" });
  await expect.poll(() => fetch(LOCAL + HEALTH).then((r) => r.status).catch(() => 0), { timeout: 15_000 }).toBe(200);
});
test.afterAll(() => void server?.kill());

/** Answers the real addresses with the local build and server. */
async function wire(ctx: BrowserContext, origin: string) {
  await ctx.route(`${origin}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    const file = join(ROOT, "dist", path === "/" ? "index.html" : path);
    return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: MIME[extname(file)] ?? "application/octet-stream" }) : route.fulfill({ status: 404 });
  });
  await ctx.route(`${SERVER}/**`, async (route) => {
    const req = route.request();
    const res = await fetch(LOCAL + new URL(req.url()).pathname, { method: req.method(), headers: { origin }, body: req.postData() ?? undefined });
    await route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: await res.text() });
  });
  await ctx.routeWebSocket(`${SERVER.replace("https", "wss")}/**`, (page) => {
    const up = new WebSocket(`ws://127.0.0.1:${PORT}${new URL(page.url()).pathname}`, { headers: { origin } });
    const waiting: string[] = [];
    page.onMessage((m) => (up.readyState === WebSocket.OPEN ? up.send(String(m)) : waiting.push(String(m))));
    page.onClose(() => up.close());
    up.on("open", () => waiting.splice(0).forEach((m) => up.send(m)));
    up.on("message", (m) => page.send(m.toString()));
    up.on("close", (code) => page.close({ code: code >= 3000 || code === 1000 ? code : 1000 }));
    up.on("error", () => page.close({ code: 1000 }));
  });
}

test("the Toki build and the Render server work together", async ({ browser }) => {
  const errors: string[] = [];
  const open = async (query = ""): Promise<Page> => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    await wire(ctx, GAME);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await p.goto(`${GAME}/${query}`);
    return p;
  };
  const A = await open();
  await A.fill("#name", "Leon");
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  // a friend comes in through Toki's invite link
  const B = await open(`?room=${code}`);
  await B.fill("#name", "Mia");
  await B.click("#join-btn");
  await expect(B.locator("#code-big")).toHaveText(code);
  await A.click("[data-act=start]");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  await A.fill("#say", "Guten Tag, hier ist Leon von Bros Inc.");
  await A.press("#say", "Enter");
  await expect(A.locator(".msg.me .good")).toContainText("vorgestellt");
  await expect(B.locator(".livecall")).toContainText("Leon");
  expect(errors).toEqual([]);
});

test("the server only talks to Toki", async () => {
  const create = (origin: string) => fetch(`${LOCAL}/api/rooms`, { method: "POST", headers: { origin } });
  const ok = await create(GAME);
  expect(ok.status).toBeLessThan(300);
  expect(ok.headers.get("access-control-allow-origin")).toBe(GAME);
  expect((await create("https://example.com")).headers.get("access-control-allow-origin")).not.toBe("https://example.com");
  const code = await new Promise<number>((done) => {
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws/ABCDE`, { headers: { origin: "https://example.com" } });
    ws.on("unexpected-response", (_q, res) => done(res.statusCode ?? 0));
    ws.on("open", () => done(-1));
    ws.on("error", () => done(403));
  });
  expect(code).toBe(403);
});

test("the Toki build has everything the listing names", () => {
  const dist = join(ROOT, "dist");
  const meta = JSON.parse(readFileSync(join(dist, "toki.json"), "utf8"));
  for (const f of ["index.html", meta.cover_image, ...meta.screenshots]) expect(existsSync(join(dist, f)), f).toBe(true);
  expect(meta.version).toMatch(/^\d+\.\d+$/);
});
