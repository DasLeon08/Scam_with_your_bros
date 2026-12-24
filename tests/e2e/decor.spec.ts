import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("redecorating: ducks on the wall for everybody, locks for later, and my taste moves into the next room", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const mine = await browser.newContext({ ...iphone, locale: "de-CH" });
  // eight badges: the ducks are open, the moustaches aren't
  await mine.addInitScript(() => localStorage.getItem("bros.career") ?? localStorage.setItem("bros.career", JSON.stringify({ badges: { tally: {}, sets: {}, won: Object.fromEntries(["first", "wins10", "wins50", "quick", "novel", "abyss", "buzzer", "jackpot", "bargain", "vips", "duos", "caps", "manners", "photo", "horns"].map((x) => [x, "2026-01-01"])) } })));
  const A = await mine.newPage();
  const B = await (await browser.newContext()).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false });
  await A.locator("[data-act=start]").tap();
  await A.locator("button.room-sign").tap();
  await expect(A.locator(".decor-modal")).toContainText("Tapete");
  const ducks = A.locator("[data-act=decorpick][data-v=ducks]");
  const locked = await ducks.isDisabled();
  if (locked) await A.locator("[data-act=decorpick][data-part=wall][data-v=stripes]").tap();
  else await ducks.tap();
  await expect(B.locator("#toasts")).toContainText("Leon hat renoviert");
  await expect(A.locator(".dc-say")).toContainText(locked ? "Popcorn" : "ENTEN");
  await expect(A.locator("[data-act=decorpick][data-v=bruno]")).toBeDisabled();
  const wall = engine.decor.wall;
  await expect.poll(() => B.locator(".room.own").getAttribute("style")).toContain("--wall");
  expect(await A.evaluate(() => JSON.parse(localStorage.getItem("bros.career")!).decor.wall)).toBe(wall);
  await A.locator("button[data-act=decorclose]").tap();
  await reachable(A, "the office with its sign");
  // in the shop, too
  engine.endDay();
  await engine.handle(engine.hostId, { t: "toShop" });
  await B.click("[data-act=shoptab][data-v=cosy]");
  await reachable(B, "twelve cards and two buttons on each");
  await B.click(".paint");
  await expect(B.locator(".decor-modal .dc.on")).toHaveCount(4);
  await B.click("button[data-act=decorclose]");
  // a new room, the same taste
  const next = await mine.newPage();
  const fresh = await enter(next, srv, "Leon", errors);
  await expect.poll(() => srv.engine(fresh).decor.wall).toBe(wall);
  expect(errors).toEqual([]);
});
