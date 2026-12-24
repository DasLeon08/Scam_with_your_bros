/**
 * The inspection: somebody from the Office of Neatness drops in, and the whole office pretends to be a flower shop. The
 * inspector points at five suspicious things; the team needs the most flowery excuse, quickly. Whoever is on the phone
 * meanwhile hides behind flower words.
 */
import type { Lang } from "./lang";

export const INSPECTION = {
  questions: 5,
  /** Seconds per question, and to enjoy the reaction. */
  answer: 9,
  react: 2.4,
  /** So many mistakes and the cover is blown. */
  strikes: 3,
  /** Times the size of the team: for getting away with it, on top without a single mistake, and the fine. */
  reward: 90,
  perfect: 60,
  fine: 80,
  /** For every caller who is on the phone when it went well. */
  trust: 4,
  /** A flower word on the phone meanwhile. */
  flower: 4,
};

type T = Record<Lang, string>;
export interface Suspicion {
  id: string;
  emoji: string;
  ask: T;
  /** The flowery excuse. */
  good: T;
  /** Honest, or simply bad. */
  bad: Record<Lang, [string, string]>;
}
const q = (id: string, emoji: string, ask: [string, string], good: [string, string], de: [string, string], en: [string, string]): Suspicion => ({ id, emoji, ask: { de: ask[0], en: ask[1] }, good: { de: good[0], en: good[1] }, bad: { de, en } });

export const SUSPICIONS: Suspicion[] = [
  q("phones", "☎️", ["Warum stehen hier so viele Telefone?", "Why are there so many telephones in here?"], ["Das sind Orchideen. Sie klingeln nur im Frühling.", "Those are orchids. They only ring in spring."], ["Zum Telefonieren.", "Welche Telefone? *es klingelt*"], ["For making calls.", "What telephones? *ring ring*"]),
  q("printer", "🖨️", ["Und was druckt dieses Gerät?", "And what does this machine print?"], ["Samentütchen. An guten Tagen auch Tulpen.", "Seed packets. On good days even tulips."], ["Geld.", "Das wüssten wir auch gern."], ["Money.", "We'd like to know that, too."]),
  q("boss", "👔", ["Wer ist dieser Herr mit dem Megafon?", "Who is this gentleman with the megaphone?"], ["Unser grösster Gartenzwerg. Handbemalt.", "Our biggest garden gnome. Hand-painted."], ["Unser Chef.", "Ein Feuermelder."], ["Our boss.", "A smoke detector."]),
  q("pigeon", "🐦", ["Warum trägt diese Taube ein Headset?", "Why is this pigeon wearing a headset?"], ["Sie liefert unsere Blumengrüsse aus.", "She delivers our bouquets."], ["Sie arbeitet hier.", "Weil sie sonst nichts hört."], ["She works here.", "Because she can't hear a thing without it."]),
  q("quota", "🎯", ["Was bedeutet ‹Quote› an der Wand?", "What does ‘quota’ on the wall mean?"], ["So viele Sträusse binden wir am Tag.", "That's how many bouquets we tie per day."], ["So viel nehmen wir den Leuten ab.", "So heisst der Chef mit Vornamen."], ["That's how much we take off people.", "That's the boss's first name."]),
  q("coffee", "☕", ["Hier riecht es streng nach Kaffee.", "It smells strongly of coffee in here."], ["Kaffeesatz! Der beste Dünger für Rosen.", "Coffee grounds! The best fertiliser for roses."], ["Wir sind seit drei Tagen wach.", "Das bin ich."], ["We've been awake for three days.", "That's me."]),
  q("headset", "🎧", ["Was haben Sie da auf dem Kopf?", "What is that on your head?"], ["Ohrenschützer. Die Sonnenblumen schnarchen.", "Ear muffs. The sunflowers snore."], ["Ein Headset.", "Haare."], ["A headset.", "Hair."]),
  q("scheme", "🎀", ["Auf dem Zettel steht ‹Neue Masche›. Aha?", "This note says ‘new scheme’. I see?"], ["Eine Masche ist eine Schleife. Für den Strauss!", "A colour scheme. For the bouquets!"], ["Ups.", "Das ist privat."], ["Oops.", "That's private."]),
  q("disco", "🪩", ["Wozu braucht ein Blumenladen eine Discokugel?", "Why does a flower shop need a disco ball?"], ["Damit die Sonnenblumen wissen, wohin sie schauen sollen.", "So the sunflowers know where to look."], ["Freitag ist Party.", "Das ist der Mond."], ["Friday is party night.", "That's the moon."]),
  q("cactus", "🌵", ["Hat dieser Kaktus gerade geniest?", "Did this cactus just sneeze?"], ["Blütenstaub. Ganz normal um diese Jahreszeit.", "Pollen. Quite normal at this time of the year."], ["Gesundheit, Kurt!", "Nein, das war der Drucker."], ["Bless you, Kurt!", "No, that was the printer."]),
  q("flowers", "🌷", ["Und wo sind eigentlich die Blumen?", "And where are the flowers, actually?"], ["Pst! Die Tulpen schlafen noch.", "Shh! The tulips are still asleep."], ["Welche Blumen?", "Aufgegessen."], ["What flowers?", "We ate them."]),
  q("folder", "📁", ["Was ist in diesem Ordner? Da steht ‹GEHEIM›.", "What's in this folder? It says ‘SECRET’."], ["Das Rezept für unser Blumenwasser.", "The recipe for our flower water."], ["Nichts. Gehen Sie bitte weg.", "Geheimnisse."], ["Nothing. Please go away.", "Secrets."]),
  q("hamster", "🐹", ["Da rennt ein Hamster in einem Rad!", "There's a hamster running in a wheel!"], ["Der treibt die Giesskanne an. Alles Bio!", "He powers the watering can. All organic!"], ["Das ist unser Stromanschluss.", "Der sucht den Ausgang. Wie wir."], ["That's our power supply.", "He's looking for the exit. Like us."]),
  q("bucks", "💰", ["Und dieser Sack voller Bro-Bucks?", "And this sack full of Bro-Bucks?"], ["Das sind gepresste Blüten!", "Those are pressed petals!"], ["Unser Lohn für heute.", "Der stand schon da."], ["Our pay for today.", "That was here before us."]),
];
export const suspicionOf = (id: unknown): Suspicion | undefined => SUSPICIONS.find((x) => x.id === id);
/** The three answers in the order on the buttons: 0 = the good one. */
export const answersOf = (x: Suspicion, order: readonly number[], lang: Lang): string[] => order.map((i) => (i === 0 ? x.good[lang] : x.bad[lang][i - 1]));

