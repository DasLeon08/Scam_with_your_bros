import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the snack machine: a tongue twister on the phone, and the colleague reads along", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const B = await (await browser.newContext()).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["lotte"] });
  await A.locator("[data-act=start]").tap();
  await expect(A.locator(".office")).toBeVisible();
  await expect(A.locator(".t-snacks")).toHaveCount(0); // has to be bought first
  engine.owned = ["snacks"];
  engine.bucks = 60;
  engine.touch();
  await A.locator(".t-snacks").tap();
  await expect(A.locator(".snack-grid button")).toHaveCount(6);
  await A.locator("[data-act=snack][data-v=twister]").tap();
  await expect(B.locator("#toasts")).toContainText("Leon isst: Zungenbrecher-Bonbon");
  await expect(B.locator(".quota")).toContainText("40 /");
  await A.locator(".office [data-act=answer]").first().tap();
  await A.locator("[data-act=scheme][data-v=toaster]").tap();
  await expect(A.locator(".snack-on")).toContainText("noch 4 Sätze");
  await B.locator("[data-act=listen]").first().click();
  await A.fill("#say", "Der Toaster hat Virus");
  await A.press("#say", "Enter");
  for (const p of [A, B]) await expect(p.locator("#msgs")).toContainText("Der Voaster hat Tirus");
  await expect(A.locator(".snack-on")).toContainText("noch 3 Sätze");
  await expect(A.locator("#msgs .why").last()).toContainText("Knoten in der Zunge");
  expect(errors).toEqual([]);
});
