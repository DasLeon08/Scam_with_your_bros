import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the team photo: a headstand, a duck, and Bruno's thumb in the picture", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.locator("[data-act=photo]").click();
  await expect(A.locator(".ph-pic svg").first()).toBeVisible();
  const before = await A.locator(".ph-pic").innerHTML();
  // Mia stands on her head, and Leon sees it at once
  await B.locator("[data-act=photo]").tap();
  await B.locator("[data-ph=pose][data-v=head]").tap();
  await B.locator("[data-ph=prop][data-v=duck]").tap();
  await expect(B.locator(".ph-tools")).toContainText("Ente auf dem Kopf");
  await expect.poll(() => A.locator(".ph-pic").innerHTML()).not.toBe(before);
  await expect(A.locator(".ph-pic")).toContainText("🦆");
  // nothing sticks out on the small phone
  expect(await B.locator(".photo-modal").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  // Leon closes the booth; when Mia presses the button, it opens again
  await A.locator(".photo-modal [data-ph=close]").click();
  await expect(A.locator(".photo-modal")).toHaveCount(0);
  engine.lastBomb = "";
  engine.pick = (all: { id?: string }[]) => all.find((x) => x.id === "thumb") ?? all[0];
  await B.locator("[data-ph=shoot]").tap();
  for (const p of [A, B]) {
    await expect(p.locator(".ph-pic img")).toBeVisible({ timeout: 10_000 });
    await expect(p.locator(".ph-says")).toContainText("Mit dem Daumen");
  }
  const size = await A.locator(".ph-pic img").evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
  expect(size).toEqual([1200, 910]);
  const [file] = await Promise.all([A.waitForEvent("download"), A.locator(".ph-tools a[download]").click()]);
  expect(file.suggestedFilename()).toBe("bros-teamfoto.png");
  await A.locator("[data-ph=again]").click();
  await expect(A.locator("[data-ph=shoot]")).toBeVisible();
  expect(errors).toEqual([]);
});
