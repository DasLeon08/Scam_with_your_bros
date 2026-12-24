/**
 * How each caller talks and what convinces them. Every line is invented and silly on purpose.
 * Slots: {w} a word the player used · {echo} the claim repeated back · {goal} what they buy ·
 * {amount} the usual price · {price} the price the player named · {old} an earlier price ·
 * {player} the player's name · {q} an open question.
 */
import { SPECIAL_VOICES } from "./voices.special";
import { PAIR_VOICES } from "./voices.pairs";
import type { Lang } from "@bros/shared";
import type { Intent } from "./nlu";
import { GUEST_VOICES } from "./voices.guests";
import { CLIENT_VOICES, MORE_VOICES } from "./voices.more";
import { FALLBACK_EN, WORDS_EN } from "./voices.en";

export type Stage = "who" | "what" | "proof" | "price" | "pay";
export const STAGES: Stage[] = ["who", "what", "proof", "price", "pay"];
export const STAGE_LABEL: Record<Lang, Record<Stage, string>> = {
  de: { who: "Wer?", what: "Was?", proof: "Beweis", price: "Preis", pay: "Deal" },
  en: { who: "Who?", what: "What?", proof: "Proof", price: "Price", pay: "Deal" },
};

export type LineKey =
  | "proofPartial" | "tooEarly" | "priceHigh" | "priceCheap" | "priceVague" | "priceChanged" | "payNotReady"
  | "like" | "dislike" | "pressure" | "pressureAgain" | "calm" | "flatter" | "flatterTooMuch" | "empathy" | "joke"
  | "rude" | "data" | "reassure" | "doubt" | "gift" | "apology" | "bye" | "greet" | "greetAgain" | "name"
  | "answered" | "ignored" | "repeat" | "gibberish" | "neutralLow" | "neutralMid" | "neutralHigh" | "warn"
  | "story" | "polite" | "slang" | "numbers" | "intel" | "fact" | "whoMissing" | "earlyPrice" | "earlyDeal" | "whatHint" | "myName";

export interface SideQuestion {
  q: string;
  expects: Intent[];
  words?: string[];
}

export interface Voice {
  /** Talks with "du" (otherwise "Sie"). */
  du: boolean;
  /** Proof points this caller needs before the price. */
  proofNeeded: number;
  /** What counts as proof for this caller. */
  convincers: Intent[];
  /** How strongly the tone of a message moves trust (1 = normal, 0 = doesn't care, negative = the opposite). */
  weights: Partial<Record<Intent | "long" | "short", number>>;
  /** Useless messages before the caller hangs up. */
  annoyLimit: number;
  /** Trust needed to say yes to the deal. */
  payTrust: number;
  /** Prices below this share of the usual price put the caller off (too cheap to be good). */
  cheapBelow?: number;
  /** Highest price the caller accepts, as a multiple of the usual price (default 1.6). */
  priceMax?: number;
  /** Shouting is fine, even welcome. */
  loud?: boolean;
  /** The caller's questions for each step. */
  ask: Record<Stage, string[]>;
  /** Reactions when a step is settled. */
  ok: Record<Exclude<Stage, "pay">, string[]>;
  lines: Partial<Record<LineKey, string[]>>;
  /** Sentences that would convince this caller (offered as suggestions). */
  proofTips: string[];
  sideQuestions: SideQuestion[];
  facts: string[];
  /** A personal twist on some replies. */
  quirk?: (reply: string, msg: string, rnd: () => number, topics: string[]) => string;
}

/* ---------------- shared fallbacks ---------------- */

const SIE: Partial<Record<LineKey, string[]>> = {
  whatHint: ["Ja, und? Was ist damit?", "Das habe ich, ja. Wieso fragen Sie?"],
  myName: ["{me}! Steht das nicht auf Ihrem Zettel?", "{me}, wie immer. Und jetzt sind Sie dran."],
  whoMissing: ["Moment, ich weiss ja nicht mal, wer Sie sind!", "Halt! Mit wem spreche ich überhaupt?"],
  earlyPrice: ["Über Geld reden wir, wenn ich Ihnen glaube.", "Geld? Erst müssen Sie mich überzeugen."],
  earlyDeal: ["Moment, Sie haben mir noch gar nicht gesagt, was das kostet!", "Abmachen? Erst will ich den Preis wissen."],
  proofPartial: ["Hm. Das ist ein Anfang. Aber noch bin ich nicht überzeugt.", "Gut, das spricht für Sie. Aber reicht das?"],
  tooEarly: ["Moment, eins nach dem anderen!", "Langsam, so weit sind wir noch nicht."],
  priceHigh: ["{price} Bro-Bucks?! Das ist ja Wucher!", "So viel? Nein, nein, nein."],
  priceCheap: ["Nur {price}? Das ist ja fast verdächtig günstig.", "{price} Bro-Bucks… da stimmt doch etwas nicht."],
  priceVague: ["Und wie viel genau?", "Nennen Sie mir eine Zahl."],
  priceChanged: ["Vorhin waren es noch {old} Bro-Bucks, jetzt {price}? Das ist aber merkwürdig.", "Erst {old}, jetzt {price}? Sie wissen ja selbst nicht, was es kostet!"],
  payNotReady: ["Ich weiss nicht… irgendwas an Ihnen gefällt mir noch nicht.", "Fast. Aber ganz traue ich Ihnen noch nicht."],
  like: ["{w}! Davon verstehe ich etwas.", "Oh, {w}. Jetzt haben Sie mich."],
  dislike: ["{w}? Damit brauchen Sie mir nicht zu kommen.", "Hören Sie mir auf mit {w}."],
  pressure: ["Nicht so hektisch!", "Hetzen Sie mich nicht."],
  pressureAgain: ["Schon wieder dieser Druck! Das gefällt mir gar nicht."],
  calm: ["Gut, dass Sie mich nicht hetzen.", "Ja, ganz in Ruhe. So mag ich das."],
  flatter: ["Na, na. Schmeicheln können Sie.", "Oh, danke."],
  flatterTooMuch: ["Jetzt tragen Sie aber dick auf."],
  empathy: ["Endlich versteht mich mal jemand.", "Ja, genau so ist es."],
  joke: ["Haha, der war gut.", "Hehe. Sie sind ja lustig."],
  rude: ["So redet man nicht mit mir!", "Werden Sie nicht frech!"],
  data: ["Persönliche Daten gebe ich am Telefon nicht raus. Niemals.", "Nein. So etwas sage ich am Telefon nicht."],
  reassure: ["Hm, wenn Sie das sagen…", "Versprochen? Na gut."],
  doubt: ["Sie sagen selbst, das ist nicht seriös?!", "Wie bitte? Das klingt ja nach Betrug!"],
  gift: ["Gratis? Da ist doch ein Haken dran.", "Ein Geschenk? Wie nett."],
  apology: ["Na gut, Schwamm drüber.", "Entschuldigung angenommen."],
  bye: ["Wie, Sie gehen schon? Und was ist jetzt mit der {goal}?"],
  greet: ["Ja, guten Tag.", "Hallo."],
  greetAgain: ["Sie haben mich schon begrüsst."],
  name: ["Sie kennen ja sogar meinen Namen.", "Richtig, so heisse ich."],
  answered: ["Aha. Das beantwortet meine Frage.", "Gut, danke."],
  ignored: ["Sie haben meine Frage nicht beantwortet: {q}", "Und meine Frage? {q}"],
  repeat: ["Das haben Sie schon gesagt.", "Sie wiederholen sich."],
  gibberish: ["Wie bitte? Das habe ich nicht verstanden.", "Was war das?"],
  neutralLow: ["Ich höre. Aber überzeugt bin ich nicht.", "Hm."],
  neutralMid: ["Aha. Und weiter?", "Ich höre zu."],
  neutralHigh: ["Das klingt gut. Weiter.", "Ja, ja, erzählen Sie."],
  warn: ["Ich gebe Ihnen noch eine Chance.", "Langsam verliere ich die Geduld."],
  story: ["Ach, früher… da war alles anders.", "Das erinnert mich an etwas."],
  slang: ["Bitte reden Sie anständig."],
  numbers: ["Eine Zahl. Gut."],
  intel: ["Woher wissen Sie das?! … Na gut, jetzt bin ich neugierig.", "Das… das weiss doch fast niemand! Sie kennen mich ja."],
};

