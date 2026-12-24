/**
 * "Locked in!": an escape room. It's two in the morning, Bruno has locked up, and the code for the door is hidden in three
 * rooms. Everybody may go wherever they like, what one finds belongs to all. Numbers, patterns and hiding places are new
 * every time.
 */
import type { Lang } from "./lang";

export const ESCAPE = {
  /** Minutes until the cleaners come, seconds a wrong code and a hint from Paul cost. */
  minutes: 9,
  wrong: 20,
  hint: 30,
  intro: 7,
  binders: 5,
};
export type EscRoom = "office" | "archive" | "boss";
export type EscColour = "red" | "yellow" | "green" | "blue";
export type EscItem = "coin" | "biscuit" | "key";
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });

export const ESC_ROOMS: { id: EscRoom; emoji: string; name: T }[] = [
  { id: "office", emoji: "☎️", name: t("Grossraumbüro", "Open-Plan Office") },
  { id: "archive", emoji: "🗄️", name: t("Archiv", "Archive") },
  { id: "boss", emoji: "👔", name: t("Brunos Büro", "Bruno's Office") },
];
export const ESC_COLOURS: Record<EscColour, { dot: string; css: string; name: T }> = {
  red: { dot: "🔴", css: "#ff5a4a", name: t("Rot", "Red") },
  yellow: { dot: "🟡", css: "#ffc63b", name: t("Gelb", "Yellow") },
  green: { dot: "🟢", css: "#4fc78a", name: t("Grün", "Green") },
  blue: { dot: "🔵", css: "#5b9cff", name: t("Blau", "Blue") },
};
export const ESC_ITEMS: Record<EscItem, { emoji: string; name: T }> = {
  coin: { emoji: "🪙", name: t("Eine Münze", "A coin") },
  biscuit: { emoji: "🍪", name: t("Ein Keks", "A biscuit") },
  key: { emoji: "🗝️", name: t("Ein kleiner Schlüssel", "A little key") },
};
/** Where a coin and a key can be, and what is there if they aren't. */
export const COIN_PLACES = ["sofa", "boxes", "trophy"] as const;
export const KEY_PLACES = ["plant", "skeleton", "aquarium"] as const;

