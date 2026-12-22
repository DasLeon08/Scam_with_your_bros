import { expect, type Page } from "@playwright/test";

/** Every button and field can be reached with a thumb: inside the screen, not covered, big enough. */
export async function reachable(p: Page, where: string) {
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
