/**
 * The motto of the day: from the second day on, one rule for the whole shift that changes HOW you talk.
 * Whoever follows it gets extra trust. The same check runs on the server (counts) and in the browser (lights up while typing).
 */
import type { Lang } from "./lang";

export type MottoId = "rhyme" | "question" | "telegram" | "word" | "letters" | "whisper" | "pirate" | "story" | "animal" | "name" | "key" | "abc" | "recipe" | "count" | "parrot" | "double";
export interface Motto {
  id: MottoId;
  /**
   * The word of the day, or the broken key ("" = not needed). Mottos of the whole team remember here how far they are:
   * the next letter (abc), the last number (count), the dish and what is still missing in it ("Dish|onion|fog").
   */
  extra: string;
  /** Mottos of the whole team: steps done towards the next prize (0 to MOTTO_TEAM.steps − 1). */
  step?: number;
}
/** Every five steps the whole team gets a little money. */
export const MOTTO_TEAM = { steps: 5, prize: 60 };
/** These are worked through together: what one says, the next one carries on from. */
export const teamMotto = (id: MottoId) => id === "abc" || id === "recipe" || id === "count";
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
  { id: "abc", emoji: "🔠", trust: 5, name: { de: "ABC-Tag", en: "ABC Day" }, rule: { de: "Der nächste Satz beginnt mit «{x}», der danach mit dem nächsten Buchstaben. Alle zusammen!", en: "The next sentence starts with “{x}”, the one after that with the next letter. All together!" }, example: { de: "Alle Toaster husten heute.", en: "All toasters are coughing today." } },
  { id: "recipe", emoji: "🍲", trust: 5, name: { de: "Rezept-Tag", en: "Recipe Day" }, rule: { de: "Schmuggelt die Zutaten in eure Sätze. Heute kocht ihr: {x}.", en: "Smuggle the ingredients into your sentences. Today you are cooking: {x}." }, example: { de: "", en: "" } },
  { id: "count", emoji: "⏳", trust: 4, name: { de: "Countdown-Tag", en: "Countdown Day" }, rule: { de: "In jedem Satz eine Zahl, und zwar eine kleinere als die letzte im Team.", en: "A number in every sentence, and a smaller one than the team's last." }, example: { de: "Noch 57 Krümel, dann platzt er.", en: "Only 57 crumbs left and it will burst." } },
  { id: "parrot", emoji: "🦜", trust: 4, name: { de: "Papageien-Tag", en: "Parrot Day" }, rule: { de: "Greift ein Wort auf, das der Anrufer gerade gesagt hat. Jedes Mal ein anderes.", en: "Pick up a word the caller has just said. A new one every time." }, example: { de: "", en: "" } },
  { id: "double", emoji: "🧦", trust: 5, name: { de: "Doppelt-doppelt-Tag", en: "Double-double Day" }, rule: { de: "Sagt ein Wort gleich zweimal hintereinander. Jedes Mal ein anderes.", en: "Say one word twice in a row. A new one every time." }, example: { de: "Ihr Toaster hustet ganz, ganz schlimm.", en: "Your toaster has a very, very bad cough." } },
];
export const mottoDef = (id: MottoId) => MOTTOS.find((m) => m.id === id)!;
export const mottoText = (m: Motto, lang: Lang) => mottoDef(m.id).rule[lang].replace("{x}", m.id === "recipe" ? m.extra.split("|")[0] : m.extra);

/** Words of the day, German and English side by side. */
const WORDS: Record<Lang, string[]> = {
  de: ["Gurke", "Posaune", "Flamingo", "Kartoffelsalat", "Gummistiefel", "Zwieback", "Heissluftballon", "Schnurrbart"],
  en: ["gherkin", "trombone", "flamingo", "potato", "wellies", "biscuit", "balloon", "moustache"],
};
const KEYS: Record<Lang, string[]> = { de: ["u", "o", "m", "g", "k"], en: ["u", "m", "c", "g", "p"] };

/** Dish and five ingredients, German and English side by side. */
const RECIPES: Record<Lang, string[]> = {
  de: ["Gespenster-Gulasch|Zwiebel|Nebel|Socke|Pfeffer|Mond", "Omas Notfallsuppe|Butter|Löffel|Kartoffel|Honig|Donner", "Piratenpizza|Käse|Anker|Tomate|Möwe|Schatz", "Büro-Eintopf|Kaffee|Stempel|Karotte|Keks|Drucker", "Raketen-Raclette|Gurke|Rakete|Senf|Stern|Schinken", "Kuchen des Grauens|Mehl|Spinne|Zucker|Gummistiefel|Kirsche"],
  en: ["Ghost goulash|onion|fog|sock|pepper|moon", "Granny's emergency soup|butter|spoon|potato|honey|thunder", "Pirate pizza|cheese|anchor|tomato|seagull|treasure", "Office stew|coffee|stamp|carrot|biscuit|printer", "Rocket raclette|gherkin|rocket|mustard|comet|ham", "Cake of doom|flour|spider|sugar|wellies|cherry"],
};
/** No sentence starts with these three. */
const ALPHABET = [..."abcdefghijklmnoprstuvwz"].map((x) => x.toUpperCase());

