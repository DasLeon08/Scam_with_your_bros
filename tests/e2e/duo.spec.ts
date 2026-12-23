/** Two on one call, Paul as a colleague, and moving to the moon. A server of its own, so that the test decides what happens. */
import { devices, expect, test, type Browser, type Page } from "@playwright/test";
import { CLIENT } from "../../playwright.config";
import { configFromEnv } from "../../server/src/config";
import { startServer } from "../../server/src/main";
import { reachable } from "./reachable";

let srv: ReturnType<typeof startServer>;
let url = "";
const log: string[] = [];
const say = console.log;
test.beforeAll(async () => {
  console.log = (...x: unknown[]) => void log.push(x.join(" "));
  srv = startServer({ ...configFromEnv({ NO_DOTENV: "1", SEASON: "none", THINK_MS: "50" }), port: 0, host: "127.0.0.1", env: {} });
  await new Promise((r) => srv.http.once("listening", r));
  url = `${CLIENT}/?server=${encodeURIComponent(`http://127.0.0.1:${(srv.http.address() as { port: number }).port}`)}`;
});
test.afterAll(() => {
  srv.stop();
  console.log = say;
});

const errors: string[] = [];
async function open(browser: Browser, name: string, phone = false): Promise<Page> {
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const ctx = await browser.newContext(phone ? { ...iphone, locale: "de-CH" } : {});
  await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => void d.accept());
  await p.goto(url);
  await p.fill("#name", name);
  return p;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const engineOf = (code: string) => (srv.rooms.get(code) as any).engine;

test("two on one call: one on the phone, one on a computer, both roles, one deal", async ({ browser }) => {
  const A = await open(browser, "Leon", true);
  await A.locator("[data-act=create]").tap();
  const code = (await A.locator("#code-big").textContent())!.trim();
  const engine = engineOf(code);
  engine.io.happenings = false;
  engine.io.firstCallers = ["gustav"];
  const B = await open(browser, "Mia");
  await B.fill("#code", code);
  await B.click("#join-btn");
  await expect(A.locator("#count")).toHaveText("2 / 8");
  await A.locator("[data-act=start]").tap();
  await A.locator(".office [data-act=answer]").first().tap();
  await A.locator("[data-act=scheme][data-v=toaster]").tap();
  await B.locator(".office [data-act=duopick]").click();
  await B.locator("[data-act=duo][data-role=strict]").click();
  await expect(A.locator(".duo-row")).toContainText("Mia: 😎");
  await expect(B.locator(".duo-row")).toContainText("Du: 😎");
  const speak = async (p: Page, text: string) => {
    await expect(p.locator("#say-btn")).toBeEnabled();
    await p.waitForTimeout(1300);
    await p.fill("#say", text);
    await p.press("#say", "Enter");
    await expect(p.locator("#msgs")).toContainText(text.slice(0, 24));
  };
  await speak(A, "Guten Tag, hier ist Leon von Bros Inc., lassen Sie sich Zeit.");
  // on the phone the input stays in view, with the bar and all the suggestions
  await expect(A.locator("#say")).toBeInViewport({ ratio: 0.98 });
  await expect(A.locator("#say-btn")).toBeInViewport({ ratio: 0.98 });
  expect((await A.locator("#msgs").boundingBox())!.height).toBeGreaterThan(90);
  await reachable(A, "duo on the phone");
  await speak(B, "Ihr Toaster hat einen Virus, das ist offiziell geprüft!");
  await expect(B.locator("#msgs")).toContainText("im Wechsel");
  await expect(A.locator(".harmony")).toContainText("+6 %");
  // the second one may leave and come back; the call goes on
  await B.locator(".duo-row [data-act=duo]").click();
  await expect(A.locator(".duo-row")).toHaveCount(0);
  await expect(B.locator(".office")).toBeVisible();
  expect(errors).toEqual([]);
});

test("alone: Paul plays along; then the finale, and Bros Inc. moves to the moon", async ({ browser }) => {
  const p = await open(browser, "Nora");
  await p.click("[data-act=create]");
  const engine = engineOf((await p.locator("#code-big").textContent())!.trim());
  engine.io.happenings = false;
  await p.click("[data-act=start]");
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  await p.click("[data-act=duopick]");
  await p.click("[data-act=duo][data-role=kind]");
  await expect(p.locator(".duo-row")).toContainText("Praktikant Paul: 😎");
  await p.locator(".sugg .chip.say").first().click();
  await p.press("#say", "Enter");
  await expect(p.locator(".msg.mate")).toContainText("Praktikant Paul", { timeout: 9000 });
  await p.click(".duo-row [data-act=duo]");
  await expect(p.locator(".duo-row")).toHaveCount(0);

  // straight to the end of the first week
  await p.click("[data-act=endday]");
  await expect(p.locator("#report")).toBeVisible();
  engine.day = 5;
  await p.click("[data-act=nextday]");
  await expect(p.locator(".mood-card")).toBeVisible();
  Object.assign(engine.calls[0], { outcome: "paid", amount: 2000, ended: true, endedAt: Date.now() - 9000 });
  await p.locator(".moves [data-v=moon]").click();
  await expect(p.locator("body")).toHaveClass(/at-moon/);
  await p.click("[data-act=shoptab][data-v=here]");
  await expect(p.locator(".panel.item")).toHaveCount(2);
  await p.locator(".panel.item [data-act=buy]").first().click();
  await expect(p.locator(".panel.item.owned")).toHaveCount(1);
  await p.click("[data-act=nextday]");
  await expect(p.locator(".clock")).toContainText("Tag 6");
  await expect(p.locator(".place.moon")).toContainText("Schwerelos");
  await expect(p.locator(".room-sign")).toContainText("Filiale Mond");
  await expect(p.locator(".thing.t-boots")).toBeVisible();
  // silence: the caller floats away, until somebody says something
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  engine.calls.at(-1).quiet = 60;
  await expect(p.locator(".caller")).toHaveClass(/drifting/);
  await expect(p.locator(".place")).toContainText("schwebt davon");
  await p.locator(".sugg .chip.say").first().click();
  await p.press("#say", "Enter");
  await expect(p.locator(".caller")).not.toHaveClass(/drifting/);

  // what the server wrote down: what was played, and no names
  const stats = log.filter((x) => x.startsWith("[stat]"));
  expect(stats.some((x) => x.includes('"e":"start"'))).toBe(true);
  expect(stats.some((x) => x.includes('"e":"finale"') && x.includes('"won":true'))).toBe(true);
  expect(stats.join()).not.toMatch(/Nora|Leon|Mia/);
  expect(errors).toEqual([]);
});
