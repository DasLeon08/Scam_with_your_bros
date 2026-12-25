// Takes the Toki cover and screenshots from the running game (needs the server and client running).
// Usage: node scripts/screenshots.mjs [clientUrl] [serverUrl]
// Server with SEASON=none (so the pictures fit all year) and FINALE=ulf (the giant looks best).
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const CLIENT = process.argv[2] ?? "http://127.0.0.1:5173";
const SERVER = process.argv[3] ?? "http://127.0.0.1:8787";
const OUT = new URL("../client/public/", import.meta.url).pathname;
mkdirSync(OUT + "shots", { recursive: true });
const url = `${CLIENT}/?server=${encodeURIComponent(SERVER)}`;

const browser = await chromium.launch();
const open = async (name, color, hat = "none") => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: "de-CH" });
  await ctx.clock.install({ time: new Date("2026-06-01T10:00:00") }); // no snow on the title screen
  const p = await ctx.newPage();
  await p.goto(url);
  await p.evaluate(([n, c, h, hat]) => {
    localStorage.setItem("bros.profile", JSON.stringify({ name: n, color: c, hair: h }));
    localStorage.setItem("bros.tutorial.done", "1");
    localStorage.setItem("bros.career", JSON.stringify({ xp: { none: 120, party: 300, chef: 1100, wizard: 1500 }[hat], hat }));
  }, [name, ...color, hat]);
  await p.reload();
  return p;
};
const shot = (p, file) => p.screenshot({ path: OUT + file });

const A = await open("Leon", ["#ffc63b", "cap"]);
await A.waitForTimeout(400);
await shot(A, "cover.png");
const others = [];
for (const [n, c, hat] of [["Mia", ["#ff5d8f", "afro:3:2:1"], "party"], ["Jonas", ["#7cc8ff", "glasses"], "wizard"], ["Sam", ["#9b7bff", "curls:1:4:0"], "chef"]]) others.push(await open(n, c, hat));
const [B] = others;
const crew = [A, ...others];
A.on("dialog", (d) => d.accept());
const say = async (p, text) => {
  await p.locator("#say-btn:not([disabled])").waitFor();
  await p.fill("#say", `${await p.locator("#say").inputValue()} ${text}`.trim());
  await p.press("#say", "Enter");
  await p.waitForTimeout(1700);
};

await A.click("[data-act=create]");
await A.locator("#code-big").waitFor();
const code = (await A.locator("#code-big").textContent()).trim();
for (const p of others) {
  await p.fill("#code", code);
  await p.click("button[type=submit]");
  await p.locator("#code-big").waitFor();
}

// 2: locked in the office at night, everybody in another room
await A.click("[data-act=mode][data-v=escape]");
await A.click("[data-act=start]");
await A.locator("[data-esc]").first().waitFor();
await A.waitForTimeout(11_000); // the introduction
for (const [p, tab] of [[B, 1], [others[1], 2]]) await p.locator(".es-tabs button").nth(tab).click({ timeout: 2000 }).catch(() => {});
for (let i = 0; i < 6; i++) await A.locator("[data-esc]").nth(i).click({ timeout: 1000 }).catch(() => {});
await A.waitForTimeout(3600);
await shot(A, "shots/2.png");
await A.click("[data-es=stop]");
await A.click("[data-es=lobby]");
await A.click("[data-act=mode][data-v=shift]");

// 1: Leon takes Gustav (or whoever rings first), Mia hacks the desktop, the others listen
await A.click("[data-act=start]");
await A.locator(".office [data-act=answer]").first().click();
await A.click("[data-act=scheme][data-v=toaster]");
await B.locator(".office [data-act=hack]").first().click();
await say(A, "Guten Tag, hier ist Leon von Bros Inc., Abteilung Toasterheilkunde.");
await say(A, "Ihr Toaster hat leider einen Virus, er hustet schon Krümel.");
await A.waitForTimeout(3600); // let the toasts fade
await shot(A, "shots/1.png");

/** The boss's review is over: whatever comes in the evening, until the next shift (or the finale) begins. */
async function throughTheEvening(picture) {
  await A.click("[data-act=nextday]");
  for (let i = 0; i < 90; i++) {
    if (await A.locator(".office, .finale, .mood-card").count()) return;
    if (picture && (await A.locator("[data-ev='0']").count())) {
      await A.waitForTimeout(900);
      await shot(A, picture);
      picture = "";
    }
    for (const p of crew) await p.locator(".sheet, [data-ev='0']").first().click({ timeout: 300 }).catch(() => {});
    await A.locator("[data-ev=go]").click({ timeout: 300 }).catch(() => {});
    await A.waitForTimeout(500);
  }
}
// 3: an evening with a decision after the second day; then on to the finale
for (let day = 1; day <= 5; day++) {
  await A.click("[data-act=endday]");
  await A.locator("[data-act=nextday]").first().waitFor();
  await throughTheEvening(day === 2 ? "shots/3.png" : "");
}

// 4: one sentence from everybody, then it's Leon's turn again
for (let i = 0; i < 4; i++) {
  await crew[i].locator("#say-btn:not([disabled])").waitFor();
  await crew[i].locator(".sugg .chip.say").nth(i === 1 ? 1 : 0).click();
  await crew[i].press("#say", "Enter");
}
await A.locator("#say-btn:not([disabled])").waitFor();
await A.waitForTimeout(3600);
await shot(A, "shots/4.png");
await browser.close();
console.log("cover + 4 screenshots written to client/public");
