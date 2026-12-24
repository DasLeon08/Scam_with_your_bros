/**
 * The evening paper: everybody hands in a few words without knowing what for ("an animal", "something that smells"), and
 * out of them come tomorrow's articles about the Bros. The funniest word gets the hearts.
 */
import type { Lang } from "./lang";

export const PAPER = {
  articles: 3,
  /** Seconds to write, and a little more for everybody who has many gaps. */
  write: 35,
  perGap: 6,
  /** Reading: a pause per line and for every letter (milliseconds). */
  line: 1500,
  letter: 50,
  heart: 14,
  /** Alone there is nobody to vote for, only time to laugh. */
  solo: 7,
  /** Paul fills in so many gaps when somebody is alone. */
  paul: 3,
  length: 28,
};
type T = Record<Lang, string>;
export type Gap = "animal" | "job" | "thing" | "things" | "adj" | "verb" | "number" | "sound" | "where" | "shout" | "food";
/** What is asked for, an example, and what Paul writes. In German every noun has to fit as a subject. */
export const GAPS: Record<Gap, { emoji: string; ask: T; hint: T; paul: Record<Lang, string[]> }> = {
  animal: { emoji: "🐾", ask: { de: "Ein Tier, mit «ein» oder «eine»", en: "An animal, with “a” or “an”" }, hint: { de: "eine Giraffe", en: "a giraffe" }, paul: { de: ["ein Dackel", "eine Qualle", "ein halber Hering", "eine Ente mit Hut"], en: ["a dachshund", "a jellyfish", "half a herring", "a duck with a hat"] } },
  job: { emoji: "👷", ask: { de: "Ein Beruf, mit «ein» oder «eine»", en: "A job, with “a” or “an”" }, hint: { de: "ein Zauberer", en: "a wizard" }, paul: { de: ["ein Praktikant", "eine Zahnärztin", "ein pensionierter Pirat", "eine Käsetesterin"], en: ["an intern", "a dentist", "a retired pirate", "a cheese taster"] } },
  thing: { emoji: "🍳", ask: { de: "Etwas aus der Küche, mit «ein» oder «eine»", en: "Something from the kitchen, with “a” or “an”" }, hint: { de: "ein Schneebesen", en: "a whisk" }, paul: { de: ["ein Toaster", "eine Knoblauchpresse", "ein Eierbecher"], en: ["a toaster", "a garlic press", "an egg cup"] } },
  things: { emoji: "📦", ask: { de: "Irgendetwas in der Mehrzahl", en: "Anything in the plural" }, hint: { de: "Gummistiefel", en: "wellies" }, paul: { de: ["Büroklammern", "Badeenten", "Dampflokomotiven", "alte Socken"], en: ["paper clips", "rubber ducks", "steam engines", "old socks"] } },
  adj: { emoji: "🎭", ask: { de: "Wie kann man sein?", en: "What can you be like?" }, hint: { de: "klebrig", en: "sticky" }, paul: { de: ["beleidigt", "leicht angebrannt", "flauschig", "verdächtig ruhig"], en: ["offended", "slightly burnt", "fluffy", "suspiciously quiet"] } },
  verb: { emoji: "🏃", ask: { de: "Was kann man tun?", en: "What can you do?" }, hint: { de: "jodeln", en: "yodel" }, paul: { de: ["rückwärts hüpfen", "Suppe föhnen", "laut schnarchen", "den Drucker streicheln"], en: ["hop backwards", "blow-dry soup", "snore loudly", "stroke the printer"] } },
  number: { emoji: "🔢", ask: { de: "Eine Zahl", en: "A number" }, hint: { de: "17", en: "17" }, paul: { de: ["3", "404", "eine Million", "elfeinhalb"], en: ["3", "404", "one million", "eleven and a half"] } },
  sound: { emoji: "💥", ask: { de: "Ein Geräusch", en: "A noise" }, hint: { de: "Platsch!", en: "Splat!" }, paul: { de: ["Quiiietsch!", "Plopp.", "Tröööt!", "Knusper, knusper."], en: ["Squeeeak!", "Plop.", "Hoooonk!", "Crunch, crunch."] } },
  where: { emoji: "🗺️", ask: { de: "Wo? (mit «im», «auf», «unter» …)", en: "Where? (with “in”, “on”, “under” …)" }, hint: { de: "unter der Treppe", en: "under the stairs" }, paul: { de: ["im Aktenschrank", "auf dem Kronleuchter", "hinter dem Vorhang", "in einer Suppenschüssel"], en: ["in the filing cabinet", "on the chandelier", "behind the curtain", "in a soup bowl"] } },
  shout: { emoji: "📣", ask: { de: "Was ruft man, wenn man sich den Zeh stösst?", en: "What do you shout when you stub your toe?" }, hint: { de: "Heiliger Strohsack!", en: "Holy moly!" }, paul: { de: ["Autsch, mein Lieblingszeh!", "Ach du dickes Ei!", "MAMA!"], en: ["Ouch, my favourite toe!", "Great gravy!", "MUM!"] } },
  food: { emoji: "🍲", ask: { de: "Etwas zu essen, ohne «ein» oder «eine»", en: "Something to eat, without “a” or “an”" }, hint: { de: "Linsensuppe", en: "lentil soup" }, paul: { de: ["Toast mit Toast", "Griessbrei mit Senf", "Knoblauchglace"], en: ["cheese on toast", "porridge with mustard", "garlic ice cream"] } },
};

