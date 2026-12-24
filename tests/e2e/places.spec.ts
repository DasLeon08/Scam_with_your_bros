/** The volcano, the furniture and carnival in the browser. A server of its own, so that the test decides what happens. */
import { devices, expect, test, type Page } from "@playwright/test";
import { CLIENT } from "../../playwright.config";
import { configFromEnv } from "../../server/src/config";
import { startServer } from "../../server/src/main";
import { reachable } from "./reachable";

const servers: ReturnType<typeof startServer>[] = [];
async function serve(season: string) {
  const srv = startServer({ ...configFromEnv({ NO_DOTENV: "1", SEASON: season, THINK_MS: "50", STATS: "none" }), port: 0, host: "127.0.0.1", env: {} });
  servers.push(srv);
  await new Promise((r) => srv.http.once("listening", r));
  return { srv, url: `${CLIENT}/?server=${encodeURIComponent(`http://127.0.0.1:${(srv.http.address() as { port: number }).port}`)}` };
}
test.afterAll(() => servers.forEach((s) => s.stop()));

async function room(p: Page, season: string, errors: string[]) {
  const { srv, url } = await serve(season);
  await p.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => void d.accept());
  await p.goto(url);
  await p.fill("#name", "Leon");
  await p.click("[data-act=create]");
  const code = (await p.locator("#code-big").textContent())!.trim();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const engine = (srv.rooms.get(code) as any).engine;
  engine.io.happenings = false;
  return engine;
}

test("furniture for the office, then a shift in the volcano: heat, fanning, an eruption", async ({ page: p }) => {
  const errors: string[] = [];
  const engine = await room(p, "none", errors);
  engine.io.firstCallers = ["gustav"];
  await p.click("[data-act=start]");
  await p.click("[data-act=endday]");
  engine.branch = "volcano";
  engine.wallet = 3000;
  await p.click("[data-act=toshop]");
  await p.click("[data-act=shoptab][data-v=cosy]");
  await expect(p.locator(".panel.item")).toHaveCount(11);
  await reachable(p, "the furniture");
  for (const id of ["dog", "pig"]) await p.click(`[data-act=buy][data-v=${id}]`);
  await expect(p.locator(".panel.item.owned")).toHaveCount(2);
  await p.click("[data-act=shoptab][data-v=here]");
  await expect(p.locator(".panel.item")).toHaveCount(2);

  await p.click("[data-act=nextday]");
  await expect(p.locator("body")).toHaveClass(/at-volcano/);
  await expect(p.locator(".thing.t-dog")).toBeVisible();
  await expect(p.locator(".thing.t-pig")).toBeVisible();
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  engine.eruptsAt = Date.now() + 15_000;
  engine.touch();
  await expect(p.locator("body")).toHaveClass(/hot/);
  await expect(p.locator(".place.volcano")).toContainText("Gleich bricht er aus");
  await reachable(p, "a hot call");
  const before = engine.eruptsAt;
  await p.locator(".place [data-act=cool]").click();
  await expect(p.locator(".place [data-act=cool]")).toBeDisabled();
  await expect.poll(() => engine.eruptsAt).toBeGreaterThan(before);
  await expect(p.locator(".place [data-act=cool]")).toBeEnabled({ timeout: 8000 });
  engine.eruptsAt = Date.now();
  await expect(p.locator("#msgs")).toContainText("RUMMS!");
  await expect(p.locator("body")).not.toHaveClass(/hot/);
  expect(errors).toEqual([]);
});

test.describe("on a phone", () => {
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  test.use({ ...iphone, locale: "de-CH" });
  test("carnival: the confetti calls, and the heat is in view during a call in the volcano", async ({ page: p }) => {
    const errors: string[] = [];
    const engine = await room(p, "fasnacht", errors);
    engine.io.firstCallers = ["konfetti"];
    engine.branch = "volcano";
    await expect(p.locator(".snow .bit").first()).toBeAttached();
    await p.locator("[data-act=start]").tap();
    await expect(p.locator(".office .place.volcano")).toBeVisible();
    await expect(p.locator(".office")).toContainText("Konrad Konfetti");
    await reachable(p, "the volcano on the phone");
    await p.locator(".office [data-act=answer]").first().tap();
    await p.locator("[data-act=scheme][data-v=drum]").tap();
    await expect(p.locator(".heatline [data-act=cool]")).toBeInViewport({ ratio: 0.98 });
    await expect(p.locator("#say")).toBeInViewport({ ratio: 0.98 });
    await reachable(p, "a call in the volcano on the phone");
    await p.locator(".heatline [data-act=cool]").tap();
    await expect(p.locator(".heatline [data-act=cool]")).toBeDisabled();
    expect(errors).toEqual([]);
  });
});
