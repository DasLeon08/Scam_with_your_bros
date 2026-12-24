/**
 * Paul's career: whoever plays alone has an intern who learns. On some mornings he asks what he should practise, and what he
 * has learned stays for the whole game. With friends at the office he sorts paper clips and keeps it to himself.
 */
import type { Lang } from "./lang";

export type TalentId = "coffee" | "hold" | "notes" | "fast" | "nose" | "seller" | "handy" | "saver";
export const TALENT = {
  /** The days on which he has learned something new. */
  days: [2, 3, 4, 6, 8, 11],
  /** coffee: once per call, below this trust, so much more. */
  low: 25, coffee: 12,
  /** hold: once per caller, seconds more in the queue. */
  hold: 30,
  /** notes: trust for a sentence from his notes. */
  note: 4,
  /** fast: his hacks take this share of the time. */
  fast: 0.55,
  /** seller: seconds until he picks up, how long he talks, how often it works, and what share of the price he gets. */
  wait: 9, talk: [28, 45], luck: 0.62, share: 0.6,
  /** saver: prices in the shop. */
  saver: 0.9,
};

type T = Record<Lang, string>;
export interface Talent {
  id: TalentId;
  emoji: string;
  name: T;
  text: T;
  /** What he says when he has learned it. */
  proud: T;
}
const t = (id: TalentId, emoji: string, name: [string, string], text: [string, string], proud: [string, string]): Talent => ({ id, emoji, name: { de: name[0], en: name[1] }, text: { de: text[0], en: text[1] }, proud: { de: proud[0], en: proud[1] } });

export const TALENTS: Talent[] = [
  t("seller", "☎️", ["Selber telefonieren", "Making calls himself"], ["Während du sprichst, nimmt Paul den nächsten Anruf an. Es klappt nicht immer.", "While you're talking, Paul takes the next call. It doesn't always work."], ["Hallo? HALLO? Ach so, der Hörer war falsch herum. Ich bin bereit!", "Hello? HELLO? Oh, I had the receiver upside down. I'm ready!"]),
  t("coffee", "☕", ["Notfall-Kaffee", "Emergency coffee"], [`Sinkt das Vertrauen unter ${TALENT.low} %, pustet Paul Kaffeeduft in den Hörer: +${TALENT.coffee}, einmal pro Gespräch.`, `If trust drops below ${TALENT.low}%, Paul blows the scent of coffee into the receiver: +${TALENT.coffee}, once per call.`], ["Man muss nur kräftig pusten. Und den Kaffee vorher aus dem Mund nehmen.", "You just have to blow hard. And take the coffee out of your mouth first."]),
  t("notes", "📝", ["Spickzettel", "Cheat sheets"], [`Paul schiebt dir Zettel zu: Sätze, die genau diesen Anrufer überzeugen (+${TALENT.note} extra).`, `Paul passes you notes: sentences that convince exactly this caller (+${TALENT.note} extra).`], ["Ich habe alles aufgeschrieben! Auf der Rückseite steht mein Einkaufszettel.", "I wrote everything down! My shopping list is on the back."]),
  t("hold", "🎶", ["Warteschleife singen", "Singing hold music"], [`Bevor jemand in der Leitung auflegt, singt Paul: ${TALENT.hold} Sekunden länger, einmal pro Anrufer.`, `Before somebody in the queue hangs up, Paul sings: ${TALENT.hold} seconds longer, once per caller.`], ["La-la-laaa! Der Letzte hat geweint. Vor Freude, glaube ich.", "La-la-laaa! The last one cried. With joy, I think."]),
  t("fast", "⌨️", ["Zehn Finger", "Ten fingers"], ["Paul hackt fast doppelt so schnell. Er hat gemerkt, dass er zwei Hände hat.", "Paul hacks almost twice as fast. He's noticed that he has two hands."], ["ZWEI Hände! Warum hat mir das niemand gesagt?", "TWO hands! Why did nobody tell me?"]),
  t("nose", "👃", ["Spürnase", "A good nose"], ["Paul riecht Scambaiter: Sie tragen ein Schild in der Leitung.", "Paul smells scambaiters: they wear a sign in the queue."], ["Sie riechen nach Schnurrbartkleber. Und ein bisschen nach Lüge.", "They smell of moustache glue. And a little of lies."]),
  t("handy", "🔧", ["Hausmeister-Kurs", "Caretaker course"], ["Stromausfälle dauern halb so lang, und Gudrun gibt nach zwei Stupsern auf.", "Blackouts last half as long, and Gudrun gives up after two pokes."], ["Ich habe jetzt einen Schraubenzieher! Er ist aus Schokolade. Es war ein Kindergeburtstag.", "I've got a screwdriver now! It's made of chocolate. It was a children's birthday party."]),
  t("saver", "🏷️", ["Gutscheine ausschneiden", "Clipping coupons"], ["Alles im Bro-Shop kostet 10 % weniger.", "Everything in the Bro Shop costs 10% less."], ["Drei für zwei! Wovon? Keine Ahnung! Aber DREI!", "Three for two! Of what? No idea! But THREE!"]),
];
export const talentOf = (id: unknown): Talent | undefined => TALENTS.find((x) => x.id === id);

