import type { Page } from "@playwright/test";
import { COOKIE_WINDOWS, FEED_PAIRS, PASS_WORDS, ROBOT_TASKS } from "../../shared/src";

const quick = { timeout: 1500 };

/** One right tap in whatever minigame is open, only with what's on the screen. */
export async function hackStep(p: Page) {
  const click = (selector: string, text?: string) =>
    p.locator(selector, text ? { hasText: text } : {}).first().click(quick).catch(() => {});
  // Gudrun has stolen the receivers and may sit right on the tile: shoo her first
  if (await p.locator(".thief:not(.gone)").count()) return p.locator(".thief").first().click({ ...quick, force: true }).catch(() => {});
  const seen = await p.evaluate(() => {
    const text = (s: string) => document.querySelector(s)?.textContent?.trim() ?? "";
    const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)].map((x) => x.textContent!.trim());
    // follow the cable of the yellow device with your eyes: where does the line that starts there end?
    const asked = [...document.querySelectorAll(".cables .crow span")].findIndex((x) => x.classList.contains("ask"));
    const line = document.querySelectorAll(".cables path:not(.under)")[asked]?.getAttribute("d") ?? "";
    const end = Number(line.trim().split(/[ ,]+/).at(-2));
    return {
      cookie: text(".cwin p"),
      plug: asked < 0 ? -1 : Math.round((end * 5) / 100 - 0.5),
      loading: !!document.querySelector(".loading"),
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
  if (seen.cookie) {
    const x = COOKIE_WINDOWS.find((w) => w.ask.de === seen.cookie || w.ask.en === seen.cookie)!;
    return click(".cbtns button", x.ask.de === seen.cookie ? x.no.de : x.no.en);
  }
  if (seen.plug >= 0) return p.locator(".cables .crow button").nth(seen.plug).click(quick).catch(() => {});
  if (seen.loading)
    // waits until the red pointer is well inside the green field, then pushes
    return p.evaluate(
      () =>
        new Promise<void>((done) => {
          const look = () => {
            const pin = document.querySelector("#ld-pin")?.getBoundingClientRect();
            const zone = document.querySelector(".ld-zone")?.getBoundingClientRect();
            const push = document.querySelector<HTMLButtonElement>("[data-act=push]:not([disabled])");
            if (!pin || !zone || !push) return done();
            const x = pin.left + pin.width / 2;
            if (x > zone.left + 8 && x < zone.right - 8) {
              push.click();
              return void setTimeout(done, 150);
            }
            requestAnimationFrame(look);
          };
          look();
        }),
    );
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
  const kind = await p.evaluate(() => (document.querySelector(".cwin") ? "cookies" : document.querySelector(".cables") ? "cables" : document.querySelector(".loading") ? "loading" : document.querySelector(".feed") ? "feed" : document.querySelector(".catdesk") ? "cats" : document.querySelector(".captcha") ? "robot" : document.querySelector(".passnotes") ? "password" : (document.querySelector(".seq")?.className.match(/k-(\w+)/)?.[1] ?? "?")));
  for (let i = 0; i < 70 && !(await p.locator(".found").count()) && (await p.locator(".desk").count()); i++) {
    await hackStep(p);
    await p.waitForTimeout(60);
  }
  return kind;
}
