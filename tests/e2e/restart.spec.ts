import { spawn, type ChildProcess } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { CLIENT } from "../../playwright.config";
import { tearOff } from "./own";

const PORT = 8796;
const LOCAL = `http://127.0.0.1:${PORT}`;
const url = `${CLIENT}/?server=${encodeURIComponent(LOCAL)}`;
let server: ChildProcess | null = null;

async function startServer() {
  server = spawn(process.execPath, ["--import", "tsx", "src/main.ts"], { cwd: "server", env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", NO_DOTENV: "1", SEASON: "newyear", THINK_MS: "50" }, stdio: "ignore" });
  await expect.poll(async () => (await fetch(`${LOCAL}/api/health`).catch(() => null))?.ok ?? false, { timeout: 15_000 }).toBe(true);
}
async function stopServer() {
  const s = server;
  server = null;
  if (!s) return;
  const gone = new Promise((r) => s.once("exit", r));
  s.kill("SIGKILL");
  await gone;
}
test.afterAll(stopServer);

test("the server restarts in the middle of the game: same room, same money; and later on from the title screen", async ({ browser }) => {
  const errors: string[] = [];
  await startServer();
  const open = async (name: string): Promise<Page> => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => void d.accept());
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  const A = await open("Leon");
  const B = await open("Mia");
  await expect(A.locator("[data-act=goon]")).toHaveCount(0);
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await B.fill("#code", code);
  await B.click("button[type=submit]");
  await expect(A.locator("#count")).toHaveText("2 / 8");
  await A.click("[data-act=start]");
  // earn something: Leon sells to whoever calls
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  await A.click("[data-act=endday]");
  await expect(A.locator("#report")).toBeVisible();
  await expect(A.locator(".midnight")).toBeVisible(); // New Year's Eve ends with fireworks
  await A.click("[data-act=nextday]");
  await tearOff(A, B);
  await expect(B.locator(".clock")).toContainText("Tag 2");

  // the server dies and comes back
  await stopServer();
  await expect(B.locator("#reconnect")).toBeVisible();
  await startServer();
  for (const p of [A, B]) {
    await expect(p.locator("#code-big")).toHaveText(code, { timeout: 25_000 });
    await expect(p.locator(".resume")).toContainText("Weiter nach Tag 1");
    await expect(p.locator("#count")).toHaveText("2 / 8");
  }
  const host = (await A.locator("[data-act=start]").count()) ? A : B;
  const guest = host === A ? B : A;
  await host.click("[data-act=start]");
  await expect(guest.locator(".wallet")).toBeVisible();
  await host.click("[data-act=nextday]");
  await tearOff(host, guest);
  await expect(guest.locator(".clock")).toContainText("Tag 2");
  await host.click("[data-act=endday]");
  await expect(guest.locator("#report")).toContainText("Tag 2");

  // everybody goes home; the next day Mia opens the game again
  await A.click("[data-act=leave]");
  await B.click("[data-act=leave]");
  await expect(B.locator("[data-act=goon]")).toContainText("Tag 3");
  await expect(B.locator(".goon")).toContainText("Leon");
  await stopServer();
  await startServer();
  await B.reload();
  await B.click("[data-act=goon]");
  await expect(B.locator("#code-big")).toHaveText(code);
  await expect(B.locator(".resume")).toContainText("Weiter nach Tag 2");
  await expect(B.locator(".resume")).toContainText("Es fehlen noch: Leon");
  // the friend uses the old code
  await A.reload();
  await A.fill("#code", code);
  await A.click("button[type=submit]");
  await expect(B.locator(".resume")).not.toContainText("Es fehlen");
  await B.click("[data-act=start]");
  await B.click("[data-act=nextday]");
  // the evening after day 2: Mia is the host, both decide
  for (const p of [A, B]) await p.locator(".ev-choice:not([disabled])").last().click();
  await B.click("[data-ev=go]");
  await expect(A.locator(".clock")).toContainText("Tag 3");
  expect(errors).toEqual([]);
});
