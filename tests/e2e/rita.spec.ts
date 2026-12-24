import { devices, expect, test } from "@playwright/test";
import { COMPLAINTS, SOOTHE } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("Complaints Rita: hear what she needs from what she shouts, until she leaves a tip", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, firstCallers: ["gustav"] });
  await p.click("[data-act=start]");
  await expect(p.locator(".office [data-act=answer]").first()).toBeVisible();
  Object.assign(engine, { day: 3, bucks: 500, spawned: 5, baiters: 9, queue: [] });
  engine.spawnCaller();
  engine.touch();
  await expect(p.locator(".ringcard .claim")).toContainText("BB?");
  await p.locator(".office [data-act=answer]").first().click();
  await expect(p.locator("#call-h")).toContainText("Reklamation");
  await reachable(p, "a complaint on the phone");
  for (let i = 0; i < 8 && !(await p.locator(".result").count()); i++) {
    // only with what is on the screen: her last sentence decides what helps
    const shout = (await p.locator("#msgs .msg:not(.me) .bubble").last().textContent())!;
    const needs = COMPLAINTS.find((c) => shout.includes(c.text.de))!.needs;
    const idea = p.locator(".sugg .chip.say").filter({ hasText: new RegExp(needs.flatMap((n) => SOOTHE[n].map((x) => x.de.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("|")) });
    await idea.first().click();
    await p.press("#say", "Enter");
    await p.waitForTimeout(1300);
  }
  await expect(p.locator(".result")).toContainText("Rita ist zufrieden!");
  expect(engine.bucks).toBeGreaterThan(500);
  expect(errors).toEqual([]);
});
