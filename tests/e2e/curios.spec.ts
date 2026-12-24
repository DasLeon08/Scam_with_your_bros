import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("a trombone instead of money: into the cabinet, and to the flea market in the evening", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  engine.io.happenings = false;
  engine.io.firstCallers = ["dezibel"];
  await p.click("[data-act=start]");
  await expect(p.locator(".office [data-act=answer]").first()).toBeVisible();
  Object.assign(engine, { day: 3, deals: 2, wish: "loud", cabinet: [{ id: "gustav", worth: 200 }, { id: "ronny", worth: 200 }] });
  engine.touch();
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  const call = engine.calls.at(-1);
  Object.assign(call.mind.done, { who: true, what: true, proof: true, price: true });
  call.mind.price = 200;
  call.trust = 90;
  await p.fill("#say", "Abgemacht, so machen wir das!");
  await p.press("#say", "Enter");
  await expect(p.locator(".trade")).toContainText("Posaune ohne Leise");
  await expect(p.locator(".trade")).toContainText("Laut 3/3 → Hauskapelle!");
  await p.waitForTimeout(3600); // the messages on top go away
  await reachable(p, "the offer on the phone");
  const bucks = engine.bucks;
  await p.locator("[data-act=trade]").tap();
  await expect(p.locator(".trade.done")).toBeVisible();
  expect(engine.bucks).toBeLessThan(bucks);
  await p.locator("[data-act=dismiss]").last().tap();
  await expect(p.locator(".vitrine .lit")).toContainText("Hauskapelle");
  // the evening
  engine.endDay();
  engine.flush();
  await p.locator("[data-act=toshop]").first().click();
  await p.locator("[data-act=shoptab][data-v=cabinet]").click();
  await expect(p.locator(".piece")).toHaveCount(3);
  await expect(p.locator(".krims")).toContainText("etwas Lautes");
  const wallet = engine.wallet;
  const price = Number((await p.locator(".piece .price").first().textContent())!.match(/\d+/)![0]);
  await p.locator("[data-act=sell]").first().click();
  await expect(p.locator(".piece")).toHaveCount(2);
  expect(engine.wallet).toBe(wallet + price);
  await expect(p.locator(".krims .lit")).toHaveCount(0);
  expect(errors).toEqual([]);
});
