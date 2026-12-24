/** A game server for one test, whose engine the test can reach into, and a browser page that has just opened a room. */
import type { Page } from "@playwright/test";
import { CLIENT } from "../../playwright.config";
import { configFromEnv } from "../../server/src/config";
import { startServer } from "../../server/src/main";

export async function ownServer(env: Record<string, string> = {}) {
  const srv = startServer({ ...configFromEnv({ NO_DOTENV: "1", SEASON: "none", THINK_MS: "50", STATS: "none", ...env }), port: 0, host: "127.0.0.1", env: {} });
  await new Promise((r) => srv.http.once("listening", r));
  const url = `${CLIENT}/?server=${encodeURIComponent(`http://127.0.0.1:${(srv.http.address() as { port: number }).port}`)}`;
  return {
    url,
    stop: () => srv.stop(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    engine: (code: string) => (srv.rooms.get(code) as any).engine,
  };
}
export type OwnServer = Awaited<ReturnType<typeof ownServer>>;

/** Opens the game, skips the first question, and creates a room (or joins one). Returns the code. */
export async function enter(p: Page, srv: OwnServer, name: string, errors: string[], code = ""): Promise<string> {
  await p.addInitScript(() => localStorage.setItem("bros.tutorial.done", "1"));
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => void d.accept());
  await p.goto(srv.url);
  await p.fill("#name", name);
  if (code) {
    await p.fill("#code", code);
    await p.click("#join-btn");
  } else await p.click("[data-act=create]");
  return (await p.locator("#code-big").textContent())!.trim();
}

/** After the first and the third day of a week: everybody tears off the same calendar sheet, and the next day begins. */
export async function tearOff(...pages: Page[]) {
  for (const p of pages) await p.locator(".sheet").first().click();
}
