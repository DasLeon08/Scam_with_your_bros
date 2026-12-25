import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("rain, ants, ice and a cat: every event has its own hand movement", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav"] });
  await A.click("[data-act=start]");
  await expect(B.locator(".office")).toBeVisible();
  const over = async () => { engine.happening = null; engine.touch(); engine.flush(); for (const p of [A, B]) await expect(p.locator(".trouble")).toHaveCount(0); };

  // buckets: whoever taps, the leak is gone for both
  engine.trigger("leak");
  engine.happening.drips = [{ id: 900, x: 40, y: 40 }];
  engine.happening.water = 30;
  engine.flush();
  await expect(B.locator('.drip[data-n="900"]')).toBeVisible();
  await B.locator('.drip[data-n="900"]').dispatchEvent("pointerdown");
  await expect(A.locator('.drip[data-n="900"]')).toHaveClass(/gone/);
  expect(engine.happening.water).toBeLessThan(35);
  await over();

  // ants
  engine.trigger("ants");
  engine.flush();
  await expect(A.locator(".ant")).toHaveCount(11);
  for (const n of [0, 1, 2]) await A.locator(`.ant[data-n="${n}"]`).dispatchEvent("pointerdown");
  await expect(B.locator(".ant.gone")).toHaveCount(3);
  await expect(A.locator(".h-ants")).toContainText("Noch 8 Ameisen");
  await over();

  // ice: Mia knocks herself free, then Leon, and it pays
  engine.trigger("frost");
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".icebox")).toContainText("Du bist eingefroren");
  const bucks = engine.bucks;
  for (let i = 0; i < 7; i++) await B.locator('.icebox .block[data-n=""]').tap();
  await expect(B.locator(".icebox")).toContainText("Hilf den anderen");
  for (let i = 0; i < 4; i++) await B.locator(".icebox .mates .block").first().tap();
  await expect(A.locator(".icebox")).toHaveCount(0);
  await expect.poll(() => engine.bucks).toBeGreaterThan(bucks);
  await over();

  // the cat wants to be stroked, not poked
  engine.trigger("cat");
  engine.flush();
  await expect(A.locator(".kitty")).toBeVisible();
  await A.waitForTimeout(700);
  const taps = (engine.happening.taps = 90); // a patient cat: it must still be there when we look
  const box = (await A.locator(".kitty").boundingBox())!;
  for (let i = 0; i < 12; i++) {
    await A.mouse.move(box.x + (i % 2 ? box.width - 30 : 30), box.y + box.height / 2, { steps: 4 });
    await A.waitForTimeout(90);
  }
  await expect.poll(() => engine.happening.taps).toBeLessThan(taps - 4);
  engine.happening.taps = 1;
  for (let i = 0; i < 6; i++) {
    await A.mouse.move(box.x + (i % 2 ? box.width - 30 : 30), box.y + box.height / 2, { steps: 4 });
    await A.waitForTimeout(90);
  }
  await expect(B.locator("#chat, .teamchat").first()).toContainText("Schnurren");
  await expect(A.locator(".kitty")).toHaveCount(0, { timeout: 8000 });
  expect(errors).toEqual([]);
});
