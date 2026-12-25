import { devices, expect, test } from "@playwright/test";
import { contentOf, signOf } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the parcel: each knows something else, they cross out together, agree and open it", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: true, standins: false });
  await A.click("[data-act=start]");
  await expect.poll(() => engine.phase).toBe("day");
  engine.day = 4;
  engine.endDay();
  engine.flush();
  await A.click("[data-act=toshop]");
  await A.locator("[data-act=nextday]").first().click();
  for (const p of [A, B]) await expect(p.locator(".pk-card")).toHaveCount(8);
  const it = contentOf(engine.evening.parcel.was)!;

  // Leon smells it, Mia shines a light through it: each sees only their own result
  await A.locator("[data-pk=test][data-id=smell]").click();
  await B.locator("[data-pk=test][data-id=lamp]").tap();
  await expect(A.locator(".pk-known b")).toHaveCount(1);
  await expect(A.locator("[data-pk=test][data-id=lamp]")).toContainText("Mia weiss es");
  await expect(B.locator("[data-pk=test][data-id=smell]")).toContainText("Leon weiss es");
  await expect(A.locator("[data-pk=test]:not([disabled])")).toHaveCount(0); // one go each
  await reachable(B, "parcel");

  // each crosses out what doesn't match their own clue
  const list: string[] = engine.evening.parcel.view().list;
  const off = (sense: "smell" | "lamp") => list.filter((id) => signOf(contentOf(id)!, sense) !== signOf(it, sense));
  for (const id of off("smell")) await A.locator(`[data-pk=cross][data-id=${id}]`).click();
  for (const id of off("lamp").filter((x) => !off("smell").includes(x))) await B.locator(`[data-pk=cross][data-id=${id}]`).tap();
  const out = new Set([...off("smell"), ...off("lamp")]).size;
  for (const p of [A, B]) await expect(p.locator(".pk-card.out")).toHaveCount(out);

  await A.locator(`[data-pk=pick][data-id=${it.id}]`).click();
  await expect(A.locator(".pk-mid .hint")).toContainText("Es fehlen noch: Mia");
  await B.locator(`[data-pk=pick][data-id=${it.id}]`).tap();
  for (const p of [A, B]) {
    await expect(p.locator("#ev-mid h1")).toContainText(it.name.de);
    await expect(p.locator("#ev-mid")).toContainText("Genau das habt ihr gesagt");
    await expect(p.locator("#pk-box")).toHaveClass(/open/);
  }
  await expect(B.locator(".ev-chips .good").first()).toBeVisible();
  await A.locator("[data-ev=go]").click();
  await expect.poll(() => engine.phase).toBe("day");
  expect(engine.day).toBe(5);
  expect(errors).toEqual([]);
});
