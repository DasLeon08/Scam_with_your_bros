import { devices, expect, test } from "@playwright/test";
import { STATIONS, TRAIN, trainAt } from "../../shared/src";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the night train: a tunnel swallows words, a short sentence fits, and at the station they like something else", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone 13"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, firstCallers: ["lotte"] });
  engine.branch = "train";
  await p.click("[data-act=start]");
  await expect(p.locator(".office .place.train")).toContainText("Unterwegs");
  await p.locator(".office [data-act=answer]").first().click();
  await p.locator("[data-act=scheme]").first().click();
  /** The train jumps to the beginning of this part. */
  const ride = async (part: string) => {
    while (trainAt(engine.io.now() - engine.train.startedAt).part !== part) engine.train.startedAt -= 500;
    engine.touch();
    engine.flush();
    await expect.poll(() => engine.train.part).toBe(part); // the server has noticed, too
  };
  await ride("tunnel");
  await expect(p.locator(".railline")).toContainText("TUNNEL!");
  await p.fill("#say", "Guten Tag, hier ist Leon von Bros Inc. mit einem Problem");
  await expect(p.locator("#tunnel")).toContainText(`11/${TRAIN.words}`);
  await expect(p.locator("#tunnel .bad")).toBeVisible();
  await reachable(p, "the tunnel on the phone");
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .msg.me .bubble").last()).toContainText("…");
  await expect(p.locator("#msgs .why").last()).toContainText("im Tunnel verschluckt");
  await p.waitForTimeout(1300);
  await p.fill("#say", "Ihr Toaster hat Fieber!");
  await expect(p.locator("#tunnel .good")).toBeVisible();
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why").last()).toContainText("passt durch den Tunnel");
  await ride("stop");
  const s = STATIONS.find((x) => x.id === engine.region().id)!;
  await expect(p.locator(".railline")).toContainText(s.taste.de);
  await p.waitForTimeout(1300);
  await p.fill("#say", s.example.de);
  await p.press("#say", "Enter");
  await expect(p.locator("#msgs .why").last()).toContainText("mag das");
  expect(errors).toEqual([]);
});
