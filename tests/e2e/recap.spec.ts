import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("after the finale: the week in pictures, on the phone", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav"] });
  await p.click("[data-act=start]");
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  await p.fill("#say", "Zahlen Sie sofort, Sie Trottel!");
  await p.press("#say", "Enter");
  await expect.poll(() => engine.log.slides().length).toBeGreaterThan(0); // Gustav has heard it
  Object.assign(engine, { day: 5, weeks: 0 });
  engine.log.deal({ id: engine.hostId, name: "Leon" }, { id: "lotte", name: "Lotte" }, 640, 4, 40);
  engine.endDay();
  engine.startFinale();
  const call = engine.calls.at(-1);
  call.amount = 2000;
  engine.endCall(call, "paid");
  await expect(p.locator("#ending")).toBeVisible({ timeout: 15_000 });
  await reachable(p, "the credits");
  await p.locator("[data-act=recap]").click();
  await expect(p.locator(".rc-photo h2")).toHaveText("Eure Woche");
  await p.locator(".rc-nav [data-rc=next]").tap();
  await expect(p.locator(".rc-photo")).toContainText("Leon holt 640 Bro-Bucks von Lotte");
  await p.locator(".rc-photo").tap(); // a tap on the photo goes on, too
  await expect(p.locator(".rc-photo blockquote")).toContainText("Zahlen Sie sofort");
  await p.locator(".rc-nav [data-rc=prev]").tap();
  await expect(p.locator(".rc-photo h2")).toHaveText("Der dickste Fisch");
  for (let i = 0; i < 6 && (await p.locator(".recap").count()); i++) await p.locator(".rc-nav [data-rc=next]").tap();
  await expect(p.locator(".recap")).toHaveCount(0);
  await expect(p.locator(".moves [data-v=train]")).toBeVisible();
  expect(errors).toEqual([]);
});
