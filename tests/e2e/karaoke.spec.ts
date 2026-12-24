import { devices, expect, test, type Page } from "@playwright/test";
import { songOf, songSeconds, syllables } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("hold music karaoke: two Bros, their own lines, a chorus, and an encore", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const A = await (await browser.newContext()).newPage();
  const B = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const code = await enter(A, srv, "Leon", errors);
  await enter(B, srv, "Mia", errors, code);
  const engine = srv.engine(code);
  await A.click("[data-act=mode][data-v=sing]");
  await reachable(A, "the lobby with eight modes");
  await A.click("[data-act=start]");
  await expect(B.locator(".sg-songs")).toContainText("Toaster-Blues");
  await expect(B.locator("[data-sg=song]").first()).toBeDisabled(); // the host picks
  await reachable(A, "the songbook");
  await A.click("[data-sg=song][data-v=hold]");
  await expect(A.locator("#sg-top h2")).toContainText("Bitte bleiben Sie noch dran");
  const song = songOf("hold")!;
  const notes = syllables(song);
  const parts: string[] = engine.sing.view().parts;
  const pages: [Page, string][] = [[A, engine.order[0]], [B, engine.order[1]]];
  // straight to the chorus (line 5) two seconds from now
  const chorus = notes.find((s) => song.lines[s.line].all)!;
  engine.sing.stage = "sing";
  engine.sing.startAt = Date.now() - (chorus.at - 2.5) * 1000;
  engine.touch();
  engine.flush();
  await expect(B.locator(".sg-note.all").first()).toBeVisible();
  await expect(B.locator("#sg-lyrics")).toContainText("ALLE");
  const start = engine.sing.startAt;
  for (const s of notes.filter((x) => song.lines[x.line].all && x.line < 6)) {
    await A.waitForTimeout(Math.max(0, start + s.at * 1000 - Date.now() - 25));
    await Promise.all(pages.map(([p], n) => (n ? p.locator(`[data-lane="${s.lane}"]`).dispatchEvent("pointerdown") : p.keyboard.press(["1", "2", "3"][s.lane]))));
  }
  for (const [, id] of pages) {
    const [, okay, perfect] = engine.sing.hits[id];
    expect(okay + perfect).toBeGreaterThanOrEqual(10); // of 14, on a busy machine
  }
  await expect(A.locator("#sg-lyrics .q2, #sg-lyrics .q1").first()).toBeVisible();
  expect(parts.filter(Boolean).length).toBeGreaterThan(0);
  engine.sing.startAt = Date.now() - (songSeconds(song) + 3) * 1000;
  for (const [p] of pages) await expect(p.locator(".fl-card.end")).toContainText(/Bitte bleiben Sie noch dran · \d+ %/, { timeout: 10_000 });
  await expect(A.locator(".sg-rows")).toContainText("Mia");
  await reachable(A, "the applause");
  await reachable(B, "the applause on the phone");
  await A.click("[data-sg=song][data-v=quota]");
  await expect(B.locator("#sg-top h2")).toContainText("Quote!");
  await A.click("[data-sg=stop]");
  await A.click("[data-sg=lobby]");
  await expect(B.locator("#code-big")).toHaveText(code);
  expect(errors).toEqual([]);
});