const DU: Partial<Record<LineKey, string[]>> = {
  whatHint: ["Ja, und? Was ist damit?", "Hab ich, klar. Wieso?"],
  myName: ["{me}! Steht das nicht auf deinem Zettel?", "{me}, wer sonst? Und jetzt du!"],
  whoMissing: ["Wait, ich weiss ja nicht mal, wer du bist!", "Stopp, wer bist du überhaupt?"],
  earlyPrice: ["Geld? Erst überzeugst du mich!", "Über Kohle reden wir später."],
  earlyDeal: ["Deal? Du hast ja noch nicht mal gesagt, was es kostet!", "Wait, was kostet das überhaupt?"],
  proofPartial: ["Okay, das ist ein Anfang. Mehr!", "Nice. Aber da geht noch was."],
  tooEarly: ["Wait, eins nach dem anderen!", "Stopp, so weit sind wir noch nicht."],
  priceHigh: ["{price} Bro-Bucks?! Spinnst du?", "So viel? Vergiss es."],
  priceCheap: ["Nur {price}? Klingt fast zu billig.", "{price}? Wo ist der Haken?"],
  priceVague: ["Und wie viel genau?", "Zahl, bitte!"],
  priceChanged: ["Vorhin waren's noch {old}, jetzt {price}? Sus.", "Erst {old}, dann {price}? Entscheid dich mal!"],
  payNotReady: ["Hm, irgendwas passt mir noch nicht.", "Fast. Aber noch nicht ganz."],
  like: ["{w}! Jetzt reden wir!", "{w}? Ich bin dabei."],
  dislike: ["{w}? Nope.", "Ugh, {w}."],
  pressure: ["Druck? Okay, ich mag Tempo!", "Dringend? Erzähl!"],
  pressureAgain: ["Ja, ja, hab's verstanden, es ist dringend."],
  calm: ["Okay, chillig.", "Easy, danke."],
  flatter: ["Danke! 😊", "Stopp, ich werd rot."],
  flatterTooMuch: ["Okay, das ist jetzt ein bisschen viel."],
  empathy: ["Endlich versteht mich jemand.", "Danke, das tut gut."],
  joke: ["Haha, du bist lustig!", "Lol, okay."],
  rude: ["Wow. Nicht cool.", "Sag das nochmal und ich leg auf!"],
  data: ["Meine Daten? Nope. Niemals am Telefon.", "Vergiss es, sowas sag ich nicht."],
  reassure: ["Okay, ich glaub dir. Fast.", "Garantiert? Na gut."],
  doubt: ["Du sagst selbst, es ist nicht seriös?!", "Klingt nach Scam, Digga."],
  gift: ["Gratis?! Sag das doch gleich!", "Ein Geschenk? Nice!"],
  apology: ["Okay, verziehen."],
  bye: ["Was, du legst auf? Und die {goal}?"],
  greet: ["Hi!", "Yo."],
  greetAgain: ["Ja hi, hatten wir schon."],
  name: ["Du kennst meinen Namen? Nice.", "Genau, das bin ich."],
  answered: ["Okay, macht Sinn.", "Nice, danke."],
  ignored: ["Du hast meine Frage ignoriert: {q}", "Ähm, meine Frage? {q}"],
  repeat: ["Das hast du schon gesagt.", "Copy-Paste? Echt jetzt?"],
  gibberish: ["Hä? Bist du ein Bot?", "Was war das denn?"],
  neutralLow: ["Langweilig bis jetzt.", "Hm. Und?"],
  neutralMid: ["Okay, weiter.", "Und dann?"],
  neutralHigh: ["Ich bin dabei! Weiter!", "Nice, weiter so!"],
  warn: ["Letzte Chance, sonst bin ich weg.", "Mach's spannender oder ich leg auf."],
  story: ["Früher? Okay, Opa.", "Cool Story."],
  slang: ["Nice, du redest wie ich."],
  numbers: ["Zahlen! Okay."],
  intel: ["Woher weisst du das?! Okay, jetzt bin ich neugierig.", "Wait, das weiss doch keiner! Respekt."],
};

/** Lines for callers who have none of their own. */
export const fallbackLines = (v: Voice, lang: Lang = "de") => (lang === "en" ? FALLBACK_EN : v.du ? DU : SIE);

/** The big client talks the same way in every mood; what convinces him changes. */
const DONNER: Pick<Voice, "du" | "proofNeeded" | "annoyLimit" | "payTrust" | "loud" | "ask" | "ok" | "facts"> & { lines: Voice["lines"] } = {
  du: false,
  proofNeeded: 6,
  annoyLimit: 4,
  payTrust: 65,
  loud: true, // he likes it when people shout back
  ask: {
    who: ["WER SPRICHT DA?", "Name! Firma! Und zwar zackig!"],
    what: ["Und was ist mit meinen Geräten?!", "Was wollen Sie von einem Mann mit 4000 Toastern?"],
    proof: ["Und weiter? Überzeugen Sie mich!", "Das reicht mir noch lange nicht!"],
    price: ["Und was kostet mich der ganze Zirkus?", "Zahlen auf den Tisch: Wie viel?"],
    pay: ["Also gut! Wo unterschreibe ich?", "DONNERWETTER! Und wie bezahlt man so etwas?"],
  },
  ok: {
    who: ["Bros Inc.? Nie gehört! Aber Sie trauen sich was.", "{player}? Merke ich mir. Vielleicht."],
    what: ["WAS?! {Echo}?! ALLE 4000?!", "{Echo}? Und das erfahre ich erst JETZT?!"],
    proof: ["Na schön! NA SCHÖN! Sie haben mich!", "Donnerwetter. Ich glaube Ihnen. Das ist mir seit 1994 nicht passiert."],
    price: ["{price} Bro-Bucks. Das gebe ich sonst für Büroklammern aus.", "{price}? Mein Vulkan war teurer!"],
  },
  facts: [],
  lines: {
    tooEarly: ["Immer der Reihe nach! Sie überholen ja sogar MICH!", "LANGSAM! So weit sind wir noch lange nicht!"],
    earlyPrice: ["Geld? GELD?! Erst müssen Sie mich überzeugen!", "Über Geld rede ich erst, wenn ich Ihnen glaube!"],
    earlyDeal: ["Unterschreiben? Ich weiss ja nicht mal, was es kostet!"],
    priceHigh: ["{price}?! Dafür kaufe ich mir einen zweiten Vulkan!", "{price} Bro-Bucks?! Sind Sie vom Blitz getroffen?"],
    rude: ["WIE BITTE?! So hat seit 30 Jahren niemand mit mir geredet!", "Frechheit! Mein Blutdruck ist jetzt höher als mein Vulkan!"],
    data: ["Meine Daten?! NIEMALS! Die sind im Tresor, neben den Keksen… äh, neben NICHTS!", "Persönliche Daten am Telefon? Nein! So wird man nicht reich!"],
    repeat: ["Das hatten wir schon! Ich bezahle nicht für Wiederholungen!", "Haben Sie einen Sprung in der Platte?!"],
    gibberish: ["WAS? Reden Sie deutlich!"],
    warn: ["Ich zähle jetzt bis drei. ZWEI!", "Noch so ein Satz, und ich lege auf!"],
    payNotReady: ["Hm. Mein Bauch sagt noch Nein. Und mein Bauch ist SEHR gross.", "Fast! Aber irgendetwas grummelt noch in mir."],
    intel: ["WOHER WISSEN SIE DAS?! … Das bleibt unter uns, ja?", "Psst! Nicht so laut! Wer hat Ihnen das verraten?!"],
    neutralLow: ["Hmpf.", "Das beeindruckt mich nicht!"],
    neutralMid: ["Weiter! Ich höre!", "Na, na. Weiter!"],
    neutralHigh: ["HA! Sie gefallen mir!", "Endlich mal jemand mit Mumm!"],
    fact: ["Ich besitze 4000 Toaster. Ich esse gar kein Toast.", "Meinen Vulkan habe ich im Sonderangebot gekauft. Er war schon gebraucht.", "Ich habe 12 Sekretäre. Keiner traut sich, mir den Kaffee zu bringen."],
    ignored: ["Ich habe Sie etwas gefragt! {q}", "HALLO?! {q}"],
    name: ["DIREKTOR Donnerwetter, wenn ich bitten darf!"],
  },
};

/** Things the caller mishears (Gustav). */
const MISHEAR: Record<string, string> = {
  toaster: "Toast-Ester", virus: "Walross", impfung: "Kimpfung", kühlschrank: "Kühlschwank", heimweh: "Heimwerk",
  nordpol: "Nordpool", wolke: "Molke", goldfisch: "Goldfrisch", gewonnen: "geschwommen", gebühr: "Gemüse",
  krümel: "Krümelmonster", sofort: "Sofa", garantiert: "garniert", offiziell: "offenziell", seriös: "Sauerteig", abteilung: "Ab-Teilung",
};

/* ---------------- the callers ---------------- */

