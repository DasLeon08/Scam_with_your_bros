import { expect, test, type Page } from "@playwright/test";
import { hackStep } from "./hacker";
import { CLIENT, SERVER } from "../../playwright.config";
import { tearOff } from "./own";

const url = (q = "") => `${CLIENT}/?server=${encodeURIComponent(SERVER)}${q}`;

/** Clicks if the element is there right now; the UI re-renders on every state update. */
async function tryClick(page: Page, selector: string) {
  const el = page.locator(selector).first();
  if ((await el.count()) === 0) return false;
  try {
    await el.click({ timeout: 1500 });
    return true;
  } catch {
    return false;
  }
}

/** A call can end at any moment, and its fields are gone: never wait for them forever. */
const SOON = { timeout: 1500 };

/** A simple player bot that only uses what a human sees and clicks. */
async function playDay(page: Page, role: "talker" | "hacker", log: string[]) {
  let whispers = 0;
  const seen = new Set<string>();
  while (!(await page.locator("#report").count())) {
    // office events (boss listens in, blackout, coffee, rush)
    const ev = (await page.locator(".happening b, .blackout.on b, .hotline b, .inspector b").first().textContent({ timeout: 200 }).catch(() => null))?.replace(/\s*\d+:\d+$/, "").trim();
    if (ev && !seen.has(ev)) {
      seen.add(ev);
      log.push(`${role} sees event: ${ev}`);
    }
    // join in: catch a banknote, shoo the pigeon, congratulate the boss
    await page.locator("#events [data-join]:not(.gone)").first().dispatchEvent("pointerdown", undefined, { timeout: 100 }).catch(() => {});
    if (await page.locator("#whisper").count()) {
      // listening in: whisper the first idea, then go back to the office
      await tryClick(page, ".sugg [data-act=whisperins]");
      if ((await page.locator("#whisper").inputValue(SOON).catch(() => "")).trim()) {
        await page.locator("#whisper").press("Enter", SOON).catch(() => {});
        whispers++;
        log.push(`${role}: whispered a tip`);
      }
      await page.waitForTimeout(400);
      await tryClick(page, "[data-act=unlisten]");
    } else if (await page.locator("[data-act=scheme]").count()) {
      await tryClick(page, "[data-act=scheme][data-v=toaster]");
    } else if (await page.locator("#say").count()) {
      const caller = (await page.locator(".caller h2").first().textContent(SOON).catch(() => "")) ?? "";
      if (/Blümchen|Teekanne|Bargeld|Warteschleife|Neumann/.test(caller)) {
        // suspicious gardener: expose him if the team found his badge, else just hang up
        if (await page.locator(".sugg .chip.hot").count()) await tryClick(page, ".sugg .chip.hot");
        else await tryClick(page, ".sugg [data-act=hangup]");
      } else if (await page.locator("#say-btn:not([disabled])").count()) {
        // the bot says what a player would: the intel if there is some, else the first suggested sentence
        if (!(await tryClick(page, ".sugg .chip.hot")) && !(await tryClick(page, ".sugg .chip.tip"))) await tryClick(page, ".sugg .chip.say");
        if ((await page.locator("#say").inputValue(SOON).catch(() => "")).trim()) await page.locator("#say").press("Enter", SOON).catch(() => {});
        await page.waitForTimeout(1700); // the server's cooldown between messages
      }
    } else if (await page.locator(".desk").count()) {
      if (await page.locator(".found").count()) {
        log.push(`${role}: ${(await page.locator(".found h3").textContent(SOON).catch(() => ""))?.trim()}`);
        await tryClick(page, ".found [data-act=closehack]");
      } else {
        await hackStep(page);
      }
    } else if (await page.locator("[data-act=dismiss]").count()) {
      log.push(`${role}: ${(await page.locator(".result h1").textContent(SOON).catch(() => ""))?.trim()}`);
      await tryClick(page, "[data-act=dismiss]");
    } else if (role === "hacker" && whispers < 2 && (await page.locator(".office [data-act=listen]").count())) {
      await tryClick(page, ".office [data-act=listen]");
    } else if (role === "hacker" && (await page.locator(".office [data-act=hack]:not([disabled])").count())) {
      await tryClick(page, ".office [data-act=hack]");
    } else if (await page.locator(".office [data-act=answer]").count()) {
      await tryClick(page, ".office [data-act=answer]");
    }
    await page.waitForTimeout(200);
  }
}

