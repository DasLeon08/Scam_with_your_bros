import { devices, expect, test } from "@playwright/test";
import { riddleOf } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("a cat, a line from 1890 and an offended satnav: the bar shows what counts while you type", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  engine.io.happenings = false;
  engine.io.firstCallers = ["minka", "ottokar", "navina"];
  await p.click("[data-act=start]");
  const answer = async () => {
    await expect(p.locator(".office [data-act=answer]").first()).toBeVisible({ timeout: 15_000 });
    await p.locator(".office [data-act=answer]").first().click();
    await p.locator("[data-act=scheme]").first().click();
    await expect(p.locator("#gimmick")).toBeVisible();
  };
  const next = async () => {
    engine.queue = [];
    await p.locator("[data-act=hangup]").first().click();
    await p.locator("[data-act=dismiss]").first().click();
    engine.spawnCaller();
    engine.flush();
  };
  await answer();
  await expect(p.locator("#msgs .bubble").first()).toContainText("Übersetzer");
  await p.locator("#gimmick [data-act=word]", { hasText: "Karton" }).tap();
  await expect(p.locator("#say")).toHaveValue("Karton");
  await expect(p.locator("#gimmick > b")).toHaveClass("ok");
  await reachable(p, "the bar above the input");
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why")).toContainText("Katzisch: Karton");
  await expect(p.locator("#gimmick [data-act=word]", { hasText: "Karton" })).toHaveCount(0); // counts only once
  await next();
  await answer();
  await p.fill("#say", "Werter Herr, schauen Sie ins Internet!");
  await expect(p.locator("#gimmick")).toContainText("Kennt er nicht: internet");
  await expect(p.locator("#gimmick .chip.ok")).toHaveText("Werter Herr");
  await next();
  await answer();
  const want = (await p.locator("#gimmick [data-act=word]").textContent())!;
  await p.fill("#say", "Hier ist Leon.");
  await expect(p.locator("#gimmick > b")).not.toHaveClass("ok");
  await p.fill("#say", `Hier ist Leon, ${want} vom Kaffeeautomaten.`);
  await expect(p.locator("#gimmick > b")).toHaveClass("ok");
  await p.waitForTimeout(1200);
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why")).toContainText("Richtung stimmt");
  expect(errors).toEqual([]);
});

test("the sphinx asks a riddle: a wrong guess, a hint, and the right answer gets a star", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["sphinx"] });
  await p.locator("[data-act=start]").tap();
  await p.locator(".office [data-act=answer]").first().tap();
  await p.locator("[data-act=scheme]").first().tap();
  const riddle = () => riddleOf([...engine.calls.values()][0].gimmick.want)!;
  const bar = p.locator("#gimmick");
  const first = riddle();
  await expect(p.locator("#msgs")).toContainText(first.ask.de);
  await expect(bar.locator("i")).toHaveText("☆☆☆");
  await expect(bar.locator("[data-act=word]")).toHaveCount(3);
  await reachable(p, "the riddle");
  const pick = async (word: string) => {
    await bar.locator("[data-act=word]", { hasText: word }).tap();
    await expect(bar.locator(".chip.on")).toHaveText(word); // chosen, but not whether it's right
    await p.locator("#say-btn").tap();
  };
  await pick(first.wrong.de[0]);
  await expect(p.locator("#msgs")).toContainText(first.hint.de);
  await expect(bar.locator("i")).toHaveText("☆☆☆");
  await p.waitForTimeout(1200);
  await pick(first.words.de[0]);
  await expect(bar.locator("i")).toHaveText("⭐☆☆");
  await expect(p.locator("#msgs .why").last()).toContainText("Rätsel gelöst");
  expect(riddle().id).not.toBe(first.id);
  await expect(p.locator("#msgs")).toContainText(riddle().ask.de);
  expect(errors).toEqual([]);
});

test("a fortune teller and a man who means the opposite: forbidden words and denials", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, firstCallers: ["murmel", "gerd"] });
  await p.locator("[data-act=start]").tap();
  await p.locator(".office [data-act=answer]").first().tap();
  await p.locator("[data-act=scheme]").first().tap();
  const bar = p.locator("#gimmick");
  const call = () => engine.calls.at(-1);
  await expect.poll(() => call()?.gimmick?.want ?? "").not.toBe(""); // the tap has arrived
  const [word] = call().gimmick.want.split("|");
  await expect(p.locator("#msgs")).toContainText(`«${word}»`);
  await p.fill("#say", `Guten Tag, ${word} von Bros Inc.`);
  await expect(bar.locator(".chip.caught")).toHaveText(word);
  await reachable(p, "the forbidden words");
  await bar.locator(".chip.caught").tap(); // say it differently
  await expect(p.locator("#say")).toHaveValue("Guten Tag, Dingsbums von Bros Inc.");
  await expect(bar.locator(".chip.caught")).toHaveCount(0);
  await expect(bar.locator("> b")).toHaveClass(/ok/);
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why").first()).toContainText("nicht vorhergesehen");
  await p.locator("[data-act=hangup]").first().tap();
  await p.locator("[data-act=dismiss]").first().tap();
  engine.queue = [];
  engine.spawnCaller();
  engine.flush();
  await p.locator(".office [data-act=answer]").first().tap();
  await p.locator("[data-act=scheme]").first().tap();
  await p.fill("#say", "Hier ist Leon von Bros Inc.");
  await expect(bar.locator("> b")).not.toHaveClass(/ok/);
  await p.fill("#say", "Hier ist Leon von Bros Inc. und auf keinen Fall jemand anders.");
  await expect(bar.locator("> b")).toHaveClass(/ok/);
  await p.waitForTimeout(1200);
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why").last()).toContainText("schön verneint");
  await expect(p.locator("#msgs .bubble").last()).toContainText("Umgekehrt heisst das", { timeout: 10_000 });
  expect(errors).toEqual([]);
});
