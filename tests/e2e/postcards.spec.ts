import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("thank-you post: a deal today, a card in the evening, and it hangs in the album", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["lotte"] });
  await p.locator("[data-act=start]").tap();
  await p.locator(".office [data-act=answer]").first().tap();
  await p.locator("[data-act=scheme]").first().tap();
  engine.io.brain = { respond: async () => ({ reply: "Ach, wie nett!", delta: 9, hangUp: false, pays: true, amount: 200, notes: [], landed: [], flopped: [] }) };
  await p.fill("#say", "Dann sind wir uns einig!");
  await p.press("#say", "Enter");
  await expect.poll(() => engine.calls[0]?.outcome).toBe("paid");
  await expect.poll(() => p.evaluate(() => JSON.parse(localStorage.getItem("bros.career") ?? "{}").callers?.lotte)).toBe(1);
  engine.endDay();
  engine.flush();
  await expect(p.locator(".mail-chip")).toContainText("1 neue Karte");
  await p.locator(".mail-chip").tap();
  await expect(p.locator(".postcard svg").first()).toContainText("Bad Krümelsbach");
  await p.locator(".pc-foot [data-act=mailturn]").tap();
  await expect(p.locator(".postcard")).toHaveClass(/turned/);
  await expect(p.locator(".pc-text")).toContainText("Esst ordentlich!");
  await p.locator("button[data-act=mailclose]").tap();
  await expect(p.locator(".mail-chip")).toHaveCount(0); // read
  await p.locator("[data-act=career]").first().tap();
  await p.locator(".ctabs [data-v=mail]").tap();
  await expect(p.locator(".mailbox button")).toHaveCount(1);
  await p.locator(".mailbox button").tap();
  await p.locator("button[data-act=mailclose]").tap();
  await expect(p.locator(".mailbox")).toBeVisible(); // back in the album
  expect(errors).toEqual([]);
});
