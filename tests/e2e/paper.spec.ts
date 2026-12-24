import { devices, expect, test } from "@playwright/test";
import { ARTICLES } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the evening paper: words from a computer and a phone, one heart, and the finished edition", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.locator("[data-act=mode][data-v=paper]").click();
  await expect(B.locator("#how")).toContainText("Abendzeitung");
  await A.click("[data-act=start]");
  for (const p of [A, B]) await expect(p.locator("[data-word]")).toHaveCount(4);
  await reachable(B, "the form on the phone");
  for (let i = 0; i < 4; i++) await A.locator("[data-word]").nth(i).fill(`Quark ${"abcd"[i]}`);
  await A.locator("#pa-form .btn").click();
  await expect(A.locator("#pa-open")).toContainText("Mia");
  // second thoughts
  await A.locator("[data-pa=edit]").click();
  await expect(A.locator("[data-word]").nth(1)).toHaveValue("Quark b");
  await A.locator("[data-word]").nth(1).fill("Gummiboot");
  await A.locator("#pa-form .btn").click();
  for (let i = 0; i < 4; i++) await B.locator("[data-word]").nth(i).fill(`Zwiebel ${"abcd"[i]}`);
  await B.locator("#pa-form .btn").tap();
  // read out, line by line
  for (const p of [A, B]) await expect(p.locator(".pa-article h2")).toBeVisible();
  const article = ARTICLES.find((x) => x.id === engine.gazette.sheets[0].article.id)!;
  for (let i = 1; i < article.text.de.length; i++) await A.locator("[data-pa=next]").click();
  await expect(B.locator(".pa-article")).toContainText("Gummiboot");
  await A.locator("[data-pa=next]").click();
  await B.locator("button.pa-word", { hasText: "Gummiboot" }).tap();
  await expect(A.locator(".pa-word", { hasText: "Gummiboot" }).locator("sup")).toHaveText("❤️");
  await expect(B.locator("button.pa-word", { hasText: "Zwiebel" })).toHaveCount(0); // not for one's own
  await A.locator("[data-pa=next]").click();
  await expect(B.locator("[data-word]").first()).toHaveValue(""); // a new article, new gaps
  await A.locator("[data-pa=stop]").click();
  for (const p of [A, B]) await expect(p.locator(".po-gold")).toContainText("Gummiboot");
  await reachable(B, "the finished edition");
  await A.locator("[data-pa=lobby]").click();
  await expect(B.locator("#code-big")).toBeVisible();
  expect(errors).toEqual([]);
});
