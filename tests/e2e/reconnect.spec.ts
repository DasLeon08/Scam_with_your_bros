import { expect, test, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

test("a reload or a lost connection brings you back to your seat; leaving doesn't", async ({ browser }) => {
  const open = async (name: string): Promise<Page> => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => {
      localStorage.setItem("bros.tutorial.done", "1");
      // keep a handle on the socket so the test can cut the line
      const Real = window.WebSocket;
      window.WebSocket = class extends Real {
        constructor(u: string | URL) {
          super(u);
          if (String(u).includes("/ws/")) (window as unknown as { line: WebSocket }).line = this;
        }
      } as typeof WebSocket;
    });
    const p = await ctx.newPage();
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  const A = await open("Leon");
  const B = await open("Mia");
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await B.fill("#code", code);
  await B.click("button[type=submit]");
  await expect(B.locator("#code-big")).toHaveText(code);
  await A.click("[data-act=start]");
  await expect(B.locator(".office")).toBeVisible();

  // reload in the middle of the shift: same seat, no second Mia
  await B.reload();
  await expect(B.locator(".office")).toBeVisible();
  await expect(B.locator(".roomchip")).toHaveText(code);
  await expect(A.locator(".mate-row")).toHaveCount(2);
  await expect(B.locator(".mate-row", { hasText: "Mia (du)" })).toHaveCount(1);

  // the line drops: a notice, then back in the game
  await B.evaluate(() => (window as unknown as { line: WebSocket }).line.close());
  await expect(B.locator("#reconnect")).toBeVisible();
  await expect(B.locator("#reconnect")).toBeHidden();
  await expect(B.locator(".mate-row", { hasText: "Mia (du)" })).toHaveCount(1);

  // leaving on purpose: a reload stays on the title screen
  await B.click("[data-act=leave]");
  await expect(B.locator("#join-btn")).toBeVisible();
  await B.reload();
  await expect(B.locator("#join-btn")).toBeVisible();
  await expect(B.locator(".office")).toHaveCount(0);
});