/** Everything one can touch: in which room, and what one reads. {n} is a number, "found" is for the hiding places. */
export interface EscThing {
  id: string;
  room: EscRoom;
  name: T;
  say: T[];
  found?: T;
}
const x = (id: string, room: EscRoom, name: [string, string], say: [string, string][], found?: [string, string]): EscThing => ({ id, room, name: t(...name), say: say.map((y) => t(...y)), found: found && t(...found) });
export const ESC_THINGS: EscThing[] = [
  // the open-plan office
  x("door", "office", ["Die Tür", "The door"], [["Abgeschlossen. Am Zahlenschloss klebt ein Zettel: «Reihenfolge wie meine Tassen. B.»", "Locked. There's a note on the keypad: “Same order as my mugs. B.”"]]),
  x("board", "office", ["Das Whiteboard", "The whiteboard"], [["🔴 = alle Tauben auf den BILDERN im ganzen Haus. (Gudrun zählt nicht. Sie ist beleidigt.)", "🔴 = all the pigeons in the PICTURES in the whole house. (Gudrun doesn't count. She's offended.)"]]),
  x("sofa", "office", ["Das Sofa", "The sofa"], [["Krümel, ein Knopf, noch mehr Krümel. Das Sofa rülpst.", "Crumbs, a button, more crumbs. The sofa burps."], ["Hier war schon jemand. Das warst du.", "Somebody has been here before. It was you."]], ["Zwischen den Kissen steckt eine Münze! Und ein Zahn. Den Zahn lassen wir.", "There's a coin between the cushions! And a tooth. Let's leave the tooth."]),
  x("plant", "office", ["Die Zimmerpflanze", "The pot plant"], [["Eine Plastikpflanze. Jemand hat sie trotzdem ertränkt.", "A plastic plant. Somebody has drowned it anyway."], ["Du giesst sie sicherheitshalber nochmal.", "You water it again, just to be safe."]], ["Im Topf, unter der Plastikerde: ein kleiner Schlüssel!", "In the pot, below the plastic soil: a little key!"]),
  x("machine", "office", ["Der Snack-Automat", "The snack machine"], [["Nimmt nur Münzen. Karten isst er auf.", "Coins only. It eats cards."], ["Klonk! Ein Keks. Er ist vom letzten Jahr, aber Tauben sind nicht wählerisch.", "Clunk! A biscuit. It's from last year, but pigeons aren't fussy."], ["Leer. Der Automat rumpelt zufrieden.", "Empty. The machine rumbles contentedly."]]),
  x("pigeon", "office", ["Gudrun", "Gudrun"], [["Gurr. Sie hat einen Zettel am Bein. Sie schaut auf deine Hände. Leer. Gurr.", "Coo. There's a note on her leg. She looks at your hands. Empty. Coo."], ["Sie nimmt den Keks und lässt den Zettel fallen: «🔵 = Ich wollte {n} Kekse. Ich habe EINEN bekommen. So viele fehlen.»", "She takes the biscuit and drops the note: “🔵 = I wanted {n} biscuits. I got ONE. That's how many are missing.”"], ["Sie kaut. Mit geschlossenen Augen.", "She's chewing. With her eyes closed."]]),
  x("phone", "office", ["Das Telefon", "The phone"], [["Tuuut. «Sie rufen ausserhalb der Geschäftszeiten an. Bitte bleiben Sie dran. Für immer.»", "Beeep. “You are calling outside business hours. Please hold the line. Forever.”"], ["Du rufst dich selber an. Besetzt.", "You call yourself. Engaged."]]),
  x("printer", "office", ["Der Drucker", "The printer"], [["Papierstau. Auch nachts um zwei.", "Paper jam. Even at two in the morning."], ["Er druckt ein einzelnes Wort: «Nein.»", "It prints a single word: “No.”"]]),
  // the archive
  x("binders", "archive", ["Die Ordner", "The binders"], [["Fünf Ordner: «Verträge», «Verträge (echt)», «Rechnungen», «Kuchen» und «Nicht öffnen». Manche stehen kopf.", "Five binders: “Contracts”, “Contracts (real)”, “Bills”, “Cake” and “Do not open”. Some are upside down."]]),
  x("fuses", "archive", ["Der Sicherungskasten", "The fuse box"], [["Fünf Schalter. Daneben steht mit Filzstift: «Wie die Ordner, du Genie.»", "Five switches. Next to them somebody wrote: “Like the binders, genius.”"]]),
  x("clock", "archive", ["Die Wanduhr", "The wall clock"], [["Stehen geblieben. Schon 1987. Sie hat trotzdem zweimal am Tag recht.", "Stopped. In 1987. It's still right twice a day."]]),
  x("boxes", "archive", ["Die Kartons", "The boxes"], [["In der Schachtel ist eine Schachtel, und in der ist eine Schachtel.", "In the box there is a box, and in that there is a box."], ["Du legst alles ordentlich zurück. Nein, tust du nicht.", "You put it all back neatly. No, you don't."]], ["In der kleinsten Schachtel klimpert es: eine Münze!", "Something jingles in the smallest box: a coin!"]),
  x("skeleton", "archive", ["Herr Kümmerling", "Mr Withers"], [["Ein Skelett mit Krawatte. Am Revers: «Praktikant seit 1974».", "A skeleton with a tie. On the lapel: “Intern since 1974”."], ["Du gibst ihm die Hand. Er behält sie nicht.", "You shake his hand. It comes off."]], ["In der Brusttasche von Herrn Kümmerling steckt ein kleiner Schlüssel. Danke, Herr Kümmerling!", "There's a little key in Mr Withers' breast pocket. Thank you, Mr Withers!"]),
  x("mouse", "archive", ["Das Mauseloch", "The mouse hole"], [["Zwei Augen. Ein winziges Schild: «Mittagspause».", "Two eyes. A tiny sign: “Lunch break”."], ["Die Maus schiebt dir einen Zettel heraus: «Miete fällig».", "The mouse pushes out a note: “Rent is due”."]]),
  // Bruno's office
  x("portrait", "boss", ["Das Porträt", "The portrait"], [["Bruno in Öl. Er schaut dir nach. Unten steht: «Nur im rechten Licht zeige ich, was in mir steckt.»", "Bruno in oils. His eyes follow you. Below it says: “Only in the right light do I show what's in me.”"], ["Im violetten Licht leuchtet ihm eine Zahl von der Stirn: 🟢 = {n}", "In the violet light a number glows on his forehead: 🟢 = {n}"]]),
  x("drawer", "boss", ["Die Schublade", "The drawer"], [["Abgeschlossen. Ein sehr kleines Schlüsselloch.", "Locked. A very small keyhole."], ["Der Schlüssel passt! Ein Zettel: «🟡 = die Stunde, in der im Archiv die Zeit stehen blieb.»", "The key fits! A note: “🟡 = the hour at which time stood still in the archive.”"], ["Ausser dem Zettel liegt da nur ein Foto von Gudrun. Mit Herzchen.", "Apart from the note there's only a photo of Gudrun. With little hearts."]]),
  x("mugs", "boss", ["Die Tassen", "The mugs"], [["Vier Tassen, ganz genau ausgerichtet. Wehe, jemand verschiebt eine.", "Four mugs, lined up exactly. Woe betide anyone who moves one."]]),
  x("aquarium", "boss", ["Das Aquarium", "The aquarium"], [["Der Goldfisch schaut dich an. Er hat dich schon vergessen.", "The goldfish looks at you. It has already forgotten you."], ["Der Goldfisch schaut dich an. Er sieht dich zum ersten Mal.", "The goldfish looks at you. It has never seen you before."]], ["Im Schatzkästchen am Grund liegt ein kleiner Schlüssel! Dein Ärmel ist jetzt nass.", "There's a little key in the treasure chest at the bottom! Now your sleeve is wet."]),
  x("trophy", "boss", ["Der Pokal", "The trophy"], [["«Bester Chef, 3. Platz.» Es gab drei Teilnehmer.", "“Best Boss, 3rd place.” There were three contestants."], ["Du polierst ihn. Jetzt steht da: «Teilgenommen».", "You polish it. Now it says: “Took part”."]], ["Im Pokal liegt eine Münze! Vermutlich das Preisgeld.", "There's a coin in the trophy! Probably the prize money."]),
  x("chair", "boss", ["Der Chefsessel", "The boss's chair"], [["Du setzt dich. Du fühlst dich sofort lauter.", "You sit down. You instantly feel louder."], ["DU DREHST DICH IM KREIS! GEHALTSERHÖHUNG FÜR ALLE!", "YOU SPIN ROUND! A PAY RISE FOR EVERYBODY!"]]),
];
export const escThing = (id: unknown) => ESC_THINGS.find((y) => y.id === id);

