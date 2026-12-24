/**
 * Callers who play by a rule of their own: a cat who only understands cat words, a gentleman on a line from 1890 who has
 * never heard of anything modern, an offended satnav who wants her directions followed, a retired sphinx who asks riddles, a fortune
 * teller who foresees your next word (don't say it!), and a man who means and understands the opposite of everything. The server and the live hint next
 * to the input use the same check.
 */
import type { Lang } from "./lang";

export type GimmickId = "cat" | "old" | "navi" | "riddle" | "taboo" | "flip";
export const GIMMICK = { cat: 4, catMiss: -4, old: 3, modern: -6, navi: 6, naviMiss: -3, riddle: 8, riddleMiss: -4, /** So many riddles solved, and she pays more. */ riddles: 3, riddlePay: 1.3, taboo: 7, tabooMiss: -6, flip: 4 };

type Words = Record<Lang, string[]>;
/** Cat words: each one counts once per call, so one "miaow" isn't enough. The first six are offered as buttons. */
export const CAT_WORDS: Words = {
  de: ["Miau", "Fisch", "Karton", "Leckerli", "Sonnenplatz", "Schnurr", "Wolle", "Maus", "Napf", "Pfote", "Körbchen", "Milch", "Laser", "Fell", "Thunfisch", "Schnurrhaare", "kraulen", "Kater", "Katze", "Fensterbrett"],
  en: ["Miaow", "Fish", "Cardboard", "Treat", "Sunny spot", "Purr", "Wool", "Mouse", "Bowl", "Paw", "Basket", "Milk", "Laser", "Fur", "Tuna", "Whiskers", "Scratch", "Tomcat", "Cat", "Windowsill"],
};
/** Words of 1890. The first six are offered as buttons. */
export const OLD_WORDS: Words = {
  de: ["Werter Herr", "Telegramm", "Kutsche", "Fürwahr", "Monokel", "Potzblitz", "Zylinder", "Droschke", "gnädig", "alsbald", "ergebenst", "wohlan", "Taler", "Petroleum", "Dampf", "Tinte", "Hochwohlgeboren", "Taschenuhr", "Schnurrbart"],
  en: ["Good sir", "Telegram", "Carriage", "Verily", "Monocle", "Good heavens", "Top hat", "Coachman", "Gracious", "Forthwith", "Humbly", "Capital", "Shilling", "Paraffin", "Steam", "Ink", "Your lordship", "Pocket watch", "Whiskers"],
};
/** Words he has never heard, and what he makes of them. */
export const MODERN: Record<Lang, Record<string, string>> = {
  de: {
    computer: "Ein «Computer»? Wohnt der bei Ihnen?", internet: "Ein Internat? Dort war ich auch. Schreckliche Suppe.", online: "«On-Lein»? Ich hänge auch gern Wäsche auf.", app: "Eine «App»? Eine App-telsine?", handy: "Ein «Handy»? Eine kleine Hand?", smartphone: "Schmart … was? Gesundheit!",
    email: "Eine «E-Mail»? Emaille habe ich in der Küche.", mail: "Eine «Mehl»? Dafür ist die Köchin zuständig.", wlan: "Sie lallen, junger Mensch.", laptop: "Läppt was?", video: "«Video»? Ich kann kein Latein.", chat: "Einen «Tschätt»? Den hatte unser Kutscher auch, gegen Husten.", update: "Ab … was? Ich bleibe sitzen.",
    cool: "«Kuhl»? Hier ist es eher zugig.", super: "Suppe? Danke, ich habe schon gegessen.", okay: "«O. K.»? Sind das Ihre Initialen?", ok: "«O. K.»? Sind das Ihre Initialen?", passwort: "Ein Passwort? Wie im Freimaurerkeller!", link: "Links? Ich sehe nichts.", krass: "Grass? Der Gärtner kommt am Dienstag.", hey: "Heu? Für die Pferde? Gern.", hi: "Hi? Hi hi. Worüber lachen wir?", gps: "Gips? Haben Sie sich verletzt?", fernseher: "Einen Fern-Seher? Wie auf dem Jahrmarkt?", roboter: "Ein «Roboter»? Klingt nach einem anständigen Handwerk.", daten: "Welche Daten? Den 4. Mai?",
  },
  en: {
    computer: "A “computer”? Does he live with you?", internet: "The “Internet”? Is it for butterflies?", online: "On a line? I hang my washing there as well.", app: "An “app”? An app-le?", mobile: "“Mobile”? I am still quite mobile, thank you.", phone: "“Phone”? You swallowed the first half of the word.", smartphone: "Smart … bless you!",
    email: "An “e-mail”? I keep enamel in the kitchen.", wifi: "“Wife, I …”? Pray finish the sentence.", laptop: "On top of whose lap?", video: "“Video”? I have no Latin.", chat: "A chat? With my hat on?", update: "Up what date?",
    cool: "Cool? It is rather draughty here.", super: "Supper? Thank you, I have dined.", okay: "“O. K.”? Are those your initials?", ok: "“O. K.”? Are those your initials?", password: "A password? As at the lodge!", link: "A lynx? Where?", hey: "Hay? For the horses? Gladly.", hi: "High? I am on the ground floor.", gps: "Gypsum? Are you injured?", tv: "Tea, we? Gladly, at five.", robot: "A “robot”? Sounds like an honest trade.", data: "Which dates? The 4th of May?", guys: "Guys? Fawkes?",
  },
};
/** Where the satnav wants to go: one of the words has to be in the sentence. */
export const WAYS: Record<string, { arrow: string; /** On the button, if it isn't simply the first word. */ show?: Record<Lang, string>; words: Words; say: Record<Lang, string[]> }> = {
  left: { arrow: "⬅️", words: { de: ["links", "linke", "linken", "linker", "linkes"], en: ["left"] }, say: { de: ["Biegen Sie jetzt LINKS ab.", "In einem Satz bitte LINKS abbiegen."], en: ["Turn LEFT now.", "In one sentence, turn LEFT."] } },
  right: { arrow: "➡️", words: { de: ["rechts", "rechte", "rechten", "rechter", "rechtes"], en: ["right"] }, say: { de: ["Biegen Sie jetzt RECHTS ab.", "Beim nächsten Satz RECHTS halten."], en: ["Turn RIGHT now.", "Keep RIGHT at the next sentence."] } },
  straight: { arrow: "⬆️", words: { de: ["geradeaus", "gerade"], en: ["straight"] }, say: { de: ["Bleiben Sie GERADEAUS auf dem Thema.", "Weiter GERADEAUS."], en: ["Go STRAIGHT on with the topic.", "Keep STRAIGHT on."] } },
  turn: { arrow: "↩️", words: { de: ["wenden", "wende", "umdrehen", "zurück"], en: ["turn", "u-turn", "back", "around"] }, say: { de: ["Bitte WENDEN.", "Wenn möglich, bitte WENDEN."], en: ["Please TURN around.", "Make a U-TURN when possible."] } },
  circle: { arrow: "🔄", show: { de: "Kreisel", en: "roundabout" }, words: { de: ["kreisel", "kreis", "kreisverkehr", "ausfahrt"], en: ["roundabout", "circle", "exit"] }, say: { de: ["Im KREISEL die dritte Ausfahrt nehmen.", "Fahren Sie in den KREISEL. Und bleiben Sie dort."], en: ["At the ROUNDABOUT take the third exit.", "Enter the ROUNDABOUT. And stay there."] } },
};

