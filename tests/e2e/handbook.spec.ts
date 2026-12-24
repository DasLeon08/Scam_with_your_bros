import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the handbook: the question mark next to the motto opens the right page, and then it's no longer new", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, firstCallers: ["gustav"] });
  await p.click("[data-act=start]");
  await expect(p.locator(".bookbtn i")).toHaveText("1"); // the daily task
  engine.day = 2;
  engine.pickMotto();
  engine.touch();
  await expect(p.locator(".bookbtn i")).toHaveText("2");
  await p.locator(".office .motto .ask").tap();
  await expect(p.locator("#book-motto")).toBeInViewport();
  await expect(p.locator("#book-motto")).toHaveClass(/at/);
  await expect(p.locator("#book-motto")).toContainText("NEU");
  await expect(p.locator("#book-radio")).not.toContainText("NEU");
  await p.locator("[data-act=bookclose]").last().click();
  await expect(p.locator(".bookbtn")).toBeVisible();
  await expect(p.locator(".bookbtn i")).toHaveCount(0);
  // the shift goes on behind it
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  await expect(p.locator(".bookbtn i")).toHaveText("2"); // the five steps, and trust
  expect(errors).toEqual([]);
});
