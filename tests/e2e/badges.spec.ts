import { expect, test } from "@playwright/test";
import { BADGES } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the first deal brings a badge; it can be worn, and a friend sees it", async ({ browser }) => {
  const errors: string[] = [];
  const A = await (await browser.newContext()).newPage();
  const code = await enter(A, srv, "Leon", errors);
  const engine = srv.engine(code);
  engine.io.happenings = false;
  engine.io.firstCallers = ["gustav"];
  await A.click("[data-act=start]");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  const call = engine.calls.at(-1);
  Object.assign(call.mind.done, { who: true, what: true, proof: true, price: true });
  call.mind.price = 200;
  call.trust = 90;
  await A.fill("#say", "Abgemacht, so machen wir das!");
  await A.press("#say", "Enter");
  await expect(A.locator(".toast.medal").first()).toContainText("Erste Lüge");
  // the wall in another tab: won ones can be put on, the secret ones only tell a riddle
  const A2 = await A.context().newPage();
  const next = await enter(A2, srv, "Leon", errors);
  await A2.locator("[data-act=career]").first().click();
  await A2.locator(".ctabs .tab", { hasText: "Abzeichen" }).click();
  await expect(A2.locator(".bwall button.won", { hasText: "Erste Lüge" })).toBeVisible();
  await expect(A2.locator(".bwall button")).toHaveCount(BADGES.length);
  await expect(A2.locator(".bwall button", { hasText: "???" })).toHaveCount(BADGES.filter((b) => b.riddle).length);
  await expect(A2.locator(".bwall button", { hasText: "Heiser" })).toContainText("1/25");
  await A2.locator(".bwall button.won", { hasText: "Erste Lüge" }).click();
  await expect(A2.locator(".bwall button.on")).toContainText("Erste Lüge");
  await A2.locator("[data-act=careerclose]").last().click();
  // a friend sees it on the card
  const B = await (await browser.newContext()).newPage();
  await enter(B, srv, "Mia", errors, next);
  await expect(B.locator(".pcard", { hasText: "Leon" }).locator(".pin")).toHaveAttribute("title", "Erste Lüge");
  await expect(B.locator(".pcard", { hasText: "Mia" }).locator(".pin")).toHaveCount(0);
  expect(errors).toEqual([]);
});
