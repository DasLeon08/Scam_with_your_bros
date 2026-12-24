/**
 * Pass it on: everybody writes one sentence of a call and only sees the last one before it. In the end a caller hears
 * the whole thing. Here are the five steps, the ingredients, and what Paul writes when somebody is missing.
 */
import type { Lang } from "./lang";

export type PostStep = "who" | "what" | "proof" | "price" | "deal";
export const POST_STEPS: { id: PostStep; emoji: string; title: Record<Lang, string>; ask: Record<Lang, string>; hint: Record<Lang, string> }[] = [
  { id: "who", emoji: "📞", title: { de: "Die Begrüssung", en: "The Greeting" }, ask: { de: "Wer ruft an, und aus welcher absurden Abteilung?", en: "Who is calling, and from which absurd department?" }, hint: { de: "Guten Tag, hier ist…", en: "Hello, this is…" } },
  { id: "what", emoji: "😱", title: { de: "Das Problem", en: "The Problem" }, ask: { de: "Was ist passiert? Je schlimmer, desto besser.", en: "What happened? The worse, the better." }, hint: { de: "Leider ist etwas Furchtbares passiert…", en: "I'm afraid something terrible has happened…" } },
  { id: "proof", emoji: "🔬", title: { de: "Der Beweis", en: "The Proof" }, ask: { de: "Warum sollte man das glauben?", en: "Why should anybody believe that?" }, hint: { de: "Das haben wir geprüft, und zwar…", en: "We have tested it, and…" } },
  { id: "price", emoji: "💰", title: { de: "Der Preis", en: "The Price" }, ask: { de: "Was kostet die Rettung, und was bekommt man dafür?", en: "What does the rescue cost, and what do you get for it?" }, hint: { de: "Für nur … Bro-Bucks…", en: "For only … Bro-Bucks…" } },
  { id: "deal", emoji: "🤝", title: { de: "Der Schluss", en: "The Ending" }, ask: { de: "Mach den Deal klar. Oder mach alles noch schlimmer.", en: "Close the deal. Or make everything even worse." }, hint: { de: "Also, abgemacht?", en: "So, do we have a deal?" } },
];

export const POST = {
  write: 70,
  /** Reading: a pause per sentence, and for every letter (milliseconds). */
  line: 1700,
  letter: 48,
  heart: 14,
  trust: 50,
  /** Trust for a used ingredient, and what the caller has to feel in the end to pay. */
  ingredient: 6,
  pays: 58,
  /** One bad sentence never ruins the whole story. */
  worst: -14,
};

export interface Ingredient {
  emoji: string;
  de: string;
  en: string;
}
export const INGREDIENTS: Ingredient[] = [
  ["🥒", "Gurke", "gherkin"], ["🎺", "Trompete", "trumpet"], ["🦩", "Flamingo", "flamingo"], ["🧦", "Socke", "sock"], ["🐌", "Schnecke", "snail"], ["👵", "Oma", "grandma"],
  ["🧀", "Käse", "cheese"], ["🚀", "Rakete", "rocket"], ["🥔", "Kartoffel", "potato"], ["🎩", "Zylinder", "top hat"], ["🐐", "Ziege", "goat"], ["🛁", "Badewanne", "bathtub"],
  ["🌋", "Vulkan", "volcano"], ["🧻", "Klopapier", "toilet paper"], ["🦆", "Ente", "duck"], ["🎷", "Saxofon", "saxophone"], ["🧄", "Knoblauch", "garlic"], ["🦖", "Dinosaurier", "dinosaur"],
  ["🧲", "Magnet", "magnet"], ["🥨", "Brezel", "pretzel"], ["👑", "König", "king"], ["🪆", "Puppe", "doll"], ["🧹", "Besen", "broom"], ["🐙", "Krake", "octopus"],
  ["🎻", "Geige", "violin"], ["🌮", "Taco", "taco"], ["🛸", "Ufo", "ufo"], ["🦷", "Zahn", "tooth"], ["🍌", "Banane", "banana"], ["🧞", "Flaschengeist", "genie"],
].map(([emoji, de, en]) => ({ emoji, de, en }));
/** "Gurkensalat" and "Gurken" count, too; plurals with an umlaut are close enough. */
export function usesIngredient(text: string, x: Ingredient, lang: Lang): boolean {
  const plain = (s: string) => s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
  return plain(text).includes(plain(x[lang]).replace(/e$/, ""));
}

/** Paul helps out: for somebody who plays alone, was too slow, or has left. {thing} is what the scheme is about. */
export const PAUL_WRITES: Record<PostStep, Record<Lang, string[]>> = {
  who: {
    de: ["Guten Tag, hier ist Paul von Bros Inc., Abteilung für Dinge, die komisch riechen.", "Hallo! Bros Inc. am Apparat. Also, ich glaube zumindest, dass das mein Apparat ist.", "Hier ist Bros Inc., Abteilung Drama. Bitte setzen Sie sich, und holen Sie Taschentücher."],
    en: ["Hello, this is Paul from Bros Inc., department for things that smell funny.", "Hello! Bros Inc. on the phone. At least I think this is my phone.", "This is Bros Inc., drama department. Please sit down and get some tissues."],
  },
  what: {
    de: ["Es ist leider etwas passiert, und die Feuerwehr lacht noch immer.", "Wir haben Grund zur Annahme, dass es nachts heimlich tanzt.", "Es hat bei uns angerufen und geweint. Geweint!"],
    en: ["I'm afraid something has happened, and the fire brigade is still laughing.", "We have reason to believe that it secretly dances at night.", "It called us and cried. It cried!"],
  },
  proof: {
    de: ["Laut unserer Studie sind 87 Prozent aller Nachbarn schon umgezogen.", "Das ist offiziell geprüft, von einem Dackel mit Diplom.", "Meine Tante hatte das auch, und heute ist sie Bürgermeisterin von Unterquietsch."],
    en: ["According to our study, 87 percent of all neighbours have already moved out.", "It's officially tested, by a dachshund with a diploma.", "My aunt had that, too, and today she is the mayor of Lower Squeakham."],
  },
  price: {
    de: ["Das kostet nur 200 Bro-Bucks, und Sie bekommen gratis einen Applaus dazu.", "Für 150 Bro-Bucks kommen wir vorbei und reden streng mit ihm.", "Normalerweise 900, aber weil Dienstag ist, nur 220 Bro-Bucks."],
    en: ["It's only 200 Bro-Bucks, and you get a free round of applause.", "For 150 Bro-Bucks we'll come round and have a stern word with it.", "Normally 900, but because it's Tuesday, only 220 Bro-Bucks."],
  },
  deal: {
    de: ["Also abgemacht? Ich habe schon Konfetti in der Hand.", "Sagen Sie einfach Ja, dann hört das Summen auf. Vielleicht.", "Sind wir uns einig? Der Dackel wartet im Auto."],
    en: ["So, deal? I'm already holding the confetti.", "Just say yes and the humming will stop. Maybe.", "Do we have a deal? The dachshund is waiting in the car."],
  },
};
