import { devices, expect, test, type Page } from "@playwright/test";
import { escThing } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("locked in: two Bros split up, share what they find, and open the door", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.click("[data-act=mode][data-v=escape]");
  await reachable(A, "the lobby with nine modes");
  await A.click("[data-act=start]");
  await expect(B.locator(".fl-card h1")).toContainText("Eingeschlossen");
  engine.escape.startAt = Date.now();
  engine.tick();
  engine.flush();
  await expect(A.locator("#es-over")).not.toHaveClass(/on/);
  const g = engine.escape;
  const touch = async (p: Page, id: string) => {
    const tab = p.locator(`[data-es=go][data-v=${escThing(id)!.room}]`);
    if (!(await tab.evaluate((el) => el.classList.contains("on")))) await tab.click();
    await p.locator(`[data-esc=${id}]`).click();
    await expect(p.locator("#es-say p").first()).toContainText(escThing(id)!.name.de);
  };
  await touch(A, "board");
  await expect(B.locator("#es-notes")).toContainText("alle Tauben"); // the notebook belongs to both
  await touch(B, "clock");
  await expect(A.locator("[data-es=go][data-v=archive] i svg")).toHaveCount(1); // Mia is over there
  await reachable(B, "the archive on the phone");
  await touch(B, g.coinAt);
  await expect(A.locator(".es-item")).toContainText("Eine Münze");
  await touch(A, "machine");
  await touch(A, "pigeon");
  await expect(B.locator("#es-notes")).toContainText("Kekse gewollt");
  await touch(B, "fuses");
  await reachable(B, "the fuse box");
  for (const [i, up] of g.binders.entries()) if (up) await B.locator(`[data-es=switch][data-v="${i}"]`).tap();
  await expect(B.locator(".es-fuses")).toHaveCount(0); // it clicks, and the box closes
  await touch(A, "portrait");
  await expect(B.locator("#es-notes li.sure")).toContainText(String(g.green));
  // a wrong code first
  await touch(A, "door");
  await reachable(A, "the keypad");
  const wrong = g.code === "1111" ? "2222" : "1111";
  for (const c of wrong) await A.keyboard.press(c);
  await A.keyboard.press("Enter");
  await expect(B.locator("#es-say")).toContainText("falsch");
  for (const c of g.code) await A.locator(`[data-es=digit][data-v="${c}"]`).click();
  await A.click("[data-es=try]");
  for (const p of [A, B]) await expect(p.locator(".fl-card.end h1")).toContainText("Entkommen");
  await expect(B.locator(".badge-pop, body")).toContainText("Ausbrecher");
  await reachable(A, "the end");
  await A.click("[data-es=again]");
  await expect(B.locator(".fl-card h1")).toContainText("Eingeschlossen");
  await A.click("[data-es=stop]");
  await expect(B.locator(".fl-card.end h1")).toContainText("Zelten im Büro");
  await A.click("[data-es=lobby]");
  await expect(B.locator("#code-big")).toHaveText(code);
  expect(errors).toEqual([]);
});
