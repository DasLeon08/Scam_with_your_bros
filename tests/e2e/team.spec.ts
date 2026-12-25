import { ROLES } from "../../shared/src";
import { expect, test, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

test("three Bros: a call is put through, the mole disrupts, the team votes", async ({ browser }) => {
  const errors: string[] = [];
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
  const names = ["Leon", "Mia", "Jonas"];
  const pages: Page[] = [];
  for (const n of names) pages.push(await open(n));
  const [A, B, C] = pages;
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  for (const p of [B, C]) {
    await p.fill("#code", code);
    await p.click("button[type=submit]");
    await expect(p.locator("#code-big")).toHaveText(code);
  }

  // the host switches the mole on, everybody sees it
  await expect(B.locator("#lobby-start")).not.toContainText("Mit Maulwurf");
  await A.click("[data-act=mole]");
  await expect(B.locator("#lobby-start")).toContainText("Mit Maulwurf");
  await A.click("[data-act=start]");

  // exactly one is the mole, and only that screen has the secret buttons
  let mole = -1;
  for (const [i, p] of pages.entries()) {
    const text = await p.locator(".modal.secret h2").textContent();
    if (text!.includes("MAULWURF")) {
      expect(mole).toBe(-1);
      mole = i;
    } else expect(text).toContain("ehrlicher Bro");
    await p.locator(".modal.secret .btn").click();
  }
  expect(mole).toBeGreaterThanOrEqual(0);
  const honest = pages.filter((_, i) => i !== mole);
  const M = pages[mole];
  await expect(M.locator(".mole-desk")).toBeVisible();
  for (const p of honest) await expect(p.locator(".mole-desk")).toHaveCount(0);

  // an honest Bro takes a call and puts it through to the other one
  const [X, Y] = honest;
  await X.locator(".office [data-act=answer]").first().click();
  await X.locator("[data-act=scheme]").first().click();
  await X.locator("[data-act=pickrole]").click();
  await expect(X.locator(".rgrid button")).toHaveCount(4);
  const offered = await X.locator(".rgrid button").first().getAttribute("data-v");
  // four of the eight roles are free, take the first one
  const role = ROLES.de.find((r) => r.id === offered)!;
  const title = role.title.split(" {things}")[0];
  await X.locator(`[data-act=transfer][data-v=${role.id}]`).click();
  await expect(X.locator(".hold")).toBeVisible();
  await Y.locator(".panel.offer [data-act=take]").click();
  await expect(X.locator(".office")).toBeVisible();
  const hello = Y.locator(".sugg .chip.say").first();
  // the first suggestion is the greeting of this role (some callers are spoken to with "du")
  const said = (await hello.textContent())!;
  expect([role.hello, role.helloDu!].some((x) => said.includes(x.split("{player}")[1].slice(0, 12))), said).toBe(true);
  await hello.click();
  await Y.press("#say", "Enter");
  await expect(Y.locator(".msg.me .who")).toContainText(title);

  // the mole waits for the first disruption, then plays pan pipes
  const pipes = M.locator("[data-act=sabotage][data-v=pipes]:not([disabled])");
  await pipes.click({ timeout: 30_000 });
  await expect(Y.locator(".msg.sysm", { hasText: "Panflöte" })).toBeVisible();
  await expect(X.locator(".panel.suspects")).toContainText("Nicht am Telefon");
  await expect(X.locator(".panel.suspects")).toContainText(names[mole]);
  await expect(X.locator(".panel.suspects")).not.toContainText(names[pages.indexOf(Y)]);

  // after the shift: argue, vote, reveal
  await A.click("[data-act=endday]");
  await expect(X.locator(".vcard")).toHaveCount(3);
  await expect(X.locator("#mole-log")).toContainText("Panflöte");
  for (const p of honest) await p.locator(".vcard", { hasText: names[mole] }).click();
  await M.locator("[data-act=accuse][data-v='']").click();
  for (const p of pages) {
    await expect(p.locator(".modal.reveal h1")).toHaveText(`${names[mole]}!`);
    await expect(p.locator(".modal.reveal")).toContainText("Enttarnt");
    await p.locator(".modal.reveal .btn").click();
    await expect(p.locator("#report")).toContainText("Chef-Bewertung");
  }
  await expect(A.locator("#report")).toContainText("Enttarnter Maulwurf");
  expect(errors).toEqual([]);
});