export interface Article {
  id: string;
  emoji: string;
  gaps: Gap[];
  /** The headline, then the lines. {0} to {7} are the gaps, {A} and {B} two Bros. */
  text: Record<Lang, string[]>;
}
const a = (id: string, emoji: string, gaps: Gap[], de: string[], en: string[]): Article => ({ id, emoji, gaps, text: { de, en } });
export const ARTICLES: Article[] = [
  a("burglar", "🔦", ["animal", "where", "food", "adj", "sound", "number", "job", "things"],
    ["Einbruch bei Bros Inc.: Täter war {0}!", "Der Einbrecher versteckte sich stundenlang {1} und roch stark nach {2}.", "Zeugen beschreiben ihn als «ziemlich {3}».", "Kurz vor Mitternacht hörte {A} nur noch ein lautes «{4}»", "Gestohlen wurden {5} {7}, alle ungewaschen.", "«So etwas habe ich noch nie gesehen», sagt {6}, «und ich wohne hier.»"],
    ["Break-in at Bros Inc.: culprit was {0}!", "The burglar hid {1} for hours and smelled strongly of {2}.", "Witnesses describe the culprit as “rather {3}”.", "Shortly before midnight, {A} heard nothing but a loud “{4}”", "The loot: {5} {7}, all of them unwashed.", "“I've never seen anything like it,” says {6}, “and I live here.”"]),
  a("newboss", "👑", ["animal", "adj", "verb", "things", "number", "where", "shout", "food"],
    ["Sensation: {0} wird neuer Chef von Bros Inc.!", "Bruno Brüllmann war zuerst {1} und wohnt jetzt {5}.", "Alle Angestellten müssen ab sofort {4} Minuten pro Tag {2}.", "Statt Lohn gibt es {3}.", "Die ersten Worte der neuen Leitung waren: «{6}»", "In der Kantine gibt es nur noch {7}. {A} hat schon gekündigt."],
    ["Sensation: {0} is the new boss of Bros Inc.!", "At first Bruno was {1}, and now he lives {5}.", "From now on, all staff have to {2} for {4} minutes a day.", "Instead of wages there will be {3}.", "The first words of the new management were: “{6}”", "The canteen only serves {7} now. {A} has already quit."]),
  a("weather", "🌦️", ["things", "food", "where", "animal", "adj", "number", "verb", "sound"],
    ["Das Wetter: Morgen regnet es {0}", "Am Nachmittag ziehen Wolken auf, die nach {1} riechen.", "Am schlimmsten wird es {2}. Dort wird es {4}.", "Gemessen wurden {5} Grad. Gemessen hat {3}.", "Wer kann, sollte zu Hause bleiben und {6}.", "Der Donner klingt morgen so: «{7}» {A} hat schon einen Schirm bestellt."],
    ["The weather: tomorrow it will rain {0}", "In the afternoon, clouds that smell of {1} will move in.", "It will be worst {2}. Things will get {4} there.", "The temperature was {5} degrees, as measured by {3}.", "If you can, stay at home and {6}.", "Tomorrow's thunder will go “{7}” {A} has already ordered an umbrella."]),
  a("race", "🏁", ["animal", "job", "number", "things", "sound", "adj", "verb", "food"],
    ["Bürostuhl-Rennen: {0} gewinnt knapp vor {A}", "Platz drei: {1}, mit {2} Runden Rückstand.", "In der letzten Kurve lagen plötzlich überall {3}.", "Beim Zusammenstoss machte es laut «{4}»", "Das Publikum war {5} und wollte danach nur noch {6}.", "Der Pokal ist dieses Jahr gefüllt mit {7}."],
    ["Office chair race: {0} wins just ahead of {A}", "Third place: {1}, {2} laps behind.", "In the last bend there were suddenly {3} everywhere.", "The crash went “{4}”", "The crowd was {5} and only wanted to {6} afterwards.", "This year, the trophy is filled with {7}."]),
  a("science", "🔬", ["things", "adj", "number", "animal", "food", "verb", "where", "shout"],
    ["Forschung sicher: {0} können denken!", "Für die Studie mussten {2} Freiwillige drei Wochen lang {5}.", "Danach waren alle {1}. Nur {3} blieb ruhig.", "Die Proben lagerten {6}, gleich neben einem Teller {4}.", "Beim letzten Versuch rief {A} nur noch: «{7}»"],
    ["Science is certain: {0} can think!", "For the study, {2} volunteers had to {5} for three weeks.", "Afterwards everybody was {1}. Only {3} stayed calm.", "The samples were kept {6}, right next to a plate of {4}.", "During the last experiment, {A} just shouted: “{7}”"]),
  a("missing", "🕊️", ["animal", "adj", "food", "sound", "where", "number", "things", "job"],
    ["Vermisst: Wer hat die Taube Gudrun gesehen?", "Zuletzt sass sie {4} und ass {2}. Neben ihr stand {0}.", "Gudrun ist {1} und hört auf den Ruf «{3}»", "Auf der Flucht trug sie vermutlich {6}.", "Finderlohn: {5} Krümel. Hinweise nimmt {7} entgegen.", "{A} sagt, es habe nichts mit dem Toast zu tun. Niemand hatte danach gefragt."],
    ["Missing: have you seen Gudrun the pigeon?", "She was last seen {4}, eating {2}. Next to her stood {0}.", "Gudrun is {1} and answers to the call “{3}”", "On the run she was probably wearing {6}.", "Reward: {5} crumbs. Please contact {7}.", "{A} says it has nothing to do with the toast. Nobody had asked."]),
  a("restaurant", "🍽️", ["food", "animal", "adj", "things", "number", "where", "sound", "verb"],
    ["Neu eröffnet: Restaurant «Zum heissen Toaster»", "Spezialität des Hauses: {0}. Als Dessert gibt es {3}.", "In der Küche steht {1}. Die besten Plätze sind {5}.", "{A} hat für uns getestet und war danach {2}.", "Ist das Essen fertig, macht es «{6}»", "Ein Menü kostet {4} Bro-Bucks. Wer nicht zahlen kann, muss {7}."],
    ["Now open: the restaurant “The Hot Toaster”", "Speciality of the house: {0}. For dessert there are {3}.", "The chef is {1}. The best seats are {5}.", "{A} tried it for us and was {2} afterwards.", "When the food is ready, it goes “{6}”", "A meal costs {4} Bro-Bucks. If you can't pay, you have to {7}."]),
  a("court", "⚖️", ["job", "animal", "things", "number", "adj", "verb", "shout", "where"],
    ["Urteil: {A} muss {3} Stunden lang {5}!", "Im Büro waren zu viele {2} gefunden worden.", "Als Zeugen sagten aus: {0} und {1}.", "Das Gericht war {4} und rief mehrmals: «{6}»", "Die Strafe muss {7} abgesessen werden. {B} hat laut gelacht und muss mit."],
    ["Verdict: {A} has to {5} for {3} hours!", "Too many {2} had been found at the office.", "The witnesses were {0} and {1}.", "The court was {4} and shouted several times: “{6}”", "The sentence has to be served {7}. {B} laughed out loud and has to come along."]),
  a("invention", "💡", ["thing", "verb", "adj", "sound", "food", "number", "animal", "where"],
    ["Erfindung des Jahres: {0}, der Zukunft voraus!", "Das Gerät kann jetzt ganz allein {1}.", "Es ist {2} und macht beim Einschalten «{3}»", "Betrieben wird es mit {4}. {A} hat schon {5} Stück bestellt.", "Erster Testkunde war {6}.", "Achtung: Bitte auf keinen Fall {7} benutzen!"],
    ["Invention of the year: {0}, ahead of its time!", "The device can now {1} all by itself.", "It is {2} and goes “{3}” when you switch it on.", "It runs on {4}. {A} has already ordered {5} of them.", "The first test customer was {6}.", "Warning: please never use it {7}!"]),
  a("trip", "🚌", ["where", "food", "animal", "things", "adj", "number", "verb", "sound"],
    ["Betriebsausflug endet {0}", "{A} hatte die Karte gelesen. Es war eine Speisekarte.", "Nach {5} Stunden waren alle {4}. Zu essen gab es {1}.", "Unterwegs stieg {2} zu und wollte unbedingt {6}.", "Im Kofferraum fand man später {3}.", "Der Bus macht seither nur noch «{7}»"],
    ["Works outing ends {0}", "{A} had read the map. It was a menu.", "After {5} hours everybody was {4}. There was {1} to eat.", "On the way {2} got on and absolutely wanted to {6}.", "Later on, {3} were found in the boot.", "Since then, the bus only goes “{7}”"]),
];
export const articleOf = (id: string) => ARTICLES.find((x) => x.id === id);

export type PaperStage = "write" | "read" | "heart" | "end";
export interface PaperWord {
  playerId: string;
  name: string;
  text: string;
  hearts: string[];
}
export interface PaperView {
  stage: PaperStage;
  endsAt: number;
  round: number;
  rounds: number;
  /** What everybody has to hand in (only while writing). */
  desks: { playerId: string; asks: Gap[]; done: boolean }[];
  /** lines: how many can be seen; words that haven't been read out yet are null. */
  articles: { id: string; names: [string, string]; lines: number; words: (PaperWord | null)[] }[];
  voters: number;
}
/** The pieces of a line: plain text, or the number of a gap. */
export function pieces(line: string, names: [string, string]): (string | number)[] {
  return line
    .replaceAll("{A}", names[0])
    .replaceAll("{B}", names[1])
    .split(/(\{\d\})/)
    .filter(Boolean)
    .map((x) => (/^\{\d\}$/.test(x) ? Number(x[1]) : x));
}