/** What Paul says on the phone: always about the next thing that is still open. */
export const PAUL_HELPS: Record<string, T> = {
  coin: t("Paul: «Für den Automaten braucht ihr eine Münze. Ich verliere meine immer im Sofa, in Kartons oder in Pokalen.»", "Paul: “You need a coin for the machine. I always lose mine in the sofa, in boxes or in trophies.”"),
  machine: t("Paul: «Ihr habt eine Münze? Der Snack-Automat im Büro freut sich.»", "Paul: “You've got a coin? The snack machine in the office would love it.”"),
  pigeon: t("Paul: «Gudrun macht für einen Keks alles. Wirklich alles.»", "Paul: “Gudrun does anything for a biscuit. Really anything.”"),
  key: t("Paul: «Brunos Schublade ist abgeschlossen. Der Schlüssel liegt bei der Pflanze, bei Herrn Kümmerling oder beim Fisch.»", "Paul: “Bruno's drawer is locked. The key is with the plant, with Mr Withers or with the fish.”"),
  drawer: t("Paul: «Ein kleiner Schlüssel? Probiert Brunos Schublade.»", "Paul: “A little key? Try Bruno's drawer.”"),
  clock: t("Paul: «Die Uhr im Archiv steht. Schaut auf den kleinen Zeiger.»", "Paul: “The clock in the archive has stopped. Look at the short hand.”"),
  fuses: t("Paul: «Der Sicherungskasten im Archiv: Schalter rauf, wo der Ordner richtig steht, runter, wo er kopfsteht.»", "Paul: “The fuse box in the archive: switch up where the binder stands the right way, down where it's upside down.”"),
  portrait: t("Paul: «Jetzt ist violettes Licht an! Schaut Bruno mal auf die Stirn.»", "Paul: “The violet light is on now! Have a look at Bruno's forehead.”"),
  count: t("Paul: «Rot? Zählt die Tauben auf den Bildern in ALLEN drei Räumen zusammen.»", "Paul: “Red? Add up the pigeons in the pictures in ALL three rooms.”"),
  door: t("Paul: «Ihr habt alles! Die Reihenfolge der Farben steht auf Brunos Tassenregal.»", "Paul: “You've got everything! The order of the colours is on Bruno's mug shelf.”"),
};

export interface EscapeView {
  stage: "intro" | "play" | "end";
  startAt: number;
  endsAt: number;
  /** Who is where. */
  where: Record<string, EscRoom>;
  items: EscItem[];
  /** What has been done: "machine", "pigeon", "drawer", "uv", and which places have been searched. */
  done: string[];
  /** Everything somebody has already looked at: that is what the notebook is made of. */
  seen: string[];
  /** To draw the rooms: pictures of pigeons per room, the hand of the clock, how the binders stand, the mugs. */
  birds: Record<EscRoom, number>;
  hour: number;
  binders: boolean[];
  switches: boolean[];
  mugs: EscColour[];
  /** Only once the light is on, and once Gudrun has had her biscuit. */
  green: number | null;
  wanted: number | null;
  /** What has happened, the newest last. */
  log: { n: number; by: string; thing: string; text: T }[];
  tries: number;
  hints: number;
  result: { won: boolean; seconds: number; code: string } | null;
}
/** The names of the ranks, by seconds needed. */
export const ESC_RANKS: { within: number; emoji: string; name: T }[] = [
  { within: 150, emoji: "🥷", name: t("Meisterdiebe (im Ruhestand)", "Master Thieves (Retired)") },
  { within: 270, emoji: "🕵️", name: t("Nachtdetektive", "Night Detectives") },
  { within: 400, emoji: "🔦", name: t("Taschenlampen-Profis", "Torch Professionals") },
  { within: Infinity, emoji: "🥱", name: t("Gerade noch vor der Putzkolonne", "Just Ahead of the Cleaners") },
];
export const escRank = (seconds: number) => ESC_RANKS.find((r) => seconds <= r.within)!;
/** The clock on the wall of the screen: from two to six in the morning. */
export function nightTime(share: number): string {
  const m = Math.round(Math.max(0, Math.min(1, share)) * 240);
  return `0${2 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}
