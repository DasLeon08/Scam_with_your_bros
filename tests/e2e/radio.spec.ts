import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("Radio Coo talks about my call, and the word of the hour wins Bro-Bucks", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, radio: true, firstCallers: ["gustav"] });
  await p.click("[data-act=start]");
  await expect(p.locator(".office [data-act=answer]").first()).toBeVisible();
  engine.report("hangup", { p: "Leon", c: "Gustav" });
  Object.assign(engine.air, { next: 0, contests: [] });
  await expect(p.locator(".air-strip .on-air")).toContainText("RADIO GURR");
  await expect(p.locator(".air-strip .on-air")).toContainText(/Leon|Gustav/);
  engine.onAir = null;
  engine.air.contests = [0];
  await expect(p.locator(".contest")).toContainText("Wort der Stunde");
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  const word = (await p.locator("button.contest").getAttribute("data-v"))!;
  await p.fill("#say", "Guten Tag, hier ist Leon mit");
  await p.locator("button.contest").tap();
  await expect(p.locator("#say")).toHaveValue(`Guten Tag, hier ist Leon mit ${word}`);
  await reachable(p, "a call with the word of the hour");
  const before = engine.bucks;
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why")).toContainText(word);
  await expect(p.locator("button.contest")).toHaveCount(0);
  expect(engine.bucks).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});
