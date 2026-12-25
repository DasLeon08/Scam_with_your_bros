import { devices, expect, test, type Page } from "@playwright/test";
import { LOGOS, paintAt } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the company logo: two paint at once, undo, a template, and it hangs everywhere (and across the street)", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, standins: false, rival: true });
  await A.locator("[data-act=logo]").click();
  await B.locator("[data-act=logo]").tap();
  const line = async (p: Page, from: [number, number], to: [number, number]) => {
    const box = (await p.locator("#lg-grid").boundingBox())!;
    const at = ([x, y]: [number, number]) => [box.x + ((x + 0.5) * box.width) / 16, box.y + ((y + 0.5) * box.height) / 16] as const;
    await p.mouse.move(...at(from));
    await p.mouse.down();
    await p.mouse.move(...at(to)); // in one jump: the pixels in between are filled in
    await p.mouse.up();
  };
  const color = (x: number, y: number) => paintAt(engine.logo, y * 16 + x);
  await A.locator("[data-lg=mirror]").click(); // off
  await A.locator("[data-lg=paint][data-v='3']").click();
  await line(A, [1, 1], [6, 1]);
  await B.locator("[data-lg=paint][data-v='8']").tap();
  await line(B, [2, 4], [2, 9]); // Mia's mirror is still on
  await expect.poll(() => [color(1, 1), color(4, 1), color(6, 1), color(7, 1), color(2, 7), color(13, 7)]).toEqual([3, 3, 3, 0, 8, 8]);
  await A.locator("[data-lg=undo]").click();
  await expect.poll(() => [color(4, 1), color(2, 7)]).toEqual([0, 8]); // only my own stroke
  await A.locator("[data-lg=stamp][data-v=duck]").click();
  await expect.poll(() => engine.logo).toBe(LOGOS.find((x) => x.id === "duck")!.art);
  await expect(B.locator(".lg-preview .pix")).toHaveCount(2);
  await A.locator("button[data-act=logoclose]").click();
  await expect(A.locator("#logo-btn .pix")).toHaveCount(1);

  await A.click("[data-act=start]");
  await expect.poll(() => engine.phase).toBe("day");
  await expect(B.locator(".logo-modal")).toHaveCount(0);
  await expect(A.locator(".logo-s .pix")).toBeVisible();
  engine.day = 3;
  engine.startDay();
  engine.motto = null;
  engine.flush();
  await expect(A.locator(".room-sign .pix")).toBeVisible();
  engine.endDay();
  engine.flush();
  await expect(B.locator(".fax .pix.stolen")).toBeVisible();

  // the next room of the same Bro starts with it
  const kept = await A.evaluate(() => JSON.parse(localStorage.getItem("bros.career")!).logo);
  expect(kept).toBe(LOGOS.find((x) => x.id === "duck")!.art);
  A.on("dialog", (d) => void d.accept().catch(() => {}));
  await A.locator("[data-act=leave]").first().click();
  await A.locator("[data-act=create]").click();
  await expect(A.locator("#logo-btn .pix")).toHaveCount(1);
  expect(errors).toEqual([]);
});
