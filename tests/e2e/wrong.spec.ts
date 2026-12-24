import { devices, expect, test } from "@playwright/test";
import { PLACES } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("wrong number: today we're the pizzeria, and one wish is answered in our own words", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["lotte"] });
  await p.click("[data-act=start]");
  await p.locator(".office [data-act=answer]").first().click();
  await expect(p.locator("[data-act=scheme]").first()).toBeVisible();
  // Lotte wanted something else
  const call = engine.calls[0];
  engine.wrongNumber(call);
  call.play.place = PLACES.find((x) => x.id === "pizza");
  call.play.order = [0, 1, 2, 3, 4];
  engine.touch();
  await expect(p.locator(".wrongno")).toContainText("Klar, hier ist die Pizzeria!");
  await reachable(p, "pizzeria or not");
  await p.locator("[data-act=pretend][data-v=yes]").tap();
  await expect(p.locator("#call-h")).toContainText("Du bist jetzt: die Pizzeria");
  await expect(p.locator("#msgs")).toContainText("ohne Rand, ohne Boden und ohne Käse");
  await p.locator(".chip.say", { hasText: "Unsere leichteste Pizza!" }).tap();
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why").last()).toContainText("geht auf den Wunsch ein");
  await expect(p.locator("#msgs")).toContainText("runden Karton");
  await p.waitForTimeout(1300);
  await p.fill("#say", "Natürlich, wir rollen Ihnen die Pizza direkt ins Wohnzimmer.");
  await p.press("#say", "Enter");
  await expect(p.locator("#call-h")).toContainText("Noch 2 Wünsche");
  for (const text of ["Heute gibt es Pizza mit Fisch für die Katze.", "In zehn Minuten kommt sie aus dem Ofen!"]) {
    await p.waitForTimeout(1300); // nobody talks without a pause for breath
    await p.fill("#say", text);
    await p.press("#say", "Enter");
  }
  await expect(p.locator(".result")).toContainText("Mitgespielt! +");
  expect(call.outcome).toBe("played");
  expect(call.trust).toBe(100);
  expect(errors).toEqual([]);
});
