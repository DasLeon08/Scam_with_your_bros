/**
 * The break room: throw paper balls into a bin while you wait for the others. Pull back, let go. The streak belongs to the whole
 * team, and every hit makes the next throw a little stranger. The rules of flight are here, so the tests can check that every
 * throw is possible.
 */
import type { Lang } from "./lang";

export const TOSS = {
  w: 640, h: 400, floor: 364,
  /** Where the ball lies, how big it is, and how far it can be pulled. */
  x: 92, y: 282, r: 12, pull: 130,
  /** Speed per pulled pixel, gravity. */
  power: 7.4, gravity: 980,
  /** The bin: opening at the start and at its smallest, and its height. */
  wide: 74, narrow: 50, tall: 62,
  /** From which streak on: wind, something in the way, a moving bin. */
  wind: 2, guard: 4, move: 7,
  step: 1 / 120,
  /** Seconds between two throws of the same Bro (for the server). */
  pause: 0.5,
};
export interface TossScene {
  /** Middle of the opening. */
  x: number;
  y: number;
  w: number;
  /** Sideways push while it flies. */
  wind: number;
  /** On the vacuum cleaner in love: how far, and seconds there and back. */
  swing: number;
  period: number;
  guard: "" | "lamp" | "pigeon";
  gx: number;
  gy: number;
}
/** The same streak and the same dice give the same scene. */
export function tossScene(n: number, random: () => number): TossScene {
  const hard = Math.min(1, n / 14);
  const moving = n >= TOSS.move && random() < 0.55;
  const high = !moving && n > 0 && random() < 0.6 ? 40 + random() * 120 : 0;
  const x = moving ? 430 : 330 + random() * 230;
  const guard = n >= TOSS.guard && !moving && random() < 0.6 ? (random() < 0.5 ? "lamp" : "pigeon") : "";
  return {
    x, y: TOSS.floor - TOSS.tall - high, w: TOSS.wide - (TOSS.wide - TOSS.narrow) * hard,
    wind: n >= TOSS.wind && random() < 0.7 ? Math.round((random() < 0.5 ? -1 : 1) * (60 + random() * 200 * (0.4 + hard * 0.6))) : 0,
    swing: moving ? 55 + random() * 45 : 0, period: 3.4 - hard * 0.9,
    guard, gx: (TOSS.x + x) / 2 + 20, gy: guard === "lamp" ? 96 : 120,
  };
}
/** Where the bin and the pigeon are at this moment. */
export const binAt = (s: TossScene, t: number) => s.x + (s.swing ? Math.sin((t / s.period) * Math.PI * 2) * s.swing : 0);
export const guardAt = (s: TossScene, t: number) => ({ x: s.gx, y: s.gy + (s.guard === "pigeon" ? Math.sin((t / 2.6) * Math.PI * 2) * 60 : 0), r: s.guard === "lamp" ? 26 : 22 });

export interface Flight { x: number; y: number; vx: number; vy: number; t: number; bounces: number; touched: boolean; end: "" | "hit" | "miss" }
/** Pulled back by (dx, dy), in the pixels of the scene. */
export function tossThrow(dx: number, dy: number, t: number): Flight {
  const len = Math.hypot(dx, dy) || 1;
  const k = (Math.min(TOSS.pull, len) / len) * TOSS.power;
  return { x: TOSS.x, y: TOSS.y, vx: dx * k, vy: dy * k, t, bounces: 0, touched: false, end: "" };
}
/** One small step. Changes the flight. */
export function tossStep(f: Flight, s: TossScene): void {
  if (f.end) return;
  const dt = TOSS.step;
  const before = f.y;
  f.vx += s.wind * dt;
  f.vy += TOSS.gravity * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  f.t += dt;
  const bx = binAt(s, f.t);
  const half = s.w / 2;
  // through the opening, from above
  if (f.vy > 0 && before <= s.y && f.y > s.y && Math.abs(f.x - bx) < half - 5) { f.end = "hit"; return; }
  const off = (cx: number, cy: number, r: number, keep: number) => {
    const d = Math.hypot(f.x - cx, f.y - cy);
    if (d >= r + TOSS.r || d === 0) return;
    const nx = (f.x - cx) / d, ny = (f.y - cy) / d;
    const v = f.vx * nx + f.vy * ny;
    if (v < 0) { f.vx -= (1 + keep) * v * nx; f.vy -= (1 + keep) * v * ny; }
    f.x = cx + nx * (r + TOSS.r);
    f.y = cy + ny * (r + TOSS.r);
    f.touched = true;
  };
  // the rim, the sides, whatever hangs or flies in the way
  off(bx - half, s.y, 3, 0.45);
  off(bx + half, s.y, 3, 0.45);
  if (f.y > s.y + 4 && Math.abs(f.x - bx) < half + TOSS.r) { f.vx = (f.x < bx ? -1 : 1) * Math.abs(f.vx) * 0.4; f.x = bx + (f.x < bx ? -1 : 1) * (half + TOSS.r); f.touched = true; }
  if (s.guard) { const g = guardAt(s, f.t); off(g.x, g.y, g.r, 0.5); }
  if (f.x > TOSS.w - TOSS.r) { f.x = TOSS.w - TOSS.r; f.vx = -Math.abs(f.vx) * 0.55; f.touched = true; }
  if (f.x < TOSS.r) { f.x = TOSS.r; f.vx = Math.abs(f.vx) * 0.55; }
  if (f.y > TOSS.floor - TOSS.r) {
    f.y = TOSS.floor - TOSS.r;
    f.vy = -Math.abs(f.vy) * 0.42;
    f.vx *= 0.6;
    if (++f.bounces >= 3) f.end = "miss";
  }
  if (f.t > 1e6) f.end = "miss";
}
/** The whole throw at once. */
export function tossAll(s: TossScene, dx: number, dy: number, t = 0): Flight {
  const f = tossThrow(dx, dy, t);
  for (let i = 0; i < 1200 && !f.end; i++) tossStep(f, s);
  if (!f.end) f.end = "miss";
  return f;
}

export interface TossView { streak: number; best: number; /** Counts every throw, so the others notice. */ n: number; by: string; hit: boolean }
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
/** The notice on the wall changes with the streak (| = a new line). */
export const TOSS_SIGNS: { from: number; text: T }[] = [
  { from: 0, text: t("WERFEN VERBOTEN!|Gez. Bruno", "NO THROWING!|Signed, Bruno") },
  { from: 3, text: t("Ich habe das gesehen.|Gez. Bruno", "I saw that.|Signed, Bruno") },
  { from: 6, text: t("Na gut.|Aber leise.|Gez. Bruno", "All right.|But quietly.|Signed, Bruno") },
  { from: 10, text: t("DARF ICH AUCH MAL?|Gez. Bruno", "CAN I HAVE A GO?|Signed, Bruno") },
  { from: 15, text: t("Ihr seid eingestellt.|Als Papierkorb-Profis.|Gez. Bruno", "You're hired.|As bin professionals.|Signed, Bruno") },
  { from: 25, text: t("Ich gebe auf.|Der Pokal gehört euch.|Gez. Bruno", "I give up.|The cup is yours.|Signed, Bruno") },
];
export const tossSign = (streak: number) => TOSS_SIGNS.filter((x) => x.from <= streak).at(-1)!.text;
