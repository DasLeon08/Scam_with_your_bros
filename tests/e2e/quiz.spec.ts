import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("Bruno's quiz: two Bros, one of them wasn't listening, and the money goes into the wallet", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav", "lotte"] });
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  // a shift that both of them have been through
  Object.assign(engine.notes, {
    calls: [
      { id: "1", caller: "Gustav", player: "Leon", scheme: "Ihr Toaster hat einen Virus", amount: 220, outcome: "paid" },
      { id: "2", caller: "Lotte", player: "Mia", scheme: "", amount: 0, outcome: "hangup" },
      { id: "3", caller: "Kiki", player: "Mia", scheme: "Ihre Socken sind abgelaufen", amount: 150, outcome: "paid" },
    ],
    words: 120,
  });
  engine.endDay();
  engine.flush();
  await expect(B.locator("#report")).toContainText("Der Host kann Brunos Quiz starten");
  await A.locator(".quiz-btn").click();
  const n = engine.asked.length;
  expect(n).toBeGreaterThanOrEqual(3);
  for (const p of [A, B]) await expect(p.locator(".quiz h2")).toHaveText(engine.asked[0].text);
  // everything is within reach on the small phone, without anything on top
  await expect.poll(() => B.locator(".qz-options button").evaluateAll((all) => all.every((el) => { const r = el.getBoundingClientRect(); const on = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.height > 30 && r.bottom <= innerHeight && el.contains(on); }))).toBe(true);
  for (let i = 0; i < n; i++) {
    const right = engine.asked[i].right;
    await expect(A.locator(".qz-top")).toContainText(`${i + 1}/${n}`, { timeout: 10_000 });
    await A.locator(".qz-options button").nth(right).click();
    await expect(B.locator(".qz-in span")).toHaveCount(1); // Leon has answered, but not what
    await B.locator(".qz-options button").nth(i === 0 ? right : (right + 1) % 2).tap();
    await expect(B.locator(".qz-options .right")).toHaveCount(1);
  }
  await expect(A.locator(".qz-prize")).toContainText("Bro-Bucks in die Team-Kasse", { timeout: 10_000 });
  await expect(B.locator(".qz-score > div").first()).toContainText("Leon");
  await B.locator("[data-act=quizclose]").tap();
  await expect(B.locator(".quiz")).toHaveCount(0);
  await expect(A.locator(".quiz")).toHaveCount(1); // everybody closes it for themselves
  await A.locator("[data-act=quizclose]").click();
  await expect(A.locator(".quiz-btn")).toHaveCount(0);
  expect(engine.wallet).toBe(engine.quiz.prize);
  expect(errors).toEqual([]);
});
