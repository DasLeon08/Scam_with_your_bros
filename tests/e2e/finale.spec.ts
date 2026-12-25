import { expect, test, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";
import { tearOff } from "./own";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;
const GERMAN = /[äöüÄÖÜ«»]|\b(und|der|das|ist|nicht|Sie|Ihr|Ihre|wir|für|mit|eine?|noch|Anrufer|Masche|Beweis|Schicht|Tag)\b/;

test.use({ locale: "en-US" });

test("in English: five days, the finale with both players, credits, career and on to day 6", async ({ browser }) => {
  const errors: string[] = [];
  const german = new Set<string>();
  const open = async (name: string) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => void d.accept());
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  /** Collects everything on the screen that is still German. */
  const read = async (p: Page) => {
    for (const line of (await p.locator("#stage").innerText()).split("\n")) if (GERMAN.test(line)) german.add(line.trim());
  };

  const A = await open("Leon");
  const B = await open("Mia");
  await read(A);
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await B.fill("#code", code);
  await B.click("button[type=submit]");
  await expect(A.locator("#count")).toHaveText("2 / 8");
  await expect(A.locator("[data-act=roomlang].on")).toHaveText("English");
  await read(A);
  await A.click("[data-act=start]");

  for (let day = 1; day <= 5; day++) {
    await expect(A.locator(".clock")).toContainText(`Day ${day}`);
    if (day === 1) {
      await A.locator(".office [data-act=answer]").first().click();
      await expect(A.locator("[data-act=scheme]").first()).toBeVisible();
      await read(A);
      await read(B);
    }
    await A.click("[data-act=endday]");
    await expect(A.locator("#report")).toBeVisible();
    await read(A);
    if (day === 5) await expect(A.locator("#report")).toContainText("THE FINALE");
    await A.click("[data-act=nextday]");
    if (day === 1 || day === 3) {
      // what kind of day will tomorrow be?
      await expect(A.locator(".sheet")).toHaveCount(2);
      await read(A);
      await tearOff(A, B);
    }
    if (day === 4) {
      // the parcel without a sender
      await expect(A.locator(".pk-card")).toHaveCount(8);
      await read(A);
      await A.locator("[data-pk=test]").first().click();
      await expect(A.locator(".pk-known")).toBeVisible();
      await read(A);
      for (const p of [A, B]) await p.locator("[data-pk=pick]").first().click();
      await expect(A.locator(".ev-chips")).toBeVisible();
      await read(A);
      await A.click("[data-ev=go]");
    }
    if (day === 2) {
      // something happens at the office in the evening
      await expect(A.locator(".ev-choice").first()).toBeVisible();
      await read(A);
      for (const p of [A, B]) await p.locator(".ev-choice:not([disabled])").first().click();
      await expect(A.locator(".ev-chips")).toBeVisible();
      await read(A);
      await A.click("[data-ev=go]");
    }
  }

  // the finale: the phone goes back and forth, whoever isn't talking listens in
  await expect(A.locator(".mood-card")).toBeVisible();
  await expect(B.locator(".mood-card")).toBeVisible();
  const talked = { A: 0, B: 0 };
  const lost: string[] = [];
  while (!(await A.locator("#ending").count())) {
    for (const [name, p] of [["A", A], ["B", B]] as const) {
      const chip = p.locator(".sugg .chip.say").first();
      if (!(await p.locator("#say-btn:not([disabled])").count()) || !(await chip.count())) continue;
      const text = await chip.getAttribute("data-v", { timeout: 1000 }).catch(() => null);
      if (!text) continue;
      await p.fill("#say", text, { timeout: 1000 }).catch(() => {});
      await p.press("#say", "Enter", { timeout: 1000 }).catch(() => {});
      // also when it's my turn again at once: a quick answer waits, but it is never lost
      await expect(p.locator("#msgs, .result, #ending").first()).toContainText(text.slice(0, 30), { timeout: 4000 }).catch(() => lost.push(text));
      talked[name]++;
      if (talked[name] < 4) await read(p);
    }
    await A.waitForTimeout(250);
  }
  expect(lost.length).toBeLessThan(2); // the very last sentence may end the call
  expect(talked.A).toBeGreaterThan(1);
  expect(talked.B).toBeGreaterThan(1);

  // credits for everyone, experience, the career window
  for (const p of [A, B]) {
    await expect(p.locator("#ending")).toContainText("Earned in total");
    await expect(p.locator(".titles")).toContainText("Mia");
    await expect(p.locator(".career-strip .xp")).toContainText(/\+(80|300) XP/);
    await read(p);
  }
  await expect(B.locator("[data-act=after]")).toHaveCount(0); // only the host decides
  await A.locator(".career-strip [data-act=career]").click();
  await expect(A.locator(".modal.career")).toContainText("Album");
  await read(A);
  await A.locator(".modal [data-act=careerclose]").click();
  await A.click("[data-act=after][data-v=endless]");
  await expect(B.locator(".wallet")).toBeVisible(); // the winnings can be spent first
  await read(A);
  await A.click("[data-act=nextday]");
  await expect(B.locator(".clock")).toContainText("Day 6");
  expect(errors).toEqual([]);
  expect([...german]).toEqual([]);
});

test("the language can be changed on the title screen and is remembered", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  const p = await ctx.newPage();
  await p.goto(url);
  await expect(p.locator("[data-act=create]")).toContainText("Create a room");
  await p.click("[data-act=lang][data-v=de]");
  await expect(p.locator("[data-act=create]")).toContainText("Raum erstellen");
  await p.reload();
  await expect(p.locator("[data-act=create]")).toContainText("Raum erstellen");
});
