import { devices, expect, test } from "@playwright/test";
import { DAY_KINDS } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the ghost hour: tear off the sheet, recognise a shadow, light a candle", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const B = await (await browser.newContext()).newPage();
  for (const p of [A, B]) p.on("dialog", (d) => void d.accept());
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: true });
  await A.locator("[data-act=start]").tap();
  await expect(A.locator(".office")).toBeVisible();
  engine.day = 3; // the sheet after the third day
  engine.lastDays = DAY_KINDS.map((x) => x.id).filter((x) => x !== "ghost" && x !== "sale");
  engine.endDay();
  engine.flush();
  await A.locator("[data-act=nextday]").tap();
  await expect(A.locator(".sheet", { hasText: "Geister-Donnerstag" })).toBeVisible();
  await A.locator(".sheet", { hasText: "Geister-Donnerstag" }).tap();
  await B.locator(".sheet", { hasText: "Geister-Donnerstag" }).click();
  for (const p of [A, B]) await expect(p.locator("body")).toHaveClass(/night/, { timeout: 15_000 });
  await expect(B.locator(".place.ghost")).toContainText("+0 %");
  engine.queue = [];
  engine.io.firstCallers = ["buh", "gustav"];
  engine.spawnCaller();
  engine.spawnCaller();
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".ringcard.shade")).toHaveCount(2);
  await expect(A.locator(".ringing")).not.toContainText("Gundula");
  await reachable(A, "two shadows");
  await A.locator(".office [data-act=answer]").first().tap();
  await expect(A.locator(".whois")).toBeVisible();
  await expect(A.locator(".whois [data-act=guess]")).toHaveCount(4);
  await reachable(A, "who is it");
  await A.locator("[data-act=guess][data-v=buh]").tap();
  await expect(B.locator("#toasts")).toContainText("Leon hat Gundula Buh erkannt! 1/5");
  await expect(B.locator(".candles i.on")).toHaveCount(1);
  await expect(A.locator(".schemes h2").first()).toContainText("Gundula");
  // the other one asks, that costs nothing
  await B.locator(".office [data-act=answer]").first().click();
  await B.locator("[data-act=guess][data-v='']").click();
  await expect(B.locator(".schemes h2").first()).toContainText("Gustav");
  await expect(B.locator(".place.ghost")).toContainText("+6 %");
  expect(errors).toEqual([]);
});
