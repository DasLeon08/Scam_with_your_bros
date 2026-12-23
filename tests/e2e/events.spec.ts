/** Events you can join in, on a computer and a phone. A server of its own, so that the test decides what happens. */
import { devices, expect, test, type Page } from "@playwright/test";
import { CLIENT } from "../../playwright.config";
import { configFromEnv } from "../../server/src/config";
import type { GameEngine } from "../../server/src/engine";
import { startServer } from "../../server/src/main";

let srv: ReturnType<typeof startServer>;
let url = "";
test.beforeAll(async () => {
  srv = startServer({ ...configFromEnv({ NO_DOTENV: "1", SEASON: "none", THINK_MS: "50" }), port: 0, host: "127.0.0.1", env: {} });
  await new Promise((r) => srv.http.once("listening", r));
  url = `${CLIENT}/?server=${encodeURIComponent(`http://127.0.0.1:${(srv.http.address() as { port: number }).port}`)}`;
});
test.afterAll(() => srv.stop());

test("banknotes, a thieving pigeon and a birthday", async ({ browser }) => {
  const errors: string[] = [];
  const open = async (name: string, phone = false): Promise<Page> => {
    const { defaultBrowserType: _d, ...pixel } = devices["Pixel 7"];
    const ctx = await browser.newContext(phone ? { ...pixel, locale: "de-CH" } : {});
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  const A = await open("Leon");
  await A.click("[data-act=create]");
  const code = (await A.locator("#code-big").textContent())!.trim();
  const B = await open("Mia", true);
  await B.fill("#code", code);
  await B.locator("#join-btn").tap();
  await expect(A.locator("#count")).toHaveText("2 / 8");
  const engine = (srv.rooms.get(code) as unknown as { engine: GameEngine }).engine;
  await A.click("[data-act=start]");
  await A.locator(".office [data-act=answer]").first().click();
  await A.locator("[data-act=scheme]").first().click();
  const bucks = async () => Number((await A.locator(".quota .bar span").textContent())!.split("/")[0]);

  // money falls over both screens; whoever taps a note has it, and it's gone for the other one
  engine.trigger("money");
  await expect(A.locator(".banknote")).toHaveCount(14);
  await expect(B.locator(".banknote")).toHaveCount(14);
  const note = B.locator(".banknote[data-join='2']");
  await expect.poll(async () => ((await note.boundingBox())?.y ?? -99) > 40).toBe(true);
  const box = (await note.boundingBox())!;
  await B.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2 + 4);
  await expect(A.locator(".banknote[data-join='2']")).toHaveClass(/gone/);
  await expect.poll(bucks).toBe(10);
  engine.trigger("lift");
  await expect(A.locator(".banknote")).toHaveCount(0);
  await expect(A.locator(".happening")).toContainText("Aufzug");

  // the pigeon has the receiver: nobody can say anything until she gives up
  engine.trigger("pigeon");
  await expect(A.locator("#say-btn")).toBeDisabled();
  await expect(A.locator("#say")).toHaveAttribute("placeholder", /Gudrun/);
  for (let i = 0; i < 12 && (await B.locator(".thief:not(.gone)").count()); i++) {
    const at = await B.locator(".thief").boundingBox();
    if (at) await B.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
    await B.waitForTimeout(260); // she hops away
  }
  await expect(A.locator("#say-btn")).toBeEnabled();
  await expect(A.locator("#msgs")).toContainText("Gudrun gibt den Hörer zurück");

  // a birthday: with the button, and in the chat
  engine.trigger("cake");
  const before = await bucks();
  await B.locator(".wish").tap({ force: true }); // it bobs up and down
  await expect(B.locator(".wish")).toHaveClass(/gone/);
  await A.fill("#tc-in", "Alles Gute zum Geburtstag, Chef!");
  await A.press("#tc-in", "Enter");
  await expect.poll(bucks).toBe(before + 80);
  await expect(A.locator(".happening .more")).toContainText("Mia, Leon");

  // everybody talks backwards
  engine.trigger("backwards");
  await A.locator(".sugg .chip.say").first().click();
  await A.press("#say", "Enter");
  await expect(A.locator(".msg.me")).toContainText("trotzdem verstanden");
  expect(errors).toEqual([]);
});
