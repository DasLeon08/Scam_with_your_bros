import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the egg: two Bros keep it warm, knock three times, and the duck gets a name", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav", "gustav"] });
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  await expect(A.locator(".t-egg")).toHaveCount(0);
  engine.endDay();
  engine.flush();
  await A.click("[data-act=nextday]");
  await expect(A.locator(".t-egg")).toBeVisible();
  // both of them tap (it wobbles, so without waiting for it to hold still)
  await A.locator(".t-egg").click({ force: true });
  await expect(B.locator(".egg-warm i.on")).toHaveCount(1);
  await B.locator(".t-egg").tap({ force: true });
  await expect(A.locator(".egg-warm i.on")).toHaveCount(2);
  await A.waitForTimeout(2100);
  await A.locator(".t-egg").click({ force: true });
  await expect(B.locator(".t-egg")).toHaveClass(/cosy/);
  // the second warm shift, with a lot of jokes
  engine.egg.warm = 2;
  engine.styles.joke = 12;
  engine.endDay();
  engine.flush();
  await expect(A.locator(".hatch-egg")).toBeVisible({ timeout: 15_000 });
  for (let i = 0; i < 3; i++) await A.locator(".hatch-egg").click({ force: true });
  await expect(A.locator(".hatch")).toContainText("Eine Lachente!");
  await expect(A.locator(".hatch")).toContainText("weil ihr 12 Witze erzählt habt");
  await A.fill("#pet-name", "Quietschi");
  await A.locator(".hatch form button").click();
  await expect(A.locator(".hatch")).toHaveCount(0);
  await A.click("[data-act=nextday]");
  await expect(B.locator(".pet")).toContainText("Quietschi");
  await expect(B.locator(".t-egg")).toHaveCount(0);
  expect(errors).toEqual([]);
});
