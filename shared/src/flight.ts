/**
 * "Gudrun's flying lesson": the office pigeon climbs the tower block, and every Bro works exactly one wing. The left wing
 * pulls her up and to the left, the right one up and to the right, so two people have to find one rhythm. The same
 * simulation runs on the server (which decides) and on every screen (so that a flap can be seen at once).
 */
import type { Lang } from "./lang";

export const FLIGHT = {
  /** Seconds in the air, and what a clock adds. */
  seconds: 75,
  clock: 6,
  /** So long everybody can see which wing is theirs. */
  ready: 5,
  /** A wing needs a moment before the next flap. */
  rest: 0.2,
  /** Size of the shaft and of the pigeon; so many units are a metre. */
  width: 100,
  size: 5,
  metre: 5,
  /** Points per letter. */
  letter: 10,
  gravity: 112,
  flap: 45,
  pull: 25,
  /** The first storey, and how far apart they are. */
  first: 70,
  storey: 46,
  step: 1 / 60,
  /** The server flies this many seconds behind, so that every beat can still come at its own time. */
  lag: 0.15,
};
export type Wing = "left" | "right";
export type RowKind = "ledge" | "line" | "paw" | "wind" | "ball";
export interface Row {
  i: number;
  y: number;
  kind: RowKind;
  /** From which side, how far it reaches, and when it moves. */
  side: -1 | 1;
  reach: number;
  beat: number;
  letter: { x: number; y: number };
  clock: { x: number; y: number } | null;
}
/** Everything that moves. The rows come from the seed. */
export interface Bird {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** When the wings last flapped, and when she last bumped into something. */
  left: number;
  right: number;
  hurt: number;
  best: number;
  letters: number;
  clocks: number;
  bumps: number;
  /** Rows whose letter (i) or clock (-i) is gone; only the last few. */
  taken: number[];
  /** The washing line she last flew through, and what is on her head since. */
  line: number;
  hat: number;
}
export const newBird = (): Bird => ({ t: 0, x: 50, y: FLIGHT.size, vx: 0, vy: 0, left: -9, right: -9, hurt: -9, best: FLIGHT.size, letters: 0, clocks: 0, bumps: 0, taken: [], line: -1, hat: -1 });
export const metres = (y: number) => Math.max(0, Math.floor((y - FLIGHT.size) / FLIGHT.metre));
export const airTime = (b: Bird) => FLIGHT.seconds + b.clocks * FLIGHT.clock;
export const flightScore = (b: Bird) => metres(b.best) + b.letters * FLIGHT.letter;

