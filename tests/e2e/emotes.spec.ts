import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("gestures: a dance in the lobby, a high five between a computer and a phone", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav"] });
  // Mia dances, and Leon sees it
  await B.locator(".pcard.me").tap();
  await expect(B.locator(".emotes button")).toHaveCount(6);
  await reachable(B, "the gestures on a small phone");
  await B.locator(".emotes [data-v=dance]").tap();
  await expect(A.locator(".pcard.em-dance .em-pop")).toHaveText("🕺");
  await expect(B.locator(".emotes")).toHaveCount(0);
  // the office: Leon is on the phone when the hands meet
  await A.click("[data-act=start]");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  await expect(A.locator("#msgs")).toBeVisible();
  const trust = engine.calls[0].trust;
  await B.waitForTimeout(1300); // not too many gestures at once
  await B.locator(`.desk-bro[data-bro="${engine.hostId}"]`).tap({ force: true });
  await expect(A.locator("#toasts")).toContainText("Mia will ein High Five");
  const mia = [...engine.players.values()].find((p: { name: string }) => p.name === "Mia") as { id: string };
  await engine.handle(engine.hostId, { t: "five", to: mia.id });
  for (const p of [A, B]) await expect(p.locator("#toasts")).toContainText("High Five! Leon & Mia");
  expect(engine.calls[0].trust).toBe(trust + 3);
  await expect(A.locator("#msgs")).toContainText("Im Hintergrund klatscht es");
  expect(errors).toEqual([]);
});