test("two browser windows play a complete day in one room", async ({ browser }) => {
  const health = await (await fetch(`${SERVER}/api/health`)).json();
  expect(health.ok).toBe(true);

  const ctxA = await browser.newContext();
  const ctxB = await browser.newContext();
  for (const c of [ctxA, ctxB]) await c.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1")); // the tour has its own test
  const A = await ctxA.newPage();
  const B = await ctxB.newPage();
  const errors: string[] = [];
  for (const p of [A, B]) p.on("pageerror", (e) => errors.push(e.message));

  // A creates a room and gets a code
  await A.goto(url());
  await A.fill("#name", "Leon");
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  expect(code).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);

  // a wrong code does not get you in
  await B.goto(url());
  await B.fill("#name", "Mia");
  await B.fill("#code", "ZZZZZ");
  await B.click("button[type=submit]");
  await expect(B.locator("#title-err")).toContainText("gibt es nicht");

  // B joins with the code
  await B.fill("#code", code.toLowerCase());
  await B.click("button[type=submit]");
  await expect(B.locator("#code-big")).toHaveText(code);
  await expect(A.locator("#count")).toHaveText("2 / 8");
  await expect(B.locator("[data-act=start]")).toHaveCount(0); // only the host starts

  // team chat: no links or codes
  await B.fill("#tc-in", "Gratis unter bros-gift.com mit Code AB12-CD34-EF56");
  await B.press("#tc-in", "Enter");
  await expect(A.locator("#tc-msgs")).toContainText("🚫");
  await expect(A.locator("#tc-msgs")).not.toContainText("bros-gift.com");

  // the host starts the shift
  await A.click("[data-act=start]");
  await expect(A.locator(".quota")).toContainText("/ 1000 Bro-Bucks");
  await expect(B.locator(".quota")).toContainText("/ 1000 Bro-Bucks");

  const log: string[] = [];
  await Promise.all([playDay(A, "talker", log), playDay(B, "hacker", log)]);
  console.log(log.join("\n"));

  // the boss reviews the day on both screens
  for (const p of [A, B]) {
    await expect(p.locator("#report")).toContainText("Chef-Bewertung");
    await expect(p.locator("#report tr")).toHaveCount(3); // header + 2 bros
    await expect(p.locator("#speech")).not.toBeEmpty();
  }
  const quota = (await A.locator(".resgrid div").first().textContent())!;
  const calls = Number((await A.locator(".resgrid div").nth(1).locator("b").textContent())!.trim());
  console.log(`Review: ${quota.replace(/\s+/g, " ")} · ${calls} calls`);
  expect(calls).toBeGreaterThanOrEqual(3);
  expect(log.some((l) => l.includes("whispered"))).toBe(true);
  expect(log.some((l) => l.includes("sees event"))).toBe(true);
  await A.screenshot({ path: "test-results/review.png" });

  // the career of both players grew: what the team achieved is in everybody's album
  const deals = log.filter((l) => /\+\d+ Bro-Bucks!/.test(l)).length;
  for (const p of [A, B]) {
    const career = await p.evaluate(() => JSON.parse(localStorage.getItem("bros.career")!));
    expect(career.xp).toBeGreaterThan(0);
    expect(career.intel.length).toBeGreaterThan(0);
    if (deals) expect(Object.keys(career.callers).length).toBeGreaterThan(0);
  }

  // shop and the next day
  await A.click("[data-act=toshop]");
  await expect(B.locator(".wallet")).toBeVisible();
  await B.click("[data-act=vote][data-v=earmuffs]");
  await expect(A.locator("[data-item=earmuffs] .votes span")).toHaveCount(1);
  // the schemes are on their own tab
  await A.click("[data-act=shoptab][data-v=schemes]");
  await expect(A.locator(".item")).toHaveCount(5);
  await expect(A.locator(".item").first()).toContainText("Wolke");
  await A.click("[data-act=nextday]");
  await tearOff(A, B);
  await expect(B.locator(".clock")).toContainText("Tag 2");
  // the calendar sheet may have changed the quota
  await expect(B.locator(".quota")).toContainText(/\/ 1(05|50|80)0 Bro-Bucks/);

  expect(errors).toEqual([]);
});
