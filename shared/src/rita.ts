/**
 * Complaints Rita: once a week somebody calls who wants money back. The game the other way round: she arrives furious, and
 * you have to hear what she really needs. A joke, when she hasn't laughed since Tuesday; an apology, when she had to wait.
 */
import type { Persona } from "./content";
import type { Lang } from "./lang";

/** Ways of talking (intents of the brain) that can help. */
export type Need = "apology" | "empathy" | "calm" | "gift" | "polite" | "numbers" | "joke" | "flatter" | "reassure";

export const RITA = {
  /** From this day on, once a week, after so many callers. */
  fromDay: 3,
  after: 3,
  /** What she wants back: this share of the quota; and what she leaves behind when she's happy (share of that). */
  claim: 0.2,
  tip: 0.4,
  /** How calm she is at the start, and when she is content. */
  start: 16,
  happy: 88,
  /** So many sentences, and so many seconds. */
  turns: 8,
  seconds: 120,
  /** What she needed; something nice, but not what she needed (the first time, and again); nothing of the kind. */
  right: 17, nice: 4, again: 1, nothing: -4,
  /** Pushing, and being rude. */
  push: -9, rude: -14,
  intel: 15,
};

type T = Record<Lang, string>;
export interface Complaint {
  text: T;
  needs: Need[];
  /** How she feels: a hint that doesn't give everything away. */
  feels: T;
}
const c = (needs: Need[], text: [string, string], feels: [string, string]): Complaint => ({ needs, text: { de: text[0], en: text[1] }, feels: { de: feels[0], en: feels[1] } });

export const COMPLAINTS: Complaint[] = [
  c(["apology"], ["VIERZIG Minuten war ich in Ihrer Warteschleife! Ich kann das Lied jetzt auf der Blockflöte!", "FORTY minutes I was on hold! I can play that song on the recorder now!"], ["Sie musste viel zu lange warten", "She had to wait far too long"]),
  c(["empathy"], ["Mein Toaster ist geimpft, und JETZT ist er beleidigt! Er redet nicht mehr mit mir! Wissen Sie, wie einsam ein Frühstück sein kann?", "My toaster has been vaccinated and NOW it's offended! It no longer speaks to me! Do you know how lonely breakfast can be?"], ["Sie fühlt sich alleine", "She feels alone"]),
  c(["calm"], ["Alle hetzen! Der Bus, der Nachbar, die Eieruhr! Und jetzt auch noch SIE!", "Everybody's rushing! The bus, the neighbour, the egg timer! And now YOU as well!"], ["Ihr ist alles zu schnell", "Everything is too fast for her"]),
  c(["gift"], ["Und was HABE ich nun davon? Nichts! Nicht einmal einen Kugelschreiber habe ich bekommen!", "And what do I GET out of it? Nothing! I didn't even get a pen!"], ["Sie ist leer ausgegangen", "She went away empty-handed"]),
  c(["numbers"], ["«Das wirkt», haben Sie gesagt! WIE VIEL wirkt es denn? Ich will es GENAU wissen!", "“It works”, you said! HOW MUCH does it work? I want to know EXACTLY!"], ["Sie will es ganz genau", "She wants it precisely"]),
  c(["polite"], ["Kein «Bitte», kein «Danke», nichts! Mein Papagei hat bessere Manieren, und der war im Gefängnis!", "No “please”, no “thank you”, nothing! My parrot has better manners, and he's been to prison!"], ["Ihr fehlen die Manieren", "She misses good manners"]),
  c(["joke"], ["Ich habe seit DIENSTAG nicht mehr gelacht! Und Dienstag war es ein Versehen!", "I haven't laughed since TUESDAY! And on Tuesday it was an accident!"], ["Sie könnte etwas Lustiges brauchen", "She could do with something funny"]),
  c(["flatter"], ["Drei Stunden war ich beim Frisör! Und hat hier irgendjemand etwas GESAGT?!", "I spent three hours at the hairdresser's! And has anybody here SAID anything?!"], ["Niemand hat es bemerkt", "Nobody has noticed"]),
  c(["reassure"], ["Und wer garantiert mir, dass das nicht NOCHMAL passiert? Hm? WER?", "And who guarantees that it won't happen AGAIN? Hm? WHO?"], ["Sie will Sicherheit", "She wants to be sure"]),
  c(["apology", "empathy"], ["An meinem GEBURTSTAG haben Sie mich angerufen! Ich dachte, es sei meine Schwester!", "You called me on my BIRTHDAY! I thought it was my sister!"], ["Das hat ihr weh getan", "That hurt her"]),
  c(["numbers", "reassure"], ["Das Formular hatte 14 Seiten! Auf Seite 9 stand nur: «Hoppla.» Ist das überhaupt geprüft?!", "The form had 14 pages! Page 9 only said: “Oops.” Has anybody even checked this?!"], ["Sie traut dem Papierkram nicht", "She doesn't trust the paperwork"]),
  c(["joke", "gift"], ["Meine Nachbarin hat einen Kühlschrank mit MUSIK! Und ich? Ich habe SIE!", "My neighbour has a fridge that plays MUSIC! And what have I got? YOU!"], ["Sie will auch einmal Glück haben", "She wants to be lucky for once"]),
  c(["calm", "polite"], ["SCHREIEN SIE MICH NICHT AN! … Das war ich? Trotzdem!", "STOP SHOUTING AT ME! … That was me? Still!"], ["Es ist ihr zu laut", "It's too loud for her"]),
  c(["flatter", "polite"], ["Dreissig Jahre bin ich Kundin! Bei wem, weiss ich nicht mehr, aber DREISSIG JAHRE!", "I've been a customer for thirty years! I forgot whose, but THIRTY YEARS!"], ["Sie will geschätzt werden", "She wants to be appreciated"]),
];

