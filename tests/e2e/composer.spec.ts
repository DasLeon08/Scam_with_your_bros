import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the hold music: two Bros paint on the same grid, and the ducks are heard in the next shift", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav"] });
  for (const p of [A, B]) await p.locator("[data-act=compose]").click();
  await expect(A.locator(".cp-style")).toContainText("Noch keine Musik");
  // Leon draws a line with the mouse, Mia puts three ducks under it
  const from = (await A.locator('.cp-cell[data-cell="24"]').boundingBox())!;
  await A.mouse.move(from.x + 8, from.y + 8);
  await A.mouse.down();
  await A.mouse.move(from.x + from.width * 3, from.y + 8, { steps: 10 });
  await A.mouse.up();
  const line = await A.locator(".cp-cell.on").count();
  expect(line).toBeGreaterThanOrEqual(3);
  await expect(B.locator(".cp-cell.on")).toHaveCount(line);
  for (const c of [48, 51, 54]) await B.locator(`.cp-cell[data-cell="${c}"]`).tap();
  for (const p of [A, B]) await expect(p.locator(".cp-style")).toContainText("Entenkonzert");
  // a mistake can be rubbed out
  await A.locator('.cp-cell[data-cell="54"]').click();
  await expect(B.locator(".cp-style")).not.toContainText("Entenkonzert");
  await A.locator('.cp-cell[data-cell="54"]').click();
  await expect(B.locator(".cp-style")).toContainText("Entenkonzert");
  await expect(B.locator(".cp-critic")).toBeVisible();
  // everything in the window fits on the small phone
  const wide = await B.locator(".compose-modal").evaluate((el) => [el.scrollWidth - el.clientWidth, el.getBoundingClientRect().right - innerWidth]);
  expect(Math.max(...wide)).toBeLessThanOrEqual(0);
  for (const p of [A, B]) await p.locator(".compose-modal [data-act=composeclose]").click();
  await A.click("[data-act=start]");
  await expect(A.locator(".hold-chip")).toContainText("Entenkonzert");
  await expect(B.locator(".hold-chip")).toContainText("🦆");
  // the grid is still there in the shop
  engine.endDay();
  await engine.handle(engine.hostId, { t: "toShop" });
  engine.flush();
  await A.locator("[data-act=shoptab][data-v=music]").click();
  await expect(A.locator(".cp-cell.on")).toHaveCount(line + 3);
  await reachable(A, "the grid in the shop");
  expect(errors).toEqual([]);
});
