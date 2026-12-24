import { expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("alone: Paul learns to write notes, then he takes a call himself", async ({ page: p }) => {
  const errors: string[] = [];
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["gustav"] });
  await p.click("[data-act=start]");
  await expect(p.locator(".clock")).toContainText("Tag 1");
  await expect(p.locator(".paul-asks")).toHaveCount(0);
  engine.endDay();
  engine.flush();
  engine.io.firstCallers = ["lotte", "kiki"];
  await p.click("[data-act=nextday]");
  await expect(p.locator(".paul-asks button")).toHaveCount(2);
  engine.paulOffer = ["notes", "seller"];
  engine.touch();
  await reachable(p, "Paul's question");
  await p.locator(".paul-asks button", { hasText: "Spickzettel" }).click();
  await expect(p.locator(".paul-asks")).toHaveCount(0);
  await expect(p.locator(".team")).toContainText("Praktikant mit Namensschild");
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme][data-v=toaster]").click();
  for (const text of ["Guten Tag, hier ist Leon von Bros Inc.", "Ihr Toaster hat leider einen Virus!"]) {
    await p.fill("#say", text);
    await p.press("#say", "Enter");
    await expect(p.locator("#say")).toHaveValue("");
    await p.waitForTimeout(1300);
  }
  await p.locator(".paulnote").click();
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why").last()).toContainText("Zettel von Paul");
  // the other talent: he picks up the next caller while I'm talking
  engine.talents.push("seller");
  engine.queue = [];
  engine.spawnCaller();
  engine.nextSpawnAt = Infinity;
  engine.paulWaits = 0;
  await expect(p.locator(".team .mate-row").last()).toContainText("Kiki", { timeout: 8000 });
  Object.assign(engine.paulCall, { until: 0, luck: true });
  await expect(p.locator(".toast", { hasText: "Kiki" })).toBeVisible();
  expect(errors).toEqual([]);
});
