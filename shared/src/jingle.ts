/**
 * The hold music, composed by the team: a small grid of notes on which everybody paints at the same time.
 * What it sounds like (not whether it is "good") decides how the callers of the next shift feel about waiting.
 */
import type { Lang } from "./lang";

export const COLS = 8;
/** Five notes that always sound right together (top = high), a drum and a duck. MIDI numbers for the notes. */
export const ROWS = [81, 79, 76, 74, 72, "drum", "duck"] as const;
const NOTES = 5;
const DRUM = 5;
const DUCK = 6;
/** One byte per row, as hex. */
export type Jingle = string;
export const EMPTY_JINGLE: Jingle = "00".repeat(ROWS.length);
export const CELLS = ROWS.length * COLS;

const rowsOf = (j: Jingle) => ROWS.map((_, r) => Number.parseInt(j.slice(r * 2, r * 2 + 2), 16) || 0);
export const hasNote = (j: Jingle, cell: number) => !!((rowsOf(j)[Math.floor(cell / COLS)] >> (cell % COLS)) & 1);
export function setNotes(j: Jingle, on: number[], off: number[]): Jingle {
  const rows = rowsOf(j);
  const ok = (c: unknown): c is number => Number.isInteger(c) && (c as number) >= 0 && (c as number) < CELLS;
  for (const c of on.filter(ok)) rows[Math.floor(c / COLS)] |= 1 << (c % COLS);
  for (const c of off.filter(ok)) rows[Math.floor(c / COLS)] &= ~(1 << (c % COLS));
  return rows.map((x) => (x & 255).toString(16).padStart(2, "0")).join("");
}
export const cleanJingle = (x: unknown): Jingle => (typeof x === "string" && new RegExp(`^[0-9a-f]{${ROWS.length * 2}}$`).test(x) ? x : EMPTY_JINGLE);

