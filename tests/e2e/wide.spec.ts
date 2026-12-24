import { devices, expect, test, type Page } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

for (const name of ["iPhone 13 landscape", "iPhone SE landscape"])
  test(`${name}: the call and the caller side by side, and back upright in the middle of it`, async ({ browser }) => {
    const errors: string[] = [];
    const { defaultBrowserType: _d, ...phone } = devices[name];
    const p = await (await browser.newContext({ ...phone, locale: "de-CH" })).newPage();
    const engine = srv.engine(await enter(p, srv, "Leon", errors));
    Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav", "lotte"] });
    await expect(p.locator("body")).toHaveClass(/wide/);
    /** Completely on the screen, without scrolling. */
    const seen = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => { const r = el.getBoundingClientRect(); return r.height > 12 && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; });
    expect(await seen(p, "[data-act=start]")).toBe(true);
    await p.locator("[data-act=start]").tap();
    await expect.poll(() => seen(p, ".office [data-act=answer]")).toBe(true);
    await p.locator(".office [data-act=answer]").first().tap();
    await p.locator("[data-act=scheme]").first().tap();
    for (const sel of ["#say", "#left .portrait", ".ptabs [data-v=chat]", ".quota"]) await expect.poll(() => seen(p, sel), { message: sel }).toBe(true);
    await p.locator(".ptabs [data-v=team]").tap();
    await expect(p.locator("#side")).toBeVisible();
    await expect(p.locator("#say")).toBeVisible();
    await p.locator(".ptabs [data-v=card]").tap();
    await expect(p.locator("#left .portrait")).toBeVisible();
    // what I'm typing survives the turn
    await p.fill("#say", "Guten Tag, hier ist Leon");
    await p.setViewportSize({ width: 390, height: 664 });
    await expect(p.locator("body")).not.toHaveClass(/wide/);
    await expect(p.locator("#say")).toHaveValue("Guten Tag, hier ist Leon");
    await p.setViewportSize({ width: phone.viewport.width, height: phone.viewport.height });
    await expect(p.locator("body")).toHaveClass(/wide/);
    await p.press("#say", "Enter");
    await expect(p.locator("#msgs .msg.me")).toHaveCount(1);
    engine.endDay();
    engine.flush();
    await expect(p.locator("#report")).toBeVisible();
    await reachable(p, "the report");
    await p.locator("[data-act=toshop]").tap();
    await expect(p.locator(".item").first()).toBeVisible();
    await reachable(p, "the shop");
    expect(errors).toEqual([]);
  });
