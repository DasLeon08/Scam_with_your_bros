/** What's on the screen in the hacking minigames. */
import type { Lang } from "./lang";
import type { HackKind } from "./protocol";

export const HACK_KINDS: HackKind[] = ["codes", "icons", "memory", "feed", "cats", "password", "robot", "cookies", "cables", "loading"];

/** feed: who eats what. Every food fits one animal best. */
export const FEED_PAIRS: [animal: string, food: string][] = [
  ["🐭", "🧀"], ["🐰", "🥕"], ["🐶", "🦴"], ["🐵", "🍌"], ["🐻", "🍯"], ["🐼", "🎋"], ["🐝", "🌼"], ["🐿️", "🌰"], ["🐱", "🐟"], ["🐔", "🌽"], ["🐮", "🌿"],
];
/** A connection as one number: animal × 10 + food (positions on the screen). */
export const feedTap = (animal: number, food: number) => animal * 10 + food;

/** robot: "Click everything that …" – yes and no are clear on purpose. */
export interface RobotTask {
  id: string;
  de: string;
  en: string;
  yes: string[];
  no: string[];
}
export const ROBOT_TASKS: RobotTask[] = [
  { id: "eat", de: "was man essen kann", en: "you can eat", yes: ["🍕", "🥨", "🧀", "🍩", "🍪", "🥐"], no: ["🧦", "🎩", "🚲", "🔑", "⏰", "🔔"] },
  { id: "wheels", de: "was Räder hat", en: "that has wheels", yes: ["🚗", "🚲", "🛴", "🚌", "🚜", "🚒"], no: ["🍕", "🐧", "🎩", "🌵", "⛵", "🎈"] },
  { id: "wear", de: "was man anziehen kann", en: "you can wear", yes: ["🧦", "🧤", "🧣", "🎩", "👒", "👟"], no: ["🍪", "🌵", "🚗", "🐔", "🍩", "🔔"] },
  { id: "eggs", de: "was Eier legt", en: "that lays eggs", yes: ["🐔", "🐧", "🦆", "🦉", "🐢", "🦋"], no: ["🐰", "🐶", "🐱", "🐻", "🐷", "🐮"] },
  { id: "cold", de: "was kalt ist", en: "that is cold", yes: ["🍦", "⛄", "❄️", "🍧", "🍨"], no: ["🔥", "☕", "🍲", "🌵", "🍕", "🌋"] },
  { id: "noise", de: "was Krach macht", en: "that makes noise", yes: ["🎺", "🥁", "🔔", "⏰", "📯", "🎸"], no: ["🧦", "🧀", "🌵", "🥐", "🍩", "🎩"] },
];
export const ROBOT = { tiles: 9, yes: 4, rounds: 2 };

/** password: three hints fit exactly one of the twelve. No animals people eat, nothing alive in the furniture. */
export type PassKind = "animal" | "food" | "home";
export interface PassHints {
  kind: PassKind;
  /** The number is above 5 (or below). */
  high: boolean;
  /** Ends with "!" (or with "?"). */
  loud: boolean;
}
export const PASS_WORDS: Record<Lang, Record<PassKind, string[]>> = {
  de: {
    animal: ["Dackel", "Pinguin", "Hamster", "Möwe", "Igel", "Wombat"],
    food: ["Keks", "Brezel", "Gurke", "Pudding", "Nudel", "Waffel"],
    home: ["Lampe", "Kissen", "Toaster", "Teppich", "Sofa", "Besen"],
  },
  en: {
    animal: ["Badger", "Penguin", "Hamster", "Seagull", "Hedgehog", "Poodle"],
    food: ["Cookie", "Pretzel", "Pickle", "Pudding", "Noodle", "Waffle"],
    home: ["Lamp", "Pillow", "Toaster", "Carpet", "Sofa", "Broom"],
  },
};
export const PASS_ROUNDS = 2;

/** cats: cats sit on the screen; the first tap makes them jump, the second makes them leave. Let sleeping dogs lie. */
export const CATS = { places: 12, cats: 4, dogs: 2 };

