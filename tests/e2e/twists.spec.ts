import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("schemes with a side effect: bought, on top of the list for a fan, and the stairs only go up", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, standins: false, firstCallers: ["zwirbel"] });
  await p.locator("[data-act=start]").tap();
  await expect.poll(() => engine.phase).toBe("day");
  engine.endDay();
  engine.wallet = 5000;
  engine.touch();
  engine.flush();
  await p.locator("[data-act=toshop]").tap();
  await p.locator("[data-act=shoptab][data-v=schemes]").tap();
  for (const id of ["scheme_stairs", "scheme_cloud", "scheme_echo", "scheme_wifi"]) {
    await p.locator(`[data-act=buy][data-v=${id}]`).tap();
    await expect.poll(() => engine.owned.includes(id)).toBe(true);
  }
  engine.io.firstCallers = ["zwirbel"];
  await p.locator("[data-act=nextday]").first().tap();
  await expect.poll(() => engine.phase).toBe("day");
  engine.motto = null;
  await p.locator(".office [data-act=answer]").first().tap();
  const cards = p.locator(".scard[data-act=scheme]");
  await expect(cards).toHaveCount(7);
  await expect(cards.first()).toContainText("Ihre Treppe geht nur noch nach oben"); // the count loves it
  await expect(cards.first().locator(".sidefx")).toContainText("Kein Satz kostet mehr als 4 Vertrauen");
  await expect(p.locator(".sidefx")).toHaveCount(3);
  // the label sits below the title, inside its card
  const [card, title, label] = await Promise.all([cards.first(), cards.first().locator("b"), cards.first().locator(".sidefx")].map((x) => x.boundingBox()));
  expect(label!.y).toBeGreaterThanOrEqual(title!.y + title!.height - 1);
  expect(label!.y + label!.height).toBeLessThanOrEqual(card!.y + card!.height);
  expect(label!.x + label!.width).toBeLessThanOrEqual(card!.x + card!.width);
  await cards.first().tap();
  engine.io.brain = { respond: async () => ({ reply: "Unerhört!", delta: -14, hangUp: false, pays: false, amount: 0, notes: [], landed: [], flopped: [] }) };
  await p.fill("#say", "Zahlen Sie einfach!");
  await p.press("#say", "Enter");
  await expect.poll(() => engine.calls[0].messages.find((m: { from: string }) => m.from === "player")?.delta).toBe(-4);
  expect(errors).toEqual([]);
});
