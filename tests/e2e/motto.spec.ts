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
