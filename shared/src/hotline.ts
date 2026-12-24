/**
 * The line is dead, and for once the Bros have to call a hotline themselves. Five absurd menus lie between them and a
 * human being. Every menu has an answer that can be worked out; a wrong key puts them back on hold.
 */
import type { Lang } from "./lang";

export const HOTLINE = {
  /** Not on the very first day. */
  fromDay: 2,
  steps: 5,
  /** Seconds until the line repairs itself; never more than this share of a shift. */
  seconds: 80,
  share: 0.22,
  /** With less time than this there are only so many menus. */
  short: 50,
  shortSteps: 3,
  /** Seconds on hold after a wrong key. */
  hold: 3.5,
  /** So long nobody may touch anything, when that is what they ask for. */
  still: 4.5,
  /** Two hands on the same key: the second one doesn't count. */
  bounce: 0.7,
  /** Times the size of the team, as an apology. */
  reward: 70,
  /** For every caller who waited for it. */
  callers: 2,
};
/** 0 to 9, then these two. */
export const STAR = 10;
export const HASH = 11;
export const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, STAR, 0, HASH] as const;
export const keyName = (k: number) => (k === STAR ? "*" : k === HASH ? "#" : String(k));

export interface MenuView {
  /** How many menus are behind us, of how many. */
  n: number;
  of: number;
  text: string;
  stage: "menu" | "hold" | "human";
  until: number;
  /** The last key, who pressed it, and whether it was right. */
  key: number | null;
  by: string;
  ok: boolean;
  wrong: number;
}

export interface MenuWorld {
  players: number;
  day: number;
  /** The last right key (-1: none, or nothing was pressed). */
  last: number;
  random: () => number;
}
type T = Record<Lang, string>;
/** right: the keys that work; "still" = keep your hands off. */
export interface Prompt {
  text: T;
  right: number[] | "still";
}
type Maker = (w: MenuWorld) => Prompt | null;
const upTo = (w: MenuWorld, lo: number, hi: number) => lo + Math.min(hi - lo, Math.floor(w.random() * (hi - lo + 1)));
const p = (right: number[] | "still", de: string, en: string): Prompt => ({ text: { de, en }, right });
const BACKWARDS: Record<number, T> = { 1: { de: "SNIE", en: "ENO" }, 2: { de: "IEWZ", en: "OWT" }, 3: { de: "IERD", en: "EERHT" }, 4: { de: "REIV", en: "RUOF" }, 8: { de: "THCA", en: "THGIE" }, 9: { de: "NUEN", en: "ENIN" } };