const FLOWERS: Record<Lang, string[]> = {
  de: ["blume", "blumen", "rose", "tulpe", "strauss", "sträusse", "nelke", "veilchen", "orchidee", "lilie", "giesskanne", "giessen", "blüte", "blüten", "garten", "dünger", "gänseblümchen", "sonnenblume", "vase", "beet", "samen", "duft"],
  en: ["flower", "rose", "tulip", "bouquet", "carnation", "violet", "orchid", "lily", "lilies", "watering can", "blossom", "petal", "garden", "fertiliser", "daisy", "daisies", "sunflower", "vase", "seeds", "scent", "bloom"],
};
export const saysFlower = (text: string, lang: Lang) => {
  const said = ` ${text.toLowerCase().replace(/ß/g, "ss").replace(/[^\p{L}]+/gu, " ")} `;
  return FLOWERS[lang].some((w) => said.includes(` ${w}`));
};

export const INSPECTOR: Record<Lang, { name: string; hello: string; good: string[]; bad: string[]; slow: string[]; bye: string; perfect: string; busted: string }> = {
  de: {
    name: "Herr Penibel",
    hello: "Amt für Ordentlichkeit, Penibel mein Name. Das hier ist also … ein Blumenladen?",
    good: ["Aha. Ich notiere: ‹blumig›.", "Das … ergibt erstaunlich viel Sinn.", "Meine Mutter hatte auch so eins.", "Hm. Das steht so im Handbuch."],
    bad: ["WIE BITTE?", "Das notiere ich. Zweimal. In Rot.", "Mein Kugelschreiber zittert vor Empörung."],
    slow: ["Sie zögern. Das notiere ich.", "Schweigen ist auch eine Antwort. Eine schlechte."],
    bye: "Alles in Ordnung. Fast enttäuschend. Ich nehme zwölf Tulpen.",
    perfect: "Der schönste Blumenladen, in dem ich nie eine Blume gesehen habe. Ein Dutzend Rosen!",
    busted: "Das ist KEIN Blumenladen! Das ist … ein Büro! Das gibt eine Busse. Und keinen Stempel.",
  },
  en: {
    name: "Mr Meticulous",
    hello: "Office of Neatness, Meticulous is the name. So this is … a flower shop?",
    good: ["I see. I'll note: ‘flowery’.", "That … makes a surprising amount of sense.", "My mother had one of those.", "Hm. That's what the manual says."],
    bad: ["I BEG YOUR PARDON?", "I'm writing that down. Twice. In red.", "My pen is trembling with indignation."],
    slow: ["You hesitate. I'm writing that down.", "Silence is an answer, too. A bad one."],
    bye: "Everything in order. Almost disappointing. I'll take twelve tulips.",
    perfect: "The loveliest flower shop in which I've never seen a flower. A dozen roses!",
    busted: "This is NOT a flower shop! This is … an office! There will be a fine. And no stamp.",
  },
};
