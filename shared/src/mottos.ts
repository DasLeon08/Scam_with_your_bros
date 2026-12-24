/**
 * The motto of the day: from the second day on, one rule for the whole shift that changes HOW you talk.
 * Whoever follows it gets extra trust. The same check runs on the server (counts) and in the browser (lights up while typing).
 */
import type { Lang } from "./lang";

export type MottoId = "rhyme" | "question" | "telegram" | "word" | "letters" | "whisper" | "pirate" | "story" | "animal" | "name" | "key";
export interface Motto {
  id: MottoId;
  /** The word of the day, or the broken key ("" = not needed). */
  extra: string;
}
export interface MottoDef {
  id: MottoId;
  emoji: string;
  /** Trust for every sentence that follows it. */
  trust: number;
  name: Record<Lang, string>;
  /** {x} is the word or the key. */
  rule: Record<Lang, string>;
  example: Record<Lang, string>;
}

export const MOTTOS: MottoDef[] = [
  { id: "rhyme", emoji: "🎵", trust: 6, name: { de: "Reim-Tag", en: "Rhyme Day" }, rule: { de: "Reimt euch! Jeder neue Reim zählt.", en: "Make it rhyme! Every new rhyme counts." }, example: { de: "Ihr Toaster hustet, der Kuchen ist verkrustet.", en: "Your toaster is ill, so take this pill." } },
  { id: "question", emoji: "❓", trust: 3, name: { de: "Fragen-Tag", en: "Question Day" }, rule: { de: "Redet nur in Fragen.", en: "Only talk in questions." }, example: { de: "Wussten Sie, dass Ihr Toaster hustet?", en: "Did you know that your toaster is coughing?" } },
  { id: "telegram", emoji: "📠", trust: 4, name: { de: "Telegramm-Tag", en: "Telegram Day" }, rule: { de: "Höchstens fünf Wörter. Stopp.", en: "Five words at most. Stop." }, example: { de: "Toaster hat Virus. Hustet stark.", en: "Toaster has virus. Coughs badly." } },
  { id: "word", emoji: "🥒", trust: 4, name: { de: "Wort des Tages", en: "Word of the Day" }, rule: { de: "Baut das Wort «{x}» in den Satz ein.", en: "Put the word “{x}” into your sentence." }, example: { de: "", en: "" } },
  { id: "letters", emoji: "🔤", trust: 6, name: { de: "Buchstaben-Tag", en: "Letter Day" }, rule: { de: "Drei Wörter mit demselben Anfangsbuchstaben.", en: "Three words that start with the same letter." }, example: { de: "Tolle Toaster tanzen.", en: "Terrific toasters tango." } },
  { id: "whisper", emoji: "🤫", trust: 3, name: { de: "Flüster-Tag", en: "Whisper Day" }, rule: { de: "Der Chef schläft: keine Grossbuchstaben, keine Ausrufezeichen.", en: "The boss is asleep: no capital letters, no exclamation marks." }, example: { de: "psst, ihr toaster hat einen virus.", en: "psst, your toaster has a virus." } },
  { id: "pirate", emoji: "🏴‍☠️", trust: 5, name: { de: "Piraten-Tag", en: "Pirate Day" }, rule: { de: "Redet wie Piraten: Arr, Ahoi, Klabauter, Planke …", en: "Talk like pirates: arr, ahoy, matey, plank …" }, example: { de: "Ahoi! Euer Toaster muss über die Planke!", en: "Ahoy! Yer toaster must walk the plank!" } },
  { id: "story", emoji: "📜", trust: 4, name: { de: "Märchen-Tag", en: "Fairy Tale Day" }, rule: { de: "Holt weit aus: mindestens 14 Wörter pro Satz.", en: "Take your time: at least 14 words in every message." }, example: { de: "Es war einmal ein Toaster, der hustete so laut, dass im ganzen Dorf die Krümel flogen.", en: "Once upon a time there was a toaster that coughed so loudly that all the crumbs in the village flew away." } },
  { id: "animal", emoji: "🦆", trust: 5, name: { de: "Tier-Tag", en: "Animal Day" }, rule: { de: "In jedem Satz ein Tier, jedes Mal ein anderes.", en: "An animal in every sentence, a new one every time." }, example: { de: "Ihr Toaster hustet wie ein Walross.", en: "Your toaster coughs like a walrus." } },
  { id: "name", emoji: "🏷️", trust: 3, name: { de: "Namens-Tag", en: "Name Day" }, rule: { de: "Nennt den Anrufer in jedem Satz beim Namen.", en: "Call the caller by name in every sentence." }, example: { de: "Gustav, Ihr Toaster hat einen Virus, Gustav.", en: "Gustav, your toaster has a virus, Gustav." } },
  { id: "key", emoji: "⌨️", trust: 7, name: { de: "Die Taste klemmt", en: "The Key Is Stuck" }, rule: { de: "Schreibt ganz ohne den Buchstaben «{x}».", en: "Write without the letter “{x}”." }, example: { de: "", en: "" } },
];
export const mottoDef = (id: MottoId) => MOTTOS.find((m) => m.id === id)!;
export const mottoText = (m: Motto, lang: Lang) => mottoDef(m.id).rule[lang].replace("{x}", m.extra);

