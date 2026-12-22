import { expect, test } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

test("alone: start a shift with the intern, then a friend joins in the middle", async ({ browser }) => {
  const errors: string[] = [];
  const open = async (name: string) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  const A = await open("Leon");
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await expect(A.locator(".pcard.intern")).toContainText("Praktikant Paul");
  await expect(A.locator("#lobby-start")).toContainText("600 BB");
  await A.click("[data-act=start]");
  await expect(A.locator(".quota")).toContainText("/ 600 Bro-Bucks");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  await expect(A.locator(".mate-row", { hasText: "Paul" })).toContainText("Hackt");

  const B = await open("Mia");
  await B.fill("#code", code);
  await B.click("button[type=submit]");
  await expect(B.locator(".office")).toBeVisible();
  await expect(A.locator(".mate-row", { hasText: "Mia" })).toHaveCount(1);
  await expect(A.locator(".mate-row", { hasText: "Paul" })).toHaveCount(0);
  await expect(B.locator(".office [data-act=hack]").first()).toBeVisible();
  expect(errors).toEqual([]);
});
