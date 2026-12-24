import { devices, expect, test, type Page } from "@playwright/test";
import { SUSPICIONS } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

/** Reads the question and taps an excuse, only with what is on the screen. */
async function excuse(p: Page, good: boolean) {
  const ask = (await p.locator(".in-say").textContent())!;
  const x = SUSPICIONS.find((s) => ask.includes(s.ask.de))!;
  await p.locator(".in-answers button", { hasText: good ? x.good.de : x.bad.de[0] }).first().click();
}

test("the inspector: two Bros pretend to be a flower shop, one mistake, and he buys tulips", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  engine.io.happenings = false;
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  engine.trigger("inspection");
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".inspector")).toContainText("Herr Penibel");
  await reachable(A, "the inspector");
  for (let n = 1; n <= 5; n++) {
    for (const p of [A, B]) await expect(p.locator(".in-n")).toContainText(`${n}/5`, { timeout: 8000 });
    await expect(A.locator(".in-answers button:not([disabled])")).toHaveCount(3);
    await excuse(n % 2 ? A : B, n !== 2);
    await expect(A.locator(".in-answers .good")).toHaveCount(1);
    if (n === 2) {
      await expect(B.locator(".in-hint")).toContainText("zu ehrlich");
      await expect(A.locator(".in-strikes .on")).toHaveCount(1);
    }
  }
  for (const p of [A, B]) await expect(p.locator(".in-say")).toContainText("zwölf Tulpen", { timeout: 8000 });
  await expect(A.locator("#chat, .teamchat")).toContainText("Bro-Bucks");
  await expect(A.locator(".inspector")).toHaveCount(0, { timeout: 10_000 });
  expect(errors).toEqual([]);
});
