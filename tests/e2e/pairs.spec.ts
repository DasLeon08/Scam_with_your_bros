import { expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("two on one line: two trust bars, two opinions, and twice the money when both agree", async ({ page: p }) => {
  const errors: string[] = [];
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  engine.io.happenings = false;
  engine.io.firstCallers = ["streithahn"];
  await p.click("[data-act=start]");
  await expect(p.locator(".office")).toContainText("Zahlt doppelt");
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme][data-v=toaster]").click();
  await expect(p.locator(".caller .pairbars .bar")).toHaveCount(2);
  await expect(p.locator("#msgs .who")).toHaveText(["Hilde", "Horst"]);
  await reachable(p, "a call with two callers");
  await p.fill("#say", "Hahaha, hier ist Leon mit dem besten Witz über Ihren Toaster!");
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why")).toContainText("Hilde:");
  await expect(p.locator("#msgs .why")).toContainText("Horst:");
  const call = engine.calls.at(-1);
  for (const h of call.pair.halves) {
    Object.assign(h.mind.done, { who: true, what: true, proof: true, price: true });
    h.mind.price = 200;
    h.trust = 90;
  }
  call.trust = call.pair.shown = 90;
  engine.touch();
  await expect(p.locator(".pairbars i").first()).toBeVisible(); // ✔ convinced
  await p.waitForTimeout(1300);
  await p.fill("#say", "Abgemacht, so machen wir das!");
  await p.press("#say", "Enter");
  await expect(p.locator(".result")).toContainText("+400 Bro-Bucks");
  expect(errors).toEqual([]);
});
