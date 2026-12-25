import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the wardrobe: change everything in the lobby, a friend sees it at once, and it is still there after a reload", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  // the whole lobby with the start button fits on a small phone (Mia sees the waiting line instead)
  await reachable(B, "the lobby on the phone");
  await B.locator(".me-edit").tap();
  const mia = engine.order[1];
  for (const [kind, v] of [["cut", "afro"], ["tint", "6"], ["skin", "5"], ["face", "1"]]) await B.locator(`[data-act=wear][data-kind=${kind}][data-v="${v}"]`).tap();
  await expect.poll(() => engine.players.get(mia).hair).toBe("afro:5:6:1");
  await expect(B.locator(".wd-mirror svg")).toBeVisible();
  await expect(B.locator('[data-act=wear][data-v="afro"]')).toHaveAttribute("aria-pressed", "true");
  await expect(A.locator(`.pcard[data-v="${mia}"] svg`).first()).toContainText(""); // drawn anew
  expect(await A.locator(`.pcard[data-v="${mia}"]`).innerHTML()).toContain("#6b4226");
  await B.locator("[data-act=surprise]").tap();
  await expect.poll(() => engine.players.get(mia).hair).not.toBe("afro:5:6:1");
  const now = engine.players.get(mia).hair;
  await B.locator("button[data-act=wardrobeclose]").tap();
  await expect(B.locator(".wd-modal")).toHaveCount(0);
  expect(await B.evaluate(() => JSON.parse(localStorage.getItem("bros.profile")!).hair)).toBe(now);
  // on the title screen, too
  B.on("dialog", (d) => void d.accept().catch(() => {}));
  await B.locator("[data-act=leave]").first().tap();
  await expect(B.locator("#me-pic svg")).toBeVisible();
  await B.locator(".me-row .btn[data-act=wardrobe]").tap();
  await B.locator('[data-act=wear][data-kind=cut][data-v="mohawk"]').tap();
  expect(await B.evaluate(() => JSON.parse(localStorage.getItem("bros.profile")!).hair)).toContain("mohawk");
  expect(errors).toEqual([]);
});
