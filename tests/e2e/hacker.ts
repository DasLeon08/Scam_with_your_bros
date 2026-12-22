import type { Page } from "@playwright/test";
import { FEED_PAIRS, PASS_WORDS, ROBOT_TASKS } from "../../shared/src";

const quick = { timeout: 1500 };

/** One right tap in whatever minigame is open, only with what's on the screen. */
export async function hackStep(p: Page) {
  const click = (selector: string, text?: string) =>
    p.locator(selector, text ? { hasText: text } : {}).first().click(quick).catch(() => {});
  const seen = await p.evaluate(() => {
    const text = (s: string) => document.querySelector(s)?.textContent?.trim() ?? "";
    const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)].map((x) => x.textContent!.trim());
    return {
      next: text(".seq span.next"),
      animal: text("[data-act=feed][data-side=a]:not([disabled])"),
      cats: document.querySelectorAll(".catdesk .cat, .catdesk .scared").length,
      notes: all(".passnotes span"),
      ask: text(".captcha .ask b"),
      tiles: all(".tiles button:not(.ok)"),
      words: all(".hexgrid.k-password button"),
    };
  });
  if (seen.next) return click(".hexgrid button:not(.ok)", seen.next);
  if (seen.animal) {
    if (!(await p.locator("[data-act=feed][data-side=a].on").count())) await click("[data-act=feed][data-side=a]", seen.animal);
    return click("[data-act=feed][data-side=f]", FEED_PAIRS.find(([a]) => a === seen.animal)![1]);
  }
  if (seen.cats) return p.locator(".catdesk .cat, .catdesk .scared").first().click({ ...quick, force: true }).catch(() => {});
  if (seen.ask) {
    const task = ROBOT_TASKS.find((t) => t.de === seen.ask || t.en === seen.ask)!;
    return click(".tiles button:not(.ok)", seen.tiles.find((x) => task.yes.includes(x)));
  }
  if (seen.notes.length) {
    const kind = seen.notes[0].startsWith("🐾") ? "animal" : seen.notes[0].startsWith("🍴") ? "food" : "home";
    const words = [...PASS_WORDS.de[kind], ...PASS_WORDS.en[kind]];
    const high = /grösser|above/.test(seen.notes[1]);
    const word = seen.words.find((x) => words.some((w) => x.startsWith(w)) && Number(x.match(/\d/)![0]) > 5 === high && x.at(-1) === seen.notes[2].at(-1));
    return click(".hexgrid.k-password button", word);
  }
}

/** Plays until the hack is over. Returns the kind of minigame. */
export async function hackAll(p: Page): Promise<string> {
  const kind = await p.evaluate(() => (document.querySelector(".feed") ? "feed" : document.querySelector(".catdesk") ? "cats" : document.querySelector(".captcha") ? "robot" : document.querySelector(".passnotes") ? "password" : (document.querySelector(".seq")?.className.match(/k-(\w+)/)?.[1] ?? "?")));
  for (let i = 0; i < 40 && !(await p.locator(".found").count()) && (await p.locator(".desk").count()); i++) {
    await hackStep(p);
    await p.waitForTimeout(60);
  }
  return kind;
}
