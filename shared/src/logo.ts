/** The company logo: 16 × 16 pixels that everybody paints together. One character per pixel, "." is empty. */
import type { Lang } from "./lang";

export const LOGO = { size: 16, cells: 256, /** Pixels per message. */ most: 256 };
export const NO_LOGO = ".".repeat(LOGO.cells);
/** The paint box; the position is the character in the picture (hexadecimal, 0 = "."). */
export const PAINTS = ["", "#1b1530", "#ffffff", "#ff4d5e", "#ff8a3b", "#ffc63b", "#5be3b0", "#1f8a70", "#4aa8ff", "#8a77ff", "#ff5d8f", "#8a5a3c", "#ffc9a3", "#9aa3b8"];
const SIGNS = ".123456789abcd";

export const cleanLogo = (raw: unknown): string =>
  typeof raw === "string" && raw.length === LOGO.cells && /^[.1-9a-d]+$/.test(raw) ? raw : NO_LOGO;
export const paintAt = (logo: string, i: number) => Math.max(0, SIGNS.indexOf(logo[i]));
/** Pixels travel as one number each: place × 16 + paint. */
export const pixel = (i: number, paint: number) => i * 16 + paint;
export function paintLogo(logo: string, px: unknown): string {
  if (!Array.isArray(px)) return logo;
  const out = [...logo];
  for (const n of px.slice(0, LOGO.most)) {
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0) continue;
    const i = n >> 4;
    const c = n & 15;
    if (i < LOGO.cells && c < SIGNS.length) out[i] = SIGNS[c];
  }
  return out.join("");
}
/** All neighbours of the same colour (for the paint bucket). */
export function fillLogo(logo: string, start: number): number[] {
  const seen = new Set([start]);
  const todo = [start];
  while (todo.length) {
    const i = todo.pop()!;
    const x = i % LOGO.size;
    for (const n of [i - LOGO.size, i + LOGO.size, x > 0 ? i - 1 : -1, x < LOGO.size - 1 ? i + 1 : -1])
      if (n >= 0 && n < LOGO.cells && !seen.has(n) && logo[n] === logo[start]) { seen.add(n); todo.push(n); }
  }
  return [...seen];
}
type T = Record<Lang, string>;
const m = (id: string, de: string, en: string, ...rows: string[]): { id: string; name: T; art: string } => ({ id, name: { de, en }, art: rows.join("") });
/** For everybody who can't draw. */
export const LOGOS = [
  m("toaster", "Der Toaster", "The toaster",
    "................", "...bbb....bbb...", "..b55cb..b55cb..", "..b5ccb..b5ccb..", ".11cccc11cccc11.", ".1dddddddddddd1.", "1d222222222222d1", "1d2dddddddddd2d1", "1dd11dddddd11dd1", "1dd11dddddd11dd1", "1dadddd11ddddad1", "1ddddd1331ddddd1", "1dddddd11dddddd1", ".1dddddddddddd1.", ".11111111111111.", "..11........11.."),
  m("duck", "Die Ente", "The duck",
    "................", ".......11111....", "......1555551...", ".....155555551..", ".....155515551..", "....4455555551..", "...444455555551.", "....445555555...", ".1....15555551..", "1511.115555551..", "15551555555551..", "155555544455551.", ".15555554455551.", ".1555555555551..", "..11555555511...", "....1111111....."),
  m("cactus", "Kurt der Kaktus", "Curt the cactus",
    "......1aa1......", ".....1aaaa1.....", "......1661......", ".11..166661..11.", "1661.162661.1661", "1661.166661.1261", "1661116626111661", "1266616666166661", ".16666626666661.", "..111166661111..", ".....162661.....", "...1111111111...", "...1444444441...", "....14444441....", "....14444441....", ".....111111....."),
  m("crown", "Die Krone", "The crown",
    "................", ".......11.......", "......1331......", ".11....11....11.", "1881..1551..1aa1", ".11...1551...11.", ".151.155551.151.", ".15511555511551.", ".15555555555551.", ".15555555555551.", ".15553558553551.", ".15555555555551.", ".11111111111111.", ".14444444444441.", ".11111111111111.", "................"),
  m("bruno", "Brunos Schnurrbart", "Bruno's moustache",
    "................", "....11111111....", "..111111111111..", "..11cccccccc11..", "..1cccccccccc1..", ".1c111cccc111c1.", ".1cc11cccc11cc1.", ".1cc21cccc12cc1.", ".1cccccbbccccc1.", ".1ccc111111ccc1.", ".1c1111111111c1.", ".1c111c33c111c1.", "..1cccccccccc1..", "...1cccccccc1...", "....11111111....", "................"),
  m("phone", "Das Herz-Telefon", "The heart phone",
    "................", "..111......111..", ".1aaa1....1aaa1.", "1aaaaa1111aaaaa1", "1aa2aaaaaaaaaaa1", "1a2aaaaaaaaaaaa1", "1aaaaaaaaaaaaaa1", "1aaaaa1111aaaaa1", ".1aaa122221aaa1.", ".1aaa121121aaa1.", "..1aa122221aa1..", "...1aa1111aa1...", "....1aaaaaa1....", ".....1aaaa1.....", "......1aa1......", ".......11......."),
];
