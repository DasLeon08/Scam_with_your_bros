import { devices, expect, test } from "@playwright/test";
import { STANDINS } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("Bruno is at the dentist's: a robot is the boss for a day, and he beeps in the report, too", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  Object.assign(engine.io, { happenings: false, evenings: false, standins: true });
  await A.click("[data-act=start]");
  await expect(A.locator(".clock")).toContainText("Tag 1");
  await expect(A.locator(".standin")).toHaveCount(0);
  const pick = engine.pick.bind(engine);
  engine.pick = (all: { id?: string }[]) => (all.some((x) => x.id === "yoga") ? STANDINS.find((x) => x.id === "robot") : pick(all));
  engine.day = 4;
  engine.startDay();
  engine.flush();
  engine.pick = pick;
  for (const p of [A, B]) {
    await expect(p.locator(".standin").first()).toContainText("Chef 3000");
    await expect(p.locator(".standin").first()).toContainText("Arbeitseinheiten");
  }
  await reachable(B, "the office on the phone");
  await expect(A.locator(".standin small").first()).toContainText("Deals zahlen 15 % mehr");
  engine.setBoss("AN DIE TELEFONE!");
  engine.flush();
  await expect(A.locator(".standin").first()).toContainText("Piep. An die Telefone.");
  engine.endDay();
  engine.flush();
  await expect(A.locator("#speech")).toContainText("Piep.");
  await A.click("[data-act=nextday]");
  await expect(A.locator(".clock")).toContainText("Tag 5");
  await expect(A.locator(".standin")).toHaveCount(0);
  expect(errors).toEqual([]);
});
