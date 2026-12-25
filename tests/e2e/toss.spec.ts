import { devices, expect, test, type Page } from "@playwright/test";
import { TOSS, tossAll, tossScene } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the break room: a hit, a miss, the others see the streak, and it closes when the shift starts", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext({ locale: "de-CH" })).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  // the dice always say one half, so we know where the bin stands
  for (const p of [A, B]) await p.evaluate(() => void (Math.random = () => 0.5));
  await A.locator("[data-act=toss]").click();
  await B.locator("[data-act=toss]").tap();
  const drag = async (p: Page, dx: number, dy: number) => {
    // the window pops up: measure it when it has arrived
    let box = (await p.locator("#ts-box svg").boundingBox())!;
    for (let before = 0; Math.abs(before - box.width) > 0.1; ) { before = box.width; await p.waitForTimeout(150); box = (await p.locator("#ts-box svg").boundingBox())!; }
    const k = box.width / TOSS.w;
    const [x, y] = [box.x + 300 * k, box.y + 180 * k];
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x - dx * k, y - dy * k, { steps: 5 });
    await p.mouse.up();
  };
  // find a pull with room for error on all sides
  const aim = (n: number) => {
    const scene = tossScene(n, () => 0.5);
    const good = (x: number, y: number) => tossAll(scene, x, y).end === "hit";
    for (let x = 30; x < 110; x += 3) for (let y = 40; y < 110; y += 3) if (Math.hypot(x, y) < TOSS.pull - 4 && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => good(x + a, -y + b))) return [x, -y] as const;
    throw new Error("no way in");
  };
  await drag(A, ...aim(0));
  await expect(A.locator("#ts-score")).toContainText("Serie 1");
  await expect(B.locator("#ts-score")).toContainText("Serie 1 · Rekord 1");
  await expect(B.locator("#ts-hint")).toContainText("Leon trifft!");
  await A.waitForTimeout(1000);
  await drag(B, ...aim(1));
  await expect(A.locator("#ts-score")).toContainText("Serie 2");
  await A.waitForTimeout(1000);
  await drag(A, 60, -4); // much too flat
  await expect(B.locator("#ts-score")).toContainText("Serie 0 · Rekord 2", { timeout: 8000 });
  await expect(B.locator("#ts-hint")).toContainText("Leon wirft daneben");

  await A.locator("button[data-act=tossclose]").click();
  await expect(A.locator(".toss-modal")).toHaveCount(0);
  await A.locator("[data-act=start]").click();
  await expect.poll(() => engine.phase).toBe("day");
  await expect(B.locator(".toss-modal")).toHaveCount(0); // back to work
  await expect(B.locator(".office")).toBeVisible();
  expect(errors).toEqual([]);
});
