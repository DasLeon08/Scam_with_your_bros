import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the building site: a plinth, a mishap with Paul, and it stands at the office the next day", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const A = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const B = await (await browser.newContext()).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav", "gustav"] });
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  engine.day = 3;
  engine.endDay();
  await engine.handle(engine.hostId, { t: "toShop" });
  engine.wallet = 5000;
  engine.touch();
  for (const p of [A, B]) await p.locator("[data-act=shoptab][data-v=site]").click();
  await expect(A.locator(".site-card")).toHaveCount(3);
  await expect(B.locator(".site-card [data-act=project]")).toHaveCount(0); // only the host picks
  await reachable(A, "three projects");
  await A.locator("[data-act=project][data-v=statue]").tap();
  const random = engine.io.random;
  engine.io.random = () => 0.99;
  await A.locator("[data-act=build][data-v=pro]").tap();
  for (const p of [A, B]) await expect(p.locator(".site-plan li.done")).toHaveCount(1);
  engine.io.random = () => 0.1;
  await A.locator("[data-act=build][data-v=cheap]").tap();
  await expect(B.locator("#toasts")).toContainText("Plan verkehrt herum");
  await expect(B.locator(".site-plan li.done")).toHaveCount(1);
  engine.io.random = random;
  await reachable(A, "the building site");
  // the tabs of the shop stay on one line on the computer, even with a wider emoji font (every tab 10 px wider)
  const lines = await B.locator("#shop-tabs").evaluate((el) => {
    const tabs = [...el.children] as HTMLElement[];
    for (const x of tabs) x.style.paddingRight = `${parseFloat(getComputedStyle(x).paddingRight) + 10}px`;
    const rows = new Set(tabs.map((x) => Math.round(x.getBoundingClientRect().top))).size;
    const fits = el.scrollWidth <= el.clientWidth + 1 && tabs.every((x) => x.getBoundingClientRect().height < 50);
    for (const x of tabs) x.style.paddingRight = "";
    return { rows, fits };
  });
  expect(lines).toEqual({ rows: 1, fits: true });
  await A.locator("[data-act=nextday]").tap();
  await expect(B.locator(".room .yard svg")).toBeVisible();
  await B.locator(".room .yard").click();
  await expect(B.locator(".bubble-say")).toBeVisible();
  expect(errors).toEqual([]);
});