/** A number between 0 and 1 for row i, always the same. */
function dice(seed: number, i: number, k: number): number {
  let h = (seed ^ (i * 374761393) ^ (k * 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const KINDS: RowKind[] = ["ledge", "paw", "ledge", "line", "ball", "ledge", "wind"];
export function rowAt(seed: number, i: number): Row {
  // every seven storeys each thing comes along, in a new order; the first two are easy
  const block = Math.floor(i / KINDS.length);
  const order = KINDS.map((kind, k) => ({ kind, r: dice(seed, block, 50 + k) })).sort((a, b) => a.r - b.r);
  const kind = i < 2 ? "ledge" : order[i % KINDS.length].kind;
  const y = FLIGHT.first + i * FLIGHT.storey;
  const hard = Math.min(1, i / 40);
  return {
    i, y, kind,
    side: dice(seed, i, 1) < 0.5 ? -1 : 1,
    reach: kind === "ledge" ? (i < 2 ? 40 : 46 + dice(seed, i, 2) * (12 + 8 * hard)) : kind === "line" ? 20 + dice(seed, i, 2) * 60 : 52,
    beat: dice(seed, i, 3) * 6,
    letter: { x: 14 + dice(seed, i, 4) * 72, y: y + 14 + dice(seed, i, 5) * 18 },
    clock: i % 6 === 5 ? { x: 14 + dice(seed, i, 6) * 72, y: y + 23 } : null,
  };
}
/** Where a balloon is, whether a paw is out, right now. */
export const ballX = (r: Row, t: number) => 50 + 36 * Math.sin(t * (0.9 + (r.reach % 1) * 0.5 + Math.min(0.8, r.i / 60)) + r.beat);
export const pawOut = (r: Row, t: number) => (t + r.beat) % 2.4 < 0.8;
/** The gap in a washing line. */
export const gapOf = (r: Row): [number, number] => [r.reach - 15, r.reach + 15];

const near = (y: number) => {
  const i = Math.floor((y - FLIGHT.first) / FLIGHT.storey);
  return [i - 1, i, i + 1].filter((x) => x >= 0);
};
function bump(b: Bird, vx: number, vy: number) {
  b.vx = vx;
  b.vy = vy;
  if (b.t - b.hurt > 0.7) {
    b.hurt = b.t;
    b.bumps++;
  }
}
const take = (b: Bird, id: number) => {
  b.taken = [...b.taken, id].slice(-12);
};
/** One wing beat. Too early, and nothing happens. */
export function flap(b: Bird, wing: Wing): boolean {
  if (b.t - b[wing] < FLIGHT.rest) return false;
  b[wing] = b.t;
  b.vy = Math.min(56, Math.max(b.vy, 0) * 0.25 + FLIGHT.flap);
  b.vx = Math.max(-60, Math.min(60, b.vx + (wing === "left" ? -FLIGHT.pull : FLIGHT.pull)));
  return true;
}
/** One sixtieth of a second. */
export function fly(b: Bird, seed: number, dt = FLIGHT.step) {
  const r = FLIGHT.size;
  const before = b.y;
  b.t += dt;
  const rows = near(b.y).map((i) => rowAt(seed, i));
  for (const row of rows) if (row.kind === "wind" && Math.abs(b.y - row.y) < 15) b.vx += row.side * -85 * dt;
  b.vy = Math.max(-72, b.vy - FLIGHT.gravity * dt);
  b.vx *= Math.exp(-1.5 * dt);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < r || b.x > FLIGHT.width - r) {
    b.x = Math.max(r, Math.min(FLIGHT.width - r, b.x));
    b.vx *= -0.5;
  }
  for (const row of rows) {
    if (row.kind === "ledge" || row.kind === "paw") {
      // solid: she can land on it, and she can hit her head
      const w = row.kind === "ledge" ? row.reach : 13;
      const [x0, x1] = row.side < 0 ? [0, w] : [FLIGHT.width - w, FLIGHT.width];
      const cx = Math.max(x0, Math.min(x1, b.x));
      const cy = Math.max(row.y - 2.5, Math.min(row.y + 2.5, b.y));
      const dx = b.x - cx;
      const dy = b.y - cy;
      const d = Math.hypot(dx, dy);
      if (d < r) {
        // right in the middle (after a jump in time): out on the side she came from
        const [nx, ny] = d > 0.001 ? [dx / d, dy / d] : [0, before >= row.y ? 1 : -1];
        b.x += nx * (r - d);
        b.y += ny * (r - d);
        if (ny > 0.6) {
          b.vy = Math.max(0, b.vy);
          b.vx *= 0.94;
        } else if (ny < -0.6) {
          if (b.vy > 0) bump(b, b.vx * 0.6, -34);
        } else b.vx = nx * 18;
      }
    }
    if (row.kind === "paw" && pawOut(row, b.t) && Math.abs(b.y - row.y - 9) < r + 1.5 && (row.side < 0 ? b.x < row.reach : b.x > FLIGHT.width - row.reach)) bump(b, -row.side * 46, -30);
    if (row.kind === "line" && b.line !== row.i && (before < row.y) !== (b.y < row.y)) {
      const [g0, g1] = gapOf(row);
      if (b.x < g0 || b.x > g1) {
        b.line = row.i;
        b.vy *= 0.25;
        b.hat = Math.floor(dice(1, row.i, 7) * LAUNDRY.length);
      }
    }
    if (row.kind === "ball") {
      const dx = b.x - ballX(row, b.t);
      const dy = b.y - row.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < r + 7) bump(b, (dx / d) * 46, (dy / d) * 36 - 10);
    }
    if (!b.taken.includes(row.i) && Math.hypot(b.x - row.letter.x, b.y - row.letter.y) < r + 5) {
      take(b, row.i);
      b.letters++;
    }
    if (row.clock && !b.taken.includes(-row.i) && Math.hypot(b.x - row.clock.x, b.y - row.clock.y) < r + 5) {
      take(b, -row.i);
      b.clocks++;
    }
  }
  if (b.y < r) {
    b.y = r;
    b.vy = Math.max(0, b.vy);
    b.vx *= 0.94;
  }
  b.best = Math.max(b.best, b.y);
}
export interface Beat {
  wing: Wing;
  /** When, in seconds of flight. */
  t: number;
}
/** On to a moment in time, step by step; every wing beat comes exactly when it was made. Returns the beats that are done. */
export function flyTo<B extends Beat>(b: Bird, seed: number, t: number, beats: B[] = []): { beat: B; ok: boolean }[] {
  const done: { beat: B; ok: boolean }[] = [];
  const left = [...beats].sort((x, y) => x.t - y.t);
  for (let n = 0; n < 60 * 20; n++) {
    while (left.length && left[0].t <= b.t + 1e-6) {
      const beat = left.shift()!;
      done.push({ beat, ok: flap(b, beat.wing) });
    }
    if (b.t + FLIGHT.step > t + 1e-6) break;
    fly(b, seed);
  }
  return done;
}
/** What hangs on the line, and then on her head. */
export const LAUNDRY = ["🧦", "🩲", "👒", "🧣", "🎩", "👙"];

/* ---------------- what there is on the way ---------------- */

type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
/** From this height on (metres). */
export const ZONES: { from: number; id: "house" | "roof" | "sky" | "space"; emoji: string; name: T }[] = [
  { from: 0, id: "house", emoji: "🏢", name: t("Das Hochhaus", "The Tower Block") },
  { from: 110, id: "roof", emoji: "📡", name: t("Über den Dächern", "Above the Roofs") },
  { from: 220, id: "sky", emoji: "☁️", name: t("Über den Wolken", "Above the Clouds") },
  { from: 360, id: "space", emoji: "🌙", name: t("Fast schon beim Mond", "Nearly at the Moon") },
];
export const zoneAt = (m: number) => ZONES.findLast((z) => m >= z.from)!;
/** Who looks out of the window, and what they shout. */
export const FANS: { id: string; say: T }[] = [
  { id: "lotte", say: t("Flieg, mein Täubchen! Es gibt nachher Krümel!", "Fly, my little dove! There'll be crumbs later!") },
  { id: "bruno", say: t("GUDRUN! DAS IST DEINE MITTAGSPAUSE!", "GUDRUN! THIS IS YOUR LUNCH BREAK!") },
  { id: "gustav", say: t("Wird hier etwa GEFLOGEN? Im dritten Stock?", "Is somebody FLYING out there? On the third floor?") },
  { id: "kiki", say: t("Omg, nochmal bitte, ich hatte den Deckel drauf!", "Omg, again please, the lens cap was on!") },
  { id: "balduin", say: t("Physikalisch ist das unmöglich. Weiter so.", "Physically that is impossible. Carry on.") },
  { id: "ronny", say: t("Schultern! Schultern! Noch eine Wiederholung!", "Shoulders! Shoulders! One more rep!") },
  { id: "minka", say: t("Miau. *leckt sich das Maul*", "Miaow. *licks her lips*") },
  { id: "paragraf", say: t("Haben Sie dafür eine Startgenehmigung?", "Do you have take-off clearance for this?") },
  { id: "wilma", say: t("Meine Schnecken wären schon oben!", "My snails would be up there by now!") },
  { id: "vesper", say: t("Ein Kollege! Fliegen Sie auch nur nachts?", "A colleague! Do you only fly at night, too?") },
  { id: "dezibel", say: t("Mehr BASS in den linken Flügel!", "More BASS in the left wing!") },
  { id: "zwirbel", say: t("Entzückend. Ein Vogel mit Haltung.", "Delightful. A bird with poise.") },
];
/** Which window is at this storey, if any. */
export const fanAt = (seed: number, i: number) => (i % 3 === 1 ? FANS[Math.floor(i / 3 + dice(seed, 0, 9) * FANS.length) % FANS.length] : undefined);

/** What Bruno says about the flight. */
export const VERDICTS: { from: number; say: T }[] = [
  { from: 0, say: t("Das war kein Flug. Das war ein Stolpern mit Federn.", "That wasn't a flight. That was a stumble with feathers.") },
  { from: 60, say: t("Dritter Stock. Mit dem Lift wäre sie schneller gewesen.", "Third floor. The lift would have been faster.") },
  { from: 110, say: t("Über die Dächer! Die Nachbarn haben applaudiert. Oder gelüftet.", "Above the roofs! The neighbours applauded. Or aired their rooms.") },
  { from: 220, say: t("ÜBER DEN WOLKEN! Ich habe geweint. Es war aber nur Zugluft.", "ABOVE THE CLOUDS! I cried. But it was only the draught.") },
  { from: 360, say: t("Sie hat dem Mann im Mond die Post gebracht. GEHALTSERHÖHUNG! Für die Taube.", "She delivered the post to the man in the moon. A PAY RISE! For the pigeon.") },
];
export const verdictAt = (m: number) => VERDICTS.findLast((v) => m >= v.from)!;

/** What the room sees: who works which wing, and how it went. */
export interface FlightView {
  stage: "ready" | "fly" | "end";
  round: number;
  seed: number;
  /** Player ids per wing; whoever is alone has both. */
  wings: Record<Wing, string[]>;
  /** When she takes off (server time). */
  startAt: number;
  /** At the end. */
  result: { metres: number; letters: number; bumps: number; score: number; flaps: Record<string, number>; best: number } | null;
}
/** Sent many times a second while she is in the air. */
export interface FlightBeat {
  bird: Bird;
  /** The number of the last wing beat that is already in there, per player: left, right. */
  n: Record<string, [number, number]>;
  /** Beats that are known, but still to come. */
  soon: (Beat & { id: string; n: number })[];
}
