import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("a visitor sits in the armchair, tells two Bros three things and leaves a present", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, standins: false, visitors: true });
  await A.click("[data-act=start]");
  await expect.poll(() => engine.phase).toBe("day");
  engine.known.set("lotte", { mood: "happy", sold: ["toaster"] });
  engine.day = 3;
  engine.startDay();
  engine.motto = null;
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".visit-chip")).toContainText("Lotte 💗 +4");
  await reachable(B, "the office with a visitor");
  const bucks = engine.bucks;
  await A.locator(".t-visitor").click();
  for (const p of [A, B]) await expect(p.locator(".bubble-say")).toContainText("Ihr seid alle viel zu dünn");
  await expect.poll(async () => { await B.locator(".t-visitor").tap(); return engine.visit.told; }, { timeout: 12_000, intervals: [1500] }).toBe(2);
  await expect(A.locator(".bubble-say")).toContainText("mit dem Schnurrbart");
  await expect.poll(async () => { await A.locator(".visit-chip").click(); return engine.visit.told; }, { timeout: 12_000, intervals: [1500] }).toBe(3);
  await expect(B.locator(".bubble-say")).toContainText("Mein Enkel ruft nie an");
  await expect(A.locator(".teamchat").first()).toContainText("Lotte lässt ein Geschenk da");
  expect(engine.bucks).toBe(bucks + engine.visit.gift);
  expect(errors).toEqual([]);
});
