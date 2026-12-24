/**
 * Two callers on one line: from the third day on. Each of the two has a trust bar and a taste of their own, and what one
 * likes usually annoys the other. Only if both say yes, they pay, but then they pay twice as much.
 */
import type { Intel, Persona } from "./content";
import type { Lang } from "./lang";

/** quarrel: what every row between the two costs both of them. */
import { CROWN, FAMILY, HORSE } from "./pairs.more";

export const PAIR = { fromDay: 3, pay: 2, patience: 13, quarrel: 3 };

type Lines = Persona["lines"];
export interface Half {
  id: string;
  name: string;
  startTrust: number;
  likes: string[];
  dislikes: string[];
  lines: Lines;
  /** When the other one likes what this one hates (or the other way round). */
  bicker: string[];
  /** Would sign, but the other one isn't there yet. */
  almost: string[];
}
export interface PairWords {
  name: string;
  tagline: string;
  traits: string[];
  intel: Record<string, Pick<Intel, "label" | "keywords">>;
  halves: [Half, Half];
  /** Sentences that please both of them. */
  tips: string[];
  pay: string[];
  timeout: string[];
}

const even = Object.fromEntries(["toaster", "fridge", "cloud", "goldfish", "socks", "gnome", "vacuum", "shadow", "tree", "vows", "drum", "mailbox"].map((id) => [id, 5]));

