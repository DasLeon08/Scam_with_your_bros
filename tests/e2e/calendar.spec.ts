import { devices, expect, test } from "@playwright/test";
import { DAY_KINDS } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the calendar: two Bros tear off a sheet, and VIP Tuesday begins", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: true });
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  engine.lastDays = DAY_KINDS.map((x) => x.id).filter((x) => x !== "vip" && x !== "sale");
  engine.endDay();
  engine.flush();
  await A.click("[data-act=nextday]");
  for (const p of [A, B]) await expect(p.locator(".evening h1")).toContainText("Was für ein Dienstag wird das?");
  await reachable(A, "the calendar");
  await reachable(B, "the calendar on the phone");
  await B.locator(".sheet", { hasText: "VIP-Dienstag" }).tap();
  await expect(A.locator(".sheet", { hasText: "VIP-Dienstag" }).locator(".ev-faces span")).toHaveCount(1);
  await A.locator(".sheet", { hasText: "VIP-Dienstag" }).click();
  for (const p of [A, B]) await expect(p.locator(".clock")).toContainText("💎 Tag 2");
  await expect(A.locator(".motto .today")).toContainText("VIP-Dienstag");
  await expect(A.locator(".motto .omen.bad")).toContainText("Vertrauen zu Beginn −5");
  expect(errors).toEqual([]);
});