/** Sentences to pick from, by what they do. */
export const SOOTHE: Record<Need, T[]> = {
  apology: [{ de: "Das tut mir wirklich leid, Entschuldigung!", en: "I'm really sorry, I apologise!" }, { de: "Bitte verzeihen Sie uns, das war unser Fehler.", en: "Please forgive us, that was our mistake." }],
  empathy: [{ de: "Ich verstehe Sie so gut, das muss schwer gewesen sein.", en: "I understand you so well, that must have been hard." }, { de: "Das verstehe ich, das wäre mir auch zu viel geworden.", en: "I understand, that would have been too much for me, too." }],
  calm: [{ de: "Ganz in Ruhe, wir haben alle Zeit der Welt.", en: "Take your time, there's no rush at all." }, { de: "Atmen Sie erst einmal durch, ganz gemütlich.", en: "Take a deep breath first, nice and slowly." }],
  gift: [{ de: "Sie bekommen von uns gratis ein Geschenk!", en: "You get a free present from us!" }, { de: "Als Bonus schenken wir Ihnen einen goldenen Kugelschreiber.", en: "As a bonus we'll give you a golden pen for free." }],
  polite: [{ de: "Vielen herzlichen Dank für Ihren Anruf, bitte sehr!", en: "Thank you very much for calling, please go on!" }, { de: "Bitte erlauben Sie mir, Ihnen freundlich zu danken.", en: "Please allow me to thank you kindly." }],
  numbers: [{ de: "Laut Studie wirkt es zu exakt 87 Prozent.", en: "According to the study it works exactly 87 percent." }, { de: "Unsere Statistik sagt: 412 Kunden zufrieden, das sind exakt 82,4 Prozent.", en: "Our statistics say: 412 happy customers, that's exactly 82.4 percent." }],
  joke: [{ de: "Haha, kennen Sie den Witz vom Toaster beim Frisör?", en: "Haha, do you know the joke about the toaster at the hairdresser's?" }, { de: "Haha, unser Drucker lacht heute auch schon den ganzen Tag!", en: "Haha, our printer has been laughing all day, too!" }],
  flatter: [{ de: "Sie klingen heute wunderbar und sind unsere klügste Kundin!", en: "You sound wonderful today, and you're our cleverest customer!" }, { de: "So eine tolle Frisur hört man sogar durchs Telefon!", en: "You can hear such a wonderful hairdo even over the phone!" }],
  reassure: [{ de: "Das ist versprochen und offiziell geprüft, mit Garantie.", en: "That's a promise, officially tested and guaranteed." }, { de: "Versprochen, das passiert garantiert nie wieder, ganz sicher.", en: "I promise, it will never happen again, guaranteed." }],
};

