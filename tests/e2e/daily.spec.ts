import { expect, test, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;
const today = () => {
  const [, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" }).format(Date.now()).split("-");
  return `${Number(d)}.${Number(m)}.`;
};

test("the shift of the day: two strangers get the same first caller; the result can be copied", async ({ browser }) => {
  const errors: string[] = [];
  const play = async (name: string) => {
    const ctx = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => void d.accept());
    await p.goto(url);
    await p.fill("#name", name);
    await p.click("[data-act=daily]");
    await expect(p.locator("#code-big")).toBeVisible();
    await expect(p.locator(".modes .on")).toContainText("Heute");
    await p.click("#lobby-start [data-act=start], [data-act=start]");
    await p.locator(".office [data-act=answer]").first().waitFor();
    return p;
  };
  const caller = (p: Page) => p.locator(".office [data-act=answer]").first().evaluate((b) => b.closest("div[class]")!.textContent!.replace(/\d:\d\d/g, "").trim());
  const [A, B] = await Promise.all([play("Leon"), play("Nora")]);
  expect(await caller(A)).toBe(await caller(B));

  await A.click("[data-act=endday]");
  await expect(A.locator(".daily-note")).toContainText(`Schicht vom ${today()}`);
  await expect(A.locator("[data-act=toshop], [data-act=nextday]")).toHaveCount(0);
  await A.click("[data-act=sharedaily]");
  const text = await A.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain(`Schicht vom ${today()}`);
  expect(text).toContain("👤 alleine");
  expect(text).not.toMatch(/https?:|Leon/);

  await expect(A.locator(".week-note .me")).toContainText("Leon (du)");

  await A.click("[data-act=dailynext][data-v=lobby]");
  await expect(A.locator(".week-lobby .me")).toContainText("Leon (du)");
  await expect(A.locator(".modes .on")).toContainText("Heute");
  await A.click("[data-act=leave]");
  await expect(A.locator("[data-act=daily]")).toContainText("✔");
  await expect(A.locator(".goon")).toHaveCount(0); // nothing to go on with
  expect(errors).toEqual([]);
});

test("feedback reaches the server; a crash reports itself once, without a name", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  await page.goto(url);
  await page.fill("#name", "Leon");
  await page.click("[data-act=feedback]");
  await page.click("[data-fb=idea]");
  await page.click("#fb-send"); // nothing written yet: stays open
  await expect(page.locator("#fb-text")).toBeFocused();
  await page.fill("#fb-text", "Mehr Kakteen!");
  const sent = page.waitForResponse((r) => r.url().endsWith("/api/feedback"));
  await page.click("#fb-send");
  const res = await sent;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON()).toMatchObject({ kind: "idea", text: "Mehr Kakteen!", screen: "title", lang: "de", phone: false, v: expect.stringMatching(/^\d+\.\d+$/) });
  expect(res.request().postData()).not.toContain("Leon");
  await expect(page.locator(".fb")).toContainText("Danke!");
  await page.click(".fb .btn.mint");
  await expect(page.locator(".fb")).toHaveCount(0);

  const reports: string[] = [];
  page.on("request", (r) => r.url().endsWith("/api/feedback") && reports.push(r.postData()!));
  for (let i = 0; i < 3; i++) await page.evaluate(() => void setTimeout(() => (null as unknown as { kaktus(): void }).kaktus(), 0));
  await expect.poll(() => reports.length).toBe(1);
  await page.waitForTimeout(300);
  expect(reports).toHaveLength(1);
  expect(JSON.parse(reports[0])).toMatchObject({ kind: "crash", text: expect.stringContaining("TypeError") });
});