/** Words of the day, German and English side by side. */
const WORDS: Record<Lang, string[]> = {
  de: ["Gurke", "Posaune", "Flamingo", "Kartoffelsalat", "Gummistiefel", "Zwieback", "Heissluftballon", "Schnurrbart"],
  en: ["gherkin", "trombone", "flamingo", "potato", "wellies", "biscuit", "balloon", "moustache"],
};
const KEYS: Record<Lang, string[]> = { de: ["u", "o", "m", "g", "k"], en: ["u", "m", "c", "g", "p"] };

/** Today's motto; never the same one twice in a row. */
export function pickMotto(lang: Lang, random: () => number, last = "", fixed?: MottoId): Motto {
  const pool = MOTTOS.filter((m) => (fixed ? m.id === fixed : m.id !== last));
  const { id } = pool[Math.floor(random() * pool.length)];
  const extras = id === "word" ? WORDS[lang] : id === "key" ? KEYS[lang] : [""];
  return { id, extra: extras[Math.floor(random() * extras.length)] };
}

/* ---------------- the check ---------------- */

/** Little words that rhyme and repeat all by themselves. */
const SMALL = new Set(
  "der die das den dem des wer wen wem wir ihr sie es er ich du mein dein sein kein ein eine einen einem einer eines meine deine seine keine meinen deinen seinen ihre ihren ihrem ihrer unser unsere und oder aber dass was wie wo so zu zum zur im in an am auf aus bei mit von vom vor für ist sind war hat hab haben wird werden nicht noch nur schon sehr auch als wenn dann denn doch mal ja nein hier dir mir uns euch euer eure the a an and or but that this these those his her hers its our your you we he she they them their is are was were has have had will would can could not no yes for from with into onto of to in on at as if then than so very just my me mine who what how here there it be been do does did i am".split(" "),
);
const wordsOf = (text: string): string[] => text.toLowerCase().match(/\p{L}+/gu) ?? [];

const VOWEL = /[aeiouyäöü]+/g;
/** The part of a word that has to match for a rhyme: from the last stressed vowel on. */
function tail(word: string): string {
  const w = word
    .replace(/qu/g, "kw")
    .replace(/ß/g, "ss")
    .replace(/ä/g, "e")
    .replace(/ö/g, "e")
    .replace(/ü/g, "i")
    .replace(/ie/g, "i")
    .replace(/([aeiou])h(?=[^aeiou]|$)/g, "$1")
    .replace(/dt|th|d$/g, "t")
    .replace(/ck/g, "k")
    .replace(/tz/g, "z")
    .replace(/ph|v/g, "f")
    .replace(/([a-z])\1/g, "$1");
  const vowels = [...w.matchAll(VOWEL)];
  if (!vowels.length) return "";
  let at = vowels.at(-1)!.index;
  // unstressed endings (Nas-e, Gart-en, Zahl-ung, call-ing) don't rhyme on their own
  const weak = /^(e|en|er|el|em|es|et|ern|eln|ent|ung|ungen|ing|et|est)$/;
  if (weak.test(w.slice(at)) && vowels.length > 1) at = vowels.at(-2)!.index;
  const end = w.slice(at);
  return end.length >= 2 ? end : "";
}
/** Two different words of the text that rhyme ("nase+hase"), or "". */
export function rhymeIn(text: string): string {
  const words = [...new Set(wordsOf(text))].filter((w) => w.length >= 3 && !SMALL.has(w));
  for (let i = 0; i < words.length; i++)
    for (let j = i + 1; j < words.length; j++) {
      const [a, b] = [words[i], words[j]];
      // "Kunde" and "Kaufkunde" is the same word, not a rhyme ("ill" and "pill" are fine)
      if (Math.abs(a.length - b.length) >= 3 && (a.endsWith(b) || b.endsWith(a))) continue;
      const t = tail(a);
      if (t && t === tail(b)) return [a, b].sort().join("+");
    }
  return "";
}

