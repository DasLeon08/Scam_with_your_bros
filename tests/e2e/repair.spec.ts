/** The emergency service: one browser has the appliance, a phone has the manual; every kind of module is really operated. */
import { devices, expect, test, type Page } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Engine = any;
/** Which modules the appliance has. */
async function build(engine: Engine, kinds: string[]) {
  const g = engine.repair;
  g.puzzles = [...kinds.map((k) => g.puzzles.find((p: { kind: string }) => p.kind === k)), ...g.puzzles.filter((p: { kind: string }) => !kinds.includes(p.kind))];
  g.solved = kinds.map(() => false);
  engine.touch();
}
/** Operates module m the right way. */
async function operate(p: Page, engine: Engine, m: number) {
  const { device: d, key } = engine.repair.puzzles[m];
  const box = p.locator(".module").nth(m);
  if (d.kind === "fuses") {
    const want = key.split(",");
    for (let i = 0; i < 4; i++) {
      const now = engine.repair.puzzles[m].device.order as string[];
      if (now[i] === want[i]) continue;
      await box.locator("[data-rp=fuse]").nth(i).click();
      await box.locator("[data-rp=fuse]").nth(now.indexOf(want[i])).click();
      await expect.poll(() => engine.repair.puzzles[m].device.order[i]).toBe(want[i]);
    }
    await box.locator("[data-rp=try]").click();
  } else if (d.kind === "ghost") await box.locator("[data-rp=name]", { hasText: new RegExp(`^${key}$`) }).click();
  else if (d.kind === "lamp") await box.locator("[data-rp=name]").nth(d.animals.indexOf(key)).click();
  else if (d.kind === "dials") {
    const want = JSON.parse(key) as Record<string, number>;
    for (const [i, id] of (d.ids as string[]).entries()) {
      for (let n = 1; n <= want[id]; n++) {
        await box.locator("[data-rp=dial][data-by='1']").nth(i).click();
        await expect(box.locator(".dial i").nth(i)).toHaveText(String(n));
      }
    }
    await box.locator("[data-rp=try]").click();
  } else {
    const [, colour, n] = key.match(/^([a-z]+)(\d)$/)!;
    for (let i = 1; i <= Number(n); i++) {
      await box.locator(`[data-rp=press][data-v=${colour}]`).click();
      await expect(box.locator(`[data-rp=press][data-v=${colour}] b`)).toHaveText(`${i}×`);
    }
    await box.locator("[data-rp=try]").click();
  }
}

test("a computer and a phone repair two appliances, one with mistakes", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.click("[data-act=mode][data-v=repair]");
  await expect(B.locator("#how")).toContainText("Technischer Notdienst");
  await A.click("[data-act=start]");
  await expect(A.locator(".rp-mid")).toContainText("Du hast den Schraubenzieher!");
  await expect(B.locator(".rp-mid")).toContainText("Du hast nur das Handbuch");
  await A.click("[data-rp=go]");
  await build(engine, ["fuses", "ghost", "dials", "lamp"]);
  await expect(A.locator(".module")).toHaveCount(4);
  await expect(A.locator(".sheet")).toHaveCount(0); // no manual for the technician …
  await expect(B.locator(".module")).toHaveCount(0); // … and no appliance for the reader
  await reachable(A, "the appliance");
  for (const k of ["fuses", "ghost", "dials", "lamp", "lingo"]) {
    await B.locator(`[data-rp=page][data-v=${k}]`).tap();
    await expect(B.locator(`[data-rp=page][data-v=${k}]`)).toHaveClass(/on/);
    await reachable(B, `the page about ${k} on the phone`);
  }
  // the chat is one tap away
  await B.locator("[data-rp=tab][data-v=chat]").tap();
  await B.fill("#tc-in", "Welche Farben siehst du?");
  await B.press("#tc-in", "Enter");
  await expect(A.locator("#tc-msgs")).toContainText("Welche Farben");
  for (let m = 0; m < 4; m++) {
    await operate(A, engine, m);
    if (m < 3) await expect(A.locator(".module").nth(m)).toHaveClass(/done/);
  }
  await expect(A.locator(".rp-mid")).toContainText("Repariert!");
  await expect(B.locator(".rp-mid")).toContainText("Repariert!");
  await A.click("[data-rp=go]");

  // the phone's turn: one mistake, then right
  await expect(B.locator(".rp-mid")).toContainText("Du hast den Schraubenzieher!");
  await B.locator("[data-rp=go]").tap();
  await build(engine, ["lingo", "ghost"]);
  await expect(B.locator(".module")).toHaveCount(2);
  await reachable(B, "the appliance on the phone");
  await expect(B.locator(".rp-clock")).toBeInViewport();
  const wrong = engine.repair.puzzles[1].device.names.find((n: string) => n !== engine.repair.puzzles[1].key);
  await B.locator(".module").nth(1).locator("[data-rp=name]", { hasText: new RegExp(`^${wrong}$`) }).tap();
  await expect(A.locator(".strikes")).toContainText("💥");
  await operate(B, engine, 0);
  await expect(B.locator(".module").first()).toHaveClass(/done/);
  await operate(B, engine, 1);
  await expect(A.locator(".rp-mid")).toContainText("Repariert!");

  await A.click("[data-rp=stop]");
  await expect(A.locator(".rp-list > div")).toHaveCount(2);
  await expect(A.locator(".rp-mid")).toContainText("Meister des Schraubenziehers");
  await expect(B.locator(".career-strip")).toBeVisible();
  await A.click("[data-rp=lobby]");
  await expect(B.locator("#code-big")).toBeVisible();
  expect(errors).toEqual([]);
});

test("alone: the manual lies next to the appliance", async ({ page: p }) => {
  const errors: string[] = [];
  const engine = srv.engine(await enter(p, srv, "Nora", errors));
  await p.click("[data-act=mode][data-v=repair]");
  await p.click("[data-act=start]");
  await p.click("[data-rp=go]");
  await expect(p.locator(".module")).toHaveCount(2);
  await expect(p.locator("#rp-book .sheet")).toBeVisible();
  await expect(p.locator("#rp-book [data-rp=page]")).toHaveCount(5);
  await reachable(p, "appliance and manual");
  for (let m = 0; m < 2; m++) await operate(p, engine, m);
  await expect(p.locator(".rp-mid")).toContainText("Repariert!");
  expect(errors).toEqual([]);
});
