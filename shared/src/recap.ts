/** The week in pictures: after the finale, a small slide show of what really happened. */
import type { Lang } from "./lang";

/** p = who, c = a caller, t = a sentence or a thing, n and m = numbers. a = whose portrait is shown (a caller's id), b = whose Bro. */
export interface Slide {
  id: SlideId;
  p?: string;
  c?: string;
  t?: string;
  n?: number;
  m?: number;
  a?: string;
  b?: string;
}
export type SlideId = "start" | "big" | "quick" | "long" | "oops" | "worst" | "fan" | "chatter" | "hacker" | "days" | "rita" | "refund" | "trap" | "played" | "curios" | "sorry" | "end";
type T = Record<Lang, string>;
export const SLIDES: Record<SlideId, { emoji: string; title: T; text: T; /** Shows the sentence like a quote. */ quote?: true }> = {
  start: { emoji: "🎬", title: { de: "Eure Woche", en: "Your Week" }, text: { de: "{n} Sätze ins Telefon gesprochen, {m} davon waren sogar gelogen. Also alle.", en: "{n} sentences spoken into the phone, {m} of them lies. So, all of them." } },
  big: { emoji: "💰", title: { de: "Der dickste Fisch", en: "The Biggest Fish" }, text: { de: "{p} holt {n} Bro-Bucks von {c}. Auf einmal. Der Kassenzettel wird gerahmt.", en: "{p} gets {n} Bro-Bucks from {c}. In one go. The receipt is being framed." } },
  quick: { emoji: "⚡", title: { de: "Blitz am Hörer", en: "Lightning on the Line" }, text: { de: "{p} überzeugt {c} in {n} Sekunden. Der Kaffee war noch nicht einmal durch.", en: "{p} convinces {c} in {n} seconds. The coffee hadn't even finished brewing." } },
  long: { emoji: "🐌", title: { de: "Der längste Atem", en: "The Longest Breath" }, text: { de: "{n} Sätze hat {p} für {c} gebraucht. Andere schreiben in der Zeit ein Buch.", en: "It took {p} {n} sentences to win {c} over. Others write a book in that time." } },
  oops: { emoji: "📴", title: { de: "Berühmte letzte Worte", en: "Famous Last Words" }, text: { de: "Danach hat {c} aufgelegt. {p} spricht bis heute nicht darüber.", en: "After that, {c} hung up. {p} still won't talk about it." }, quote: true },
  worst: { emoji: "🥀", title: { de: "Satz des Grauens", en: "The Sentence of Doom" }, text: { de: "{n} Vertrauen auf einen Schlag. {c} hat sich davon noch nicht erholt, {p} auch nicht.", en: "{n} trust in one blow. {c} hasn't recovered yet, and neither has {p}." }, quote: true },
  fan: { emoji: "💚", title: { de: "Lieblingsgast", en: "Favourite Guest" }, text: { de: "{c} hat {n}-mal angerufen. Langsam könnte man über einen eigenen Stuhl reden.", en: "{c} called {n} times. It may be time to talk about a chair of their own." } },
  chatter: { emoji: "🦜", title: { de: "Plappermaul der Woche", en: "Chatterbox of the Week" }, text: { de: "{p} hat {n} Wörter ins Telefon geredet. Das Telefon bittet um Ruhe.", en: "{p} talked {n} words into the phone. The phone is asking for some peace." } },
  hacker: { emoji: "💻", title: { de: "Finger des Jahres", en: "Fingers of the Year" }, text: { de: "{p} hat {n} fremde Computer aufgeräumt. Ungefragt. Mit Liebe.", en: "{p} tidied up {n} computers. Uninvited. With love." } },
  days: { emoji: "📆", title: { de: "Aus dem Kalender", en: "From the Calendar" }, text: { de: "Diese Woche im Angebot: {t}. Bruno hat davon Schluckauf bekommen.", en: "This week's specials: {t}. It gave Bruno the hiccups." } },
  rita: { emoji: "😌", title: { de: "Das Wunder", en: "The Miracle" }, text: { de: "{p} hat Reklamations-Rita ZUFRIEDEN gemacht. Drei Zeitungen haben angerufen. Zwei davon haben sich beschwert.", en: "{p} made Complaints Rita CONTENT. Three newspapers called. Two of them complained." } },
  refund: { emoji: "😡", title: { de: "Der teuerste Anruf", en: "The Most Expensive Call" }, text: { de: "Reklamations-Rita hat sich {n} Bro-Bucks zurückgeholt. Und einen Kugelschreiber.", en: "Complaints Rita took {n} Bro-Bucks back. And a pen." } },
  trap: { emoji: "🪤", title: { de: "Selbst hereingefallen", en: "Fell for It Ourselves" }, text: { de: "{p} hat bei «{t}» zurückgerufen. Ein Callcenter fällt auf ein Callcenter herein. Bruno hat es eingerahmt.", en: "{p} called back “{t}”. A call centre falling for a call centre. Bruno has had it framed." } },
  played: { emoji: "🎭", title: { de: "Zweiter Beruf", en: "Second Career" }, text: { de: "Für {c} war {p} diese Woche {t}. Bruno überlegt, ob man dafür eine Schürze braucht.", en: "For {c}, {p} was {t} this week. Bruno wonders whether that calls for an apron." } },
  curios: { emoji: "🏺", title: { de: "Kunst statt Geld", en: "Art Instead of Money" }, text: { de: "{n} Kuriositäten angenommen, zuletzt «{t}». Die Buchhaltung hat gekündigt. Es gab nie eine Buchhaltung.", en: "{n} curiosities accepted, “{t}” most recently. Accounting has quit. There never was any accounting." } },
  sorry: { emoji: "📚", title: { de: "In Zahlen", en: "In Numbers" }, text: { de: "{n} Deals, {m}-mal aufgelegt. Die Telefone zählen noch nach.", en: "{n} deals, {m} hang-ups. The phones are still counting." } },
  end: { emoji: "🎉", title: { de: "Das wart ihr", en: "That Was You" }, text: { de: "Danke fürs Telefonieren. Bruno hat eine Träne im Auge. Er sagt, es sei Schweiss.", en: "Thanks for calling. Bruno has a tear in his eye. He says it's sweat." } },
};
export const slideText = (s: Slide, lang: Lang) => SLIDES[s.id].text[lang].replace(/\{(\w)\}/g, (_, k: "p") => String(s[k] ?? "?").replace(/^-(?=\d)/, "−"));
