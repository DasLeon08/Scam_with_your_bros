import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("Gudrun's flying lesson: two Bros, one wing each, then they swap", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.click("[data-act=mode][data-v=flight]");
  await expect(B.locator(".modes, #lobby-start")).toContainText("Flugstunde");
  await reachable(A, "the lobby with seven modes");
  await A.click("[data-act=start]");
  await expect(A.locator(".fl-card h1")).toContainText("LINKE Flügel");
  await expect(B.locator(".fl-card h1")).toContainText("RECHTE Flügel");
  await expect(A.locator(".fl-card")).toHaveCount(0, { timeout: 10_000 });
  // by turns: the keyboard here, a finger there
  for (let i = 0; i < 9; i++) {
    await A.keyboard.press("ArrowLeft");
    await A.waitForTimeout(160);
    await (i % 2 ? B.locator(".fl-sky") : B.locator("[data-wing=right]")).tap();
    await A.waitForTimeout(160);
  }
  await B.locator("[data-wing=left]").tap(); // not mine
  await A.waitForTimeout(400);
  const { bird, flaps } = engine.flight;
  const [leon, mia] = engine.order;
  expect(flaps[leon]).toBeGreaterThanOrEqual(7);
  expect(flaps[mia]).toBeGreaterThanOrEqual(7);
  expect(flaps[mia]).toBeLessThanOrEqual(9);
  expect(bird.best).toBeGreaterThan(20);
  for (const p of [A, B]) expect(Number((await p.locator("#fl-hud b").textContent())!.replace(/\D/g, ""))).toBeGreaterThanOrEqual(0);
  // above the clouds, and then the time is over
  Object.assign(bird, { best: 1150, y: 1150, letters: 12, t: 74.5 });
  engine.flight.startAt = Date.now() - 74_900;
  for (const p of [A, B]) await expect(p.locator(".fl-card.end h1")).toContainText(/2[23]\d Meter hoch/);
  await expect(A.locator(".fl-card.end")).toContainText("Taktgefühl");
  await expect(B.locator(".fl-card.end")).toContainText("Neuer persönlicher Rekord");
  await expect(B.locator("#badge-pop, .badge-pop, body")).toContainText("Über den Wolken");
  await reachable(A, "the result");
  await A.click("[data-fl=again]");
  await expect(A.locator(".fl-card h1")).toContainText("RECHTE Flügel");
  await expect(B.locator(".fl-ladder, .fl-wings").first()).toBeAttached();
  await A.click("[data-fl=stop]");
  await A.click("[data-fl=lobby]");
  await expect(B.locator("#code-big")).toHaveText(code);
  expect(errors).toEqual([]);
});