export type StyleId = "silence" | "ducks" | "noise" | "march" | "earworm" | "lullaby" | "rocket" | "lift";
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export interface Style {
  id: StyleId;
  emoji: string;
  name: T;
  /** Callers wait this much longer (1 = normal), start with this much more trust, and deals pay this much. */
  wait: number;
  trust: number;
  pay: number;
  effect: T;
  /** Gudrun, music critic. */
  critic: T[];
  /** What callers say who had to listen to it. */
  heard: T[];
}
export const STYLES: Style[] = [
  { id: "ducks", emoji: "🦆", name: t("Entenkonzert", "Duck Concert"), wait: 0.85, trust: 5, pay: 1, effect: t("Anrufer kommen lachend durch: +5 Vertrauen. Sie warten aber 15 % weniger lang.", "Callers get through laughing: +5 trust. But they wait 15% less."), critic: [t("Das ist keine Musik. Das ist VERWANDTSCHAFT.", "That isn't music. That is FAMILY."), t("Endlich einmal jemand, der singen kann.", "Finally somebody who can sing.")], heard: [t("Entschuldigung, ich lache noch. War das eben eine ENTE?", "Sorry, I'm still laughing. Was that a DUCK just now?"), t("Quak! Äh, guten Tag, meine ich. Diese Musik!", "Quack! Er, good day, I mean. That music!")] },
  { id: "noise", emoji: "💥", name: t("Krach", "Racket"), wait: 1.5, trust: -5, pay: 1, effect: t("Vor Schreck legt niemand auf: Sie warten 50 % länger. Aber −5 Vertrauen.", "Nobody dares to hang up: they wait 50% longer. But −5 trust."), critic: [t("Ich habe schon Bagger gehört, die trauriger waren. Aber nicht viele.", "I've heard sadder diggers. But not many."), t("Mein Nest ist gerade vom Fenster gefallen.", "My nest has just fallen off the windowsill.")], heard: [t("WAS? Moment, meine Ohren klingeln noch.", "WHAT? Wait, my ears are still ringing."), t("Ist bei euch jemand mit einem Klavier die Treppe hinuntergefallen?", "Did somebody fall down the stairs with a piano over there?")] },
  { id: "march", emoji: "🥁", name: t("Marsch", "March"), wait: 0.8, trust: 0, pay: 1.08, effect: t("Alle sind in Schwung: Deals zahlen 8 % mehr. Sie warten aber 20 % weniger lang.", "Everybody is in full swing: deals pay 8% more. But they wait 20% less."), critic: [t("Ich gehe seit einer Stunde im Kreis. Im Takt.", "I've been walking in circles for an hour. In time."), t("Bruno salutiert. Vor dem Drucker.", "Bruno is saluting. To the printer.")], heard: [t("Links, zwo, drei … Oh, hallo! Ich bin schon dreimal um den Tisch marschiert.", "Left, two, three … Oh, hello! I've already marched around the table three times."), t("Ich stehe stramm. Was gibt es?", "Standing to attention. What is it?")] },
  { id: "earworm", emoji: "🐛", name: t("Ohrwurm", "Earworm"), wait: 1.3, trust: 0, pay: 0.96, effect: t("Niemand kann weghören: Sie warten 30 % länger. Beim Zahlen summen sie, Deals bringen 4 % weniger.", "Nobody can stop listening: they wait 30% longer. They hum while paying, so deals bring 4% less."), critic: [t("Raus. Aus. Meinem. Kopf.", "Get. Out. Of. My. Head."), t("Ich habe es heute Nacht gegurrt. Im Schlaf. Mein Mann ist ausgezogen.", "I cooed it last night. In my sleep. My husband has moved out.")], heard: [t("Dadadi, dadadi … Oh! Legt bitte noch nicht auf, gleich kommt meine Stelle.", "Dum-di-dum, dum-di-dum … Oh! Don't put me through yet, my favourite bit is coming."), t("Jetzt habe ich dieses Lied im Kopf. Bis Weihnachten.", "Now I've got that song stuck in my head. Until Christmas.")] },
  { id: "rocket", emoji: "🚀", name: t("Raketenstart", "Lift-off"), wait: 1, trust: -4, pay: 1.12, effect: t("Es geht nur aufwärts: Deals zahlen 12 % mehr. Die Anrufer sind aber nervös, −4 Vertrauen.", "The only way is up: deals pay 12% more. But callers are nervous, −4 trust."), critic: [t("Höher als ich fliegen kann. Angeber.", "Higher than I can fly. Show-off."), t("Ich habe mich angeschnallt. Auf einem Ast.", "I've fastened my seat belt. On a branch.")], heard: [t("Es wurde immer höher! Ich halte mich am Sofa fest!", "It kept getting higher! I'm holding on to the sofa!"), t("Drei, zwei, eins … Ach so, da spricht jemand.", "Three, two, one … Oh, somebody is speaking.")] },
  { id: "lullaby", emoji: "🌙", name: t("Schlaflied", "Lullaby"), wait: 1.6, trust: 2, pay: 0.93, effect: t("Sie dösen selig: 60 % länger warten und +2 Vertrauen. Deals bringen aber 7 % weniger.", "They doze happily: they wait 60% longer, +2 trust. But deals bring 7% less."), critic: [t("Gurr … *plumps* … Wer hat mich vom Drucker gehoben?", "Coo … *thud* … Who lifted me off the printer?"), t("Schön. So schön, dass Bruno am Schreibtisch schn… arbeitet.", "Lovely. So lovely that Bruno is sno… working at his desk.")], heard: [t("*gähnt* Wer? Was? Ich habe von Schafen geträumt. Eins hat abgehoben.", "*yawns* Who? What? I dreamt of sheep. One of them picked up."), t("Schon dran? Schade, ich lag gerade so gut.", "Is it my turn already? Pity, I was so comfortable.")] },
  { id: "lift", emoji: "🛗", name: t("Fahrstuhlmusik", "Lift Music"), wait: 1.15, trust: 0, pay: 1, effect: t("Tut niemandem weh: Sie warten 15 % länger.", "Harmless: they wait 15% longer."), critic: [t("Dritter Stock: Haushaltswaren, Socken, Langeweile.", "Third floor: household goods, socks, boredom."), t("Ich habe schon Schlimmeres gehört. Von mir.", "I've heard worse. From myself.")], heard: [t("Dritter Stock, bitte. Ach nein, das ist ja das Telefon.", "Third floor, please. Oh no, that's the phone."), t("Nette Musik. Ich habe dabei die Fenster geputzt.", "Nice music. I cleaned the windows to it.")] },
];
export const styleDef = (id: unknown) => STYLES.find((s) => s.id === id);

/** What does it sound like? The first one that fits. */
export function styleOf(j: Jingle): StyleId {
  const rows = rowsOf(j);
  const count = (x: number) => x.toString(2).replaceAll("0", "").length;
  const total = rows.reduce((n, r) => n + count(r), 0);
  if (total < 3) return "silence";
  if (count(rows[DUCK]) >= 3) return "ducks";
  if (total >= 24) return "noise";
  if (count(rows[DRUM]) >= 4) return "march";
  if (total >= 6 && rows.every((r) => (r & 15) === r >> 4)) return "earworm";
  // the highest note of each column (0 = deep … 4 = high), where there is one
  const line: number[] = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < NOTES; r++) if ((rows[r] >> c) & 1) { line.push(NOTES - 1 - r); break; }
  if (line.length >= 4 && line.at(-1)! - line[0] >= 3 && line.every((x, i) => !i || x >= line[i - 1])) return "rocket";
  if (!rows[DRUM] && line.length >= 3 && total <= 9 && line.reduce((n, x) => n + x, 0) / line.length < 1.5) return "lullaby";
  return "lift";
}
