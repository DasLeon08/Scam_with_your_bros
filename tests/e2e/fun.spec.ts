import { expect, test, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";
import { HACK_KINDS } from "../../shared/src";
import { hackAll } from "./hacker";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

async function open(p: Page, name: string, errors: string[]) {
  await p.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => void d.accept());
  await p.goto(url);
  await p.fill("#name", name);
}

test("alone: hack in the middle of your own call, and what you were typing is still there", async ({ page }) => {
  const errors: string[] = [];
  await open(page, "Leon", errors);
  await page.click("[data-act=create]");
  await page.click("[data-act=start]");
  await page.locator(".office [data-act=answer]").first().click();
  await page.locator("[data-act=scheme]").first().click();
  await page.fill("#say", "Guten Tag, hier ist");
  await page.click("[data-act=hack]");
  await expect(page.locator(".desk")).toBeVisible();
  expect(await hackAll(page)).toBe("codes");
  await expect(page.locator(".found")).toContainText("Intel gefunden");
  await expect(page.locator("#say")).toHaveValue("Guten Tag, hier ist"); // back by itself
  await expect(page.locator(".sugg .chip.hot").first()).toBeVisible();
  // giving up is possible, too
  if (await page.locator("[data-act=hack]").count()) {
    await page.click("[data-act=hack]");
    await page.click(".desk-bar [data-act=closehack]");
    await expect(page.locator("#say")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("a colleague plays through all ten minigames", async ({ browser }) => {
  const errors: string[] = [];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext()).newPage();
  await open(A, "Leon", errors);
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await open(B, "Mia", errors);
  await B.fill("#code", code);
  await B.click("#join-btn");
  await expect(B.locator("#code-big")).toBeVisible();
  await A.locator("[data-act=settings], [data-act=day], .chip", { hasText: "10 Min" }).first().click();
  await A.click("[data-act=start]");

  const kinds = new Set<string>();
  // by the clock, not by the number of steps: how many files there are depends on who calls
  let until = Date.now() + 65_000;
  while (Date.now() < until && kinds.size < HACK_KINDS.length) {
    // the line is dead for a while: that isn't what this is about, so the clock stops
    if ((await A.locator('.hotline:not([data-stage="human"])').count()) && !(await A.locator("[data-act=hangup], [data-act=scheme]").count())) {
      await B.waitForTimeout(500);
      until += 500;
      continue;
    }
    // Leon takes whatever call there is and keeps it going
    if (await A.locator("[data-act=dismiss]").count()) await A.locator("[data-act=dismiss]").first().click({ timeout: 800 }).catch(() => {});
    if (await A.locator(".office [data-act=answer]").count()) await A.locator(".office [data-act=answer]").first().click({ timeout: 800 }).catch(() => {});
    if (await A.locator("[data-act=scheme]").count()) await A.locator("[data-act=scheme]").first().click({ timeout: 800 }).catch(() => {});
    if (await B.locator(".desk").count()) {
      kinds.add(await hackAll(B));
      await expect(B.locator(".found h3")).toContainText("Intel gefunden");
      await B.locator(".found [data-act=closehack]").click({ timeout: 2000 }).catch(() => {});
    } else if (await B.locator(".office [data-act=hack]:not([disabled])").count()) {
      await B.locator(".office [data-act=hack]").first().click({ timeout: 800 }).catch(() => {});
    } else if (await A.locator("[data-act=hangup]").count()) {
      await A.locator("[data-act=hangup]").first().click({ timeout: 800 }).catch(() => {}); // everything found: next caller
    }
    await B.waitForTimeout(120);
    if (await B.locator(".office [data-act=answer]").count() && !(await A.locator("[data-act=hangup]").count())) continue;
    if (!(await A.locator("[data-act=hangup], [data-act=scheme]").count())) await B.waitForTimeout(500);
    if (await A.locator("#report").count()) break;
  }
  expect([...kinds].sort()).toEqual([...HACK_KINDS].sort());
  expect(errors).toEqual([]);
});

test("soundboard, the office that talks, and the sound menu", async ({ browser }) => {
  const errors: string[] = [];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext()).newPage();
  await open(A, "Leon", errors);
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await open(B, "Mia", errors);
  await B.fill("#code", code);
  await B.click("#join-btn");
  await expect(B.locator("#code-big")).toBeVisible();
  await A.click("[data-act=horn][data-v=duck]");
  await expect(B.locator(".floaty")).toContainText("🦆");
  await expect(B.locator(".floaty")).toContainText("Leon");

  await A.click("[data-act=start]");
  await expect(A.locator(".room-sign")).toContainText("0/28");
  await expect(A.locator(".desk-bro")).toHaveCount(2);
  await A.waitForTimeout(2000);
  await A.click("[data-act=poke][data-v=printer]");
  await expect(A.locator(".bubble-say")).toBeVisible();
  expect(await B.locator(".bubble-say").textContent()).toBe(await A.locator(".bubble-say").textContent());

  await A.click("[data-act=sound]");
  await A.click("[data-snd=music]");
  await expect(A.locator("[data-snd=music]")).toHaveAttribute("aria-checked", "false");
  await A.click("[data-snd=all]");
  await expect(A.locator("[data-snd=music]")).toBeDisabled();
  await A.keyboard.press("Escape");
  await expect(A.locator(".snd")).toHaveCount(0);
  await expect(A.locator("[data-act=sound]")).toHaveText("🔇");
  expect(await A.evaluate(() => [localStorage.getItem("bros.music"), localStorage.getItem("bros.muted")])).toEqual(["0", "1"]);
  expect(errors).toEqual([]);
});
