/**
 * "The hot line": the quick game. A caller, three sentences, a few seconds: which one do they want to hear? Lives and combo
 * belong to the whole team, everybody has a line of their own. What a caller likes is what they like in a normal shift, too.
 */
import type { Lang } from "./lang";

export const RUSH = {
  lives: 3, /** One more for every other Bro. */ most: 6,
  /** Seconds per caller at the start and at the end, and how much less with every level. */
  slow: 13, fast: 6, less: 0.7,
  /** Hits per level (for one Bro; more Bros need more). */
  level: 6,
  points: 100, quick: 50,
  /** Every so many hits in a row the multiplier grows. */
  combo: 5, times: 5,
  yes: 1.1, no: 2.6, ready: 3,
  /** From which level on: scambaiters, and callers with rules of their own. */
  baiters: 2, odd: 3,
};
export type RushKind = "taste" | "baiter" | "cat" | "old" | "navi" | "flip" | "riddle";
type T = Record<Lang, string>;
type L2 = Record<Lang, string[]>;
export const HANG_UP: T = { de: "📴 Auflegen!", en: "📴 Hang up!" };
export const RUSH_LINES: Record<"cat" | "old" | "flip", { who: string; asks: L2; right: L2; wrong: L2 }> = {
  cat: {
    who: "minka",
    asks: { de: ["Miau?", "Mrrrau! *tatzt auf die Taste*", "… Mau. *starrt*"], en: ["Meow?", "Mrrrow! *paws at the keys*", "… Mew. *stares*"] },
    right: { de: ["Miau, Fisch! Und der Karton gehört dir.", "Schnurr. Leckerli auf dem Sonnenplatz?", "Mrrr, erst kraulen, dann Thunfisch."], en: ["Meow, fish! And the box is all yours.", "Purr. A treat in the sunny spot?", "Mrrr, first a scratch, then tuna."] },
    wrong: { de: ["Sitz! Platz! Brav!", "Laut Studie sind 87 Prozent betroffen.", "Bitte füllen Sie das Formular aus.", "Haben Sie heute schon mit dem Chef gesprochen?"], en: ["Sit! Stay! Good dog!", "According to a study 87 percent are affected.", "Please fill in this form.", "Have you talked to the boss today?"] },
  },
  old: {
    who: "ottokar",
    asks: { de: ["Fürwahr, womit kann ich dienen? Wir schreiben 1890!", "Sprechen Sie in den Trichter, werter Herr!"], en: ["Pray, how may I be of service? The year is 1890!", "Speak into the funnel, good sir!"] },
    right: { de: ["Werter Herr, ein Telegramm aus der Kutsche!", "Beim Monokel meiner Grossmutter, fürwahr!", "Gestatten, die Droschke steht bereit."], en: ["Good sir, a telegram from the carriage!", "By my grandmother's monocle, indeed!", "Permit me, the carriage awaits."] },
    wrong: { de: ["Einfach kurz die App updaten!", "Checken Sie mal Ihr WLAN.", "Ich schicke Ihnen ein Selfie.", "Voll digital und mega easy!"], en: ["Just update the app real quick!", "Check your wifi, will you?", "I'll send you a selfie.", "Totally digital and super easy!"] },
  },
  flip: {
    who: "gerd",
    asks: { de: ["Überzeugen Sie mich bloss NICHT!", "Ich will auf KEINEN Fall etwas kaufen! (Er wartet gespannt.)"], en: ["Do NOT convince me!", "I do NOT want to buy anything! (He waits eagerly.)"] },
    right: { de: ["Ihr Toaster hat überhaupt KEINEN Virus.", "Das lohnt sich für Sie auf gar keinen Fall.", "Bitte zahlen Sie nichts. Gar nichts!"], en: ["Your toaster does NOT have a virus at all.", "This is definitely not worth it for you.", "Please don't pay. Nothing at all!"] },
    wrong: { de: ["Ihr Toaster hat einen Virus!", "Das lohnt sich für Sie ganz bestimmt.", "Zahlen Sie einfach schnell.", "Doch, doch, das wollen Sie!"], en: ["Your toaster has a virus!", "This is certainly worth it for you.", "Just pay up quickly.", "Oh yes, you do want this!"] },
  },
};
export const RUSH_NAVI: { asks: L2; ways: { id: string; say: L2 }[] } = {
  asks: { de: ["Bitte {way} abbiegen. Jetzt.", "Nicht {not}. {Way}! Wie oft noch?", "Nach 100 Metern: {way}. Wiederholen Sie."], en: ["Please turn {way}. Now.", "Not {not}. {Way}! How many times?", "In 100 metres: {way}. Repeat after me."] },
  ways: [
    { id: "left", say: { de: ["links"], en: ["left"] } },
    { id: "right", say: { de: ["rechts"], en: ["right"] } },
    { id: "straight", say: { de: ["geradeaus"], en: ["straight on"] } },
  ],
};
export const NAVI_REPLY: L2 = { de: ["{Way}, alles klar!", "{Way}, mit Vergnügen!", "{Way}, versprochen!"], en: ["{Way}, all right!", "{Way}, with pleasure!", "{Way}, I promise!"] };
/** Somebody who is much too keen: hang up, quickly. */
export const BAIT: L2 = {
  de: [
    "Moment, ich stelle nur kurz die Aufnahme an. Äh, das Radio!",
    "Ja! Ja! Zu allem ja! Reden Sie ruhig ganz lange weiter!",
    "Könnten Sie das noch mal sagen? Direkt ins Mikrofon?",
    "Ich habe den ganzen Tag Zeit und unendlich viel Geld!",
    "Warten Sie, ich hole meine 40 000 Zuschauer. Ich meine: meine Brille.",
    "Nur aus Neugier: Wie heissen Sie alle, und wo genau sitzen Sie?",
  ],
  en: [
    "One moment, I'm just starting the recording. Er, the radio!",
    "Yes! Yes! Yes to everything! Do keep talking for a very long time!",
    "Could you say that again? Straight into the microphone?",
    "I have all day and an endless amount of money!",
    "Wait, let me get my 40,000 viewers. I mean: my glasses.",
    "Just out of curiosity: what are all your names, and where exactly are you?",
  ],
};
export const RUSH_SAYS: Record<"yes" | "no" | "late" | "bait" | "honest", L2> = {
  yes: { de: ["Ja! Genau so!", "Endlich versteht mich jemand!", "Gekauft!", "Ach, Sie sind mir einer. Einverstanden!"], en: ["Yes! Just like that!", "Finally somebody understands me!", "Sold!", "Oh, you're a one. Agreed!"] },
  no: { de: ["Was? Nein!", "So nicht!", "Falsch verbunden, würde ich sagen."], en: ["What? No!", "Not like that!", "Wrong number, I'd say."] },
  late: { de: ["Hallo? … Hallo?! *tuut tuut*", "Ist da jemand? Dann eben nicht!"], en: ["Hello? … Hello?! *beep beep*", "Is anybody there? Well, then not!"] },
  bait: { de: ["Mist! Ertappt! Und das Video war schon fast fertig!", "He! Wer hat euch gewarnt?!"], en: ["Drat! Caught! And the video was nearly finished!", "Hey! Who tipped you off?!"] },
  honest: { de: ["Aufgelegt?! Ich wollte doch gerade Ja sagen!"], en: ["Hung up?! I was just about to say yes!"] },
};
export const RUSH_RANKS: { from: number; emoji: string; name: T }[] = [
  { from: 0, emoji: "🧊", name: { de: "Kalter Draht", en: "Cold Line" } },
  { from: 1500, emoji: "☕", name: { de: "Lauwarm", en: "Lukewarm" } },
  { from: 4000, emoji: "🔌", name: { de: "Unter Strom", en: "Plugged In" } },
  { from: 8000, emoji: "🔥", name: { de: "Heissgelaufen", en: "Running Hot" } },
  { from: 15000, emoji: "🌋", name: { de: "Das Telefon schmilzt", en: "The Phone Is Melting" } },
  { from: 28000, emoji: "🌠", name: { de: "Legende der Leitung", en: "Legend of the Line" } },
];
export const rushRank = (score: number) => RUSH_RANKS.filter((x) => x.from <= score).at(-1)!;
export const rushTimes = (combo: number) => Math.min(RUSH.times, 1 + Math.floor(combo / RUSH.combo));
export const rushSeconds = (level: number) => Math.max(RUSH.fast, RUSH.slow - (level - 1) * RUSH.less);

export interface RushLine {
  /** Counts up with every caller of this Bro. */
  n: number;
  persona: string;
  kind: RushKind;
  ask: string;
  options: string[];
  startAt: number;
  endsAt: number;
  /** What was picked (−1 = nothing yet, 9 = too late), and what would have been right (only afterwards). */
  picked: number;
  right: number;
  reply: string;
  won: number;
}
export interface RushView {
  stage: "ready" | "play" | "end";
  endsAt: number;
  lives: number;
  most: number;
  score: number;
  combo: number;
  best: number;
  hits: number;
  level: number;
  lines: Record<string, RushLine>;
  team: { id: string; hits: number; misses: number }[];
}