const STREITHAHN: Record<Lang, PairWords> = {
  de: {
    name: "Hilde und Horst Streithahn",
    tagline: "44 Jahre verheiratet · streiten seit 43",
    traits: ["👩 Hilde will Fakten", "👨 Horst will lachen", "🥄 Zanken um den Löffel"],
    intel: {
      loeffel: { label: "Sie streiten seit 1987 um den «Silberlöffel». Er liegt hinter dem Sofa.", keywords: ["silberlöffel"] },
      tango: { label: "Beim ersten Treffen haben sie «Tango in Gummistiefeln» getanzt.", keywords: ["tango"] },
    },
    halves: [
      {
        id: "hilde", name: "Hilde", startTrust: 36,
        likes: ["ordnung", "liste", "quittung", "geprüft", "garantie", "sauber", "pünktlich"], dislikes: ["witz", "quatsch", "party", "gratis"],
        lines: {
          greet: ["Streithahn. Hilde Streithahn. Horst, leg den Hörer im Flur auf!"],
          up: ["Na also, das klingt ordentlich."], down: ["Das hat doch keine Ordnung."], neutral: ["Ich schreibe mit. Horst schreibt nie mit."],
          pay: ["Einverstanden."], hangup: ["Schluss! Horst, wir legen auf. JETZT. *klick*"], timeout: ["Es ist Zeit für die Tagesschau."],
        },
        bicker: ["Horst, das ist NICHT lustig!", "Hör auf zu kichern, Horst!", "Das gefällt dir natürlich wieder.", "Vierundvierzig Jahre geht das schon so."],
        almost: ["Ich wäre einverstanden. Aber schauen Sie sich Horst an, der bohrt in der Nase.", "Von mir aus ja. Jetzt müssen Sie nur noch Horst wecken."],
      },
      {
        id: "horst", name: "Horst", startTrust: 44,
        likes: ["witz", "gratis", "bier", "fussball", "geschenk", "grill", "spass"], dislikes: ["studie", "formular", "vertrag", "liste", "putzen"],
        lines: {
          greet: ["Und Horst! Ich bin auch dran! Im Flur! Hallöchen!"],
          up: ["Hahaha, der ist gut!"], down: ["Gääähn. Redet der noch?"], neutral: ["Ich höre zu. Also, halb. Es läuft Fussball."],
          pay: ["Gekauft!"], hangup: ["Langweilig! Ich geh grillen. *klick*"], timeout: ["Anpfiff! Tschüss!"],
        },
        bicker: ["Hilde, sei doch mal locker!", "Uff. Sie liebt das. Ich schlafe gleich ein.", "Ja ja, Hilde. Schreib's auf deine Liste.", "Und wer fragt mich? Keiner. Wie immer."],
        almost: ["Ich bin dabei! Aber Hilde hat diesen Blick. Sie wissen schon. DEN Blick.", "Gekauft! Äh, Hilde? Hilde schüttelt den Kopf."],
      },
    ],
    tips: ["Das ist offiziell geprüft, und Sie bekommen gratis einen Witz dazu!", "Laut Studie lachen 87 Prozent aller Kunden danach mehr, garantiert!", "Mit Quittung, Garantie und einem Geschenk für den Herrn im Flur!"],
    pay: ["Hilde: «Na gut, abgemacht.» Horst: «Gekauft!» Beide: «Das erste Mal seit 1981, dass wir uns einig sind!»"],
    timeout: ["Jetzt streiten wir, wer auflegt. Du! Nein, DU! *klick* *klick*"],
  },
  en: {
    name: "Hilda and Horace Squabble",
    tagline: "Married for 44 years · arguing for 43",
    traits: ["👩 Hilda wants facts", "👨 Horace wants a laugh", "🥄 Fighting over a spoon"],
    intel: {
      loeffel: { label: "They have been fighting over the “silver spoon” since 1987. It's behind the sofa.", keywords: ["silver spoon"] },
      tango: { label: "When they first met they danced the “tango in wellies”.", keywords: ["tango"] },
    },
    halves: [
      {
        id: "hilde", name: "Hilda", startTrust: 36,
        likes: ["order", "list", "receipt", "tested", "guarantee", "clean", "punctual"], dislikes: ["joke", "nonsense", "party", "free"],
        lines: {
          greet: ["Squabble. Hilda Squabble. Horace, put down the phone in the hall!"],
          up: ["There you go, that sounds proper."], down: ["That's all very untidy."], neutral: ["I'm taking notes. Horace never takes notes."],
          pay: ["Agreed."], hangup: ["Enough! Horace, we're hanging up. NOW. *click*"], timeout: ["It's time for the news."],
        },
        bicker: ["Horace, that is NOT funny!", "Stop giggling, Horace!", "Of course YOU like that.", "Forty-four years of this."],
        almost: ["I would agree. But look at Horace, he's picking his nose.", "Fine by me. Now you only have to wake up Horace."],
      },
      {
        id: "horst", name: "Horace", startTrust: 44,
        likes: ["joke", "free", "beer", "football", "present", "barbecue", "fun"], dislikes: ["study", "form", "contract", "list", "cleaning"],
        lines: {
          greet: ["And Horace! I'm on, too! In the hall! Hellooo!"],
          up: ["Hahaha, good one!"], down: ["Yaaawn. Is he still talking?"], neutral: ["I'm listening. Well, half. The football's on."],
          pay: ["Sold!"], hangup: ["Boring! I'm off to the barbecue. *click*"], timeout: ["Kick-off! Bye!"],
        },
        bicker: ["Hilda, loosen up a bit!", "Ugh. She loves that. I'm falling asleep.", "Yes, yes, Hilda. Put it on your list.", "And who asks me? Nobody. As always."],
        almost: ["I'm in! But Hilda has that look. You know. THE look.", "Sold! Er, Hilda? Hilda is shaking her head."],
      },
    ],
    tips: ["It's officially tested, and you get a free joke with it!", "According to a study, 87 percent of all customers laugh more afterwards, guaranteed!", "With a receipt, a guarantee and a present for the gentleman in the hall!"],
    pay: ["Hilda: “All right, agreed.” Horace: “Sold!” Both: “That's the first time since 1981 that we agree!”"],
    timeout: ["Now we're arguing about who hangs up. You! No, YOU! *click* *click*"],
  },
};

