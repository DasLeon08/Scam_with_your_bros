import { devices, expect, test } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";
import { reachable } from "./reachable";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

test("one Bro is the boss (on the phone): orders, coffee, yelling and the review", async ({ browser }) => {
  const errors: string[] = [];
  const open = async (name: string, phone = false) => {
    const { defaultBrowserType: _d, ...pixel } = devices["Pixel 7"];
    const ctx = await browser.newContext(phone ? { ...pixel, locale: "de-CH" } : {});
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => void d.accept());
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  const A = await open("Leon");
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  const join = async (name: string, phone = false) => {
    const p = await open(name, phone);
    await p.fill("#code", code);
    await p.click("#join-btn");
    await expect(p.locator("#code-big")).toBeVisible();
    return p;
  };
  const B = await join("Mia", true);
  await expect(B.locator("[data-act=chair]")).toHaveCount(0); // two are too few
  const C = await join("Jonas");
  await B.locator("[data-act=chair]").tap();
  await expect(A.locator("[data-act=chair]")).toContainText("Mia");
  await expect(A.locator("[data-act=chair]")).toBeDisabled();
  await reachable(B, "lobby");
  await A.click("[data-act=start]");

  // Leon and Jonas phone, Mia has an office
  await expect(B.locator(".chief-room")).toBeVisible();
  await expect(B.locator("[data-act=answer]")).toHaveCount(0);
  await expect(B.locator(".crew-row")).toHaveCount(2);
  await reachable(B, "office of the boss");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  await B.locator(".crew-row", { hasText: "Leon" }).locator("[data-v=coffee]").tap();
  await expect(A.locator(".chief-now")).toContainText("Kaffee für dich");
  await expect(C.locator(".chief-now")).toContainText("Leon");
  await A.locator(".sugg .chip.say").first().click();
  await A.press("#say", "Enter");
  await expect(A.locator(".msg.me")).toContainText("Kaffee vom Chef");
  await B.fill("#shout", "Lauter telefonieren!");
  await B.locator("#shout-btn").tap();
  await expect(C.locator(".boss-tick")).toContainText("CHEF MIA");
  await expect(C.locator(".boss-tick")).toContainText("Lauter telefonieren!");

  // listening in: the boss may whisper, but not pick up or hack
  await B.locator(".crew-row", { hasText: "Leon" }).locator("[data-act=listen]").tap();
  await expect(B.locator("#whisper")).toBeVisible();
  await B.locator("#ptabs [data-v=team]").tap();
  await expect(B.locator(".panel.team")).toBeVisible();
  await expect(B.locator("[data-act=answer], [data-act=hack]")).toHaveCount(0);

  // closing time: Mia judges
  await A.click("[data-act=endday]");
  await expect(A.locator("#verdict")).toContainText("Mia schreibt eure Bewertung");
  await expect(B.locator("#v-done")).toBeVisible();
  await reachable(B, "review of the boss");
  await B.locator("[data-stars]:not([disabled])").last().tap();
  await B.fill("#v-line", "Nächstes Mal mit mehr Gebrüll!");
  await B.locator("[data-best]", { hasText: "Jonas" }).tap();
  await B.locator("#v-done").tap();
  await expect(A.locator("#speech")).toContainText("Nächstes Mal mit mehr Gebrüll!");
  await expect(A.locator("h1")).toContainText("Chef Mia sagt");
  await expect(A.locator("tr", { hasText: "Jonas" })).toContainText("Mitarbeiter des Tages");
  expect(errors).toEqual([]);
});
