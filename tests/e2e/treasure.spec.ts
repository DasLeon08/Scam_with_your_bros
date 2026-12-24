import { devices, expect, test } from "@playwright/test";
import { ROOMS } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the treasure map: a shared pencil, a wrong hole, and the chest the day after", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, tape: false });
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  engine.day = 3;
  engine.startDay();
  engine.findPiece(engine.players.get(engine.hostId));
  engine.flush();
  await expect(B.locator("#toasts")).toContainText("Ein Stück Schatzkarte! 1 von 4");
  await A.locator(".t-map").click();
  await B.locator(".t-map").tap();
  await expect(B.locator(".hm-room")).toHaveCount(12);
  const treasure = engine.hunt.room;
  const [first, second] = ROOMS.filter((x) => x.id !== treasure);
  // Mia crosses a room out, Leon sees it
  await B.locator(`[data-act=maproom][data-v=${first.id}]`).tap();
  await B.locator("[data-act=mapmark][data-v=x]").tap();
  await expect(A.locator(`.hm-room[data-v=${first.id}]`)).toHaveClass(/out/);
  await expect(A.locator("[data-act=mapdig]")).toHaveCount(0); // not during the shift
  await A.locator(".btn[data-act=mapclose]").click();
  await B.locator(".btn[data-act=mapclose]").tap();
  engine.endDay();
  engine.flush();
  await A.locator(".map-btn").click();
  await A.locator(`[data-act=maproom][data-v=${second.id}]`).click();
  await A.locator("[data-act=mapdig]").click();
  await expect(A.locator(`.hm-room[data-v=${second.id}]`)).toHaveClass(/hole/);
  await expect(A.locator(".hm-bar")).toContainText(second.junk.de);
  await A.locator(`[data-act=maproom][data-v=${treasure}]`).click();
  await expect(A.locator("[data-act=mapdig]")).toHaveCount(0); // once a day
  await A.locator(".btn[data-act=mapclose]").click();
  engine.day = 4;
  engine.startDay();
  engine.findPiece(engine.players.get(engine.hostId));
  engine.endDay();
  engine.flush();
  const wallet = engine.wallet;
  await expect(B.locator(".map-btn")).toContainText("2/4 Hinweise");
  await A.locator(".map-btn").click();
  await A.locator(`[data-act=maproom][data-v=${treasure}]`).click();
  await A.locator("[data-act=mapdig]").click();
  await expect(A.locator(".hm-win")).toContainText("Der Schatz lag hier");
  await expect(B.locator("#toasts")).toContainText("DER SCHATZ");
  expect(engine.wallet).toBeGreaterThan(wallet + 300);
  // on the small phone nothing sticks out of the map
  await B.locator(".map-btn").tap();
  expect(await B.locator(".hunt").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
