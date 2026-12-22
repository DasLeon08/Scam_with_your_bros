/** What's on the screen in the hacking minigames. */
import type { Lang } from "./lang";
import type { HackKind } from "./protocol";

export const HACK_KINDS: HackKind[] = ["codes", "icons", "memory", "feed", "cats", "password", "robot"];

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
