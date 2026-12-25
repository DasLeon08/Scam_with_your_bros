import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the competition: a caller is lured away, the next one snatched back, a fax in the evening and the cup on the shelf", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, standins: false, rival: true });
  await A.click("[data-act=start]");
  await expect.poll(() => engine.phase).toBe("day");
  await expect(A.locator(".rv-bar")).toHaveCount(0); // the first shift belongs to the Bros
  engine.day = 5;
  engine.io.firstCallers = ["gustav", "wilma"];
  engine.startDay();
  engine.motto = null;
  Object.assign(engine.rival, { deals: [], tries: [], bucks: 200 });
  engine.duel = { us: 2, them: 1, cup: "them" };
  engine.touch();
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".quota")).toContainText("🏁 200");

  // too slow: Gustav is gone
  await expect.poll(() => engine.queue.length).toBeGreaterThan(0);
  const now = engine.io.now;
  engine.queue[0].since -= 5000;
  engine.rival.tries = [0];
  engine.tick();
  engine.flush();
  await expect(B.locator(".ringcard.poached")).toContainText("Schwipp ruft auch an!");
  await reachable(B, "the office with the competition on the line");
  engine.queue[0].poach = now() - 1;
  engine.tick();
  engine.flush();
  await expect(A.locator("#toasts")).toContainText("haben Gustav weggeschnappt");
  await expect.poll(() => engine.rival.bucks).toBeGreaterThan(200);

  // faster this time
  await expect.poll(() => engine.queue.length, { timeout: 15_000 }).toBeGreaterThan(0);
  engine.queue[0].since -= 5000;
  engine.rival.tries = [0];
  engine.tick();
  engine.flush();
  await B.locator(".ringcard.poached [data-act=answer]").tap();
  await expect(A.locator("#toasts")).toContainText("Wilma zurückgeschnappt");
  await B.locator("[data-act=scheme]").first().tap();
  await expect(B.locator("#msgs")).toContainText(/Schwipp|Schwager|gebrüllt/);

  engine.bucks = engine.rival.bucks + 100;
  engine.endDay();
  engine.flush();
  for (const p of [A, B]) {
    await expect(p.locator(".fax")).toContainText("Woche 3 : 1");
    await expect(p.locator(".fax")).toContainText("Der Pokal steht bei euch");
    await expect(p.locator(".fax")).toContainText("Sie zahlen das Mittagessen");
  }
  engine.day = 6;
  engine.startDay();
  engine.flush();
  await A.locator(".thing.t-cup").click();
  await expect(B.locator(".bubble-say")).toBeVisible(); // everybody hears what it says
  expect(errors).toEqual([]);
});