/** Somebody has followed a motto of the whole team: where it goes on from here, and whether five steps are full. */
export function mottoNext(m: Motto, key: string, lang: Lang): { motto: Motto; full: boolean } {
  const step = (m.step ?? 0) + 1;
  const full = step >= MOTTO_TEAM.steps;
  const on = (extra: string): { motto: Motto; full: boolean } => ({ motto: { ...m, extra, step: full ? 0 : step }, full });
  if (m.id === "abc") return on(ALPHABET[(ALPHABET.indexOf(m.extra) + 1) % ALPHABET.length]);
  if (m.id === "count") return on(full ? "" : key);
  const [dish, ...left] = m.extra.split("|");
  const at = RECIPES[lang].findIndex((x) => x.startsWith(`${dish}|`));
  return on(full ? RECIPES[lang][(at + 1) % RECIPES[lang].length] : [dish, ...left.filter((x) => x.toLowerCase() !== key)].join("|"));
}

/** Today's motto; never the same one twice in a row. */
export function pickMotto(lang: Lang, random: () => number, last = "", fixed?: MottoId): Motto {
  const pool = MOTTOS.filter((m) => (fixed ? m.id === fixed : m.id !== last));
  const { id } = pool[Math.floor(random() * pool.length)];
  const extras = id === "word" ? WORDS[lang] : id === "key" ? KEYS[lang] : id === "abc" ? ["A"] : id === "recipe" ? RECIPES[lang] : [""];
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

const NUMBERS: Record<Lang, Record<string, number>> = {
  de: { null: 0, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, zwanzig: 20, dreissig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90, hundert: 100, tausend: 1000, million: 1e6 },
  en: { zero: 0, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, million: 1e6 },
};
/** Every number in the text, in digits or as a word: "1'000", "57", "zwölf". */
const numbersIn = (text: string, lang: Lang): number[] => [
  ...[...text.matchAll(/\d+(?:['’]\d{3})*/g)].map((x) => Number(x[0].replace(/\D/g, ""))).filter((n) => n < 1e12),
  ...wordsOf(text.replace(/ß/g, "ss")).flatMap((w) => (Object.hasOwn(NUMBERS[lang], w) ? [NUMBERS[lang][w]] : [])),
];
/** The words of the caller that are worth picking up. */
export const heardWords = (heard: string): string[] => [...new Set(wordsOf(heard))].filter((w) => w.length >= 4 && !SMALL.has(w));
/** The same word, maybe with another ending: "Buch", "Büchern" no, "Toaster", "Toastern" yes. */
const sameWord = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 4 && Math.abs(a.length - b.length) <= 2 && (a.startsWith(b) || b.startsWith(a)));

export interface MottoContext {
  /** What the caller said last, for the parrot day. */
  heard?: string;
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
    case "abc":
      return words.length >= 3 && words[0].normalize("NFD")[0].toUpperCase() === m.extra ? m.extra : null;
    case "recipe":
      return words.length >= 3 ? (m.extra.split("|").slice(1).map((x) => x.toLowerCase()).find((x) => words.some((w) => (x.length >= 5 ? w.includes(x) : w.startsWith(x) && w.length <= x.length + 2))) ?? null) : null;
    case "count": {
      if (words.length < 2) return null;
      // the last ones have to leave some room below
      const room = MOTTO_TEAM.steps - 1 - (m.step ?? 0);
      const fit = numbersIn(text, ctx.lang).filter((n) => n >= room && (m.extra === "" || n < Number(m.extra)));
      return fit.length ? String(Math.max(...fit)) : null;
    }
    case "parrot":
      return words.length >= 3 ? firstNew(heardWords(ctx.heard ?? "").filter((h) => words.some((w) => sameWord(w, h)))) : null;
    case "double":
      return words.length >= 3 ? firstNew(words.filter((w, i) => w === words[i + 1] && !/^(der|die|das|den|dem|that|had)$/.test(w))) : null;
    case "key":
      return words.length >= 4 && !text.toLowerCase().includes(m.extra) ? "" : null;
  }
}
