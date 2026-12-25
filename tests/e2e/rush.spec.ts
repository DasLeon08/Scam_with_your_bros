import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the hot line: right, wrong, with the keyboard, the end with a record, and once more", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.locator("[data-act=mode][data-v=rush]").click();
  await expect(A.locator("#how")).toContainText("Ein Anrufer, drei Sätze");
  await A.locator("[data-act=start]").click();
  for (const p of [A, B]) await expect(p.locator(".ru-options button")).toHaveCount(3, { timeout: 12_000 });
  const [leon, mia] = engine.order as [string, string];
  const right = (id: string): number => engine.rush.lines.get(id).card.right;
  await reachable(B, "a card on the phone");
  // the face, the name and the sentences don't lie on top of each other
  const [face, time, first] = await Promise.all([".ru-face", ".ru-time", ".ru-options button"].map((x) => B.locator(x).first().boundingBox()));
  expect(time!.y).toBeGreaterThanOrEqual(face!.y + face!.height - 1);
  expect(first!.y).toBeGreaterThanOrEqual(time!.y + time!.height);

  await A.keyboard.press(String(right(leon) + 1));
  await expect(A.locator(".ru-options .o-right")).toHaveCount(1);
  await expect(A.locator(".ru-combo")).toContainText("🔥 1");
  await expect(B.locator(".ru-line").first()).toHaveClass(/is-yes/);
  await B.locator(".ru-options button").nth((right(mia) + 1) % 3).tap();
  await expect(B.locator(".ru-options .o-wrong")).toHaveCount(1);
  await expect(B.locator(".ru-options .o-right")).toHaveCount(1); // and this is what they wanted to hear
  await expect(A.locator(".ru-lives .is-lost")).toHaveCount(1);
  await expect(A.locator(".ru-combo")).toHaveText("Serie");

  engine.rush.score = 4321;
  engine.rush.lives = 0;
  for (const p of [A, B]) {
    await expect(p.locator(".ru-end")).toContainText("Unter Strom", { timeout: 10_000 });
    await expect(p.locator(".ru-end")).toContainText("Neuer persönlicher Rekord!");
  }
  expect(await B.evaluate(() => JSON.parse(localStorage.getItem("bros.career")!).rush)).toBe(4321);
  await A.locator("[data-ru=again]").click();
  await expect(B.locator(".ru-end")).toHaveCount(0);
  await expect(B.locator(".ru-options button")).toHaveCount(3, { timeout: 12_000 });
  expect(errors).toEqual([]);
});
