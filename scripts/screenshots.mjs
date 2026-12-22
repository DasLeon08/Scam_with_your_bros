// Takes the Toki cover and screenshots from the running game (needs the server and client running).
// Usage: node scripts/screenshots.mjs [clientUrl] [serverUrl]   (server with SEASON=none, so the pictures fit all year)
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
for (const [n, c, hat] of [["Mia", ["#ff5d8f", "bun"], "party"], ["Jonas", ["#7cc8ff", "glasses"], "wizard"], ["Sam", ["#9b7bff", "none"], "chef"]]) others.push(await open(n, c, hat));
const [B, C, D] = others;
const crew = [A, ...others];
A.on("dialog", (d) => d.accept());
/** One question of role swap for the first picture, then back to the lobby. */
async function roleSwap() {
  await A.click("[data-act=mode][data-v=swap]");
  await A.click("[data-act=start]");
  await A.locator(".sw-cards button").first().click();
  const lines = ["Bleiben Sie ganz ruhig. Ich bin Arzt. Für Haushaltsgeräte.", "Ihre Oma schickt mich, und sie hat Kuchen dabei.", "Ich bin überhaupt nicht verdächtig, ich klinge nur so."];
  for (const [i, p] of others.entries()) {
    await p.fill("#sw-in", lines[i]);
    await p.press("#sw-in", "Enter");
  }
  for (const text of [lines[0], lines[2]]) await A.locator("button.sw-answer", { hasText: text }).click();
  await A.click("[data-sw=judged]");
  await B.locator(".sw-answer.gold").waitFor();
  await B.waitForTimeout(400);
  await shot(B, "shots/1.png");
  await A.click("[data-sw=stop]");
  await A.click("[data-sw=lobby]");
  await A.click("[data-act=mode][data-v=shift]");
}
/** A room with a mole; Leon and Mia are busy in the pictures, so it has to be Jonas or Sam. */
let mole;
for (let i = 0; i < 9 && !mole; i++) {
  await A.click("[data-act=create]");
  await A.locator("#code-big").waitFor();
  const code = (await A.locator("#code-big").textContent()).trim();
  for (const p of others) {
    await p.fill("#code", code);
    await p.click("button[type=submit]");
    await p.locator("#code-big").waitFor();
  }
  if (!i) {
    await B.fill("#tc-in", "Ich hol schon mal Kaffee ☕");
    await B.press("#tc-in", "Enter");
  }
  if (!i) await roleSwap();
  await A.click("[data-act=mole]");
  await A.click("[data-act=start]");
  for (const p of crew) await p.locator(".modal.secret .btn").click();
  for (const p of [C, D]) if (await p.locator(".mole-desk").count()) mole = p;
  if (!mole) for (const p of crew) await p.click("[data-act=leave]");
}
// Leon takes Gustav (or whoever rings first)
await A.locator(".office [data-act=answer]").first().click();
await A.click("[data-act=scheme][data-v=toaster]");
await B.locator(".office [data-act=hack]").first().click();
const say = async (text) => {
  await A.locator("#say-btn:not([disabled])").waitFor();
  await A.fill("#say", `${await A.locator("#say").inputValue()} ${text}`.trim());
  await A.press("#say", "Enter");
  await A.waitForTimeout(1700);
};
await say("Guten Tag, hier ist Leon von Bros Inc., Abteilung Toasterheilkunde.");
// Mia solves the minigame halfway for the hack screenshot, then finishes it
const tapNext = async () => {
  const code = (await B.locator(".seq span.next").textContent({ timeout: 2000 }).catch(() => ""))?.trim();
  if (code) await B.locator(".hexgrid button:not([disabled])", { hasText: new RegExp(`^${code}$`) }).click({ timeout: 2000 }).catch(() => {});
  await B.waitForTimeout(150);
};
while (Number((await B.locator(".win .wt span").last().textContent()).split("/")[0]) < 3) await tapNext();
while (!(await B.locator(".found").count())) await tapNext();
await B.waitForTimeout(300);
await say("Ihr Toaster hat leider einen Virus, er hustet schon Krümel.");
await A.locator(".sugg .chip.hot").first().click();
await say("");
await A.waitForTimeout(3600); // let the toast fade
await shot(A, "shots/2.png");

// the mole strikes, then the team argues
await mole.locator("[data-act=sabotage][data-v=pipes]:not([disabled])").click({ timeout: 30_000 });
await A.locator(".msg.sysm", { hasText: "Panflöte" }).waitFor({ timeout: 8000 });
const vote = async (target) => {
  for (const p of crew) await p.locator("[data-act=accuse]", { hasText: target ?? "Keine Ahnung" }).first().click().catch(() => {});
  for (const p of crew) await p.locator(".modal.reveal .btn").click();
};
await A.click("[data-act=endday]");
await A.locator(".vcard").first().waitFor();
for (const [p, text] of [[C, "Ich war nur kurz beim Drucker!"], [B, "Beim Drucker? Wir haben gar keinen 🧐"]]) {
  await p.fill("#tc-in", text);
  await p.press("#tc-in", "Enter");
  await p.waitForTimeout(200);
}
await A.locator(".vcard", { hasText: "Jonas" }).click();
await A.waitForTimeout(500);
await shot(A, "shots/3.png");
await vote();
// fast-forward to the finale: the host ends the shifts
for (let day = 2; day <= 5; day++) {
  await A.click("[data-act=nextday]");
  for (const p of crew) await p.locator(".modal.secret .btn").click();
  await A.click("[data-act=endday]");
  await A.locator(".vcard").first().waitFor();
  await vote();
}
await A.click("[data-act=nextday]");
// one sentence from everybody (what his mood wants to hear), then it's Leon's turn again
const wants = { streng: /Studie|Prozent|geprüft/, gelangweilt: /Haha|Witz|Gratis|weisst|wissen Sie, was/, geruehrt: /Früher|verstehe|Opa|damals/ };
for (let i = 0; i < 4; i++) {
  await crew[i].locator("#say-btn:not([disabled])").waitFor();
  const mood = /m-(\w+)/.exec(await crew[i].locator(".mood-card").getAttribute("class"))[1];
  const fits = crew[i].locator(".sugg .chip.say", { hasText: wants[mood] });
  await (i > 1 && (await fits.count()) ? fits : crew[i].locator(".sugg .chip.say")).first().click();
  await crew[i].press("#say", "Enter");
}
await A.locator("#say-btn:not([disabled])").waitFor();
await A.waitForTimeout(3600);
await shot(A, "shots/4.png");
await browser.close();
console.log("cover + 4 screenshots written to client/public");
