import { devices, expect, test, type Page } from "@playwright/test";
import { CLIENT, SERVER } from "../../playwright.config";

const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

/** Every button and field can be reached with a thumb: inside the screen, not covered, big enough. */
async function reachable(p: Page, where: string) {
  const bad = await p.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("#stage button, #stage input")) {
      if (!el.offsetParent) continue;
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      const name = (el.textContent || el.id || el.className).trim().slice(0, 30);
      if (r.left < -1 || r.right > document.documentElement.clientWidth + 1) out.push(`${name}: outside`);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!hit || !(el.contains(hit) || hit.contains(el))) out.push(`${name}: covered`);
      if (r.height < 26) out.push(`${name}: too small`);
    }
    return out;
  });
  expect(bad, where).toEqual([]);
}

test("on the phone, held upright: a call from start to answer, with the tabs", async ({ browser }) => {
  const errors: string[] = [];
  const open = async (name: string, device: keyof typeof devices) => {
    const { defaultBrowserType: _d, ...phone } = devices[device];
    const ctx = await browser.newContext({ ...phone, locale: "de-CH" });
    await ctx.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => void d.accept());
    await p.goto(url);
    await p.fill("#name", name);
    return p;
  };
  const A = await open("Leon", "iPhone 13");
  const B = await open("Mia", "Pixel 7");
  await expect(A.locator("body")).toHaveClass(/phone/);
  await reachable(A, "title");
  await A.locator("[data-act=create]").tap();
  const code = (await A.locator("#code-big").textContent())!.trim();
  await B.fill("#code", code);
  await B.locator("#join-btn").tap();
  await expect(A.locator("#count")).toHaveText("2 / 8");
  await reachable(A, "lobby");
  await A.locator("[data-act=start]").tap();

  // pick up, choose a scheme, tap a suggestion (no keyboard pops up), send
  await reachable(A, "office");
  await A.locator(".office [data-act=answer]").first().tap();
  await reachable(A, "schemes");
  await A.locator("[data-act=scheme][data-v=toaster]").tap();
  await A.locator(".sugg .chip.say").first().tap();
  expect(await A.evaluate(() => document.activeElement?.id)).not.toBe("say");
  await A.locator("#say-btn").tap();
  await expect(A.locator(".msg.me")).toContainText("Leon");
  await expect(A.locator(".ph-trust")).toBeVisible();
  await reachable(A, "call");

  // the chat is on its own tab; a new message shows up as a badge
  await A.locator("[data-act=ptab][data-v=chat]").tap();
  await expect(A.locator("#msgs")).toBeHidden();
  await A.fill("#tc-in", "Hallo vom Sofa!");
  await A.press("#tc-in", "Enter");
  await expect(B.locator("[data-act=ptab][data-v=chat] i")).toHaveText("1");
  await B.locator("[data-act=ptab][data-v=chat]").tap();
  await expect(B.locator("#tc-msgs")).toContainText("Hallo vom Sofa!");
  await expect(B.locator("[data-act=ptab][data-v=chat] i")).toHaveCount(0);

  // hacking brings its tab to the front
  await B.locator("[data-act=ptab][data-v=main]").tap();
  await B.locator(".office [data-act=hack]").first().tap();
  await B.locator(".hexgrid button").first().waitFor();
  await reachable(B, "hack");

  // sideways the whole stage is shown; upright again the phone layout
  const size = B.viewportSize()!;
  await B.setViewportSize({ width: size.height, height: size.width });
  await expect(B.locator("body")).not.toHaveClass(/phone/);
  await B.setViewportSize(size);
  await expect(B.locator("body")).toHaveClass(/phone/);

  await A.locator("[data-act=endday]").tap();
  await expect(B.locator("#report")).toBeVisible();
  await reachable(A, "review");
  await A.locator("[data-act=toshop]").tap();
  await expect(A.locator(".wallet")).toBeVisible();
  await reachable(A, "shop");
  expect(errors).toEqual([]);
});
