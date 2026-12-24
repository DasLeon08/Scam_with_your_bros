/** Pass it on: a computer and a phone write two stories blind, then a caller hears them. */
import { devices, expect, test, type Page } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

const TEXTS = ["Guten Tag, hier ist Bros Inc., Abteilung Drama.", "Leider ist etwas ganz Schlimmes passiert, es hat geweint!", "Das ist offiziell geprüft, von einem Dackel mit Diplom.", "Das kostet nur 200 Bro-Bucks, Applaus ist gratis.", "Also abgemacht, machen wir das so?"];

test("two stories, written blind, read out, with hearts and a golden sentence", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  await A.click("[data-act=mode][data-v=post]");
  await expect(B.locator("#how")).toContainText("Du siehst nur den Satz davor");
  await A.click("[data-act=start]");
  const write = async (p: Page, text: string) => {
    await p.fill("#po-in", text);
    await p.locator("[data-pform] .btn").click();
  };
  for (let i = 0; i < 5; i++) {
    for (const p of [A, B]) await expect(p.locator(".sw-top")).toContainText(`Satz ${i + 1}/5`);
    // only the sentence before, and only at the beginning what it is about
    await expect(A.locator(".po-fold")).toHaveCount(i ? 1 : 0);
    await expect(A.locator("#po-mid .sw-scheme")).toHaveCount(i < 2 ? 1 : 0);
    if (i) await expect(A.locator(".po-fold")).toContainText(`B${i - 1} `);
    if (i === 1) {
      await reachable(A, "writing");
      await reachable(B, "writing on the phone");
      // the ingredient lights up as soon as it is in the sentence
      const word = (await A.locator("#po-ing b").textContent())!.split(": ")[1];
      await A.fill("#po-in", `Mein ${word} ist weg`);
      await expect(A.locator("#po-ing")).toHaveClass(/on/);
    }
    await write(A, `A${i} ${TEXTS[i]}`);
    await expect(A.locator(".po-sent")).toContainText("Es schreiben noch: Mia");
    if (i === 2) {
      await A.click("[data-po=edit]");
      await write(A, `A${i} ${TEXTS[i]} Wirklich!`);
    }
    await write(B, `B${i} ${TEXTS[i]}`);
  }
  // the story is read out to somebody; the host may speed it up
  await expect(A.locator("#po-lines .bubble").first()).toContainText("Bros Inc.");
  await expect(B.locator("#po-left h2")).not.toHaveText("???");
  for (let i = 0; i < 12 && !(await A.locator(".po-result").count()); i++) {
    await A.click("[data-po=next]");
    await A.waitForTimeout(120);
  }
  await expect(A.locator(".po-result")).toBeVisible();
  await expect(A.locator("#po-lines .po-line")).toHaveCount(5);
  await reachable(B, "choosing the best sentence on the phone");
  await B.locator(".po-heart:not([disabled])").first().tap();
  await expect(A.locator("#po-crew")).toContainText("1");
  await A.click("[data-po=next]");
  await expect(A.locator(".sw-top")).toContainText("Geschichte 2/2");
  for (let i = 0; i < 14 && !(await A.locator(".po-gold").count()); i++) {
    await A.click("[data-po=next]", { timeout: 2000 }).catch(() => {});
    await A.waitForTimeout(120);
  }
  await expect(A.locator(".po-gold")).toContainText("Goldener Satz");
  await expect(A.locator(".po-all details")).toHaveCount(2);
  await A.locator(".po-all summary").first().click();
  await expect(A.locator(".po-all p").first()).toContainText("Dackel");
  await A.click("[data-po=card]");
  await expect(A.locator(".card-modal img")).toBeVisible();
  await A.locator("[data-card=close]").last().click();
  await expect(B.locator(".career-strip")).toBeVisible();
  await A.click("[data-po=lobby]");
  await expect(B.locator("#code-big")).toBeVisible();
  expect(errors).toEqual([]);
});
