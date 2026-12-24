import { expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("training: two Bros vote after the shift, the course counts from the next day on", async ({ browser }) => {
  const errors: string[] = [];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext()).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  engine.io.happenings = false;
  await A.click("[data-act=start]");
  await A.click("[data-act=endday]");
  await expect(A.locator(".course")).toHaveCount(3);
  engine.courseOffer = ["coldcall", "zen", "joker"];
  engine.touch();
  await A.click(".course[data-v=joker]");
  await B.click(".course[data-v=coldcall]");
  await expect(A.locator(".course[data-v=coldcall] .who svg")).toHaveCount(1); // everybody sees who wants what
  await reachable(A, "the review with three courses");
  // Leon changes his mind in the shop
  await A.click("[data-act=toshop]");
  await A.click("[data-act=courses]");
  await A.click(".course-modal .course[data-v=coldcall]");
  await expect(A.locator(".course-modal .course[data-v=coldcall]")).toHaveClass(/on/);
  await A.locator("[data-act=coursesclose]").last().click();
  Object.assign(engine.io, { firstCallers: ["gustav"], evenings: false });
  await A.click("[data-act=nextday]");
  await expect(B.locator(".diplomas button")).toHaveCount(1);
  await B.click(".diplomas button");
  await expect(B.locator("#toasts")).toContainText("Kaltstart");
  expect(engine.courses).toEqual(["coldcall"]);
  expect(errors).toEqual([]);
});