export const MENUS: Record<string, Maker> = {
  ducks: (w) => {
    const ducks = upTo(w, 2, 5);
    const others: T[] = [{ de: "Miau.", en: "Meow." }, { de: "Tröt.", en: "Honk." }, { de: "Muh.", en: "Moo." }];
    const line: T[] = Array.from({ length: ducks }, () => ({ de: "Quak.", en: "Quack." }));
    for (let i = upTo(w, 1, 3); i > 0; i--) line.splice(upTo(w, 1, line.length), 0, others[i - 1]);
    const say = (lang: Lang) => line.map((x) => x[lang]).join(" ");
    return p([ducks], `Drücken Sie die Anzahl der Enten, die Sie jetzt hören. ${say("de")}`, `Press the number of ducks you're about to hear. ${say("en")}`);
  },
  middle: () => p([5], "Drücken Sie die Taste, die genau in der Mitte wohnt. Sie hat vier direkte Nachbarn und keinen davon eingeladen.", "Press the key that lives right in the middle. It has four next-door neighbours and hasn't invited any of them."),
  wish: (w) => {
    const a = upTo(w, 1, 9);
    const b = (a + upTo(w, 1, 8)) % 10;
    return p([b], `Unser Menü hat sich geändert. Wenn Sie die ${a} drücken möchten, drücken Sie die ${b}. Bitte drücken Sie jetzt die ${a}.`, `Our menu has changed. If you'd like to press ${a}, press ${b}. Now please press ${a}.`);
  },
  oneMore: (w) => (w.last < 0 || w.last > 8 ? null : p([w.last + 1], "Drücken Sie noch einmal dieselbe Taste wie vorhin. Nur um eins grösser. Wir sind ein wachsendes Unternehmen!", "Press the same key as before once more. Only one higher. We are a growing company!")),
  still: () => p("still", "Bitte drücken Sie jetzt NICHTS. Auch nicht ein bisschen. Wir schauen zu.", "Please press NOTHING now. Not even a little. We are watching."),
  calm: () => p([STAR], "Sind Sie wütend? Dann drücken Sie die Raute, und wir legen auf. Sind Sie die Ruhe selbst? Dann drücken Sie den Stern.", "Are you angry? Then press hash, and we'll hang up. Are you calmness itself? Then press star."),
  language: (w) => {
    const [n, de, en] = ([[1, "Guten Tag, ich bin ein Mensch. Glaube ich.", "Good day, I am a human. I think."], [2, "Quak quak QUAAAK?", "Quack quack QUAAACK?"], [3, "KRAAAH! Pommes? KRAAAH!", "CAAAW! Chips? CAAAW!"]] as const)[upTo(w, 0, 2)];
    return p([n], `Für Menschisch drücken Sie die 1, für Entisch die 2, für Möwisch die 3. ${de}`, `For Human press 1, for Duck press 2, for Seagull press 3. ${en}`);
  },
  flipped: (w) => {
    const six = w.random() < 0.5;
    return p([six ? 9 : 6], `Unser Telefon steht heute auf dem Kopf. Drücken Sie die Taste, die bei UNS wie eine ${six ? 6 : 9} aussieht.`, `Our phone is upside down today. Press the key that looks like a ${six ? 6 : 9} to US.`);
  },
  toasters: (w) => {
    const a = upTo(w, 5, 9);
    const b = upTo(w, 1, a - 2);
    return p([a - b], `Sie besitzen ${a} Toaster. Ihr Nachbar leiht sich ${b} und bringt sie nie zurück. Drücken Sie, was Ihnen bleibt. Ausser der Wut.`, `You own ${a} toasters. Your neighbour borrows ${b} and never brings them back. Press what you have left. Apart from the anger.`);
  },
  biggest: () => p([9], "Drücken Sie die grösste Zahl, die Sie finden können. Nein, zweimal drücken macht sie nicht grösser.", "Press the biggest number you can find. No, pressing it twice doesn't make it bigger."),
  staff: () => p([0], "Alle unsere Mitarbeiter sind heute am See. Drücken Sie die Zahl der Mitarbeiter, die im Büro sind.", "All of our staff are at the lake today. Press the number of staff who are at the office."),
  team: (w) => (w.players > 9 ? null : p([w.players], "Wie viele Bros arbeiten gerade bei Ihnen? Praktikanten zählen nicht. Das sagen alle Praktikanten.", "How many Bros are working at your place right now? Interns don't count. All interns say so.")),
  day: (w) => (w.day > 9 ? null : p([w.day], "Der wievielte Tag ist heute in Ihrer Firma? Falls Sie es vergessen haben: Es steht ganz oben.", "What day is it at your company? In case you've forgotten: it says so at the very top.")),
  paint: (w) => {
    const a = upTo(w, 1, 9);
    return p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((k) => k !== a), `Drücken Sie irgendeine Zahl. Nur nicht die ${a}. Die ist frisch gestrichen.`, `Press any number. Just not ${a}. It has been freshly painted.`);
  },
  backwards: (w) => {
    const all = Object.keys(BACKWARDS).map(Number);
    const n = all[upTo(w, 0, all.length - 1)];
    return p([n], `Dieses Menü läuft rückwärts. Drücken Sie die ${BACKWARDS[n].de}.`, `This menu is running backwards. Press ${BACKWARDS[n].en}.`);
  },
  corner: () => p([HASH], "Drücken Sie die Taste ganz rechts unten. Die mit dem Gartenzaun.", "Press the key at the bottom right. The one with the garden fence."),
};

/** Back on hold. */
export const ON_HOLD: T[] = [
  { de: "Das war leider die Abteilung Blumenkohl. Wir stellen Sie zurück.", en: "Unfortunately, that was the cauliflower department. We're putting you back." },
  { de: "Falsch, aber mit viel Gefühl gedrückt. Bitte warten Sie.", en: "Wrong, but pressed with a lot of feeling. Please hold." },
  { de: "Diese Taste gehört Herrn Huber. Er ist jetzt traurig. Bitte warten Sie.", en: "That key belongs to Mr Huber. He's sad now. Please hold." },
  { de: "Sie werden verbunden … mit einem Verband. Bitte warten Sie.", en: "You're being put through … a lot. Please hold." },
];
/** At last! */
export const HUMAN: T[] = [
  { de: "Guten Tag, hier ist ein Mensch! Haben Sie schon versucht, es aus- und wieder einzuschalten? … Ach so. ICH war ausgeschaltet.", en: "Good day, this is a human! Have you tried turning it off and on again? … Oh. I was the one turned off." },
  { de: "Hallo? Huch, ein Anrufer! Das hatten wir noch nie. Moment, ich stecke den Stecker wieder ein. So.", en: "Hello? Oh my, a caller! We've never had one. Wait, I'll put the plug back in. There." },
];

export function nextMenu(w: MenuWorld, used: string[]): { id: string; prompt: Prompt } {
  for (let left = Object.keys(MENUS).filter((id) => !used.includes(id)); left.length; ) {
    const id = left[upTo(w, 0, left.length - 1)];
    const prompt = MENUS[id](w);
    if (prompt) return { id, prompt };
    left = left.filter((x) => x !== id);
  }
  return { id: "middle", prompt: MENUS.middle(w)! };
}
