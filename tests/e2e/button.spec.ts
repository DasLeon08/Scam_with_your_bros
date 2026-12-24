import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the red button: it lures, somebody presses it, everybody gets the ducks, and the game goes on", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const B = await (await browser.newContext()).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, button: true, firstCallers: ["gustav"] });
  await A.locator("[data-act=start]").tap();
  await expect(A.locator(".office")).toBeVisible();
  await expect(A.locator(".redbtn")).toHaveCount(0); // not on the first day
  engine.day = 5;
  engine.bucks = 5000;
  engine.placeButton();
  engine.touch();
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".redbtn:visible")).toContainText("NICHT DRÜCKEN");
  await reachable(A, "the office with the button");
  engine.red.at = 0; // it has more to say
  engine.tickButton(Date.now());
  engine.flush();
  await expect(B.locator(".redbtn")).not.toContainText("NICHT DRÜCKEN");
  engine.lastPrank = "";
  engine.io.random = () => 0.3; // the ducks
  await A.waitForTimeout(700);
  await A.locator("[data-act=press]:visible").tap();
  for (const p of [A, B]) await expect(p.locator(".prank-ducks .duck")).toHaveCount(16);
  await expect(B.locator("#toasts")).toContainText("Leon hat gedrückt!");
  await expect(B.locator(".redbtn")).toContainText("Natürlich");
  // the ducks don't catch a tap
  await B.locator(".office [data-act=answer]").first().click();
  await expect(B.locator(".schemes")).toBeVisible();
  for (const p of [A, B]) await expect(p.locator(".prank")).toHaveCount(0, { timeout: 12_000 });
  expect(errors).toEqual([]);
});
