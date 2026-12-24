/**
 * Callers who play by a rule of their own: a cat who only understands cat words, a gentleman on a line from 1890 who has
 * never heard of anything modern, and an offended satnav who wants her directions followed. The server and the live hint next
 * to the input use the same check.
 */
import type { Lang } from "./lang";

export type GimmickId = "cat" | "old" | "navi";
export const GIMMICK = { cat: 4, catMiss: -4, old: 3, modern: -6, navi: 6, naviMiss: -3 };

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

/** What the caller keeps in mind: the way the satnav wants, and the words that already counted. */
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
}

const plain = (x: string) => ` ${x.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, " ").trim()} `;
const tokens = (text: string) => plain(text).trim().split(" ").flatMap((w) => [w, ...w.split("-")]);
/** "Bro-Bucks" and "Bros Inc." are names, not modern words. */
const NAMES = /bro-bucks?|bros inc\.?/gi;

export function gimmickCheck(g: GimmickState, text: string, lang: Lang): GimmickResult {
  if (g.id === "navi") {
    const way = WAYS[g.want];
    const ok = !!way && tokens(text).some((t) => way.words[lang].includes(t));
    return { delta: !way ? 0 : ok ? GIMMICK.navi : GIMMICK.naviMiss, good: ok ? [way.arrow] : [], bad: [] };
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
  g.id === "navi" ? [WAYS[g.want]?.show?.[lang] ?? WAYS[g.want]?.words[lang][0]].filter(Boolean) : (g.id === "cat" ? CAT_WORDS : OLD_WORDS)[lang].filter((x) => !g.used.includes(x)).slice(0, 5);

export const GIMMICK_RULE: Record<GimmickId, { emoji: string; text: Record<Lang, string> }> = {
  cat: { emoji: "🐾", text: { de: "Sie versteht nur Katzenwörter, jedes zählt einmal", en: "She only understands cat words, each counts once" } },
  old: { emoji: "🎩", text: { de: "1890: Alte Wörter gefallen ihm, moderne kennt er nicht", en: "1890: he likes old words and doesn't know modern ones" } },
  navi: { emoji: "🧭", text: { de: "Bau ihre Richtung in deinen Satz ein", en: "Work her direction into your sentence" } },
};