const PIRATE = /^(ar+h*|ahoi|ahoy|aye|yo|joho+|yoho+|klabauter\w*|planken?|plank|kaper\w*|kapern|entern?|entert|enterhaken|schatz\w*|schätze|goldschatz|anker\w*|segeln?|segelt|matrosen?|landratten?|landlubbers?|kombüse|papageien?|parrots?|säbel|cutlass|totenkopf\w*|käpt|käptn|käpten|steuerbord|backbord|starboard|port|smutje|galeere|holzbein|augenklappe|eyepatch|matey|mateys|treasures?|anchors?|sails?|scurvy|cap|capn|captain|deck|shiver|timbers|doubloons?|buccaneers?|kraken|piraten?|pirates?|booty|beute|rum|yer|ye)$/;
const ANIMALS =
  "hund hunde dackel katze katzen kater maus mäuse ratte hamster hase hasen kaninchen igel fuchs füchse wolf wölfe bär bären dachs otter biber elch hirsch reh pferd pferde pony esel zebra giraffe elefant elefanten nashorn nilpferd löwe löwen tiger panther gepard affe affen gorilla schimpanse faultier koala känguru panda kamel lama alpaka kuh kühe ochse schwein schweine ferkel schaf schafe ziege ziegen huhn hühner hahn küken ente enten gans gänse schwan taube tauben möwe möwen spatz amsel eule eulen adler falke geier pinguin pinguine papagei flamingo flamingos strauss storch kranich krähe rabe raben specht fisch fische hai haie wal wale delfin robbe walross seepferdchen krake tintenfisch qualle krabbe krebs hummer schnecke schnecken schildkröte schildkröten frosch frösche kröte molch eidechse krokodil krokodile schlange schlangen drache dino dinosaurier biene bienen wespe hummel ameise ameisen käfer marienkäfer schmetterling mücke fliege floh spinne spinnen wurm würmer regenwurm murmeltier maulwurf eichhörnchen waschbär stinktier wombat erdmännchen gürteltier ameisenbär meerschweinchen goldfisch forelle lachs karpfen " +
  "dog dogs dachshund cat cats kitten mouse mice rat rats hare rabbit rabbits bunny hedgehog fox foxes wolves bear bears badger beaver moose deer horse horses donkey giraffe elephant elephants rhino hippo lion lions panther monkey monkeys ape gorilla chimp sloth kangaroo camel llama alpaca cow cows ox pig pigs piglet sheep goat goats hen chicken chickens rooster duck ducks goose geese swan pigeon pigeons seagull seagulls sparrow blackbird owl owls eagle falcon vulture penguin penguins parrot parrots ostrich stork crane crow crows raven woodpecker fish shark sharks whale whales dolphin seal walrus seahorse octopus squid jellyfish crab lobster snail snails turtle turtles tortoise frog frogs toad newt lizard crocodile crocodiles snake snakes dragon dinosaur bee bees wasp bumblebee ant ants beetle ladybird ladybug butterfly mosquito fly flea spider spiders worm worms mole squirrel raccoon skunk meerkat armadillo anteater guinea trout salmon carp goldfish";
const ZOO = new Set(ANIMALS.split(" "));
/** "Rennschnecke" is a snail, too. */
const animalIn = (words: string[]) => words.map((w) => (ZOO.has(w) ? w : [...ZOO].find((z) => z.length >= 5 && w.length > z.length + 2 && w.endsWith(z)) ?? "")).filter(Boolean);

export interface MottoContext {
  lang: Lang;
  /** The caller's name, for the name day. */
  caller: string;
  /** What already counted in this call: the same rhyme only works once. */
  used?: ReadonlySet<string>;
}
/** Does the sentence follow the motto? Returns what counted (to remember it), or null. "" means: counts every time. */
export function mottoCheck(m: Motto, text: string, ctx: MottoContext): string | null {
  const words = wordsOf(text);
  const fresh = (key: string): string | null => (key && !ctx.used?.has(key) ? key : null);
  const firstNew = (keys: string[]) => keys.find((k) => !ctx.used?.has(k)) ?? null;
  switch (m.id) {
    case "rhyme":
      return fresh(rhymeIn(text));
    case "question":
      return words.length >= 3 && /\?\s*[\p{Extended_Pictographic}\s]*$/u.test(text) ? "" : null;
    case "telegram":
      return words.length >= 2 && text.trim().split(/\s+/).length <= 5 ? "" : null;
    case "word":
      return words.some((w) => w.includes(m.extra.toLowerCase())) && words.length >= 3 ? "" : null;
    case "letters": {
      const starts = new Map<string, Set<string>>();
      for (const w of words) if (w.length >= 3 && !SMALL.has(w)) starts.set(w[0], (starts.get(w[0]) ?? new Set<string>()).add(w));
      return fresh([...starts.values()].filter((s) => s.size >= 3).map((s) => [...s].sort().join("+"))[0] ?? "");
    }
    case "whisper":
      return words.length >= 3 && !/\p{Lu}|!/u.test(text) ? "" : null;
    case "pirate":
      return words.length >= 2 ? firstNew(words.filter((w) => PIRATE.test(w))) : null;
    case "story":
      return words.length >= 14 ? "" : null;
    case "animal":
      return firstNew(animalIn(words));
    case "name": {
      const names = wordsOf(ctx.caller).filter((w) => w.length >= 3 && !SMALL.has(w) && !["herr", "frau", "oma", "tante", "graf", "prof", "mrs", "miss", "granny", "count", "auntie"].includes(w));
      return words.length >= 3 && names.some((n) => words.includes(n)) ? "" : null;
    }
    case "key":
      return words.length >= 4 && !text.toLowerCase().includes(m.extra) ? "" : null;
  }
}
