import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the smallest phone on a busy morning: whoever is ringing is on the screen, whatever else is going on", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...small } = devices["iPhone SE"];
  const p = await (await browser.newContext({ ...small, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, radio: true, firstCallers: ["lotte", "kiki"] });
  engine.branch = "train";
  await p.click("[data-act=start]");
  await expect(p.locator(".office [data-act=answer]").first()).toBeVisible();
  engine.day = 3;
  engine.pickMotto();
  engine.spawnCaller();
  engine.paulOffer = ["seller", "notes"];
  engine.air.contests = [0];
  // radio, word of the hour, the train, Paul and the motto, all at once
  for (const x of [".on-air", ".contest", ".place.train", ".paul-asks", ".motto"]) await expect(p.locator(`.office ${x}`).first()).toBeAttached();
  for (const n of [0, 1]) await expect(p.locator(".office [data-act=answer]").nth(n)).toBeInViewport({ ratio: 0.99 });
  expect(errors).toEqual([]);
});
