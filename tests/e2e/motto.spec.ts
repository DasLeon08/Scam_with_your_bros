import { expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the motto of the day: the button lights up while typing, the sentence counts, the review tells", async ({ page: p }) => {
  const errors: string[] = [];
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  engine.io.happenings = false;
  await p.click("[data-act=start]");
  await expect(p.locator(".panel.motto")).toHaveCount(0); // nothing to learn on the first day
  await p.click("[data-act=endday]");
  Object.assign(engine.io, { firstCallers: ["gustav"], evenings: false });
  await p.click("[data-act=nextday]");
  await expect(p.locator(".panel.motto")).toBeVisible();
  engine.motto = { id: "rhyme", extra: "" };
  engine.touch();
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  await expect(p.locator(".panel.motto")).toContainText("Reim-Tag");
  const live = p.locator("#motto-live");
  await p.fill("#say", "Guten Tag, hier ist Leon von Bros Inc.");
  await expect(live).not.toHaveClass(/ok/);
  await p.fill("#say", "Hier ist Leon von Bros Inc., alles klar, wunderbar!");
  await expect(live).toHaveClass(/ok/);
  await reachable(p, "a call with a motto");
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs")).toContainText("+ Reim-Tag");
  await expect(p.locator(".panel.motto")).toContainText("1× eingehalten");
  // the same rhyme again doesn't light up any more
  await p.fill("#say", "Alles klar, das ist wunderbar!");
  await expect(live).not.toHaveClass(/ok/);
  await p.click("[data-act=endday]");
  await expect(p.locator("#report")).toContainText("Reim-Tag: 1×");
  expect(errors).toEqual([]);
});

test("cooking together: the ingredients are in one pot for the whole team, the last one pays", async ({ browser }) => {
  const errors: string[] = [];
  const [a, b] = [await browser.newPage(), await browser.newPage()];
  const code = await enter(a, srv, "Leon", errors);
  const engine = srv.engine(code);
  await enter(b, srv, "Mia", errors, code);
  Object.assign(engine.io, { happenings: false, evenings: false, visitors: false, rival: false, firstCallers: ["gustav", "gustav"] });
  await a.click("[data-act=start]");
  await expect(a.locator(".office")).toBeVisible();
  engine.day = 2;
  engine.mission = null; // "pick up two calls quickly" would pay as well
  engine.motto = { id: "recipe", extra: "Gespenster-Gulasch|Nebel|Socke", step: 3 };
  engine.touch();
  for (const p of [a, b]) {
    await p.locator(".office [data-act=answer]").first().click();
    await p.locator("[data-act=scheme]").first().click();
    await expect(p.locator("#motto-row .chip")).toHaveText(["Nebel", "Socke"]);
  }
  await a.fill("#say", "Guten Tag, hier ist Leon mit einer");
  await a.locator("#motto-row .chip", { hasText: "Socke" }).click();
  await expect(a.locator("#motto-live")).toHaveClass(/ok/);
  await a.press("#say", "Enter");
  await expect(a.locator("#msgs")).toContainText("+ Rezept-Tag");
  await expect(b.locator("#motto-row .chip")).toHaveText(["Nebel"]); // Mia sees what is still missing
  await b.fill("#say", "Guten Tag, hier ist Mia, bei uns ist Nebel.");
  await b.press("#say", "Enter");
  for (const p of [a, b]) {
    await expect(p.locator("#toasts")).toContainText("Gespenster-Gulasch ist fertig +60");
    await expect(p.locator("#motto-row .chip")).toHaveCount(5); // the next dish
  }
  expect(engine.bucks).toBe(60);
  expect(errors).toEqual([]);
});
