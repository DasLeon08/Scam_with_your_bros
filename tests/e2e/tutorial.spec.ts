import { expect, test } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";
import { reachable } from "./reachable";
import { tearOff } from "./own";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

test("the first visit asks once; the short tour opens on request", async ({ page }) => {
  await page.goto(url);
  const tut = page.locator(".tut");
  await expect(tut).toContainText("Praktikant Paul");

  // "I know the game" closes it, and it doesn't come back by itself
  await page.click("[data-act=tutskip]");
  await expect(tut).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#name")).toBeVisible();
  await expect(tut).toHaveCount(0);

  // "So geht's" opens the tour; buttons and keyboard work; the last step closes it
  await page.click("[data-act=tutorial]");
  await expect(tut).toContainText("Willkommen bei Bros Inc.");
  await page.click("[data-act=tutnext]");
  await expect(tut).toContainText("Raum per Code");
  await page.click("[data-act=tutprev]");
  await expect(tut).toContainText("Willkommen");
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight");
  await expect(tut).toContainText("Quote, Chef und Shop");
  await page.click("[data-act=tutnext]");
  await expect(tut).toHaveCount(0);
  await page.click("[data-act=tutorial]");
  await page.keyboard.press("Escape");
  await expect(tut).toHaveCount(0);
});

test("the guided first shift: from the first ring to the first sentence, then new things on day 2", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  await page.goto(url);
  await page.click("[data-act=guideon]");
  await page.fill("#name", "Nora");
  await page.click("[data-act=create]");
  await expect(page.locator("[data-act=difficulty]")).toContainText("Gemütlich"); // gently for beginners
  await page.click("[data-act=start]");
  const paul = page.locator("#guide p");
  await expect(paul).toContainText("Da klingelt es");
  await expect(page.locator(".office [data-act=answer]").first()).toHaveClass(/glow/);
  await reachable(page, "the office with the guide");
  await page.locator(".office [data-act=answer]").first().click();
  await expect(paul).toContainText("Such dir eine Geschichte aus");
  await expect(page.locator("[data-act=workshop]")).toHaveCount(0); // comes later
  await page.locator("[data-act=scheme]").first().click();
  await expect(paul).toContainText("Stell dich zuerst vor");
  await expect(page.locator("[data-act=pickrole], [data-act=duopick]")).toHaveCount(0);
  await page.locator(".sugg .glow").click();
  await expect(paul).toContainText("Senden");
  await expect(page.locator("#say-btn")).toHaveClass(/glow/);
  await reachable(page, "the call with the guide");
  await page.click("#say-btn");
  await expect(paul).not.toContainText("Senden");

  // the second day brings the next features; a hint can be closed
  await page.click("[data-act=endday]");
  await page.click("[data-act=nextday]");
  await tearOff(page);
  await expect(paul).toContainText("Weiterverbinden");
  await page.click("[data-act=hintok]");
  await expect(page.locator("#guide p")).toHaveCount(0);
  await page.locator(".office [data-act=answer]").first().click();
  await expect(page.locator("[data-act=workshop]")).toHaveCount(1);
});

test("a sentence becomes a picture that can be saved", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  page.on("dialog", (d) => void d.accept());
  await page.goto(url);
  await page.fill("#name", "Leon");
  await page.click("[data-act=create]");
  await page.click("[data-act=start]");
  await page.locator(".office [data-act=answer]").first().click();
  await page.locator("[data-act=scheme]").first().click();
  await page.fill("#say", "Guten Tag, hier ist Leon vom Kundendienst von Bros Inc.");
  await page.press("#say", "Enter");
  await expect(page.locator(".msg .delta, .msg .d, .msg.me").first()).toBeVisible();
  await page.waitForTimeout(800);
  await page.click("[data-act=endday]");
  await page.click("[data-act=card][data-v=day]");
  const img = page.locator(".card-modal img");
  await expect(img).toBeVisible();
  expect(await img.evaluate((x: HTMLImageElement) => x.naturalWidth)).toBe(1080);
  const [file] = await Promise.all([page.waitForEvent("download"), page.click(".card-modal a.btn")]);
  expect(file.suggestedFilename()).toBe("scam-with-your-bros.png");
  await page.locator("[data-card=close]").last().click();
  await expect(page.locator(".card-modal")).toHaveCount(0);
});