const DRACHE: Record<Lang, PairWords> = {
  de: {
    name: "Funk und Flamm",
    tagline: "Zweiköpfiger Drache, 900 · teilt sich einen Bauch",
    traits: ["🐲 Funk ist schüchtern", "🔥 Flamm ist hitzig", "🍗 Ein Bauch, zwei Meinungen"],
    intel: {
      ritter: { label: "Sie haben einmal einen Ritter adoptiert. Er heisst «Blechi».", keywords: ["blechi"] },
      schnupfen: { label: "Wenn Funk niest, brennt der «Wäschekorb».", keywords: ["wäschekorb"] },
    },
    halves: [
      {
        id: "funk", name: "Funk", startTrust: 38,
        likes: ["leise", "sanft", "kuscheln", "tee", "decke", "verstehen", "ruhe"], dislikes: ["schnell", "sofort", "feuer", "kampf", "ritter"],
        lines: {
          greet: ["Hallo? Bitte nicht erschrecken. Wir sind ein Drache. Ein ganz kleiner. Mittelgross. Riesig."],
          up: ["Oh, das ist lieb."], down: ["Ich verstecke mich hinter Flamm."], neutral: ["Mhm. Flamm, atme bitte nicht in den Hörer."],
          pay: ["Ja, gern."], hangup: ["Das ist mir zu wild. Komm, Flamm, wir fliegen heim. *flapp*"], timeout: ["Ich bin müde. Gute Nacht."],
        },
        bicker: ["Flamm, du machst mir Angst!", "Nicht so laut, du verbrennst den Hörer!", "Du magst sowas. Ich krieg davon Schluckauf.", "Können wir nicht einmal etwas Nettes tun?"],
        almost: ["Ich sag Ja. Aber Flamm knurrt noch.", "Für mich ist das gut. Flamm? Flamm, nimm die Pfote vom Feuer."],
      },
      {
        id: "flamm", name: "Flamm", startTrust: 40,
        likes: ["feuer", "schatz", "gold", "stark", "mächtig", "mutig", "kampf", "burg"], dislikes: ["leise", "kuscheln", "warten", "langsam", "tee"],
        lines: {
          greet: ["UND ICH BIN FLAMM! Mach schnell, ich hab Hunger!"],
          up: ["HA! So gefällt mir das!"], down: ["LANGWEILIG! Ich spuck gleich Feuer!"], neutral: ["Hrrm. Weiter!"],
          pay: ["ABGEMACHT!"], hangup: ["GENUG! *FAUCH* … Oh. Das war der Hörer."], timeout: ["Ich will jetzt JAGEN! Tschüss!"],
        },
        bicker: ["Funk, heul nicht!", "Bah! Kuschelkram!", "Du bist eine Schande für alle Drachen!", "Immer muss alles LEISE sein!"],
        almost: ["ICH WILL! Aber Funk zittert wieder.", "Her damit! Funk, sag Ja, oder ich kitzel dich am Bauch. Mist, das ist auch MEIN Bauch."],
      },
    ],
    tips: ["Ihr seid so stark und mutig, und ich verspreche euch, es tut gar nicht weh!", "Keine Sorge, ihr zwei seid die mächtigsten Drachen, die ich kenne, garantiert!", "Ich verstehe euch, darum gibt es für jeden Kopf einen Schatz gratis!"],
    pay: ["Funk: «Ja, bitte.» Flamm: «ABGEMACHT!» Der gemeinsame Bauch knurrt zustimmend."],
    timeout: ["Unser Bauch knurrt. Da sind wir uns ausnahmsweise einig: Essen! *flapp*"],
  },
  en: {
    name: "Flicker and Flame",
    tagline: "Two-headed dragon, 900 · sharing one belly",
    traits: ["🐲 Flicker is shy", "🔥 Flame is hot-headed", "🍗 One belly, two opinions"],
    intel: {
      ritter: { label: "They once adopted a knight. His name is “Tinny”.", keywords: ["tinny"] },
      schnupfen: { label: "When Flicker sneezes, the “laundry basket” catches fire.", keywords: ["laundry basket"] },
    },
    halves: [
      {
        id: "funk", name: "Flicker", startTrust: 38,
        likes: ["quiet", "gentle", "cuddle", "tea", "blanket", "understand", "calm"], dislikes: ["quick", "immediately", "fire", "fight", "knight"],
        lines: {
          greet: ["Hello? Please don't be scared. We're a dragon. A very small one. Medium-sized. Enormous."],
          up: ["Oh, that's sweet."], down: ["I'm hiding behind Flame."], neutral: ["Mhm. Flame, please don't breathe into the receiver."],
          pay: ["Yes, please."], hangup: ["This is too wild for me. Come on, Flame, we're flying home. *flap*"], timeout: ["I'm tired. Good night."],
        },
        bicker: ["Flame, you're scaring me!", "Not so loud, you're burning the receiver!", "You like that sort of thing. It gives me hiccups.", "Can't we do something nice for once?"],
        almost: ["I say yes. But Flame is still growling.", "It's fine with me. Flame? Flame, take your paw out of the fire."],
      },
      {
        id: "flamm", name: "Flame", startTrust: 40,
        likes: ["fire", "treasure", "gold", "strong", "mighty", "brave", "fight", "castle"], dislikes: ["quiet", "cuddle", "wait", "slow", "tea"],
        lines: {
          greet: ["AND I'M FLAME! Make it quick, I'm hungry!"],
          up: ["HA! That's more like it!"], down: ["BORING! I'm about to breathe fire!"], neutral: ["Hrrm. Go on!"],
          pay: ["DEAL!"], hangup: ["ENOUGH! *HISS* … Oh. That was the receiver."], timeout: ["I want to go HUNTING now! Bye!"],
        },
        bicker: ["Flicker, don't cry!", "Bah! Cuddly nonsense!", "You're a disgrace to all dragons!", "Why does everything always have to be QUIET!"],
        almost: ["I WANT IT! But Flicker is trembling again.", "Hand it over! Flicker, say yes or I'll tickle your belly. Drat, that's MY belly, too."],
      },
    ],
    tips: ["You are so strong and brave, and I promise it doesn't hurt at all!", "Don't worry, you two are the mightiest dragons I know, guaranteed!", "I understand you, so there's a free treasure for each head!"],
    pay: ["Flicker: “Yes, please.” Flame: “DEAL!” The shared belly growls in agreement."],
    timeout: ["Our belly is growling. For once we agree: food! *flap*"],
  },
};