/** What stands on his badge, by the number of talents. */
export const PAUL_TITLES: T[] = [
  { de: "Praktikant", en: "Intern" },
  { de: "Praktikant mit Namensschild", en: "Intern with a name tag" },
  { de: "Ober-Praktikant", en: "Chief intern" },
  { de: "Praktikant mit eigenem Stuhl", en: "Intern with a chair of his own" },
  { de: "Vize-Chef-Praktikant", en: "Deputy boss intern" },
  { de: "Praktikant auf Lebenszeit", en: "Intern for life" },
  { de: "Legende (unbezahlt)", en: "Legend (unpaid)" },
];
export const paulTitle = (n: number, lang: Lang) => PAUL_TITLES[Math.min(n, PAUL_TITLES.length - 1)][lang];

export const PAUL_ASKS: Record<Lang, string[]> = {
  de: ["Ich habe geübt! Also, ich habe vor, zu üben. Was soll ich lernen?", "Chef sagt, ich darf etwas Neues lernen. Was hättest du gern?", "Ich habe heute Nacht ein Handbuch gelesen. Zwei Seiten kann ich mir merken. Welche?"],
  en: ["I've been practising! Well, I'm planning to practise. What should I learn?", "The boss says I may learn something new. What would you like?", "I read a manual last night. I can remember two pages. Which ones?"],
};
/** How his own calls went. {c} = the caller, {n} = Bro-Bucks. */
export const PAUL_CALLS: Record<Lang, { won: string[]; lost: string[]; busy: string[] }> = {
  de: {
    won: [
      "Paul hat {c} {n} Bro-Bucks abgeschwatzt. Wofür, weiss er nicht. {c} auch nicht.",
      "Paul: «{c} hat {n} Bro-Bucks überwiesen! Ich habe nur gefragt, wie es so geht!»",
      "Paul hat {c} eine Büroklammer verkauft. Für {n} Bro-Bucks. Mit Garantie.",
      "Paul hat so lange geschwiegen, bis {c} von allein {n} Bro-Bucks bot. Ein Naturtalent.",
      "Paul und {c} haben zusammen gesungen. Es gab {n} Bro-Bucks Trinkgeld.",
    ],
    lost: [
      "Paul hat {c} aus Versehen die Nummer unserer Konkurrenz gegeben. Es gibt keine Konkurrenz. Es war der Zoo.",
      "Paul hat {c} zugestimmt. In allem. Jetzt schulden wir niemandem etwas, aber es war knapp.",
      "{c} hat aufgelegt. Paul spricht noch. Bitte sagt es ihm nicht.",
      "Paul hat sich mit «Guten Tag, hier ist {c}» gemeldet. Danach waren alle verwirrt.",
      "Paul hat {c} in die Warteschleife gelegt und sich selbst auch.",
    ],
    busy: ["erklärt {c} gerade, was ein Praktikant ist", "hält {c} den Hörer falsch herum hin", "hört {c} zu und nickt. Am Telefon."],
  },
  en: {
    won: [
      "Paul talked {c} into {n} Bro-Bucks. He doesn't know what for. Neither does {c}.",
      "Paul: “{c} transferred {n} Bro-Bucks! I only asked how things were going!”",
      "Paul sold {c} a paper clip. For {n} Bro-Bucks. With a guarantee.",
      "Paul said nothing until {c} offered {n} Bro-Bucks all alone. A natural.",
      "Paul and {c} sang together. There was a tip of {n} Bro-Bucks.",
    ],
    lost: [
      "Paul accidentally gave {c} our competitor's number. We have no competitor. It was the zoo.",
      "Paul agreed with {c}. About everything. Now we don't owe anyone anything, but it was close.",
      "{c} has hung up. Paul is still talking. Please don't tell him.",
      "Paul answered with “Hello, this is {c}”. After that everybody was confused.",
      "Paul put {c} on hold, and himself, too.",
    ],
    busy: ["is explaining to {c} what an intern is", "is holding the receiver upside down for {c}", "is listening to {c} and nodding. On the phone."],
  },
};
