import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the line is dead: a wrong key, on hold, and then a human after five menus", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav", "lotte", "kiki"] });
  await A.click("[data-act=start]");
  await expect(A.locator(".office [data-act=answer]").first()).toBeVisible();
  engine.trigger("hotline");
  engine.menu.prompt = { text: { de: "", en: "" }, right: [5] };
  engine.flush();
  for (const p of [A, B]) await expect(p.locator(".hl-keys button")).toHaveCount(12);
  await expect(A.locator(".office [data-act=answer]").first()).toBeDisabled();
  // every key is on the small screen, big enough, and nothing lies on top
  const bad = () => B.locator(".hl-keys button").evaluateAll((all) => all.flatMap((el) => { const r = el.getBoundingClientRect(); const on = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.height < 30 || r.right > innerWidth || r.bottom > innerHeight || on !== el ? [`${el.textContent}: ${Math.round(r.height)} high, under ${on?.className}`] : []; }));
  await expect.poll(bad, { timeout: 5000 }).toEqual([]);
  await A.waitForTimeout(800);
  await A.keyboard.press("4");
  await expect(B.locator(".hotline .bad")).toContainText("4 · Leon");
  await expect(B.locator(".hl-keys button").first()).toBeDisabled();
  await expect(B.locator(".hl-keys button").first()).toBeEnabled({ timeout: 8000 });
  for (let i = 0; i < 5; i++) {
    engine.menu.prompt = { text: { de: "", en: "" }, right: [i + 1] };
    engine.menu.view.until = 0;
    await A.waitForTimeout(800);
    await (i % 2 ? A : B).locator(`.hl-keys [data-join="${i + 1}"]`).click();
    await expect(A.locator(".hl-dots i.on")).toHaveCount(i + 1);
  }
  for (const p of [A, B]) await expect(p.locator(".hotline")).toHaveAttribute("data-stage", "human");
  await expect(A.locator(".ringcard")).toHaveCount(3);
  await expect(A.locator(".quota")).toContainText("140 /");
  await A.locator(".office [data-act=answer]").first().click();
  await expect(A.locator("[data-act=scheme]").first()).toBeVisible();
  expect(errors).toEqual([]);
});
