import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("a cat, a line from 1890 and an offended satnav: the bar shows what counts while you type", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  engine.io.happenings = false;
  engine.io.firstCallers = ["minka", "ottokar", "navina"];
  await p.click("[data-act=start]");
  const answer = async () => {
    await expect(p.locator(".office [data-act=answer]").first()).toBeVisible({ timeout: 15_000 });
    await p.locator(".office [data-act=answer]").first().click();
    await p.locator("[data-act=scheme]").first().click();
    await expect(p.locator("#gimmick")).toBeVisible();
  };
  const next = async () => {
    engine.queue = [];
    await p.locator("[data-act=hangup]").first().click();
    await p.locator("[data-act=dismiss]").first().click();
    engine.spawnCaller();
    engine.flush();
  };
  await answer();
  await expect(p.locator("#msgs .bubble").first()).toContainText("Übersetzer");
  await p.locator("#gimmick [data-act=word]", { hasText: "Karton" }).tap();
  await expect(p.locator("#say")).toHaveValue("Karton");
  await expect(p.locator("#gimmick > b")).toHaveClass("ok");
  await reachable(p, "the bar above the input");
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why")).toContainText("Katzisch: Karton");
  await expect(p.locator("#gimmick [data-act=word]", { hasText: "Karton" })).toHaveCount(0); // counts only once
  await next();
  await answer();
  await p.fill("#say", "Werter Herr, schauen Sie ins Internet!");
  await expect(p.locator("#gimmick")).toContainText("Kennt er nicht: internet");
  await expect(p.locator("#gimmick .chip.ok")).toHaveText("Werter Herr");
  await next();
  await answer();
  const want = (await p.locator("#gimmick [data-act=word]").textContent())!;
  await p.fill("#say", "Hier ist Leon.");
  await expect(p.locator("#gimmick > b")).not.toHaveClass("ok");
  await p.fill("#say", `Hier ist Leon, ${want} vom Kaffeeautomaten.`);
  await expect(p.locator("#gimmick > b")).toHaveClass("ok");
  await p.waitForTimeout(1200);
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why")).toContainText("Richtung stimmt");
  expect(errors).toEqual([]);
});
