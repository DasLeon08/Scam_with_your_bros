import { expect, test, type Browser, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;
const GERMAN = /[äöüÄÖÜ«»]|\b(und|der|das|ist|nicht|Sie|Ihr|Ihre|wir|für|mit|eine?|noch|Anrufer|Masche|Macke|Runde|Punkte)\b/;

const open = async (browser: Browser, name: string, errors: string[], locale?: string) => {
  const ctx = await browser.newContext(locale ? { locale } : {});
  await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => void d.accept());
  await p.goto(url);
  await p.fill("#name", name);
  return p;
};

test("role swap in English: three Bros, one round, awards, back to the lobby", async ({ browser }) => {
  const errors: string[] = [];
  const german = new Set<string>();
  const read = async (p: Page) => {
    for (const line of (await p.locator("#stage").innerText()).split("\n")) if (GERMAN.test(line)) german.add(line.trim());
  };
  const names = ["Leon", "Mia", "Jonas"];
  const pages: Page[] = [];
  for (const n of names) pages.push(await open(browser, n, errors, "en-US"));
  const [A, B, C] = pages;
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  await A.click("[data-act=mode][data-v=swap]");
  await expect(A.locator("[data-act=start]")).toBeDisabled(); // needs three
  for (const p of [B, C]) {
    await p.fill("#code", code);
    await p.click("button[type=submit]");
    await expect(p.locator("#how")).toContainText("role swap");
  }
  await read(A);
  await A.click("[data-act=start]");

  // Leon chooses a role; only he sees the quirks
  await expect(A.locator(".sw-cards button")).toHaveCount(3);
  await expect(B.locator(".sw-cards")).toHaveCount(0);
  await read(A);
  await read(B);
  await A.locator(".sw-cards button").first().click();
  await expect(A.locator(".sw-quirk")).toContainText("Only you know this");
  await expect(B.locator(".sw-quirk")).toContainText("???");

  for (let q = 1; q <= 3; q++) {
    await expect(B.locator("#sw-top")).toContainText(`Question ${q}/3`);
    if (q === 1) {
      // the caller plays along; what the others are typing is not disturbed
      await B.fill("#sw-in", "My half sen");
      await A.fill("#sw-in", "Speak up, please!");
      await A.press("#sw-in", "Enter");
      await expect(B.locator("#sw-lines")).toContainText("Speak up, please!");
      await expect(B.locator("#sw-in")).toHaveValue("My half sen");
    }
    for (const p of [B, C]) {
      await p.fill("#sw-in", `${p === B ? "Mia" : "Jonas"} says hello number ${q}`);
      await p.press("#sw-in", "Enter");
    }
    await expect(A.locator("button.sw-answer")).toHaveCount(2);
    await expect(C.locator("#sw-answers")).toContainText("(yours)");
    if (q === 1) await read(C);
    await expect(A.locator("[data-sw=judged]")).toBeDisabled();
    await A.locator("button.sw-answer", { hasText: "Mia says" }).click();
    await A.click("[data-sw=judged]");
    await expect(C.locator(".sw-answer.gold")).toContainText("Mia");
    if (q === 1) await read(A);
  }
  await B.locator(".sw-options button").first().click({ timeout: 15_000 });
  await read(B);
  await C.locator(".sw-options button").first().click();
  await expect(A.locator(".sw-secret")).toBeVisible();
  await read(A);

  // the host finishes early: awards, experience, and back to the lobby
  await A.click("[data-sw=stop]");
  for (const p of pages) await expect(p.locator(".sw-podium .p0")).toContainText("Mia");
  await expect(B.locator(".career-strip .xp")).toContainText("XP");
  await expect(B.locator(".career-strip .new")).toBeVisible(); // the parrot for the winner
  await read(A);
  await expect(B.locator("[data-sw=lobby]")).toHaveCount(0);
  await A.click("[data-sw=lobby]");
  await expect(B.locator("#code-big")).toHaveText(code);
  expect(errors).toEqual([]);
  expect([...german]).toEqual([]);
});

test("the workshop: build a scheme and use it on the phone", async ({ browser }) => {
  const errors: string[] = [];
  const A = await open(browser, "Leon", errors);
  await A.click("[data-act=create]");
  await A.click("[data-act=start]");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator(".scard.make").click();
  const tell = A.locator(".workshop [data-act=scheme]");
  await expect(tell).toBeDisabled();
  await A.click("[data-act=part][data-v=tub]");
  await A.click("[data-act=part][data-v=stage]");
  await A.click("[data-act=part][data-v=apology]");
  await expect(A.locator(".ws-out")).toContainText("Ihre Badewanne hat Lampenfieber");
  await expect(A.locator(".ws-out")).not.toContainText("Perfekte Lösung");
  await A.click("[data-act=part][data-v=coaching]");
  await expect(A.locator(".ws-out")).toContainText("Perfekte Lösung");
  await tell.click();
  await expect(A.locator("#call-h")).toContainText("Ihre Badewanne hat Lampenfieber");
  await A.locator(".sugg .chip.say").first().click();
  await A.press("#say", "Enter");
  await expect(A.locator(".msg.me")).toContainText("Bühnenreife");
  await expect(A.locator(".msg.me .why .good").first()).toBeVisible();
  expect(errors).toEqual([]);
});