/** cookies: windows that want something. Exactly one button says no; it is never the prettiest one. */
export interface CookieWindow {
  id: string;
  ask: Record<Lang, string>;
  no: Record<Lang, string>;
  yes: Record<Lang, [string, string]>;
}
const w = (id: string, ask: [string, string], no: [string, string], de: [string, string], en: [string, string]): CookieWindow => ({ id, ask: { de: ask[0], en: ask[1] }, no: { de: no[0], en: no[1] }, yes: { de, en } });
export const COOKIE_WINDOWS: CookieWindow[] = [
  w("cookies", ["Wir verwenden Kekse. Sehr viele Kekse.", "We use cookies. A lot of cookies."], ["Nein danke, ich bin satt", "No thanks, I'm full"], ["ALLE KEKSE HER!", "Nur die 412 wichtigsten"], ["ALL THE COOKIES!", "Only the 412 most important ones"]),
  w("follow", ["Dürfen wir dir folgen?", "May we follow you?"], ["Bitte geht weg", "Please go away"], ["Klar, überallhin!", "Nur bis zur Haustür"], ["Sure, everywhere!", "Only to the front door"]),
  w("letter", ["Unser Newsletter! Nur 14 Mal am Tag!", "Our newsletter! Only 14 times a day!"], ["Niemals", "Never"], ["Jaaa, bitte öfter!", "Nur an Wochentagen"], ["Yesss, more often please!", "On weekdays only"]),
  w("double", ["Möchtest du wirklich nicht ablehnen?", "Do you really not want to decline?"], ["Doch, ich lehne ab", "I do want to decline"], ["Stimmt, ich nehme alles!", "Weiss nicht, also ja"], ["Right, I accept everything!", "Not sure, so yes"]),
  w("partners", ["87 Keks-Partner möchten dich kennenlernen!", "87 cookie partners would like to meet you!"], ["Ich möchte allein sein", "I want to be alone"], ["ALLE UMARMEN!", "Nur die 86 netten"], ["HUG THEM ALL!", "Only the 86 nice ones"]),
  w("place", ["Dürfen wir wissen, wo du gerade bist?", "May we know where you are right now?"], ["Das sage ich nicht", "I'm not telling"], ["Ja, live und in Farbe!", "Nur, auf welchem Sofa"], ["Yes, live and in colour!", "Only which sofa"]),
  w("bell", ["Sollen wir dich benachrichtigen? Auch nachts?", "Shall we notify you? At night, too?"], ["Kein einziges Mal", "Not a single time"], ["BIMMEL BIMMEL!", "Nur zwischen 2 und 4 Uhr"], ["RING RING!", "Only between 2 and 4 am"]),
  w("stars", ["Wie findest du unsere Kekse?", "How do you like our cookies?"], ["Ich bewerte nichts", "I'm not rating anything"], ["★★★★★", "★★★★★, aber später"], ["★★★★★", "★★★★★, but later"]),
  w("close", ["Möchtest du dieses Fenster behalten?", "Would you like to keep this window?"], ["Nein, mach es zu", "No, close it"], ["Ja, und noch zwei dazu!", "Als Haustier"], ["Yes, and two more!", "As a pet"]),
  w("premium", ["Nur heute: Kekse PREMIUM GOLD!", "Only today: cookies PREMIUM GOLD!"], ["Weder Gold noch Kekse", "Neither gold nor cookies"], ["GÖNN DIR!", "Erst testen, dann für immer"], ["TREAT YOURSELF!", "Try first, then forever"]),
];
export const COOKIES = { rounds: 5 };

/** cables: follow one with your eyes through the tangle, and pull the right plug. */
export const CABLES = { wires: 5, rounds: 3, devices: ["🖨️", "☕", "🪩", "🐹", "📠", "💡", "🎙️", "🧊", "🕹️", "🔔"] };

/** loading: the bar is stuck at 99 %. A push while the pointer is in the green field helps. Positions 0–98, time in ms for one way. */
export const LOADING = { end: 98, fields: [26, 22, 19, 16], speed: [1500, 1300, 1150, 1050] };
/** Where the pointer is at this moment: back and forth. */
export const pointerAt = (ms: number, way: number) => {
  const t = (ms % (2 * way)) / way;
  return Math.round((t <= 1 ? t : 2 - t) * LOADING.end);
};