/** What the caller keeps in mind: the way the satnav wants or the riddle that is open, and the words (or riddles) that already counted. */
export interface GimmickState {
  id: GimmickId;
  want: string;
  used: string[];
}
export interface GimmickResult {
  delta: number;
  /** Words that count now, and words that confuse. */
  good: string[];
  bad: string[];
  /** Understood the wrong way round: whatever would have been good is bad now, and vice versa. */
  flip?: boolean;
}

const plain = (x: string) => ` ${x.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, " ").trim()} `;
const tokens = (text: string) => plain(text).trim().split(" ").flatMap((w) => [w, ...w.split("-")]);
/** "Bro-Bucks" and "Bros Inc." are names, not modern words. */
const NAMES = /bro-bucks?|bros inc\.?/gi;

/** The sphinx: a riddle with every reply. The answer has to be in the next sentence; three of them, and she pays more. */
export interface Riddle {
  id: string;
  ask: Record<Lang, string>;
  hint: Record<Lang, string>;
  /** The first word is on the button, the others count as well. */
  words: Words;
  wrong: Words;
}
const rd = (id: string, ask: [string, string], hint: [string, string], de: string[], en: string[], wrongDe: string[], wrongEn: string[]): Riddle => ({ id, ask: { de: ask[0], en: ask[1] }, hint: { de: hint[0], en: hint[1] }, words: { de, en }, wrong: { de: wrongDe, en: wrongEn } });
export const RIDDLES: Riddle[] = [
  rd("toaster", ["Ich fresse Scheiben und spucke sie braun wieder aus. Wer bin ich?", "I eat slices and spit them out brown. Who am I?"], ["Es steht in der Küche und hat Krümel im Bauch.", "It stands in the kitchen with crumbs in its belly."], ["Toaster"], ["Toaster"], ["Kopierer", "Bäcker"], ["Copier", "Baker"]),
  rd("hole", ["Je mehr man von mir wegnimmt, desto grösser werde ich.", "The more you take away from me, the bigger I get."], ["Socken haben es. Käse auch.", "Socks have it. So does cheese."], ["Loch", "Löcher"], ["Hole", "Holes"], ["Kuchen", "Schulden"], ["Cake", "Debt"]),
  rd("shadow", ["Den ganzen Tag laufe ich dir nach, und im Dunkeln lasse ich dich im Stich.", "I follow you around all day, and in the dark I leave you alone."], ["Es sieht aus wie du, nur flacher.", "It looks like you, only flatter."], ["Schatten"], ["Shadow"], ["Dackel", "Postbote"], ["Dachshund", "Postman"]),
  rd("towel", ["Je mehr ich trockne, desto nasser werde ich.", "The more I dry, the wetter I get."], ["Es hängt im Bad herum und tut nichts.", "It hangs around in the bathroom doing nothing."], ["Handtuch", "Tuch", "Badetuch"], ["Towel"], ["Wüste", "Föhn"], ["Desert", "Hairdryer"]),
  rd("sock", ["Zu zweit gehe ich in die Wäsche, allein komme ich zurück.", "Two of us go into the wash, and I come back alone."], ["Frag deine Füsse.", "Ask your feet."], ["Socke", "Socken", "Strumpf"], ["Sock", "Socks", "Stocking"], ["Hemd", "Zwilling"], ["Shirt", "Twin"]),
  rd("coffee", ["Ich bin schwarz und heiss, und ohne mich macht hier niemand auch nur ein Auge auf.", "I am black and hot, and without me nobody here opens a single eye."], ["Es tropft in der Büroküche.", "It drips in the office kitchen."], ["Kaffee", "Espresso"], ["Coffee", "Espresso"], ["Drucker", "Lakritze"], ["Printer", "Liquorice"]),
  rd("echo", ["Ich antworte immer und habe noch nie eine Frage verstanden.", "I always answer and have never understood a question."], ["In den Bergen wohnt es. In den Bergen wohnt es.", "It lives in the mountains. It lives in the mountains."], ["Echo"], ["Echo"], ["Orakel", "Minister"], ["Oracle", "Minister"]),
  rd("clock", ["Ich habe zwei Hände, aber winken kann ich nicht.", "I have two hands, but I can't wave."], ["Es hängt an der Wand und hetzt alle.", "It hangs on the wall and rushes everybody."], ["Uhr", "Uhren", "Wanduhr"], ["Clock", "Watch"], ["Pinguin", "Handschuh"], ["Penguin", "Glove"]),
  rd("umbrella", ["Wenn es regnet, gehe ich auf. Wenn die Sonne scheint, vergisst du mich im Bus.", "When it rains I open up. When the sun shines you leave me on the bus."], ["Es hat einen Griff und einen Dachschaden.", "It has a handle and a roof of its own."], ["Regenschirm", "Schirm"], ["Umbrella", "Brolly"], ["Blume", "Fahrschein"], ["Flower", "Ticket"]),
  rd("stairs", ["Ich gehe hinauf und hinunter und rühre mich nie vom Fleck.", "I go up and down and never move an inch."], ["Der Lift ist mein Feind.", "The lift is my enemy."], ["Treppe", "Treppen", "Leiter"], ["Stairs", "Staircase", "Ladder"], ["Laune", "Jo-Jo"], ["Mood", "Yo-yo"]),
  rd("pillow", ["Ich bin voller Federn und kann nicht fliegen, und jede Nacht legt jemand den Kopf auf mich.", "I'm full of feathers and can't fly, and every night somebody puts their head on me."], ["Man kann damit eine Schlacht führen.", "You can have a fight with it."], ["Kissen", "Kopfkissen"], ["Pillow", "Cushion"], ["Strauss", "Matratze"], ["Ostrich", "Mattress"]),
  rd("snail", ["Ich bin immer zu Hause, auch wenn ich in den Ferien bin.", "I'm always at home, even when I'm on holiday."], ["Es dauert ein bisschen, bis sie ankommt.", "It takes a while to arrive."], ["Schnecke", "Schnecken", "Schildkröte"], ["Snail", "Turtle", "Tortoise"], ["Hausmeister", "Pyjama"], ["Caretaker", "Pyjamas"]),
  rd("comb", ["Ich habe sehr viele Zähne und beisse nie.", "I have a great many teeth and never bite."], ["Kahlköpfige haben keine Verwendung dafür.", "Bald people have no use for it."], ["Kamm"], ["Comb"], ["Zahnarzt", "Krokodil"], ["Dentist", "Crocodile"]),
  rd("stamp", ["Ich reise um die ganze Welt und bleibe dabei immer in meiner Ecke.", "I travel all around the world and always stay in my corner."], ["Man leckt daran. Freiwillig!", "People lick it. Of their own free will!"], ["Briefmarke", "Marke"], ["Stamp", "Postage stamp"], ["Koffer", "Boxer"], ["Suitcase", "Boxer"]),
  rd("egg", ["Man muss mich kaputt machen, bevor man mich brauchen kann.", "You have to break me before you can use me."], ["Frag ein Huhn.", "Ask a hen."], ["Ei", "Eier"], ["Egg", "Eggs"], ["Vase", "Drucker"], ["Vase", "Printer"]),
  rd("secret", ["Wenn du mich hast, willst du mich teilen. Wenn du mich teilst, hast du mich nicht mehr.", "If you have me, you want to share me. If you share me, you no longer have me."], ["Psst.", "Shhh."], ["Geheimnis"], ["Secret"], ["Pizza", "Schnupfen"], ["Pizza", "Hiccups"]),
];
export const riddleOf = (id: string) => RIDDLES.find((x) => x.id === id);
/** The three buttons, in an order that is the same for everybody and says nothing about the answer. */
export function riddleChoices(r: Riddle, lang: Lang): string[] {
  const all = [r.words[lang][0], ...r.wrong[lang]];
  const by = (w: string) => [...`${r.id}${w}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  return all.sort((a, b) => by(a) - by(b));
}
const names = (text: string, words: string[]) => {
  const said = plain(text);
  return words.find((w) => said.includes(w.length > 3 ? ` ${w.toLowerCase()}` : ` ${w.toLowerCase()} `));
};

/** A sentence with one of these is a denial. Some are offered as buttons. */
export const DENIALS: Record<Lang, { offer: string[]; test: RegExp }> = {
  de: { offer: ["nicht", "kein", "niemals", "auf keinen Fall"], test: /(^|[^\p{L}])(nicht|nichts|kein|keine[nrms]?|nie|niemals|niemand(en|em)?|nirgends|ohne|weder|nein|unmöglich)(?![\p{L}])/iu },
  en: { offer: ["not", "no", "never", "no way"], test: /(^|[^\p{L}])(not|no|never|nobody|nothing|nowhere|without|none|neither|cannot|impossible)(?![\p{L}])|n['’]t(?![\p{L}])/iu },
};
const TURNS: Record<Lang, [string, string][]> = {
  de: [["auf keinen fall", "auf jeden Fall"], ["keine([nrms]?)", "eine$2"], ["kein", "ein"], ["nichts", "etwas"], ["nicht", ""], ["niemals|nie", "immer"], ["niemand(?:en|em)?", "jemand"], ["nirgends", "überall"], ["ohne", "mit"], ["weder", ""], ["nein", "ja"], ["unmöglich", "möglich"]],
  en: [["no way", "sure"], ["cannot", "can"], ["never", "always"], ["nobody", "somebody"], ["nothing", "something"], ["nowhere", "everywhere"], ["without", "with"], ["none", "all"], ["neither", "either"], ["impossible", "possible"], ["not", ""], ["no", "a"]],
};
/** What he makes of a denial: the opposite, which is what was meant. */
export function undeny(text: string, lang: Lang): string {
  let out = lang === "en" ? text.replace(/n['’]t(?![\p{L}])/giu, "") : text;
  for (const [from, to] of TURNS[lang]) out = out.replace(new RegExp(`(^|[^\\p{L}])(?:${from})(?![\\p{L}])`, "giu"), `$1${to}`);
  return out.replace(/^[\s!.,?]+/, "").replace(/\s{2,}/g, " ").replace(/\s+([!.,?])/g, "$1").trim() || text;
}
/** What to say instead of a word that has been foreseen. */
export const THINGY: Record<Lang, string> = { de: "Dingsbums", en: "thingamajig" };
/** The words she has foreseen; "Toaster" also counts in "Toasters" and "Toasterheilkunde". */
export const foreseen = (g: GimmickState) => g.want.split("|").filter(Boolean);
export const saysIt = (text: string, word: string) => tokens(text).some((x) => x.startsWith(word.toLowerCase().slice(0, word.length > 6 ? word.length - 1 : word.length)));

export function gimmickCheck(g: GimmickState, text: string, lang: Lang): GimmickResult {
  if (g.id === "navi") {
    const way = WAYS[g.want];
    const ok = !!way && tokens(text).some((t) => way.words[lang].includes(t));
    return { delta: !way ? 0 : ok ? GIMMICK.navi : GIMMICK.naviMiss, good: ok ? [way.arrow] : [], bad: [] };
  }
  if (g.id === "riddle") {
    const r = g.used.includes(g.want) ? undefined : riddleOf(g.want);
    const wrong = r && names(text, r.wrong[lang]);
    if (r && names(text, r.words[lang])) return { delta: GIMMICK.riddle, good: [r.words[lang][0]], bad: [] };
    return { delta: wrong ? GIMMICK.riddleMiss : 0, good: [], bad: wrong ? [wrong] : [] };
  }
  if (g.id === "flip") {
    const no = DENIALS[lang].test.test(text);
    return { delta: no ? GIMMICK.flip : 0, good: no ? [DENIALS[lang].offer.find((x) => plain(text).includes(` ${x}`)) ?? DENIALS[lang].offer[0]] : [], bad: [], flip: !no };
  }
  if (g.id === "taboo") {
    const words = foreseen(g);
    const bad = words.filter((w) => saysIt(text, w));
    const long = tokens(text).length >= 3;
    return { delta: bad.length ? bad.length * GIMMICK.tabooMiss : words.length && long ? GIMMICK.taboo : 0, good: bad.length || !long ? [] : words, bad };
  }
  const own = g.id === "cat" ? CAT_WORDS : OLD_WORDS;
  const said = plain(text);
  // "Miaaau" is fine, too; compounds count ("Fischstäbchen"), short words only at the start of a word
  const good = own[lang].filter((x) => !g.used.includes(x) && said.replace(/([aeiou])\1+/g, "$1").includes(` ${x.toLowerCase().replace(/([aeiou])\1+/g, "$1")}`));
  if (g.id === "cat") return { delta: good.length ? GIMMICK.cat + Math.min(2, good.length - 1) * 2 : GIMMICK.catMiss, good, bad: [] };
  const words = tokens(text.replace(NAMES, " "));
  const bad = Object.keys(MODERN[lang]).filter((x) => words.includes(x) || (x.length > 5 && words.some((t) => t.startsWith(x))));
  return { delta: (good.length ? GIMMICK.old + Math.min(2, good.length - 1) * 2 : 0) + Math.max(-12, bad.length * GIMMICK.modern), good, bad };
}
/** The buttons: words that haven't counted yet. */
export const gimmickWords = (g: GimmickState, lang: Lang): string[] =>
  g.id === "flip" ? DENIALS[lang].offer : g.id === "taboo" ? foreseen(g) : g.id === "riddle" ? (riddleOf(g.want) ? riddleChoices(riddleOf(g.want)!, lang) : []) : g.id === "navi" ? [WAYS[g.want]?.show?.[lang] ?? WAYS[g.want]?.words[lang][0]].filter(Boolean) : (g.id === "cat" ? CAT_WORDS : OLD_WORDS)[lang].filter((x) => !g.used.includes(x)).slice(0, 5);

export const GIMMICK_RULE: Record<GimmickId, { emoji: string; text: Record<Lang, string> }> = {
  cat: { emoji: "🐾", text: { de: "Sie versteht nur Katzenwörter, jedes zählt einmal", en: "She only understands cat words, each counts once" } },
  old: { emoji: "🎩", text: { de: "1890: Alte Wörter gefallen ihm, moderne kennt er nicht", en: "1890: he likes old words and doesn't know modern ones" } },
  taboo: { emoji: "🔮", text: { de: "Diese Wörter hat sie vorhergesehen: Sag sie NICHT", en: "She has foreseen these words: do NOT say them" } },
  flip: { emoji: "🙃", text: { de: "Er versteht alles umgekehrt: Verneine deinen Satz", en: "He gets everything the wrong way round: make it a negative" } },
  riddle: { emoji: "🗿", text: { de: "Die Lösung muss in deinen Satz", en: "The answer has to be in your sentence" } },
  navi: { emoji: "🧭", text: { de: "Bau ihre Richtung in deinen Satz ein", en: "Work her direction into your sentence" } },
};
