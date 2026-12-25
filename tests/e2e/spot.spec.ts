import { devices, expect, test } from "@playwright/test";
import { LOGOS, SPOT_SLOTS, spotPart, spotPlot } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the commercial: choose together, action!, everybody watches it, and tomorrow the callers know it", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, standins: false });
  engine.logo = LOGOS[1].art;
  await A.click("[data-act=start]");
  await expect.poll(() => engine.phase).toBe("day");
  engine.day = 3;
  engine.endDay();
  engine.wallet = 3000;
  engine.touch();
  engine.flush();
  await A.click("[data-act=toshop]");
  await A.locator("[data-act=shoptab][data-v=spot]").click();
  await B.locator("[data-act=shoptab][data-v=spot]").tap();
  await reachable(B, "the studio on the phone");
  const loud = Object.fromEntries(SPOT_SLOTS.map((s) => [s, engine.studio.offer[s].find((id: string) => spotPart(s, id)!.flavour === "loud")]));
  for (const [i, s] of SPOT_SLOTS.entries()) {
    const button = `[data-act=spotpick][data-kind=${s}][data-v=${loud[s]}]`;
    await (i % 2 ? B.locator(button).tap() : A.locator(button).click());
    await expect.poll(() => engine.studio.pick[s]).toBe(loud[s]);
  }
  await expect(B.locator(".st-verdict")).toContainText("KULT!");
  await expect(B.locator("[data-act=spotshoot]")).toHaveCount(0);
  await A.locator("[data-act=spotshoot]").click();
  for (const p of [A, B]) await expect(p.locator(".tv")).toBeVisible();
  // in the middle of the screen, on both
  for (const p of [A, B]) {
    const [tv, stage] = await Promise.all([p.locator(".tv").boundingBox(), p.locator("#stage").boundingBox()]);
    expect(Math.abs(tv!.x + tv!.width / 2 - (stage!.x + stage!.width / 2))).toBeLessThan(12);
  }
  await expect(A.locator("#tv-screen")).toHaveClass(/s2/, { timeout: 8000 });
  await expect(A.locator("#tv-sub")).toContainText(spotPart("action", loud.action)!.text.de);
  await expect(B.locator("#tv-screen")).toHaveClass(/s4/, { timeout: 9000 });
  await expect(B.locator(".sp-end")).toContainText(spotPart("slogan", loud.slogan)!.text.de);
  await expect(B.locator(".sp-end .pix")).toBeVisible(); // our own logo
  await B.locator("button[data-act=spotclose]").tap();
  await A.locator("button[data-act=spotclose]").click();
  await expect(A.locator("[data-act=spotplay]")).toBeVisible();

  engine.io.firstCallers = ["dezibel"];
  await A.locator("[data-act=nextday]").first().click();
  await expect(B.locator(".chip.aired")).toContainText("🏆");
  engine.motto = null;
  await B.locator(".office [data-act=answer]").first().tap();
  await B.locator("[data-act=scheme]").first().tap();
  await expect(B.locator("#msgs")).toContainText(spotPlot(loud as never, "de"));
  expect(errors).toEqual([]);
});