export const RITA_SAYS: Record<Lang, { good: string[]; meh: string[]; bad: string[]; happy: string[]; leaves: string[]; missed: string; hello: string }> = {
  de: {
    good: ["Oh. … Das hat noch nie jemand zu mir gesagt.", "Hm! Na ja. Das war nett. Leider!", "Moment, ich muss mich kurz neu aufregen. … Geht nicht ganz.", "Genau DAS wollte ich hören. Aber:", "*schnief* Weiter im Text!"],
    meh: ["Ja, ja. Nett gemeint.", "Das hilft mir jetzt auch nicht.", "Aha. Und weiter?", "Sie hören mir gar nicht richtig zu, oder?"],
    bad: ["WIE BITTE?!", "Jetzt schreibe ich AUCH NOCH einen Leserbrief!", "Ich sitze gerade! Und zwar auf 180!", "Das notiere ich mir. Mit AUSRUFEZEICHEN!"],
    happy: ["Wissen Sie was? Behalten Sie das Geld. Und hier ist noch etwas für die Kaffeekasse. Bis nächste Woche!", "Ich bin … zufrieden? So fühlt sich das an? Unheimlich! Hier, ein Trinkgeld!"],
    leaves: ["Gut. Dann nehme ich nur einen Teil zurück. Weil Sie sich bemüht haben. Ein bisschen."],
    missed: "Reklamations-Rita hat aufgelegt und sich alles zurückgeholt",
    hello: "RITA ROCHEL! Reklamation! Und wagen Sie es nicht, mich zu VERBINDEN!",
  },
  en: {
    good: ["Oh. … Nobody has ever said that to me.", "Hm! Well. That was nice. Unfortunately!", "One moment, I have to get angry again. … It's not quite working.", "THAT is exactly what I wanted to hear. But:", "*sniff* On with the list!"],
    meh: ["Yes, yes. You mean well.", "That doesn't help me now, either.", "I see. And?", "You're not really listening, are you?"],
    bad: ["I BEG YOUR PARDON?!", "Now I'm writing a letter to the editor AS WELL!", "I'm sitting down! And I'm still hitting the ceiling!", "I'm writing that down. With EXCLAMATION MARKS!"],
    happy: ["You know what? Keep the money. And here's a little something for the coffee fund. See you next week!", "I am … content? Is that what it feels like? Creepy! Here's a tip!"],
    leaves: ["Fine. Then I'll only take part of it back. Because you tried. A little."],
    missed: "Complaints Rita has hung up and taken everything back",
    hello: "RITA RAGE! Complaint! And don't you DARE put me through!",
  },
};

const rita = (lang: Lang): Persona => ({
  id: "rita",
  lang,
  complaint: true,
  name: lang === "de" ? "Reklamations-Rita" : "Complaints Rita",
  tagline: lang === "de" ? "Rita Rochel, 58 · beschwert sich hauptberuflich" : "Rita Rage, 58 · complains for a living",
  traits: lang === "de" ? ["😡 Will ihr Geld zurück", "👂 Hör genau zu", "💐 Weicher Kern"] : ["😡 Wants her money back", "👂 Listen closely", "💐 Soft at heart"],
  avatar: "rita",
  bg: "#ffc9c2",
  startTrust: RITA.start,
  patience: RITA.turns,
  wallet: 1,
  likes: [],
  dislikes: [],
  schemeAffinity: {},
  intel:
    lang === "de"
      ? [{ id: "chor", label: "Sie singt heimlich im Chor «Die Nörgel-Nachtigallen».", keywords: ["nachtigall", "chor"], bonus: RITA.intel }, { id: "katze", label: "Ihr Kater heisst «Herr Umtausch».", keywords: ["umtausch"], bonus: RITA.intel }]
      : [{ id: "chor", label: "She secretly sings in the choir “The Nagging Nightingales”.", keywords: ["nightingale", "choir"], bonus: RITA.intel }, { id: "katze", label: "Her cat is called “Mr Refund”.", keywords: ["mr refund"], bonus: RITA.intel }],
  lines: { greet: [RITA_SAYS[lang].hello], up: RITA_SAYS[lang].good, down: RITA_SAYS[lang].bad, neutral: RITA_SAYS[lang].meh, pay: RITA_SAYS[lang].happy, hangup: RITA_SAYS[lang].leaves, timeout: RITA_SAYS[lang].leaves },
});
export const RITAS: Record<Lang, Persona> = { de: rita("de"), en: rita("en") };