export const VOICES: Record<string, Voice> = {
  gustav: {
    du: false,
    proofNeeded: 2,
    convincers: ["empathy", "calm", "story", "like", "polite", "reassure", "name"],
    weights: { pressure: 1.8, flatter: 0.7, empathy: 1.4, joke: 0.4, slang: 1.4, polite: 1.5, calm: 1.5, long: 0, short: 1 },
    annoyLimit: 4,
    payTrust: 55,
    ask: {
      who: ["Wer ist denn da überhaupt?", "Mit wem spreche ich, bitte? Laut und deutlich!"],
      what: ["Und was wollen Sie von einem alten Seemann?", "Worum geht es denn, junger Mensch?"],
      proof: ["Und warum sollte ich Ihnen das glauben?", "Das kann ja jeder behaupten. Überzeugen Sie mich!"],
      price: ["Und was kostet mich der Spass?", "Wie teuer ist das denn?"],
      pay: ["Na gut. Und wie bezahle ich das jetzt?", "Und wie geht das mit dem Bezahlen?"],
    },
    ok: {
      who: ["Bros Inc.? Nie gehört. Aber gut, Sie klingen anständig.", "Aha. {player} also. Na schön."],
      what: ["Was? {Echo}? So ein Unsinn… oder doch nicht?", "{Echo}? Hm. Das würde einiges erklären."],
      proof: ["Na gut, na gut. Sie scheinen ein anständiger Mensch zu sein.", "Hm. Sie reden wie ein echter Seemann. Ich glaube Ihnen."],
      price: ["{price} Bro-Bucks… Das kriege ich zusammen.", "Hm, {price}. Das ist im Rahmen."],
    },
    lines: {
      like: ["{w}! Jetzt reden wir! Damit kenne ich mich aus.", "Ach, {w}… da werden Erinnerungen wach.", "Sie mögen auch {w}? Sie sind mir ja direkt sympathisch."],
      dislike: ["{w}? Hören Sie mir auf mit {w}!", "Mit {w} brauchen Sie mir gar nicht zu kommen."],
      pressure: ["Nicht so hektisch! Ich bin 71, ich renne nirgendwo mehr hin.", "Hetzen Sie mich nicht, sonst lege ich auf!"],
      pressureAgain: ["Schon WIEDER dieses Gehetze! Mein Puls!"],
      calm: ["Ganz in Ruhe, genau. Endlich mal einer mit Manieren.", "Gut so. Auf dem Leuchtturm hatten wir auch nie Eile."],
      story: ["Früher, ja… da hat man noch Toaster gebaut, die hielten ewig.", "Ach, früher auf dem Leuchtturm… erzählen Sie weiter."],
      empathy: ["Endlich hört mir mal jemand zu.", "Ja, genau so ist es. Sie verstehen das."],
      rude: ["WIE BITTE?! So redet man nicht mit einem alten Seemann!", "Frechdachs! Ich hetze gleich die Möwen auf Sie!"],
      data: ["Mein Passwort? Das steht auf einem Zettel im Leuchtturm, und da kommen Sie nicht hin!", "Persönliche Daten gebe ich am Telefon nicht raus. Das hat mir meine Tochter eingebläut."],
      joke: ["Hä? Ach so, ein Witz. Hehe.", "Haha. Früher hat man noch richtig gelacht."],
      name: ["Grummelbart, richtig. Wenigstens kennen Sie meinen Namen.", "Herr Grummelbart für Sie. Gut so."],
      warn: ["Junger Mensch, meine Geduld ist gleich am Ende!", "Noch so ein Satz, und ich lege auf."],
      neutralLow: ["Ich höre. Aber ich glaube Ihnen noch kein Wort.", "Hm. Weiter."],
      neutralMid: ["Na, erzählen Sie weiter.", "Aha. Und dann?"],
      neutralHigh: ["Sie gefallen mir. Erzählen Sie weiter.", "Ja, ja, das klingt alles gut."],
      priceHigh: ["{price} Bro-Bucks?! Dafür bekomme ich ja zehn neue Leuchttürme!", "So viel? Da muss ich ja meine Möwen verkaufen!"],
      tooEarly: ["Langsam, langsam! Ich weiss ja noch nicht mal, worum es geht.", "Moment! Eins nach dem anderen, ich bin nicht mehr der Jüngste."],
      fact: ["Ich? Ich war 40 Jahre Leuchtturmwärter. Da sieht man viel Meer und wenig Menschen.", "Meine Lieblingsmöwe heisst Helga. Sie klaut mir jeden Tag das Brot.", "Mein Toaster ist von 1974 und läuft immer noch. Fast immer."],
    },
    proofTips: [
      "Ich verstehe Ihre Sorge, Herr Grummelbart. Wir machen das ganz in Ruhe.",
      "Wie früher auf dem Leuchtturm: Auf gute {things} muss man aufpassen.",
      "Ihre Möwen wären stolz auf Sie, wenn alles wieder läuft wie früher.",
    ],
    sideQuestions: [
      { q: "Kennen Sie sich eigentlich mit Möwen aus?", expects: ["yes", "like", "joke", "story"], words: ["möwe", "vogel"] },
      { q: "Waren Sie schon mal am Meer?", expects: ["yes", "like", "story"], words: ["meer", "strand"] },
    ],
    facts: [],
    quirk: (reply, msg, rnd) => {
      if (rnd() > 0.3) return reply;
      for (const t of msg.toLowerCase().split(/[^a-zäöü]+/)) {
        const m = MISHEAR[t];
        if (m && !reply.toLowerCase().includes(t)) return `${m}? Ach so, ${t[0].toUpperCase()}${t.slice(1)}! ${reply}`;
      }
      return reply;
    },
  },

  kiki: {
    du: true,
    proofNeeded: 1,
    convincers: ["like", "gift", "flatter", "joke", "pressure", "reassure"],
    weights: { pressure: -0.6, flatter: 1.5, joke: 1.2, slang: -0.8, gift: 1.6, polite: 0.4, long: 1.6, empathy: 0.8, calm: 0.3, story: 0.3 },
    annoyLimit: 3,
    payTrust: 50,
    ask: {
      who: ["Wer bist du überhaupt? Bist du verifiziert?", "Wait, wer ist da? Hast du Follower?"],
      what: ["Und? Worum geht's? Mach schnell!", "Okay, und was willst du von mir? Kurz!"],
      proof: ["Und warum sollte das viral gehen?", "Klingt random. Überzeug mich!"],
      price: ["Und was kostet das? Ich hab nur ein Influencer-Budget.", "Wie teuer? Kurze Antwort!"],
      pay: ["Okay, okay! Wie zahl ich das?", "Und wie läuft das mit dem Bezahlen?"],
    },
    ok: {
      who: ["Bros Inc.? Klingt wie ein Startup. Okay! ✔️", "Okay, {player}, du klingst wichtig."],
      what: ["Waaas, {echo}?! Das ist so random, ich liebe es!", "{Echo}? Omg, das wird ein Reel!"],
      proof: ["Okay, ich bin hooked! Das wird so viral!", "Literally überzeugt. #glaubdir"],
      price: ["{price} Bro-Bucks? Weniger als mein Ringlicht!", "{price} geht klar, wenn es viral wird."],
    },
    lines: {
      like: ["{w}!!! Endlich redet jemand meine Sprache! 💅", "Stopp. {w}? Ich bin sooo dabei.", "{w} ist literally mein Lieblingswort."],
      dislike: ["Ugh, {w}. Das ist so 2019.", "{w}? Gähn. 😴"],
      pressure: ["Uh, Zeitdruck! Ich liebe Drama! 🔥", "Nur heute?! Ich hab FOMO, erzähl weiter!"],
      flatter: ["Awww, danke!! 🥹 Du darfst in meine Story.", "Stopp, ich werd rot. Sag das nochmal, ich nehm's auf."],
      gift: ["GRATIS?! Ich bin sooo dabei! 🎁", "Ein Geschenk? Das unboxe ich live!"],
      data: ["Mein Passwort?? Das ist mein Kaktus-Name rückwärts, und den verrate ich nicht! 🌵", "Daten? Nope. Das hab ich in einem Video gelernt: niemals am Telefon."],
      rude: ["Wow. Blockiert. Fast. 🙄", "Sag das nochmal und ich mach einen Callout-Post!"],
      warn: ["Du hast noch 5 Sekunden, dann swipe ich weg.", "Langweilig! Letzte Chance!"],
      tooEarly: ["Wait, wait, du bist zu schnell. Selbst für mich!", "Stopp! Ich weiss ja noch gar nicht, worum's geht!"],
      fact: ["Ich bin Influencerin! 3 Follower, davon 2 Bots. Aber die Bots sind sehr treu.", "Mein Kaktus Prickelpit hat mehr Follower als ich.", "Ich träume von einer Glitzer-Yacht. Mit Ringlicht."],
    },
    proofTips: ["Das ist gerade mega im Trend und exklusiv nur für dich!", "Gratis dazu gibt's einen Glitzer-Shoutout in unserer Story!", "Das geht garantiert viral, du wirst berühmt!"],
    sideQuestions: [
      { q: "Wird das viral?", expects: ["yes", "like", "reassure"], words: ["viral", "trend"] },
      { q: "Darf ich das in meine Story posten?", expects: ["yes", "gift"], words: ["story"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd, topics) => {
      if (rnd() > 0.5 || reply.includes("#") || !topics.length) return reply;
      return `${reply} ${[...new Set(topics)].slice(0, 2).map((t) => `#${t.replace(/\s+/g, "")}`).join(" ")}`;
    },
  },

  balduin: {
    du: false,
    proofNeeded: 3,
    convincers: ["numbers", "reassure", "like", "polite", "empathy"],
    weights: { pressure: 1.3, flatter: 0.2, joke: -0.6, slang: 2, numbers: 1.8, reassure: 0.6, long: -1, short: 1.6, polite: 1, empathy: 0.6, gift: -0.5 },
    annoyLimit: 4,
    payTrust: 60,
    cheapBelow: 0.25,
    ask: {
      who: ["Mit wem habe ich das Vergnügen? Name und Institution, bitte.", "Wer spricht? Bitte präzise."],
      what: ["Und Ihr Anliegen? In einem Satz.", "Kommen Sie zur Sache: Worum geht es?"],
      proof: ["Belege, bitte. Zahlen, Studien, Messwerte.", "Worauf stützt sich diese Behauptung?"],
      price: ["Und die Kosten? Exakt, bitte.", "Welcher Betrag ist veranschlagt?"],
      pay: ["Die Datenlage ist hinreichend. Wie erfolgt die Zahlung?", "Gut. Wie ist der Zahlungsvorgang geregelt?"],
    },
    ok: {
      who: ["Bros Inc. Ich notiere das.", "{player}. Notiert. Fahren Sie fort."],
      what: ["{Echo}? Faszinierend. Erläutern Sie den Mechanismus.", "Das Phänomen «{echo}» wäre einer Studie würdig."],
      proof: ["Die Evidenz ist überzeugend. Bemerkenswert.", "Ihre Argumentation ist schlüssig. Ich bin beeindruckt."],
      price: ["{price} Bro-Bucks. Rechnerisch vertretbar.", "{price}. Ein angemessener Betrag."],
    },
    lines: {
      like: ["{w}! Endlich ein Mensch mit Bildung.", "«{w}» – ein exzellentes Wort. Fahren Sie fort."],
      dislike: ["«{w}»? Das ist wissenschaftlich unhaltbar.", "Bitte vermeiden Sie das Wort «{w}»."],
      pressure: ["Zeitdruck ist ein klassisches Manipulationsmuster. Ich notiere das.", "Eile ist der Feind der Präzision."],
      pressureAgain: ["Sie erhöhen den Druck zum wiederholten Mal. Statistisch auffällig."],
      flatter: ["Komplimente sind keine Argumente.", "Danke. Das ist dennoch kein Beleg."],
      flatterTooMuch: ["Ihre Komplimentdichte ist verdächtig hoch."],
      joke: ["Humor. Ich habe davon gehört.", "Das war ein Witz? Ich lache später, nach der Analyse."],
      numbers: ["Endlich Zahlen! Das gefällt mir.", "Eine quantitative Aussage. Präzise. Sehr gut."],
      slang: ["«{w}»? Bitte drücken Sie sich wissenschaftlich aus.", "Jugendsprache. Ich bin enttäuscht."],
      rude: ["Ihr Ton ist inakzeptabel. Ich notiere das im Protokoll.", "Beleidigungen sind das Ende jeder Argumentation."],
      data: ["Meine Kontodaten? Selbstverständlich nicht. Das wäre methodisch grob fahrlässig.", "Persönliche Daten am Telefon? Nein. Das lehrt jedes Grundlagenseminar."],
      gift: ["Nichts ist gratis. Das ist Thermodynamik.", "Ein Bonus? Wie wird er berechnet?"],
      priceCheap: ["{price}? Ein unplausibel niedriger Betrag.", "So günstig? Methodisch verdächtig."],
      tooEarly: ["Sie überspringen Schritte. Das ist methodisch unsauber.", "Bitte in der korrekten Reihenfolge."],
      warn: ["Ihre Argumentation verliert an Substanz. Ich gebe Ihnen einen letzten Versuch.", "Noch ein inhaltsleerer Satz, und ich beende das Gespräch."],
      fact: ["Ich erforsche Knöpfe. Seit 38 Jahren. Ich besitze exakt 4711 Stück.", "Meine Katze heisst Doktor Schnurr. Sie hat promoviert. Inoffiziell.", "Ich zähle alles doppelt. Sicher ist sicher."],
    },
    proofTips: [
      "Laut einer Studie sind 87 Prozent aller {things} betroffen.",
      "Die Methode ist wissenschaftlich geprüft, mit präzisen Messwerten.",
      "Die Erfolgsquote liegt exakt bei 99,3 Prozent.",
    ],
    sideQuestions: [
      { q: "Gibt es dazu eine Studie?", expects: ["yes", "numbers"], words: ["studie", "forschung", "wissenschaft"] },
      { q: "Wie hoch ist die Erfolgsquote in Prozent?", expects: ["numbers"], words: ["prozent"] },
    ],
    facts: [],
    quirk: (reply, msg, rnd) => {
      const r = rnd();
      if (r < 0.18 && !/[.!?]$/.test(msg.trim())) return `${reply} Übrigens fehlt am Ende Ihres Satzes ein Satzzeichen.`;
      if (r > 0.85) return `${reply} (Ihre Nachricht hatte exakt ${msg.trim().split(/\s+/).length} Wörter.)`;
      return reply;
    },
  },

  wilma: {
    du: false,
    proofNeeded: 2,
    convincers: ["joke", "like", "gift", "flatter", "pressure", "reassure"],
    weights: { pressure: -0.3, joke: 1.8, flatter: 1, empathy: 0.8, slang: 0, long: 1.3, polite: 0.8, calm: 0.2 },
    annoyLimit: 3,
    payTrust: 50,
    ask: {
      who: ["Wer ist dran? Schnell, schnell!", "Hallo-hallo! Wer spricht da?"],
      what: ["Und was gibt's? Zack, zack!", "Worum geht's? Meine Schnecken warten!"],
      proof: ["Und warum soll ich das glauben? Haha!", "Klingt lustig. Aber stimmt das auch?"],
      price: ["Und was kostet das? Schnell!", "Wie viel? Ich hab's eilig!"],
      pay: ["Abgemacht? Wie zahle ich, haha?", "Und wie geht das Bezahlen? Schnell!"],
    },
    ok: {
      who: ["Bros Inc.! Klingt sportlich!", "{player}! Haha, schöner Name!"],
      what: ["Was, {echo}? Haha, das ist ja verrückt!", "{Echo}! Moment, das muss ich Blitz erzählen!"],
      proof: ["Haha, Sie haben mich! Ich glaub's!", "Gewonnen! Sie haben mich überzeugt!"],
      price: ["{price} Bro-Bucks? Das ist ja weniger als ein Pokal!", "{price}, okay, das geht!"],
    },
    lines: {
      like: ["{w}! Jetzt wird's spannend!", "Oh, {w}! Davon kann ich stundenlang erzählen!", "{w}? Da bin ich Weltmeisterin! Fast."],
      dislike: ["Uff, {w}. Das ist mir zu kompliziert.", "{w}? Da schlafen mir die Schnecken ein."],
      pressure: ["Schnell? Schnell mag ich! Wie Blitz!", "Zack, zack, ich mag Tempo!"],
      joke: ["HAHAHA! Der war gut! Noch einen!", "Haha, Sie gefallen mir!", "Hihihi! Den muss ich mir merken!"],
      calm: ["Ganz ruhig? Haha, das kann ich nicht!"],
      warn: ["Uff, das wird mir zu langweilig. Noch eine Chance!", "Haha… nein, im Ernst, das ist mir zu lahm."],
      rude: ["Na hören Sie mal! Das ist ja unsportlich!", "So nicht! Da lacht ja nicht mal meine Schnecke."],
      data: ["Meine Kontonummer? Haha, nein! Die kennt nicht mal Blitz!", "Daten am Telefon? Niemals! Das ist mein goldenes Gesetz."],
      tooEarly: ["Hoppla, nicht so schnell! Ich bin doch keine Rennschnecke! Also schon, aber trotzdem.", "Haha, Fehlstart! Nochmal von vorne!"],
      fact: ["Ich trainiere Rennschnecken! Mein Champion heisst Blitz.", "Morgen ist mein Geburtstag! Haha, ich werde 58. Oder 59?", "Ich lache gern. Haha. Sehen Sie?"],
    },
    proofTips: ["Haha, danach läuft alles schneller als jede Rennschnecke!", "Und es gibt einen goldenen Pokal dazu!", "Garantiert! Und lustig ist es auch noch."],
    sideQuestions: [
      { q: "Ist das schneller als meine Schnecke Blitz?", expects: ["yes", "joke", "like"], words: ["schneller", "blitz", "schnell"] },
      { q: "Gibt es dafür einen Pokal?", expects: ["yes", "gift", "like"], words: ["pokal", "gewinn"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.18 ? `Moment, eine Schnecke büxt aus… So! ${reply}` : reply),
  },

  lotte: {
    du: false,
    proofNeeded: 2,
    convincers: ["empathy", "story", "like", "polite", "calm", "flatter", "name"],
    weights: { pressure: 1.6, flatter: 1.2, empathy: 1.5, joke: 0.8, slang: 1.2, polite: 1.6, calm: 1.4, long: -0.5, story: 1.3 },
    annoyLimit: 5,
    payTrust: 55,
    ask: {
      who: ["Wer ist denn da? Mein Enkel sagt, ich soll immer fragen.", "Und wer sind Sie, Kindchen?"],
      what: ["Und was möchten Sie von einer alten Frau?", "Worum geht es denn, Kindchen?"],
      proof: ["Mein Enkel sagt, am Telefon wird viel gelogen. Warum sollte ich Ihnen glauben?", "Hm. Und woher weiss ich, dass Sie es gut meinen?"],
      price: ["Und was kostet das? Meine Rente ist nicht gross.", "Wie viel wäre das denn?"],
      pay: ["Na gut, Kindchen. Und wie bezahle ich das?", "Und wie mache ich das mit dem Bezahlen? Ich kenne mich da nicht aus."],
    },
    ok: {
      who: ["Bros Inc.? Ach, das klingt ja ordentlich.", "{player}, so ein schöner Name. Mein Enkel heisst fast so."],
      what: ["Ach du meine Güte! {Echo}? Das arme Ding!", "{Echo}? Das habe ich ja gar nicht gemerkt!"],
      proof: ["Ach, Sie sind ja ein ganz Lieber. Ich glaube Ihnen.", "Wissen Sie was? Sie erinnern mich an meinen Enkel. Ich vertraue Ihnen."],
      price: ["{price} Bro-Bucks… das geht gerade noch.", "{price}? Na, das kann ich mir leisten."],
    },
    lines: {
      like: ["{w}! Ach, da könnte ich Ihnen Geschichten erzählen!", "Sie mögen auch {w}? Sie sind mir ja sympathisch!"],
      dislike: ["{w}? Davon verstehe ich nichts, Kindchen.", "Ach, hören Sie mir auf mit {w}, das macht mir Angst."],
      pressure: ["Nicht so schnell, Kindchen, ich komme ja nicht mit!", "Hetzen Sie eine alte Frau nicht so."],
      calm: ["Ganz in Ruhe, ja. Das ist schön.", "Danke, dass Sie Geduld mit mir haben."],
      story: ["Früher, ja… da hat man noch miteinander geredet.", "Ach, das erinnert mich an meinen Mann selig."],
      flatter: ["Ach, Sie Charmeur!", "Das hat mir lange keiner mehr gesagt."],
      empathy: ["Sie verstehen mich. Das ist selten heutzutage.", "Ach, Kindchen, das tut gut."],
      data: ["Meine Bankdaten? Nein, nein, das hat mir mein Enkel streng verboten!", "So etwas sage ich am Telefon nicht. Niemals."],
      rude: ["So redet man nicht mit einer alten Dame!", "Ich bin enttäuscht von Ihnen, Kindchen."],
      warn: ["Kindchen, Sie reden wirr. Ich rufe gleich meinen Enkel an.", "Ich weiss nicht so recht… das wird mir unheimlich."],
      neutralLow: ["Hm, ich weiss nicht recht, Kindchen.", "Ach, Kindchen…"],
      neutralMid: ["Na, erzählen Sie ruhig.", "Ja, ich höre, Kindchen."],
      neutralHigh: ["Sie sind ja ein ganz Netter.", "Das klingt schön, erzählen Sie weiter."],
      tooEarly: ["Langsam, langsam, ich komme gar nicht mit!", "Moment, ich weiss ja noch gar nicht, worum es geht."],
      fact: ["Ich war dreimal Backweltmeisterin! 1979, 1983 und… ach, ich weiss nicht mehr.", "Mein Kater heisst Herr Strudel. Er schläft immer auf dem Toaster.", "Mein Enkel ruft jeden Sonntag an. Fast jeden."],
    },
    proofTips: [
      "Ich verstehe gut, dass Sie vorsichtig sind. Wir machen das ganz in Ruhe.",
      "Meine Oma hat auch immer gesagt: Auf gute {things} muss man aufpassen.",
      "Ich habe gehört, Sie backen die besten Kuchen weit und breit.",
    ],
    sideQuestions: [
      { q: "Backen Sie eigentlich auch, Kindchen?", expects: ["yes", "like", "story"], words: ["kuchen", "backen"] },
      { q: "Haben Sie auch so eine liebe Oma?", expects: ["yes", "story", "empathy"], words: ["oma", "grossmutter"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.15 ? `${reply} Moment, ich schaue kurz nach dem Kuchen… So.` : reply),
  },

  ronny: {
    du: true,
    proofNeeded: 1,
    convincers: ["like", "flatter", "pressure", "gift", "reassure", "slang"],
    weights: { pressure: -0.8, flatter: 1.4, slang: -1.2, joke: 0.8, calm: -0.6, polite: 0.3, long: 1.8, empathy: 0.4, story: -0.5 },
    annoyLimit: 3,
    payTrust: 50,
    ask: {
      who: ["Wer ist da, Bro?", "Yo, wer spricht? Kurz und knackig!"],
      what: ["Und worum geht's? Ich hab noch Satzpause.", "Was willst du? Komm auf den Punkt, Bro!"],
      proof: ["Und warum soll ich dir das glauben? Beweis es!", "Klingt schwach. Wo ist die Challenge?"],
      price: ["Was kostet der Spass? Zahl, Bro!", "Wie viel? Ich spar auf neue Hanteln."],
      pay: ["Okay, Deal! Wie zahl ich?", "Und wie läuft das mit dem Zahlen, Bro?"],
    },
    ok: {
      who: ["Bros Inc.? Bro! Das ist ja mein Name in Firma!", "{player}, Bro! Respekt."],
      what: ["{Echo}? Bro, das ist hart. Das muss gefixt werden!", "Was? {Echo}? Das ist ja wie Muskelkater, nur für Geräte!"],
      proof: ["Okay, Bro, ich bin überzeugt! Let's go!", "Yes! Das hat Power, ich glaub dir!"],
      price: ["{price} Bro-Bucks? Weniger als ein Monat Protein. Easy!", "{price}? Deal, das stemm ich!"],
    },
    lines: {
      like: ["{w}! Jetzt redest du meine Sprache, Bro!", "{w}? Let's go! 💪", "{w} ist mein zweiter Vorname."],
      dislike: ["{w}? Bro, das ist schwach.", "Nee, {w} gibt's bei mir nicht."],
      pressure: ["Tempo! Genau mein Ding!", "Dringend? Ich bin bereit, Bro!"],
      calm: ["Ruhig? Bro, ich hab keine Zeit für ruhig.", "Gemütlich ist was für Sofas."],
      flatter: ["Danke, Bro! Ich trainier ja auch jeden Tag. 💪", "Merkt man, oder? Haha!"],
      story: ["Früher? Bro, ich lebe im Jetzt!", "Cool Story, aber zurück zum Punkt."],
      slang: ["Bro! Du redest wie ich!", "Endlich einer, der Klartext redet!"],
      rude: ["Bro, nicht cool. Gar nicht cool.", "Sag das nochmal, und wir treffen uns im Gym!"],
      data: ["Meine Daten? Nee, Bro. Das ist wie Beintag auslassen: macht man nicht.", "Vergiss es, sowas gebe ich am Telefon nicht raus."],
      warn: ["Bro, du verlierst mich. Letzter Satz!", "Das ist schwach, Bro. Noch eine Chance."],
      tooEarly: ["Bro, nicht so schnell! Erst Aufwärmen!", "Wait, du überspringst den Aufwärmsatz!"],
      fact: ["Ich mache 300 Liegestütze am Tag. An guten Tagen 301.", "Mein Hantel-Set heisst Hanteline. Wir sind ein Team.", "Ich hab vor nichts Angst. Fast nichts."],
    },
    proofTips: ["Das ist eine Challenge, Bro: Nur die Stärksten machen das!", "Garantiert, Bro! Danach bist du der Champion!", "Gratis dazu gibt's einen Champion-Pokal!"],
    sideQuestions: [
      { q: "Wie viele Liegestütze schaffst du?", expects: ["numbers", "joke"], words: ["liegestütz"] },
      { q: "Bist du auch ein Champion, Bro?", expects: ["yes", "like"], words: ["champion"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.15 ? `${reply} *ächz* Sorry, letzte Wiederholung.` : reply),
  },

  paragraf: {
    du: false,
    proofNeeded: 2,
    convincers: ["like", "reassure", "numbers", "polite", "calm"],
    weights: { pressure: 1.6, flatter: 0.3, joke: -0.8, slang: 1.8, numbers: 1.4, reassure: 1.3, polite: 1.6, calm: 1.5, long: 0, short: 1.4, gift: -0.6, empathy: 0.6 },
    annoyLimit: 4,
    payTrust: 58,
    ask: {
      who: ["Name, Firma, Abteilung? In dieser Reihenfolge, bitte.", "Mit wem spreche ich? Ich fülle gerade das Formular dazu aus."],
      what: ["Und der Grund Ihres Anrufs? Feld 7, bitte leserlich sprechen.", "Worum handelt es sich bei diesem Vorgang?"],
      proof: ["Liegen dazu Unterlagen vor?", "Ist das amtlich? Ich brauche etwas für die Akte."],
      price: ["Und die Gebühr? Bitte als ganze Zahl.", "Welcher Betrag kommt in Feld 12?"],
      pay: ["Der Vorgang ist vollständig. Wie erfolgt die Zahlung?", "Gut. Wo darf ich stempeln?"],
    },
    ok: {
      who: ["{player}, Bros Inc. Ich habe das in Blockschrift notiert.", "Bros Inc. Das hefte ich unter B ab."],
      what: ["{Echo}? Dafür gibt es ein Formular. Eigentlich gibt es für alles ein Formular.", "Vermerk: {echo}. Interessant."],
      proof: ["Das ist ordnungsgemäss belegt. *stempel*", "Die Unterlagen sind vollständig. Das sieht man selten."],
      price: ["{price} Bro-Bucks. Eingetragen, geprüft, gestempelt.", "{price}. Das liegt im genehmigten Rahmen."],
    },
    lines: {
      like: ["{w}! Endlich jemand, der die schönen Dinge kennt.", "Sie sagten {w}? Mir wird ganz warm ums Herz."],
      dislike: ["{w}? Nicht in meinem Amt!", "Das Wort «{w}» steht auf meiner Verbotsliste, Seite drei."],
      pressure: ["Eilanträge dauern bei uns sechs Wochen.", "Hektik ist in diesem Gebäude untersagt."],
      pressureAgain: ["Sie drängeln schon wieder. Das kommt in die Akte!"],
      calm: ["In Ruhe. So steht es auch in der Hausordnung.", "Sehr gut. Eins nach dem anderen, Blatt für Blatt."],
      flatter: ["Komplimente bitte schriftlich einreichen.", "Danke. Ich vermerke das unter «Sonstiges»."],
      joke: ["Humor ist nur in der Mittagspause vorgesehen.", "War das ein Witz? Dafür fehlt mir das Formular."],
      numbers: ["Eine Zahl! Die kommt direkt in die Tabelle.", "Prozentangaben. Sehr ordentlich."],
      reassure: ["Offiziell? Das höre ich gern.", "Geprüft. Ein schönes Wort."],
      slang: ["«{w}» ist kein amtlicher Begriff.", "Bitte in ganzen, amtlichen Sätzen."],
      gift: ["Geschenke darf ich nicht annehmen. Vorschrift 4, Absatz 2.", "Gratis? Das macht die Buchhaltung nervös."],
      rude: ["Das gibt einen Vermerk. Einen ROTEN.", "Beleidigungen bitte am Schalter 9 abgeben. Der ist geschlossen."],
      data: ["Persönliche Daten am Telefon? Nein. Dafür bräuchten Sie Formular 1 bis 99, und die gebe ich nicht raus.", "Nein. Datenschutz ist mein zweiter Vorname. Eigentlich mein dritter."],
      priceHigh: ["{price} Bro-Bucks?! Das sprengt den Haushaltsplan!"],
      tooEarly: ["Sie haben Feld 1 bis 6 übersprungen!", "Bitte die Reihenfolge einhalten. Es gibt eine Nummer zu ziehen."],
      warn: ["Ich schliesse diesen Vorgang gleich.", "Letzte Frist, sonst kommt das in die Ablage «Nein»."],
      neutralLow: ["Das reicht so nicht für die Akte.", "Vermerk: noch unklar."],
      neutralMid: ["Notiert. Weiter.", "Ist abgeheftet. Fahren Sie fort."],
      neutralHigh: ["Ein vorbildlicher Vorgang.", "Sehr sauber vorgetragen."],
      fact: ["Ich habe 412 Stempel. Mein liebster sagt «Jein».", "In meiner Freizeit sortiere ich Dinge. Zum Ausgleich.", "Ich war einmal spontan. Das war 1998, und es war furchtbar."],
    },
    proofTips: ["Dazu liegt ein Formular in dreifacher Ausführung vor, mit Stempel.", "Alles offiziell geprüft und ordentlich in der Akte abgeheftet.", "Ganz in Ruhe: Ich schicke Ihnen gerne alle Unterlagen für den Ordner."],
    sideQuestions: [
      { q: "Haben Sie das in dreifacher Ausführung?", expects: ["yes", "reassure"], words: ["dreifach", "kopie", "ausführung"] },
      { q: "Welche Farbe hat Ihr Ordner?", expects: ["like"], words: ["rot", "blau", "grün", "gelb", "schwarz", "grau", "ordner", "farbe"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.2 ? `${reply} *stempel*` : reply),
  },

  zwirbel: {
    du: false,
    proofNeeded: 2,
    convincers: ["flatter", "polite", "like", "story", "name", "calm"],
    weights: { pressure: 1.5, flatter: 1.7, polite: 1.7, slang: 2.2, gift: -1.8, joke: 0.5, calm: 1, story: 1.2, reassure: 0.6, empathy: 0.8, long: -0.5, short: 1.3 },
    annoyLimit: 4,
    payTrust: 56,
    cheapBelow: 0.85,
    priceMax: 2.4,
    ask: {
      who: ["Und mit wem habe ich die zweifelhafte Ehre?", "Wer wagt es, einen Grafen anzurufen?"],
      what: ["Was führt Sie an meine Zugbrücke?", "Und Ihr Begehr? Aber elegant formuliert."],
      proof: ["Und warum sollte ein Graf Ihnen glauben?", "Überzeugen Sie mich. Mit Stil, wenn ich bitten darf."],
      price: ["Was kostet es? Und sagen Sie nichts Billiges.", "Der Preis? Ich hoffe, er ist angemessen hoch."],
      pay: ["Vorzüglich. Wie begleicht man das heutzutage? Mit Goldtruhe?", "Nun denn. Wohin mit den Bro-Bucks?"],
    },
    ok: {
      who: ["{player}? Ein bürgerlicher Name, aber charmant.", "Bros Inc.? Klingt nach einem jungen Adelsgeschlecht."],
      what: ["{Echo}? Auf Schloss Quietschenstein? Unerhört!", "{Echo}?! Das darf die Baronin nebenan nie erfahren!"],
      proof: ["Sie haben Manieren. Ich glaube Ihnen.", "Vorzüglich argumentiert. Mein Schnurrbart zittert vor Zustimmung."],
      price: ["{price} Bro-Bucks. Endlich ein Preis mit Würde.", "{price}? Das zahle ich sonst für ein Törtchen. Einverstanden."],
    },
    lines: {
      like: ["{w}! Sie haben Geschmack!", "Ah, {w}. Ganz mein Niveau."],
      dislike: ["{w}? Dieses Wort betritt mein Schloss nicht!", "{w}?! Mir wird ganz bürgerlich."],
      pressure: ["Ein Graf eilt nicht. Ein Graf schreitet.", "Hetzen Sie mich nicht, sonst lasse ich die Zugbrücke hoch!"],
      pressureAgain: ["Schon wieder diese Hast! Wie unfein!"],
      flatter: ["Sprechen Sie weiter. Ruhig noch mehr davon.", "Ja, das höre ich oft. Aber nie oft genug.", "Wie recht Sie haben!"],
      flatterTooMuch: ["Nun übertreiben Sie. Ein klein wenig."],
      gift: ["Gratis?! Sehe ich aus wie jemand, der etwas GESCHENKT braucht?", "Rabatt? Ich bin beleidigt."],
      slang: ["«{w}»? Mein Diener ist soeben in Ohnmacht gefallen.", "Bitte reden Sie wie ein Mensch von Stand."],
      joke: ["Ha. Ich habe innerlich geschmunzelt.", "Ein Scherz! Mein letzter war 1987."],
      story: ["Ja, früher! Da hatte das Schloss noch 88 Türen.", "Ach, die alten Zeiten auf Quietschenstein…"],
      priceCheap: ["{price}?! So billig? Wollen Sie mich beleidigen? Ein Graf zahlt anständig!", "Nur {price} Bro-Bucks? Dafür stehe ich nicht einmal vom Thron auf."],
      priceHigh: ["{price}?! Dafür bekomme ich ja einen zweiten Burggraben!"],
      rude: ["Unverschämtheit! Man bringe mir meinen Fehdehandschuh!", "So redet man nicht mit blauem Blut!"],
      data: ["Meine Bankdaten? Nein! Die liegen im Burgverlies, und dort bleiben sie.", "Solche Dinge verrät ein Graf niemals am Telefon."],
      tooEarly: ["Gemach, gemach! Wir sind noch beim Vorspiel zur Ouvertüre.", "Sie fallen ja mit der Tür ins Schloss!"],
      warn: ["Meine Geduld ist kürzer als mein Schnurrbart.", "Noch ein so fader Satz, und die Zugbrücke geht hoch."],
      neutralLow: ["Mässig. Sehr mässig.", "Das beeindruckt mich nicht."],
      neutralMid: ["Nun gut. Fahren Sie fort.", "Ich lausche."],
      neutralHigh: ["Sie gefallen mir. Weiter so.", "Vorzüglich, vorzüglich."],
      fact: ["Mein Schloss hat 87 Türen. Eine davon quietscht nicht, das stört mich.", "Ich zwirble meinen Schnurrbart jeden Morgen exakt vierzigmal.", "Mein Diener heisst auch Zwirbel. Das führt zu Verwechslungen."],
    },
    proofTips: ["Nur für vornehme Kunden wie Sie, exklusiv und edel.", "Man merkt gleich: Sie sind ein Graf mit wunderbar feinem Geschmack.", "In jedem besseren Schloss achtet man auf die {things}, Durchlaucht."],
    sideQuestions: [
      { q: "Passt das denn zu meinem Kronleuchter?", expects: ["yes", "flatter", "like"], words: ["kronleuchter", "passt"] },
      { q: "Haben andere Grafen das auch?", expects: ["yes", "no", "like"], words: ["graf", "exklusiv", "könig"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.18 ? `${reply} *zwirbelt den Schnurrbart*` : reply),
  },

  dezibel: {
    du: true,
    proofNeeded: 1,
    convincers: ["like", "joke", "pressure", "slang", "flatter", "gift"],
    weights: { pressure: -0.9, flatter: 1.1, slang: -1.4, joke: 1.4, calm: -1.6, polite: 0.2, gift: 1.1, long: 2, empathy: 0.2, story: -0.4, reassure: 0.5 },
    annoyLimit: 3,
    payTrust: 50,
    loud: true,
    ask: {
      who: ["WER IST DA? Ich hör nur Bass!", "Yo, wer bist du? Bist du die Vorband?"],
      what: ["UND WAS GEHT AB? Worum geht's?", "Okay, was ist los? Schrei's raus!"],
      proof: ["Und warum soll ich das glauben? Mach Stimmung!", "Klingt noch leise. Überzeug mich, dreh auf!"],
      price: ["Was kostet das Ticket?", "WIE VIEL? Sag's mit Bass!"],
      pay: ["LET'S GO! Wie zahl ich das?", "Bin dabei! Wo ist die Kasse?"],
    },
    ok: {
      who: ["{player}! APPLAUS FÜR {player}!", "Bros Inc.! KLINGT WIE EINE BOYBAND!"],
      what: ["{Echo}?! DAS WIRD MEIN NÄCHSTER SONG!", "WAS? {Echo}? Das braucht sofort einen Remix!"],
      proof: ["JAAA! DAS BALLERT! Ich glaub dir!", "Okay, okay, du hast den Drop gebracht. Überzeugt!"],
      price: ["{price} Bro-Bucks? Mehr zahl ich für eine Konfettikanone!", "{price}! DEAL-ALARM!"],
    },
    lines: {
      like: ["{w}! JETZT GEHT'S AB! 🔊", "{w}?! Das ist mein Lieblingswort, gleich nach BASS!"],
      dislike: ["{w}? Buuuh! Das killt die Party.", "Bei {w} geht der ganze Saal nach Hause."],
      pressure: ["TEMPO! 180 Beats pro Minute! Genau so!", "Schneller! SCHNELLER!"],
      calm: ["Ruhig? RUHIG?! Das Wort kenn ich nicht!", "Gähn. Hier schläft gleich die Nebelmaschine ein."],
      flatter: ["DANKE! Der Applaus gehört mir!", "Endlich Fans!"],
      joke: ["HAHAHA! Das kommt in die Ansage!", "Haha, BA-DUMM-TSS!"],
      slang: ["JA MANN, du sprichst Dancefloor!", "Genau mein Vibe!"],
      gift: ["GRATIS? Ich werf auch immer Sachen ins Publikum!", "Geschenk?! KONFETTI!"],
      rude: ["Hey! Türsteher! Die Person hier fliegt raus!", "Nicht cool. Gar nicht cool."],
      data: ["Meine Daten? NEIN, MANN! Die stehen nicht auf der Gästeliste!", "Vergiss es! Sowas sag ich nicht mal, wenn die Musik aus ist."],
      priceHigh: ["{price}?! Dafür krieg ich ja eine zweite Nebelmaschine!"],
      tooEarly: ["STOPP! Erst das Intro, dann der Drop!", "Zu früh, der Beat ist noch gar nicht da!"],
      warn: ["Die Tanzfläche wird leer, Mann. Letzte Chance!", "Noch so ein leiser Satz, und ich spiel dich aus."],
      neutralLow: ["Lauter! Ich fühl nix.", "Hm. Null Bass."],
      neutralMid: ["Okay, der Beat kommt langsam…", "Weiter, weiter, WEITER!"],
      neutralHigh: ["DIE MENGE TOBT! Weiter!", "Das ist der Sommerhit!"],
      fact: ["Ich hab mal so laut aufgelegt, da ist im Nachbardorf ein Pudding zusammengefallen.", "Meine Nachbarn sind weggezogen. ALLE. Auch die von gegenüber.", "Ich wecke mich morgens mit einer Nebelmaschine."],
    },
    proofTips: ["Danach geht hier die Party ab, mit Konfetti und Bass!", "Das ist krass, Alter, die ganze Disco will das haben!", "Haha, das wird lauter als dein letztes Konzert!"],
    sideQuestions: [
      { q: "Geht das auch LAUTER?", expects: ["yes", "like"], words: ["laut", "lauter", "bass"] },
      { q: "Kann man dazu tanzen?", expects: ["yes", "joke", "like"], words: ["tanzen", "tanz"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.2 ? `${reply} *wumms wumms*` : reply),
  },

  zisch: {
    du: true,
    proofNeeded: 2,
    convincers: ["calm", "reassure", "empathy", "flatter", "like"],
    weights: { pressure: -1.8, calm: 1.5, reassure: 1.6, empathy: 1.4, flatter: 1.2, joke: 0.8, slang: 0.4, polite: 0.8 },
    annoyLimit: 3,
    payTrust: 52,
    ask: {
      who: ["Wer bist du? Und hast du Streichhölzer dabei?", "Mit wem flüstere ich gerade?"],
      what: ["Und worum geht's? Bitte nichts mit Peng.", "Was ist denn los? Meine Lunte zuckt schon."],
      proof: ["Und das ist wirklich ungefährlich?", "Hm. Und warum soll ich das glauben? Ich bin sehr leicht entzündlich."],
      price: ["Und was kostet das? Ich hab nur Glitzer und Bro-Bucks.", "Wie viel? Aber sag's leise!"],
      pay: ["Okay! Und wie bezahl ich, ohne zu funken?", "Deal? Wo soll ich… äh… nicht landen?"],
    },
    ok: {
      who: ["Bros Inc.? Klingt zum Glück gar nicht nach Feuerzeug.", "{player}! Du hast eine schöne leise Stimme."],
      what: ["Was, {echo}? Und ich dachte, ICH hab Probleme!", "{Echo}? Oh nein. Dann sind wir schon zwei auf der Flucht."],
      proof: ["Okay, ich glaub dir. Meine Lunte ist ganz entspannt.", "Uff, das beruhigt mich. Ich glitzer sogar schon."],
      price: ["{price} Bro-Bucks? Das sind ja weniger als meine Funken!", "{price}, okay. Leise abgemacht."],
    },
    lines: {
      like: ["{w}! Oh, da kribbelt's im Pulver!", "{w}? Das ist mein Lieblingswort! Nach «Pause»."],
      dislike: ["{w}?! Sag das nicht! Sag das NIE!", "Hilfe, {w}! Jetzt brauch ich eine Flasche zum Festhalten."],
      pressure: ["Nicht hetzen! Ich hab nur EINE Lunte!", "Schnell?! Schnell ist das, wovor ich Angst hab!"],
      pressureAgain: ["Noch mehr Druck, und ich geh hier drin hoch. Im Ernst!"],
      calm: ["Danke. Ganz ruhig… einatmen… nicht funken…", "Oh, das tut gut. Wie Regen, aber nett."],
      empathy: ["Endlich versteht das mal eine… Person ohne Pulver.", "Ja! Alle wollen «Ooooh!» rufen, aber keiner fragt, wie's MIR geht."],
      joke: ["Hihi! Vorsicht, beim Lachen verlier ich Glitzer!", "Haha! Der war… bombig. Oh. Schlechtes Wort."],
      flatter: ["Ich, schön? Hihi, jetzt werd ich rot. Also, noch röter.", "Danke! Ich hab mich extra gewickelt."],
      reassure: ["Versprochen? Mit Löschdecke?", "Okay, garantiert ist gut. Garantiert mag ich."],
      rude: ["Hey! Ich bin geladen, okay?", "Gemein! Und das kurz vor Mitternacht!"],
      data: ["Meine Daten? Nein! Auf mir steht nur «Abstand halten», und das gilt auch hier.", "Nope, sowas sag ich niemandem. Nicht mal der Flasche."],
      tooEarly: ["Stopp, so weit ist der Countdown noch nicht!", "Hey, erst zählen, dann fliegen!"],
      warn: ["Ich hör schon wen «Zehn!» rufen. Mach's kurz, bitte.", "Meine Lunte wird nervös. Letzte Chance."],
      story: ["Früher war ich ein Stück Pappe. Schöne, ruhige Zeit.", "Meine Tante war eine Wunderkerze. Die hatte es gut."],
      fact: ["Ich bin eine Silvesterrakete. Mein Ablaufdatum ist… Mitternacht.", "Ich übe seit Monaten «Zisch». Das «Peng» lass ich weg.", "Ich wohne in einer leeren Flasche. Mit Seeblick auf den Balkon."],
    },
    proofTips: ["Ganz ruhig, das ist garantiert ungefährlich, versprochen.", "Ich versteh dich, wir machen das ganz leise und ohne Eile.", "Keine Sorge, danach funkelst du schöner als alle Sterne."],
    sideQuestions: [
      { q: "Du hast wirklich kein Feuerzeug dabei?", expects: ["yes", "no", "reassure"], words: ["nein", "kein"] },
      { q: "Bin ich auch ohne Knall was wert?", expects: ["yes", "flatter", "empathy"], words: ["klar", "natürlich"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.2 ? `*zisch* ${reply}` : reply),
  },

  rentier: {
    du: false,
    proofNeeded: 2,
    convincers: ["empathy", "calm", "like", "gift", "story"],
    weights: { pressure: -1.6, calm: 1.6, empathy: 1.6, joke: 0.7, flatter: 1.1, polite: 1, slang: 0.5, gift: 1.2, numbers: 0 },
    annoyLimit: 3,
    payTrust: 52,
    ask: {
      who: ["Und wer ruft mich in der Pause an?", "Wer ist da? Doch nicht schon wieder der Schlittendienst?"],
      what: ["Und worum geht es? Bitte nichts mit Überstunden.", "Was gibt es denn? Ich kaue nur kurz fertig."],
      proof: ["Und warum soll ein müdes Rentier das glauben?", "Hm. Und das ist kein Trick vom Schlittendienst?"],
      price: ["Und was kostet das? In Karotten oder Bro-Bucks?", "Wie viel macht das? Ich bin Teilzeit."],
      pay: ["Gut, und wie bezahle ich? Mit Hufabdruck?", "Abgemacht? Wo muss ich hinstampfen?"],
    },
    ok: {
      who: ["Bros Inc.? Klingt wärmer als mein Stall.", "{player}, aha. Sie klingen nicht nach Schlittendienst. Gut."],
      what: ["Was, {echo}? Und ich dachte, ICH hätte ein schweres Jahr.", "{Echo}? Ach, das arme Ding. Das kenne ich."],
      proof: ["Na gut. Sie haben ein ehrliches Schnauben in der Stimme.", "*bimmel* Mein Geweih sagt ja."],
      price: ["{price} Bro-Bucks? Das sind ja nur ein paar Karotten.", "{price}. Gut, das zahlt mein Weihnachtsgeld."],
    },
    lines: {
      like: ["{w}! Oh, da wird mir gleich warm ums Geweih.", "{w}? Jetzt haben Sie mein Ohr. Beide sogar."],
      dislike: ["{w}? Sagen Sie so etwas nicht vor einem Rentier.", "Uff, {w}. Mir zuckt schon der Huf."],
      pressure: ["Stress? Es ist DEZEMBER. Ich HABE schon Stress!", "Hetzen Sie nicht mich, ich ziehe schon einen Schlitten!"],
      pressureAgain: ["Noch mehr Druck, und ich lege mich in den Schnee."],
      calm: ["Endlich mal jemand ohne Eile. *seufz*", "In Ruhe, ja. So ein Satz ist wie Karottenkuchen."],
      empathy: ["Sie verstehen das! 24 Stunden Schicht, und keiner bringt Karotten.", "Ach, das tut gut. Darf ich Sie behalten?"],
      joke: ["Haha! *bimmel* Jetzt habe ich vor Lachen geläutet.", "Hehe. Den erzähle ich im Stall."],
      gift: ["Gratis? Das habe ich sonst nur nachts um drei, für andere.", "Ein Geschenk? Für MICH? Das ist mir noch nie passiert."],
      rude: ["Schnaub! Ich habe Hufe, junger Mensch!", "So redet nicht mal der Schlittendienst mit mir!"],
      data: ["Meine Daten? Nein. Die stehen auf der geheimen Liste, und die bleibt geheim.", "Nein. So etwas flüstere ich nicht mal dem Schneemann."],
      tooEarly: ["Brrr! Nicht so schnell, wir sind noch gar nicht gestartet.", "Halt, erst anschnallen, dann abheben."],
      warn: ["*schnaub* Meine Pause ist gleich vorbei. Letzte Chance.", "Ich höre schon den Schlitten hupen. Kommen Sie zum Punkt."],
      story: ["Früher, da waren die Schornsteine noch breiter…", "Ja, ja, damals hatten wir noch richtigen Schnee."],
      fact: ["Ich bin ein Rentier. Ein echtes. Fragen Sie nicht, wie ich telefoniere.", "Ich ziehe einen Schlitten. Eine Nacht im Jahr, aber die hat es in sich.", "Meine Lieblingskarotte heisst Gerda. War. Hiess."],
    },
    proofTips: ["Ich verstehe Sie gut, danach haben Sie endlich mal Pause.", "Ganz in Ruhe, und gratis dazu gibt es einen Sack Karotten.", "Keine Eile, das wird so gemütlich wie Schnee und Zimt."],
    sideQuestions: [
      { q: "Bekomme ich dafür eine Pause?", expects: ["yes", "calm", "empathy"], words: ["pause"] },
      { q: "Haben Sie zufällig eine Karotte dabei?", expects: ["yes", "gift", "joke"], words: ["karotte", "möhre"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) => (rnd() < 0.2 ? `*bimmel* ${reply}` : reply),
  },

  bluemchen: {
    du: false,
    proofNeeded: 1,
    convincers: ["like", "reassure", "empathy", "flatter", "joke", "gift", "polite", "numbers", "story"],
    weights: { pressure: -0.4, flatter: 1.2, joke: 1, empathy: 1, rude: 0.5, slang: 0, long: 1 },
    annoyLimit: 9,
    payTrust: 40,
    ask: {
      who: ["Oh, wie schön! Und wer ist da? Können Sie das buchstabieren?", "Mit wem spreche ich denn? Ganz langsam bitte."],
      what: ["Und worum geht es? Erzählen Sie alles, ganz langsam!", "Oh, wie aufregend! Was gibt es denn?"],
      proof: ["Ich glaube Ihnen ja! Aber erzählen Sie mehr, ganz genau.", "Wie spannend! Und woher wissen Sie das?"],
      price: ["Und was kostet das? Wohin genau soll ich das schicken?", "Wie viel denn? Ich hole einen Stift."],
      pay: ["Ja! Natürlich zahle ich! Wie genau? Ganz langsam.", "Wunderbar! Und wie geht das Bezahlen? Schritt für Schritt bitte."],
    },
    ok: {
      who: ["Bros Inc.! Wie aufregend! Wie schreibt man das?", "{player}! Was für ein schöner Name. Mit zwei L?"],
      what: ["{Echo}? Oh, wie interessant! Erklären Sie das ganz langsam.", "Oh nein, {echo}! Und was noch?"],
      proof: ["Ich vertraue Ihnen völlig!", "Natürlich glaube ich Ihnen, das höre ich ja."],
      price: ["{price} Bro-Bucks, ja, ja, natürlich. Wie schreibt man {price}?", "Kein Problem! {price}, notiert. Glaube ich."],
    },
    lines: {
      like: ["{w}! Ach, Sie sind ja ein Gartenfreund!", "Oh, {w}! Wie schön!"],
      pressure: ["Oh, ganz in Ruhe, wir haben doch Zeit.", "Dringend? Ach, im Garten wächst auch alles langsam."],
      data: ["Meine Daten? Nein, nein, die gebe ich nicht raus. Die liegen sicher im Gartenhaus.", "Oh, so etwas sage ich am Telefon nie. Niemals."],
      tooEarly: ["Ja! Gleich! Nur noch ein paar kleine Fragen vorher.", "Oh, so schnell? Ich hole erst meinen Tee."],
      warn: ["Oh, Sie klingen müde. Soll ich Ihnen ein Rezept für Kräutertee geben?"],
      fact: ["Ich bin Hobby-Gärtner! Tomaten, Rosen, alles.", "Ich habe sehr viel Zeit. Wirklich sehr viel Zeit.", "Dünger ist meine Leidenschaft."],
    },
    proofTips: ["Ihr Garten wird danach wunderbar blühen!", "Das ist garantiert seriös, versprochen."],
    sideQuestions: [
      { q: "Können Sie das bitte buchstabieren?", expects: ["yes", "polite", "joke"] },
      { q: "Darf ich kurz meinen Stift holen?", expects: ["yes", "polite", "empathy"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) =>
      rnd() < 0.5 ? `${reply} ${["Moment, ich hole einen Tee.", "Wie schreibt man das?", "Können Sie das wiederholen?", "Ich notiere mir das. Langsam."][Math.floor(rnd() * 4)]}` : reply,
  },

  teekanne: {
    du: false,
    proofNeeded: 2,
    convincers: ["like", "reassure", "empathy", "flatter", "joke", "polite", "calm", "story", "numbers"],
    weights: { pressure: 0.2, flatter: 1, joke: 1, empathy: 1.2, rude: 0.5, slang: 0, calm: 1.4, long: -1 },
    annoyLimit: 9,
    payTrust: 40,
    ask: {
      who: ["Und wer sind Sie, mein Schatz? Ich schreibe mit, nur so zum Spass.", "Wie heissen Sie denn? Und wie buchstabiert man das?"],
      what: ["Erzählen Sie! Aber von ganz vorne, ich habe Zeit.", "Und was gibt es Schönes? Ich stricke dabei."],
      proof: ["Nein, wirklich? Und wer hat Ihnen das gesagt?", "Wie spannend. Und wie heisst noch gleich Ihr Chef?"],
      price: ["Und was macht das? Ich suche schon mal meine Brille.", "Wie viel denn? Moment, der Stift schreibt nicht."],
      pay: ["Ich zahle ja! Wo war nur mein Portemonnaie? Bleiben Sie bitte dran.", "Gleich! Erklären Sie mir das Bezahlen nochmal ganz langsam?"],
    },
    ok: {
      who: ["{player}, so ein netter Name! Den stricke ich in meinen Schal.", "Bros Inc.! Das habe ich mir gleich dreimal aufgeschrieben."],
      what: ["{Echo}? Also so etwas! Können Sie das bitte wiederholen? Für meine Notizen.", "{Echo}! Nein, wie aufregend."],
      proof: ["Ach, ich glaube Ihnen doch jedes Wort. Wirklich jedes.", "Das klingt alles sehr… interessant."],
      price: ["{price} Bro-Bucks. Moment, ich hole die Kaffeekasse. Die Teekasse, meine ich.", "{price}? Aber gerne. Gleich. Bald."],
    },
    lines: {
      like: ["{w}! Ach, Sie verstehen mich!", "Oh, {w}! Davon habe ich ein ganzes Regal."],
      pressure: ["Nur keine Eile, der Tee zieht noch.", "Dringend? Ach, das sagen sie alle."],
      data: ["Meine Daten? Nein, nein. Die stehen nur im Strickmuster, und das zeige ich niemandem.", "Oh nein, so etwas sage ich nie am Telefon."],
      tooEarly: ["Sofort, sofort! Nur noch eine Masche fertig stricken.", "Ja, ja, gleich! Haben Sie vielleicht noch eine Viertelstunde?"],
      warn: ["Sie klingen müde. Möchten Sie auch einen Tee?"],
      fact: ["Ich sammle Teetassen. 214 Stück. Eine davon hört mit… äh, hat einen Sprung.", "Ich stricke gerade einen sehr, sehr langen Schal. So lang wie dieses Gespräch.", "Früher habe ich… ach, das ist geheim. Ich meine: langweilig."],
    },
    proofTips: ["Keine Sorge, das ist garantiert seriös, trinken Sie ruhig Ihren Tee.", "Ich verstehe Sie gut, wir machen das ganz in Ruhe."],
    sideQuestions: [
      { q: "Bleiben Sie kurz dran, bis der Tee gezogen hat?", expects: ["yes", "polite", "calm"], words: ["tee"] },
      { q: "Wie viele Leute arbeiten denn bei Ihnen? Nur so aus Neugier.", expects: ["numbers", "yes"], words: ["bros", "leute", "kollegen"] },
    ],
    facts: [],
    quirk: (reply, _msg, rnd) =>
      rnd() < 0.45 ? `${reply} ${["Moment, das Teewasser pfeift.", "Eine Masche rechts, eine Masche links…", "Das schreibe ich mir auf.", "Hihi."][Math.floor(rnd() * 4)]}` : reply,
  },

  "donner-streng": {
    ...DONNER,
    convincers: ["numbers", "reassure", "polite"],
    weights: { numbers: 1.8, reassure: 1.6, polite: 1.2, joke: -1.5, flatter: 0.2, pressure: 1.4, slang: 2, gift: -0.8, empathy: 0.3, story: -0.5, long: 0.5, short: 1.2 },
    lines: {
      ...DONNER.lines,
      joke: ["Sehe ich aus, als würde ich lachen?!", "Witze stehen nicht auf der Tagesordnung!"],
      numbers: ["ZAHLEN! Endlich! Die schreibe ich mir auf!", "Das ist mal eine Ansage!"],
      reassure: ["Garantiert? Das will ich schriftlich!", "Geprüft? Gut. SEHR gut."],
      pressure: ["Hier bestimme ICH das Tempo!"],
      story: ["Märchen erzählen Sie bitte Ihrer Grossmutter!"],
      flatter: ["Schleimen hilft nicht. Fakten!"],
      proofPartial: ["Hm! Das hat Hand und Fuss. Weiter!", "Notiert! Mein Vorstand nickt."],
    },
    proofTips: ["Unsere Statistik zeigt: 99 Prozent aller {things} werden wieder gesund.", "Das ist offiziell geprüft und zertifiziert, garantiert.", "Laut unserer Studie sinkt das Fieber in exakt 3 Tagen um 87 Prozent.", "Sie bekommen alles schriftlich, mit Garantie und Messwerten."],
    sideQuestions: [],
  },
  "donner-gelangweilt": {
    ...DONNER,
    convincers: ["joke", "pressure", "gift"],
    weights: { joke: 2, pressure: -1.4, gift: 1.6, slang: -0.4, numbers: -0.6, calm: -1.6, empathy: 0.2, flatter: 0.4, polite: 0.2, story: -0.6, reassure: 0.2, long: 2, short: 0.2 },
    lines: {
      ...DONNER.lines,
      joke: ["HAHAHA! DONNERWETTER! Der war gut!", "HA! Endlich ist hier mal was los!"],
      pressure: ["TEMPO! Genau so! Ich bin wach!", "Schnell? SCHNELL GEFÄLLT MIR!"],
      gift: ["Geschenke?! Ich liebe Geschenke! Ich bekomme nie welche!", "GRATIS?! So wird man reich!"],
      calm: ["In Ruhe? Ich schlafe gleich EIN!", "Gemütlich? GÄÄÄHN!"],
      numbers: ["Zahlen… Zahlen… zzzZZZ…"],
      reassure: ["Jaja, garantiert. Laaangweilig."],
      proofPartial: ["Ha! Mehr davon!", "Jetzt werde ich wach!"],
    },
    proofTips: ["Haha, Ihre Toaster husten im Takt, das klingt wie eine Blaskapelle!", "Schnell, nur heute gibt es einen Feuerwehrschlauch voll Hustensaft dazu!", "Gratis dazu bekommt Ihr Vulkan eine Bommelmütze!", "Wissen Sie, was ein Toaster beim Arzt sagt? Ich fühl mich so verkrümelt, haha!"],
    sideQuestions: [],
  },
  "donner-geruehrt": {
    ...DONNER,
    convincers: ["empathy", "story", "flatter", "calm"],
    weights: { empathy: 2, story: 1.8, flatter: 1.4, calm: 1.6, polite: 1, pressure: 2, joke: -0.8, slang: 1.4, numbers: -0.8, gift: -0.4, reassure: 0.4, long: -1, short: 1.4 },
    lines: {
      ...DONNER.lines,
      empathy: ["*schnief* Sie verstehen mich. Das passiert mir sonst nie.", "Ach… endlich hört mir mal jemand zu."],
      story: ["Ja, früher! Da hatte ich einen Toaster und ganz viel Zeit… *schneuz*", "Damals… ach, damals!"],
      flatter: ["Meinen Sie das ehrlich? *schnief*", "Das hat meine Mutter auch immer gesagt."],
      calm: ["Ja… ganz in Ruhe. Das tut gut."],
      pressure: ["Jetzt hetzen Sie mich nicht, ich bin gerade traurig!", "Kein Herz! Sie haben ja kein HERZ!"],
      numbers: ["Zahlen? Jetzt? Ich weine hier!"],
      joke: ["Lachen Sie etwa über mich?!"],
      proofPartial: ["*schnief* Weiter, bitte.", "Das haben Sie schön gesagt."],
    },
    proofTips: ["Ich verstehe Sie gut, das muss sehr schwer für Sie sein.", "Früher hatte jeder Toaster noch einen Namen, erinnern Sie sich?", "Sie haben ein wunderbar grosses Herz, das merkt man.", "Lassen Sie sich Zeit, wir kümmern uns ganz in Ruhe um jeden einzelnen."],
    sideQuestions: [],
  },

  ...MORE_VOICES,
  ...GUEST_VOICES,
  ...PAIR_VOICES,
  ...SPECIAL_VOICES,
  ...CLIENT_VOICES,
};

/** English words on the same numbers. */
export const VOICES_EN: Record<string, Voice> = Object.fromEntries(
  Object.entries(WORDS_EN).map(([id, words]) => [id, { ...VOICES[id], quirk: undefined, sideQuestions: [], ...words }]),
);

/** How a caller talks, in the language of the room. */
export function voiceOf(id: string, lang: Lang = "de"): Voice {
  return (lang === "en" ? VOICES_EN : VOICES)[id] ?? (lang === "en" ? VOICES_EN : VOICES).gustav;
}