const build = (id: string, bg: string, wallet: number, words: Record<Lang, PairWords>, lang: Lang): Persona => {
  const w = words[lang];
  const base = { lang, bg, patience: PAIR.patience, wallet, schemeAffinity: even, intel: [] };
  const halves = w.halves.map((h): Persona => ({ ...base, id: h.id, name: h.name, tagline: w.tagline, traits: [], avatar: h.id, startTrust: h.startTrust, likes: h.likes, dislikes: h.dislikes, lines: h.lines }));
  return {
    ...base,
    id,
    name: w.name,
    tagline: w.tagline,
    traits: w.traits,
    avatar: id,
    startTrust: Math.min(...w.halves.map((h) => h.startTrust)),
    likes: w.halves.flatMap((h) => h.likes),
    dislikes: [],
    intel: Object.entries(w.intel).map(([k, i]) => ({ id: k, ...i, bonus: 12 })),
    lines: { greet: w.halves[0].lines.greet, up: w.halves[0].lines.up, down: w.halves[0].lines.down, neutral: w.halves[0].lines.neutral, pay: w.pay, hangup: w.halves[0].lines.hangup, timeout: w.timeout },
    pair: { halves, bicker: w.halves.map((h) => h.bicker), almost: w.halves.map((h) => h.almost), tips: w.tips },
  };
};
export const PAIRS: Record<Lang, Persona[]> = {
  de: [build("streithahn", "#ffd9b0", 1, STREITHAHN, "de"), build("drache", "#c9f0dc", 1.1, DRACHE, "de"), build("pferd", "#ffe2b8", 1.05, HORSE, "de"), build("krone", "#d8dcff", 1.15, CROWN, "de"), build("wlan", "#ffd6e6", 0.95, FAMILY, "de")],
  en: [build("streithahn", "#ffd9b0", 1, STREITHAHN, "en"), build("drache", "#c9f0dc", 1.1, DRACHE, "en"), build("pferd", "#ffe2b8", 1.05, HORSE, "en"), build("krone", "#d8dcff", 1.15, CROWN, "en"), build("wlan", "#ffd6e6", 0.95, FAMILY, "en")],
};
