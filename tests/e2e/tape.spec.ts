import { devices, expect, test } from "@playwright/test";
import { enter, ownServer, type OwnServer } from "./own";
import { reachable } from "./reachable";

let srv: OwnServer;
test.beforeAll(async () => void (srv = await ownServer()));
test.afterAll(() => srv.stop());

test("the answering machine: throw the swindler away, call the coughing breakfast back", async ({ browser }) => {
  const errors: string[] = [];
  const { defaultBrowserType: _d, ...iphone } = devices["iPhone SE"];
  const p = await (await browser.newContext({ ...iphone, locale: "de-CH" })).newPage();
  const engine = srv.engine(await enter(p, srv, "Leon", errors));
  Object.assign(engine.io, { happenings: false, evenings: false, tape: true, firstCallers: ["gustav", "gustav"] });
  await p.click("[data-act=start]");
  await expect(p.locator(".clock")).toContainText("Tag 1");
  await expect(p.locator(".tape")).toHaveCount(0);
  engine.endDay();
  engine.flush();
  await p.click("[data-act=nextday]");
  await expect(p.locator(".tape")).toContainText("3 Nachrichten von gestern Nacht");
  const message = { avatar: "", emoji: "", personaId: "", want: "", time: 130 };
  engine.tape = [
    { ...message, id: "a", kind: "trap", emoji: "👑", name: "Graf Goldregen", text: "Ein kurzer Rückruf, und Sie bekommen eine Truhe." },
    { ...message, id: "b", kind: "need", personaId: "lotte", avatar: "lotte", name: "Oma Lotte Löffel", text: "Mein Frühstück hat heute zurückgehustet.", want: "toaster" },
  ];
  engine.paulOffer = [];
  engine.touch();
  await expect(p.locator(".tape")).toContainText("2 Nachrichten");
  await reachable(p, "the machine");
  await p.locator(".tape [data-act=tape]").click();
  await expect(p.locator(".tp-text")).toContainText("Truhe");
  await reachable(p, "a message");
  await p.locator("[data-act=tapedel]").click();
  await expect(p.locator("#toasts")).toContainText("Durchschaut! +15 BB");
  await p.locator(".tape [data-act=tape]").click();
  await expect(p.locator(".tp-text")).toContainText("zurückgehustet");
  await p.locator("[data-act=tapecall]").click();
  await p.locator("[data-act=scheme][data-v=toaster]").click();
  await expect(p.locator("#msgs")).toContainText("Genau darum ging es auf dem Band! (+12)");
  expect(engine.tape).toEqual([]);
  expect(errors).toEqual([]);
});
