/**
 * All game content: fictional callers, absurd schemes ("Maschen") and shop items.
 * Everything here is invented and deliberately silly. No real companies, no real methods.
 */
import { MORE_CALLERS } from "./callers";
import { MORE_BIG_SCHEMES, MORE_CLIENTS } from "./clients";
import { GUESTS, GUEST_SCHEMES } from "./guests";
import type { BranchId } from "./branches";
import { SPECIAL_CALLERS } from "./callers.special";
import type { GimmickId } from "./gimmicks";
import { TWIST_FANS, type TwistId } from "./twists";
import type { Lang } from "./lang";
import type { Season } from "./season";

export interface Intel {
  id: string;
  /** What the hacker finds, shown to the team. */
  label: string;
  /** Mentioning one of these in the call gives the bonus (lowercase). */
  keywords: string[];
  bonus: number;
  /** Mentioning this intel exposes a scambaiter instead of building trust. */
  exposes?: boolean;
}

/** A mood of the big client: it decides what convinces him right now. */
export interface BigMood {
  id: string;
  emoji: string;
  label: string;
  /** What the team should do about it. */
  hint: string;
  /** What he says when the mood starts. */
  enter: string[];
}

/** What makes a persona a client for the finale. */
export interface BigClient {
  moods: BigMood[];
  /** Their own scheme (see BIG_SCHEMES). */
  scheme: string;
  /** Something that always pleases them. match: a regular expression; caps: writing in capitals. */
  trick: { emoji: string; hint: string; note: string; match?: string; caps?: boolean };
  /** What Bruno says when they call, when the team has won, and when they hung up. */
  boss: string;
  won: string;
  lost: string;
  /** "Mood swing! Now he is …" */
  swing: string;
}

export interface Persona {
  id: string;
  /** Missing means German (the original). */
  lang?: Lang;
  /** Wants money back instead of being sold something (see rita.ts). */
  complaint?: true;
  /** Plays by a rule of their own (see gimmicks.ts). */
  gimmick?: GimmickId;
  /** Not before this day of a game. */
  fromDay?: number;
  /** Only calls at this time of the year. */
  season?: Season;
  name: string;
  tagline: string;
  traits: string[];
  avatar: string;
  bg: string;
  /** Trust at the start of a call (0–100). */
  startTrust: number;
  /** How many player messages before the caller gives up. */
  patience: number;
  /** Multiplier for what the caller pays. */
  wallet: number;
  likes: string[];
  dislikes: string[];
  schemeAffinity: Record<string, number>;
  intel: Intel[];
  lines: {
    greet: string[];
    up: string[];
    down: string[];
    neutral: string[];
    pay: string[];
    hangup: string[];
    timeout: string[];
  };
  baiter?: {
    realName: string;
    realTagline: string;
    revealAtTurn: number;
    revealAtTrust: number;
    penalty: number;
    reveal: string[];
    exposed: string[];
  };
  /** The big client of the finale. */
  big?: BigClient;
  /** Two on one line (see pairs.ts): both halves, what they shout at each other, and sentences that please both. */
  pair?: { halves: Persona[]; bicker: string[][]; almost: string[][]; tips: string[] };
}

export const PERSONAS: Persona[] = [
  {
    id: "gustav",
    name: "Gustav Grummelbart",
    tagline: "Pensionierter Leuchtturmwärter, 71 · Möwenflüsterer",
    traits: ["🧐 Misstrauisch", "🐦 Liebt Möwen", "👂 Hört schlecht"],
    avatar: "gustav",
    bg: "#7cc8ff",
    startTrust: 30,
    patience: 11,
    wallet: 1,
    likes: ["möwe", "leuchtturm", "meer", "früher", "toast", "seemann", "schiff", "anker", "helga"],
    dislikes: ["sofort", "schnell", "dringend", "versicherung", "app", "online", "cloud"],
    schemeAffinity: { toaster: 10, fridge: 0, cloud: -10, goldfish: 5, gnome: 5, socks: 5, vacuum: -10, shadow: -5, tree: 5, vows: 5, drum: -5, mailbox: 10 },
    intel: [
      { id: "hamster", label: "Sein Hamster heisst «Sir Knabberton».", keywords: ["knabberton"], bonus: 15 },
      { id: "helga", label: "Seine Lieblingsmöwe heisst «Helga».", keywords: ["helga"], bonus: 12 },
    ],
    lines: {
      greet: [
        "Hallo? Wer ist da? Wenn das wieder die Möwen-Versicherung ist, lege ich SOFORT auf!",
        "Grummelbart hier. Sprechen Sie laut und deutlich, junger Mensch!",
      ],
      up: [
        "Hm. Das klingt ja beinahe vernünftig. Erzählen Sie weiter.",
        "Na gut, na gut. Sie scheinen ja ein anständiger Mensch zu sein.",
        "Das erinnert mich an früher auf dem Leuchtturm. Da war auch immer alles kompliziert.",
      ],
      down: [
        "WIE BITTE? Das klingt mir aber sehr nach Seemannsgarn!",
        "Jetzt werden Sie mal nicht frech, sonst hetze ich Helga auf Sie!",
        "Hören Sie, ich bin alt, aber nicht von gestern.",
      ],
      neutral: [
        "Was? Toast? Ich habe gerade keinen Toast. Was wollen Sie denn?",
        "Moment, ich muss mein Hörgerät lauter stellen… So. Nochmal.",
      ],
      pay: ["Na schön, Sie haben mich überzeugt. Hier sind die Bro-Bucks. Aber sagen Sie es nicht den Möwen!"],
      hangup: ["Das reicht mir jetzt! Ich gehe Möwen füttern. Auf Wiederhören!"],
      timeout: ["Jetzt ist mein Tee kalt. Ich lege auf. Tschüss!"],
    },
  },
  {
    id: "kiki",
    name: "Kiki Sternschnuppe",
    tagline: "Influencerin, 24 · 3 Follower (davon 2 Bots)",
    traits: ["⚡ Ungeduldig", "📸 Will viral gehen", "💅 Leichtgläubig"],
    avatar: "kiki",
    bg: "#ffb3d1",
    startTrust: 45,
    patience: 9,
    wallet: 0.9,
    likes: ["viral", "follower", "trend", "exklusiv", "story", "likes", "glitzer", "influencer", "berühmt", "mega"],
    dislikes: ["langweilig", "formular", "warten", "später", "geduld", "kompliziert"],
    schemeAffinity: { toaster: -5, fridge: 5, cloud: 15, goldfish: 10, gnome: 10, socks: -5, vacuum: 15, shadow: 5, tree: 10, vows: 10, drum: 10, mailbox: 15 },
    intel: [
      { id: "cactus", label: "Ihr Kaktus «Prickelpit» hat einen eigenen Account.", keywords: ["prickelpit"], bonus: 14 },
      { id: "yacht", label: "Sie träumt von einer Glitzer-Yacht.", keywords: ["yacht"], bonus: 10 },
    ],
    lines: {
      greet: ["Omg hiii! Bin grad live, also mach schnell, okay? #busy", "Kiki hier! Ist das ein Kooperationsangebot?? 😍"],
      up: ["Waaas, das ist ja MEGA! Erzähl mehr! #exklusiv", "Okay, ich bin hooked. Das wird so viral!", "Literally die beste Nachricht heute!"],
      down: ["Ähm… das klingt voll langweilig.", "Sorry, aber das gibt null Likes.", "Mein Kaktus findet das auch komisch."],
      neutral: ["Wait, was? Ich hab grad ein Selfie gemacht.", "Kannst du das nochmal in kurz sagen?"],
      pay: ["Deal! Hier sind die Bro-Bucks. Ich poste das sofort! #sponsored"],
      hangup: ["Bye, das ist mir zu cringe. *legt auf*"],
      timeout: ["Ich muss weiter, meine Story läuft ab! Byeee!"],
    },
  },
  {
    id: "balduin",
    name: "Prof. Dr. Balduin Knopf",
    tagline: "Knopfforscher, 63 · zählt alles doppelt",
    traits: ["🤓 Pedantisch", "📏 Zählt alles", "📚 Liebt Fachwörter"],
    avatar: "prof",
    bg: "#d8c7a6",
    startTrust: 25,
    patience: 12,
    wallet: 1.2,
    likes: ["wissenschaft", "studie", "prozent", "genau", "professor", "präzise", "statistik", "knopf", "forschung", "exakt"],
    dislikes: ["ungefähr", "irgendwie", "vielleicht", "lol", "krass", "egal", "halt"],
    schemeAffinity: { toaster: 0, fridge: 10, cloud: 5, goldfish: -5, gnome: -10, socks: 10, vacuum: -5, shadow: 10, tree: -5, vows: 10, drum: 0, mailbox: -5 },
    intel: [
      { id: "buttons", label: "Er besitzt exakt 4711 Knöpfe.", keywords: ["4711", "knopfsammlung"], bonus: 14 },
      { id: "cat", label: "Seine Katze heisst «Doktor Schnurr».", keywords: ["schnurr"], bonus: 12 },
    ],
    lines: {
      greet: ["Knopf am Apparat. Professor Doktor Knopf. Bitte fassen Sie sich präzise.", "Guten Tag. Sie haben exakt 30 Sekunden."],
      up: ["Faszinierend. Das deckt sich mit meiner Forschung.", "Endlich jemand, der in ganzen Sätzen spricht.", "Interessant. Haben Sie dazu eine Studie?"],
      down: ["Das ist wissenschaftlich nicht haltbar.", "«Irgendwie»? IRGENDWIE? Wo bleibt die Präzision?", "Sie haben drei Grammatikfehler gemacht. Mindestens."],
      neutral: ["Bitte definieren Sie Ihre Begriffe.", "Ich notiere das. Fahren Sie fort."],
      pay: ["Die Daten überzeugen mich. Ich überweise exakt diese Bro-Bucks. Quittung bitte in dreifacher Ausführung."],
      hangup: ["Ich beende dieses Gespräch aus methodischen Gründen. Adieu."],
      timeout: ["Meine Sprechzeit ist um exakt 0,4 Sekunden überschritten. Auf Wiederhören."],
    },
  },
  {
    id: "wilma",
    name: "Wilma Wirbelwind",
    tagline: "Rennschnecken-Trainerin, 58 · immer in Eile",
    traits: ["🌪️ Hektisch", "🐌 Rennschnecken-Fan", "😂 Lacht viel"],
    avatar: "wilma",
    bg: "#c9f2a8",
    startTrust: 40,
    patience: 10,
    wallet: 1,
    likes: ["schnecke", "rennen", "gewinnen", "sieg", "tempo", "witz", "haha", "lustig", "pokal", "champion"],
    dislikes: ["langsam", "kompliziert", "steuer", "formular", "traurig", "verlieren"],
    schemeAffinity: { toaster: 5, fridge: 10, cloud: 0, goldfish: 15, gnome: 10, socks: 5, vacuum: 0, shadow: -10, tree: 10, vows: 5, drum: 10, mailbox: 5 },
    intel: [
      { id: "blitz", label: "Ihre Champion-Schnecke heisst «Blitz».", keywords: ["blitz"], bonus: 14 },
      { id: "birthday", label: "Sie hat morgen Geburtstag.", keywords: ["geburtstag"], bonus: 10 },
    ],
    lines: {
      greet: ["Wirbelwind! Schnell, schnell, meine Schnecken sind gerade beim Training!", "Hallo-hallo! Ich hab nur kurz Zeit, haha!"],
      up: ["HAHA! Das ist ja grossartig!", "Ein Pokal? Für mich? Erzählen Sie!", "Sie gefallen mir, Sie sind ja fast so schnell wie Blitz!"],
      down: ["Uff, das ist mir zu kompliziert.", "Das klingt so langsam wie eine Schnecke im Winterschlaf.", "Hm, da lache ich gar nicht."],
      neutral: ["Moment, eine Schnecke ist ausgebüxt… Wo waren wir?", "Ja? Ja! Was war nochmal die Frage?"],
      pay: ["Abgemacht! Hier sind die Bro-Bucks, haha! Und jetzt weiter trainieren!"],
      hangup: ["Neee, das ist nichts für mich. Tschüssi!"],
      timeout: ["Ups, das Rennen fängt an! Ich muss auflegen!"],
    },
  },
  {
    id: "lotte",
    name: "Oma Lotte Löffel",
    tagline: "Backweltmeisterin a. D., 79 · ruft gern zurück",
    traits: ["👵 Herzensgut", "🥧 Backt für alle", "📵 Technik? Nein danke"],
    avatar: "lotte",
    bg: "#ffd6a5",
    startTrust: 35,
    patience: 13,
    wallet: 1.1,
    likes: ["kuchen", "backen", "enkel", "rezept", "früher", "geschichte", "tee", "garten", "zwetschgen", "strudel"],
    dislikes: ["app", "online", "update", "digital", "passwort", "internet", "schnell", "sofort"],
    schemeAffinity: { toaster: 10, fridge: 15, cloud: -15, goldfish: 5, gnome: 10, socks: 15, vacuum: 10, shadow: -10, tree: 15, vows: 0, drum: 5, mailbox: 15 },
    intel: [
      { id: "kater", label: "Ihr Kater heisst «Herr Strudel».", keywords: ["strudel"], bonus: 15 },
      { id: "kuchen", label: "Sie backt jeden Sonntag Zwetschgenkuchen für die ganze Strasse.", keywords: ["zwetschgen"], bonus: 12 },
    ],
    lines: {
      greet: ["Löffel? Hallo? Ach, ist das mein Enkel? Nein? Wer ist denn da?", "Oma Lotte am Apparat. Ich hab gerade einen Kuchen im Ofen, also sprechen Sie ruhig."],
      up: ["Ach, Sie sind ja ein ganz Lieber.", "Na, das klingt ja vernünftig."],
      down: ["Mein Enkel hat gesagt, ich soll vorsichtig sein.", "Hm, das gefällt mir nicht."],
      neutral: ["Moment, ich muss nach dem Kuchen schauen…", "Wie bitte, Kindchen?"],
      pay: ["Na gut, Kindchen. Hier sind die Bro-Bucks. Und kommen Sie mal auf ein Stück Kuchen vorbei!"],
      hangup: ["Nein, nein, das ist mir nicht geheuer. Ich rufe jetzt meinen Enkel an. Auf Wiederhören!"],
      timeout: ["Oh, der Kuchen brennt an! Ich muss auflegen, Kindchen!"],
    },
  },
  {
    id: "ronny",
    name: "Ronny Rakete",
    tagline: "Fitness-Coach, 29 · zählt Liegestütze statt Schafe",
    traits: ["💪 Ehrgeizig", "🏆 Will gewinnen", "⏱ Ungeduldig"],
    avatar: "ronny",
    bg: "#a5e8ff",
    startTrust: 42,
    patience: 9,
    wallet: 1,
    likes: ["challenge", "gewinnen", "rekord", "training", "protein", "champion", "stark", "muskeln", "bro", "wettkampf", "gains"],
    dislikes: ["faul", "pause", "ausrede", "schwach", "langweilig", "sofa", "kompliziert"],
    schemeAffinity: { toaster: 0, fridge: 5, cloud: 0, goldfish: 15, gnome: -5, socks: 10, vacuum: -10, shadow: 5, tree: -5, vows: 15, drum: 10, mailbox: 0 },
    intel: [
      { id: "hantel", label: "Sein Hantel-Set heisst «Hanteline».", keywords: ["hanteline"], bonus: 14 },
      { id: "tauben", label: "Er hat heimlich Angst vor Tauben.", keywords: ["taube", "tauben"], bonus: 10 },
    ],
    lines: {
      greet: ["Yo, Ronny hier! Bin mitten im Satz, also schiess los, Bro!", "Ronny Rakete! Mach's kurz, ich hab noch 50 Liegestütze offen."],
      up: ["Yes, Bro! Das gefällt mir!", "Okay, das hat Power!"],
      down: ["Nee, Bro, das ist schwach.", "Das klingt nach Ausrede."],
      neutral: ["Warte, Satzpause… okay, weiter.", "Hä? Nochmal, aber knackig."],
      pay: ["Deal, Bro! Hier sind die Bro-Bucks. Und jetzt: High five durchs Telefon! ✋"],
      hangup: ["Bro, das ist mir zu schwach. Ich geh trainieren. Peace!"],
      timeout: ["Ich muss los, mein Protein-Shake wird warm! Ciao!"],
    },
  },
  {
    id: "paragraf",
    name: "Petra Paragraf",
    tagline: "Leiterin des Stempelamts, 52 · heftet alles ab",
    traits: ["📎 Sehr korrekt", "🖋️ Liebt Formulare", "🐢 Keine Eile"],
    avatar: "paragraf",
    bg: "#d9d2ff",
    startTrust: 32,
    patience: 12,
    wallet: 1.1,
    likes: ["formular", "stempel", "ordnung", "akte", "unterlagen", "antrag", "ordner", "vorschrift", "locher", "büroklammer"],
    dislikes: ["spontan", "chaos", "egal", "ungefähr", "locker", "ausnahme", "irgendwie"],
    schemeAffinity: { toaster: 0, fridge: -5, cloud: 5, goldfish: -10, socks: 10, gnome: 5, vacuum: -10, shadow: 15, tree: 5, vows: 15, drum: -10, mailbox: 10 },
    intel: [
      { id: "stempel", label: "Ihr Lieblingsstempel heisst «Stempelina».", keywords: ["stempelina"], bonus: 15 },
      { id: "enten", label: "Sie sammelt heimlich Badeenten, sortiert nach Alphabet.", keywords: ["badeente", "badeenten", "enten"], bonus: 12 },
    ],
    lines: {
      greet: ["Stempelamt, Paragraf am Apparat. Haben Sie eine Vorgangsnummer?", "Paragraf. Bitte sprechen Sie deutlich, ich führe Protokoll."],
      up: ["Das ist ordnungsgemäss.", "Korrekt. Weiter im Vorgang."],
      down: ["Das steht so in keinem Formular.", "Das ist nicht vorschriftsmässig."],
      neutral: ["Moment, ich hefte das ab…", "In welchem Ordner darf ich das ablegen?"],
      pay: ["Der Vorgang ist genehmigt. *stempel, stempel, stempel* Die Bro-Bucks sind unterwegs, in dreifacher Ausführung."],
      hangup: ["Ihr Anliegen wird abgelehnt. *STEMPEL* Auf Wiederhören."],
      timeout: ["Es ist 16 Uhr. Das Stempelamt schliesst. Auf Wiederhören."],
    },
  },
  {
    id: "zwirbel",
    name: "Graf Zwirbel von Quietschenstein",
    tagline: "Schlossherr, 66 · hat ein Schloss mit 87 Türen",
    traits: ["🎩 Sehr vornehm", "👑 Mag Komplimente", "💎 Hasst Billiges"],
    avatar: "zwirbel",
    bg: "#f2c6d8",
    startTrust: 28,
    patience: 11,
    wallet: 1.1,
    likes: ["schloss", "krone", "kutsche", "diener", "törtchen", "ritter", "edel", "vornehm", "schnurrbart", "durchlaucht", "exklusiv", "premium"],
    dislikes: ["billig", "rabatt", "sonderangebot", "gratis", "sparen", "umsonst"],
    schemeAffinity: { toaster: -5, fridge: 0, cloud: 10, goldfish: 15, socks: -10, gnome: 10, vacuum: 5, shadow: 5, tree: 10, vows: -5, drum: 10, mailbox: 5 },
    intel: [
      { id: "pudel", label: "Sein Pudel heisst «Baronesse Wuschel».", keywords: ["wuschel", "pudel"], bonus: 15 },
      { id: "teddy", label: "Er schläft nur mit Teddy «Sir Kuschel».", keywords: ["kuschel", "teddy"], bonus: 14 },
    ],
    lines: {
      greet: ["Schloss Quietschenstein, Graf Zwirbel persönlich. Mein Diener hat heute frei. Sie wünschen?", "Hier spricht der Graf. Fassen Sie sich elegant."],
      up: ["Wie vorzüglich!", "Sie haben Stil, das muss ich sagen."],
      down: ["Wie gewöhnlich.", "Das ist unter meiner Würde."],
      neutral: ["Einen Augenblick, ich zwirble meinen Schnurrbart.", "Fahren Sie fort. Aber vornehm."],
      pay: ["Vorzüglich! Mein Diener bringt die Bro-Bucks auf einem Silbertablett. Ach nein, der hat ja frei."],
      hangup: ["Wie unfein! Ich lasse die Zugbrücke hochziehen. Adieu!"],
      timeout: ["Es ist Törtchenzeit. Ein Graf lässt Törtchen niemals warten. Adieu!"],
    },
  },
  {
    id: "dezibel",
    name: "DJ Dezibel",
    tagline: "Party-DJ, 34 · seit 2009 nicht mehr leise gewesen",
    traits: ["📢 SEHR LAUT", "🪩 Liebt Party", "⚡ Voller Energie"],
    avatar: "dezibel",
    bg: "#ffb3f0",
    startTrust: 45,
    patience: 9,
    wallet: 0.9,
    likes: ["party", "musik", "bass", "beat", "tanzen", "konzert", "bühne", "remix", "disco", "konfetti", "laut"],
    dislikes: ["leise", "ruhe", "schlafen", "pst", "langsam", "gemütlich", "formular"],
    schemeAffinity: { toaster: 5, fridge: -5, cloud: 0, goldfish: 5, socks: -5, gnome: 0, vacuum: 15, shadow: 10, tree: 0, vows: -5, drum: 15, mailbox: -5 },
    intel: [
      { id: "stoepsel", label: "Er trägt heimlich Ohrstöpsel mit Einhörnern drauf.", keywords: ["ohrstöpsel", "stöpsel", "einhorn", "einhörner"], bonus: 14 },
      { id: "wumms", label: "Seine Lieblingsbox heisst «Frau Wumms».", keywords: ["wumms"], bonus: 14 },
    ],
    lines: {
      greet: ["YO YO YO! DJ DEZIBEL AM MIKRO! WER STÖRT DEN SOUNDCHECK?", "HALLO?! LAUTER BITTE! DER BASS LÄUFT!"],
      up: ["DAS BALLERT!", "JA MANN! WEITER!"],
      down: ["Buh. Das killt die Stimmung.", "Das ist ja leiser als mein Kühlschrank."],
      neutral: ["Sekunde, ich dreh kurz den Bass auf…", "WAS? NOCHMAL! LAUTER!"],
      pay: ["DEAL! *KONFETTIKANONE* Die Bro-Bucks kommen im Takt: wumms, wumms, wumms!"],
      hangup: ["Nee, du killst den Vibe. Ich dreh dich jetzt runter. *klick*"],
      timeout: ["SORRY, MEIN SET FÄNGT AN! HÄNDE HOCH! TSCHÜÜÜSS!"],
    },
  },
  {
    id: "rentier",
    season: "xmas",
    name: "Renate Rentier",
    tagline: "Schlitten-Zugkraft, 43 · 364 Tage frei",
    traits: ["🦌 Echtes Rentier", "😮‍💨 Überarbeitet", "🥕 Liebt Karotten"],
    avatar: "rentier",
    bg: "#bfe3f7",
    startTrust: 38,
    patience: 11,
    wallet: 1.1,
    likes: ["karotte", "karotten", "möhre", "schlitten", "schnee", "glöckchen", "geweih", "winter", "zimt", "pause"],
    dislikes: ["sommer", "hitze", "überstunden", "schornstein", "beeilen", "sofort"],
    schemeAffinity: { toaster: 5, fridge: 15, cloud: -5, goldfish: 5, gnome: 10, socks: 15, vacuum: -5, shadow: 0, tree: 15, vows: 5, drum: 5, mailbox: 5 },
    intel: [
      { id: "wollsocken", label: "Sie friert heimlich und trägt vier Paar «Wollsocken».", keywords: ["wollsocken"], bonus: 14 },
      { id: "lied", label: "Sie summt beim Ziehen immer «Schlittenblues in Moll».", keywords: ["schlittenblues"], bonus: 12 },
    ],
    lines: {
      greet: ["Rentier hier. Renate Rentier. Bitte leise, ich stehe im Stall und habe eigentlich Pause.", "*bimmel bimmel* Hallo? Entschuldigung, das ist mein Geschirr. Wer ist da?"],
      up: ["Ach, das tut meinem Geweih gut.", "Sie verstehen mich. Der Chef im roten Mantel nie."],
      down: ["Das klingt nach noch mehr Arbeit.", "Schnaub. Das glaubt Ihnen ja kein Elch."],
      neutral: ["*kaut Karotte* Ja, ich höre noch zu.", "Moment, mir ist ein Glöckchen runtergefallen."],
      pay: ["Abgemacht! Die Bro-Bucks nehme ich aus der Karottenkasse. Und jetzt lege ich die Hufe hoch!"],
      hangup: ["Schnaub! Jetzt reicht's, ich habe eine Nachtschicht vor mir. *bimmel*"],
      timeout: ["Der Schlitten hupt, ich muss los. Auf Wiederhören! *bimmel bimmel*"],
    },
  },
  {
    id: "zisch",
    season: "newyear",
    name: "Zita Zisch",
    tagline: "Silvesterrakete, fast 1 · übt noch",
    traits: ["🎆 Rakete", "😱 Knallangst", "✨ Will glitzern"],
    avatar: "zisch",
    bg: "#b9b2ff",
    startTrust: 40,
    patience: 11,
    wallet: 1.1,
    likes: ["glitzer", "sterne", "himmel", "funkeln", "mut", "leise", "glück", "feuerwerk", "wunderkerze"],
    dislikes: ["knall", "peng", "explodiert", "zünden", "streichholz", "sofort"],
    schemeAffinity: { toaster: 0, fridge: 10, cloud: 10, goldfish: 5, gnome: 5, socks: -5, vacuum: 5, shadow: 5, tree: 10, vows: 10, drum: -15, mailbox: 10 },
    intel: [
      { id: "schal", label: "Sie trägt um die Lunte heimlich einen «Kuschelschal».", keywords: ["kuschelschal"], bonus: 14 },
      { id: "traum", label: "Sie wäre eigentlich lieber eine «Leselampe».", keywords: ["leselampe"], bonus: 14 },
    ],
    lines: {
      greet: ["Zisch! Äh, hallo! Hier ist Zita. Du hast doch kein Feuerzeug dabei, oder?!", "Hallo? Bitte ganz leise reden, ich bin leicht entzündlich."],
      up: ["Oh! Jetzt funkle ich ein bisschen.", "Du machst mir Mut. Das macht sonst keiner."],
      down: ["Uff, jetzt zittert meine Lunte.", "Das klingt gefährlich. Ich bin schon gefährlich genug."],
      neutral: ["Moment, ich steh gerade in einer leeren Flasche.", "Hihi, das kitzelt im Pulver."],
      pay: ["Abgemacht! Die Bro-Bucks kommen per Luftpost! Und ich flieg trotzdem erst nächstes Jahr!"],
      hangup: ["Nein, nein, nein! Das ist mir zu heiss! *zisch und weg*"],
      timeout: ["Oh nein, der Countdown fängt an! Ich muss mich verstecken! Tschüss!"],
    },
  },
  {
    id: "bluemchen",
    name: "Herr Blümchen",
    tagline: "Behauptet, Hobby-Gärtner zu sein, 45",
    traits: ["🌷 Superfreundlich", "🪴 Liebt Dünger", "😇 Sagt zu allem Ja"],
    avatar: "agent",
    bg: "#b9e3a0",
    startTrust: 55,
    patience: 7,
    wallet: 1,
    likes: ["garten", "blume", "rose", "dünger", "tomate", "beet", "pflanze", "giessen"],
    dislikes: ["polizei", "agent"],
    schemeAffinity: { toaster: 10, fridge: 10, cloud: 10, goldfish: 10, gnome: 10, socks: 10, vacuum: 10, shadow: 10, tree: 10, vows: 10, drum: 10, mailbox: 10 },
    intel: [
      {
        id: "badge",
        label: "Auf dem Desktop liegt «Dienstausweis_Agent_Broesel.pdf». Er ist ein Scambaiter!",
        keywords: ["brösel", "broesel", "agent", "scambaiter", "dienstausweis"],
        bonus: 0,
        exposes: true,
      },
    ],
    lines: {
      greet: ["Oh, wie schön, ein Anruf! Ich war gerade beim Tomaten-Giessen. Was kann ich für Sie tun?"],
      up: ["Ach, wie aufregend! Erzählen Sie mir ALLES. Ganz langsam bitte.", "Ja! Ja, natürlich! Und dann?", "Das klingt toll. Darf ich meine Rosen dazu holen?"],
      down: ["Oh, das verstehe ich nicht ganz. Können Sie das wiederholen? Dreimal?"],
      neutral: ["Wie schreibt man das? Mit einem oder zwei Dünger?", "Moment, ich hole einen Stift. Und einen Tee. Und meine Gartenschere."],
      pay: ["Natürlich zahle ich! Einen Moment noch…"],
      hangup: ["Oh, ich muss die Rosen giessen. Bis bald!"],
      timeout: ["Hihi. Danke für die viele Zeit, die Sie mir geschenkt haben."],
    },
    baiter: {
      realName: "Agent Brösel",
      realTagline: "Scambaiter · verschwendet Betrüger-Zeit aus Leidenschaft",
      revealAtTurn: 4,
      revealAtTrust: 85,
      penalty: 150,
      reveal: ["HAHA! Reingefallen! Ich bin Agent Brösel und habe euch die ganze Zeit hingehalten. Jetzt schlage ICH zurück!"],
      exposed: ["Mist! Enttarnt! Wie habt ihr das… Agent Brösel zieht sich zurück. *legt auf*"],
    },
  },
  {
    id: "teekanne",
    name: "Tante Trudi Teekanne",
    tagline: "Behauptet, Teetassen zu sammeln, 61",
    traits: ["🫖 Hat alle Zeit der Welt", "🧶 Strickt nebenbei", "😊 Findet alles spannend"],
    avatar: "trudi",
    bg: "#ffe3c2",
    startTrust: 52,
    patience: 8,
    wallet: 1,
    likes: ["tee", "tasse", "stricken", "wolle", "kekse", "sammeln", "kamille"],
    dislikes: ["polizei", "inspektorin", "kaffee"],
    schemeAffinity: { toaster: 10, fridge: 10, cloud: 10, goldfish: 10, socks: 15, gnome: 10, vacuum: 10, shadow: 10, tree: 15, vows: 10, drum: 10, mailbox: 10 },
    intel: [
      {
        id: "badge",
        label: "Im Ordner «Strickmuster» liegt «Einsatzplan_Inspektorin_Keks.pdf». Sie ist eine Scambaiterin!",
        keywords: ["inspektorin", "scambaiter", "einsatzplan", "detektivin"],
        bonus: 0,
        exposes: true,
      },
    ],
    lines: {
      greet: ["Huhu? Ach, wie nett, dass mal jemand anruft! Warten Sie, ich setze erst Tee auf.", "Trudi Teekanne, hallo! Ich habe heute wirklich gar nichts vor."],
      up: ["Nein, wie spannend! Und dann?"],
      down: ["Ach, das habe ich akustisch nicht verstanden. Nochmal von vorne, bitte."],
      neutral: ["Moment, mir ist eine Masche runtergefallen. Also beim Stricken."],
      pay: ["Natürlich zahle ich! Gleich nach dem Tee…"],
      hangup: ["Oh, das Teewasser kocht über! Bis bald!"],
      timeout: ["Hihi. So ein schöner langer Anruf. Das war Absicht."],
    },
    baiter: {
      realName: "Inspektorin Keks",
      realTagline: "Scambaiterin · hält Callcenter hin, bis der Tee kalt ist",
      revealAtTurn: 5,
      revealAtTrust: 88,
      penalty: 150,
      reveal: ["HA! Von wegen Tee! Ich bin Inspektorin Keks und habe euch die ganze Zeit hingehalten. Jetzt gibt es Katzen!"],
      exposed: ["Verflixt und zugestrickt! Woher wisst ihr das? Inspektorin Keks zieht sich zurück. *legt auf*"],
    },
  },
  ...MORE_CALLERS,
  ...SPECIAL_CALLERS,
  ...GUESTS,
];


// the schemes with a side effect came later: who likes them is written down in twists.ts
for (const p of PERSONAS) for (const id of Object.keys(TWIST_FANS) as TwistId[]) p.schemeAffinity[id] ??= TWIST_FANS[id][p.id] ?? 0;

export interface Scheme {
  id: string;
  lang?: Lang;
  title: string;
  emoji: string;
  goal: string;
  amount: number;
  keywords: string[];
  /** How a caller repeats the claim back ("mein Toaster hat einen Virus"). */
  echo: string;
  /** The made-up department the player calls from. */
  dept: string;
  /** Example sentences that explain the problem (suggestions). */
  pitch: string[];
  /** Plural of the thing it is about: "87 Prozent aller {things} sind betroffen". */
  things: string;
  /** Needs to be bought in the shop first. */
  shop?: boolean;
  /** Only there at this time of the year. */
  season?: Season;
}

export const SCHEMES: Scheme[] = [
  {
    id: "toaster",
    title: "Ihr Toaster hat einen Virus",
    emoji: "🍞🦠",
    goal: "«Toaster-Impfung»",
    amount: 220,
    keywords: ["toaster", "virus", "impfung", "krümel", "toast", "hustet", "fieber"],
    echo: "mein Toaster hat einen Virus",
    things: "Toaster",
    dept: "Toasterheilkunde",
    pitch: ["Ihr Toaster hat leider einen Virus, er hustet schon Krümel.", "Unsere Messungen zeigen: Ihr Toaster hat Fieber. Ein klarer Toaster-Virus!"],
  },
  {
    id: "fridge",
    title: "Ihr Kühlschrank hat Heimweh",
    emoji: "🧊😢",
    goal: "«Kühlschrank-Kur am Nordpol»",
    amount: 180,
    keywords: ["kühlschrank", "heimweh", "nordpol", "kur", "trösten", "traurig", "eis"],
    echo: "mein Kühlschrank hat Heimweh",
    things: "Kühlschränke",
    dept: "Kühlgeräte-Seelsorge",
    pitch: ["Ihr Kühlschrank hat Heimweh nach dem Nordpol, er brummt ganz traurig.", "Hören Sie, wie traurig Ihr Kühlschrank brummt? Das ist Heimweh."],
  },
  {
    id: "socks",
    title: "Ihre Socken sind abgelaufen",
    emoji: "🧦⏰",
    goal: "«Socken-Verlängerung»",
    amount: 160,
    keywords: ["socke", "socken", "abgelaufen", "haltbarkeit", "mindesthaltbarkeitsdatum", "kniestrumpf"],
    echo: "meine Socken sind abgelaufen",
    things: "Socken",
    dept: "Strumpf-Aufsicht",
    pitch: ["Ihre Socken sind leider seit Dienstag abgelaufen.", "Haben Sie mal auf die Haltbarkeit geschaut? Ihre Socken sind abgelaufen!"],
  },
  {
    id: "cloud",
    title: "Ihre Wolke ist voll",
    emoji: "☁️",
    goal: "«Wolken-Entleerung»",
    amount: 300,
    keywords: ["wolke", "voll", "regen", "entleeren", "himmel", "speicher"],
    echo: "meine Wolke ist voll",
    things: "Wolken",
    dept: "Himmelsspeicher",
    pitch: ["Ihre persönliche Wolke am Himmel ist voll, bald regnet es Speicher!", "Ihre Wolke ist zu 100 Prozent voll und muss geleert werden."],
    shop: true,
  },
  {
    id: "goldfish",
    title: "Ihr Goldfisch hat gewonnen",
    emoji: "🐠🏆",
    goal: "«Goldfisch-Gewinngebühr»",
    amount: 380,
    keywords: ["goldfisch", "gewonnen", "pokal", "aquarium", "gewinn", "wettbewerb"],
    echo: "mein Goldfisch hat gewonnen",
    things: "Goldfische",
    dept: "Haustier-Gewinnspiele",
    pitch: ["Gratuliere! Ihr Goldfisch hat den goldenen Aquarium-Pokal gewonnen!", "Ihr Goldfisch hat beim grossen Unterwasser-Wettbewerb gewonnen!"],
    shop: true,
  },
  {
    id: "gnome",
    title: "Ihr Gartenzwerg will auswandern",
    emoji: "🧳🍄",
    goal: "«Zwergen-Kofferpauschale»",
    amount: 260,
    keywords: ["gartenzwerg", "zwerg", "auswandern", "koffer", "fernweh", "zipfelmütze"],
    echo: "mein Gartenzwerg will auswandern",
    things: "Gartenzwerge",
    dept: "Zwergen-Reisebüro",
    pitch: ["Ihr Gartenzwerg will auswandern, er hat schon den Koffer gepackt.", "Ihr Gartenzwerg hat Fernweh. Er steht seit heute früh mit Koffer am Zaun!"],
    shop: true,
  },
  {
    id: "vacuum",
    title: "Ihr Staubsauger ist verliebt",
    emoji: "🧹💘",
    goal: "«Staubsauger-Paartherapie»",
    amount: 340,
    keywords: ["staubsauger", "verliebt", "besen", "herzklopfen", "paartherapie", "liebeskummer"],
    echo: "mein Staubsauger ist verliebt",
    things: "Staubsauger",
    dept: "Haushaltsromantik",
    pitch: ["Ihr Staubsauger ist verliebt, er seufzt jede Nacht den Besen an.", "Hören Sie das Herzklopfen? Ihr Staubsauger ist schwer verliebt!"],
    shop: true,
  },
  {
    id: "shadow",
    title: "Ihr Schatten parkt falsch",
    emoji: "👤🅿️",
    goal: "«Schatten-Parkerlaubnis»",
    amount: 420,
    keywords: ["schatten", "parkt", "parkerlaubnis", "parkplatz", "falschparker", "knöllchen"],
    echo: "mein Schatten parkt falsch",
    things: "Schatten",
    dept: "Schattenverwaltung",
    pitch: ["Ihr Schatten parkt seit Tagen falsch, direkt vor unserem Büro.", "Ihr Schatten hat schon drei Knöllchen, er parkt immer quer!"],
    shop: true,
  },
  {
    id: "stairs",
    title: "Ihre Treppe geht nur noch nach oben",
    emoji: "🪜⬆️",
    goal: "«Treppen-Wende»",
    amount: 230,
    keywords: ["treppe", "stufe", "stufen", "treppenhaus", "geländer", "hinunter", "herunter"],
    echo: "meine Treppe geht nur noch nach oben",
    things: "Treppen",
    dept: "Treppenhaus-Medizin",
    pitch: ["Ihre Treppe geht seit gestern nur noch nach oben, keiner kommt mehr herunter.", "Unsere Stufen-Sensoren melden es klar: Ihre Treppe geht nur noch nach oben!"],
    shop: true,
  },
  {
    id: "echo",
    title: "Ihr Echo hat gekündigt",
    emoji: "📢📄",
    goal: "«Echo-Gehaltserhöhung»",
    amount: 380,
    keywords: ["echo", "gekündigt", "kündigung", "widerhall", "nachhall", "gehaltserhöhung"],
    echo: "mein Echo hat gekündigt",
    things: "Echos",
    dept: "Echo-Personalabteilung",
    pitch: ["Ihr Echo hat gekündigt, es will nicht immer das Gleiche sagen.", "Einmal laut Hallo rufen! Nichts? Eben. Ihr Echo hat gekündigt."],
    shop: true,
  },
  {
    id: "monday",
    title: "Ihr Montag ist undicht",
    emoji: "📅💧",
    goal: "«Wochentags-Abdichtung»",
    amount: 280,
    keywords: ["montag", "undicht", "wochentag", "kalender", "abdichtung", "sonntag"],
    echo: "mein Montag ist undicht",
    things: "Montage",
    dept: "Kalender-Klempnerei",
    pitch: ["Ihr Montag ist undicht, er läuft schon in den Sonntag hinein.", "Haben Sie es gluckern gehört? Da läuft Montag in Ihren ganzen Kalender!"],
    shop: true,
  },
  {
    id: "wifi",
    title: "Ihr WLAN schlafwandelt",
    emoji: "📶🌙",
    goal: "«WLAN-Nachtlicht»",
    amount: 320,
    keywords: ["wlan", "schlafwandelt", "schlafwandeln", "schlafwandler", "router", "nachtlicht"],
    echo: "mein WLAN schlafwandelt",
    things: "WLANs",
    dept: "Funkwellen-Seelsorge",
    pitch: ["Ihr WLAN schlafwandelt, heute Nacht war es beim Nachbarn in der Küche.", "Ist Ihr Router morgens immer so müde? Klarer Fall: Ihr WLAN schlafwandelt."],
    shop: true,
  },
  {
    id: "tree",
    season: "xmas",
    title: "Ihr Christbaum hat Höhenangst",
    emoji: "🎄😱",
    goal: "«Christbaum-Mutprobe»",
    amount: 240,
    keywords: ["christbaum", "weihnachtsbaum", "tannenbaum", "höhenangst", "schwindel", "schwindlig", "spitze", "mutprobe", "tanne", "nadeln"],
    echo: "mein Christbaum hat Höhenangst",
    things: "Christbäume",
    dept: "Tannen-Seelsorge",
    pitch: ["Ihr Christbaum hat leider Höhenangst, ihm wird an der Spitze ganz schwindlig.", "Haben Sie gesehen, wie Ihre Tanne zittert? Das ist Höhenangst, sie verliert schon Nadeln."],
  },
  {
    id: "vows",
    season: "newyear",
    title: "Ihre guten Vorsätze sind entlaufen",
    emoji: "📝🏃",
    goal: "«Vorsatz-Fangstation»",
    amount: 240,
    keywords: ["vorsatz", "vorsätze", "entlaufen", "neujahr", "leine", "eingefangen", "geflohen", "fangstation"],
    echo: "meine guten Vorsätze sind entlaufen",
    things: "Vorsätze",
    dept: "Neujahrs-Fundbüro",
    pitch: ["Ihre guten Vorsätze sind leider entlaufen, einer wurde schon beim Kuchenbuffet gesehen.", "Haben Sie heute schon nachgezählt? Von Ihren Vorsätzen sind drei aus dem Fenster geflohen."],
  },
  ...GUEST_SCHEMES,
];

export interface ShopItem {
  id: string;
  title: string;
  text: string;
  /** What it does for someone who plays alone, if that's different. */
  soloText?: string;
  price: number;
  art: string;
  bg: string;
  /** Unlocks this scheme when bought. */
  scheme?: string;
  /** On the shelf for furniture instead of upgrades. */
  cosy?: boolean;
  /** Only sold, and only useful, in this branch. */
  branch?: BranchId;
}

/** What the new office upgrades do. */
export const UPGRADES = { radioTipBonus: 8, generatorSeconds: 3, orchestraWait: 20, goldPhone: 1.1 } as const;
/** What the furniture does. */
export const FURNITURE = {
  /** The cuckoo clock: seconds more for every call. */
  clock: 20,
  /** The pinboard: the daily task pays this many times as much. */
  board: 1.5,
  /** The guard dachshund: scambaiters only take this share. */
  dog: 0.5,
  /** The lucky pig: every so many deals one pays more. */
  pigEvery: 4,
  pigPay: 1.5,
  /** The disco ball: extra trust for jokes that land. */
  disco: 3,
  /** The pneumatic post: extra trust when a colleague takes over. */
  tube: 6,
  /** The double receiver: a duo starts with this much harmony. */
  twin: 1,
  /** Bruno's portrait: the quota times this. */
  portrait: 0.95,
  /** The card index: extra trust from happy regulars; angry ones are only half as angry. */
  files: 6,
} as const;

export const SHOP: ShopItem[] = [
  { id: "headset", title: "Headset Deluxe", text: "Klingt so seriös, dass jeder Anrufer mit +5 Vertrauen startet.", price: 300, art: "headset", bg: "#7cc8ff" },
  { id: "scheme_cloud", title: "Masche: «Ihre Wolke ist voll»", text: "Neue Masche! Überzeug Anrufer, dass ihre Fantasie-Wolke geleert werden muss.", price: 450, art: "cloud", bg: "#5be3b0", scheme: "cloud" },
  { id: "coffee", title: "Kaffeemaschine 3000", text: "Koffein-Turbo: +5 Sekunden in jedem Minigame.", soloText: "Koffein-Turbo: +5 Sekunden, wenn du hackst, und Praktikant Paul ist 5 Sekunden schneller.", price: 250, art: "coffee", bg: "#ffc63b" },
  { id: "scheme_goldfish", title: "Masche: «Ihr Goldfisch hat gewonnen»", text: "Der Goldfisch des Anrufers hat angeblich einen Wettbewerb gewonnen. Gebühren fallen an.", price: 600, art: "fish", bg: "#ff5d8f", scheme: "goldfish" },
  { id: "cactus", title: "Bürokaktus Kurt", text: "Beruhigt misstrauische Anrufer: Vertrauen sinkt 25 % langsamer.", price: 350, art: "cactus", bg: "#d8f0c0" },
  { id: "radio", title: "Flüster-Funkgerät", text: "Geflüsterte Tipps wirken stärker: +8 statt +3 Vertrauen.", soloText: "Damit erreichst du Praktikant Paul immer: Seine Hacks gehen nie mehr schief.", price: 300, art: "radio", bg: "#e6dcff" },
  { id: "generator", title: "Notstrom-Hamster", text: "Hamster Volt rennt im Rad: Ein Stromausfall dauert nur noch 3 Sekunden.", price: 200, art: "hamster", bg: "#ffe0b8" },
  { id: "orchestra", title: "Warteschleifen-Orchester", text: "So schöne Musik, dass Anrufer 20 Sekunden länger in der Leitung warten.", price: 250, art: "orchestra", bg: "#7cc8ff" },
  { id: "goldphone", title: "Goldenes Telefon", text: "Glänzt durch die Leitung: Jeder Deal bringt 10 % mehr Bro-Bucks.", price: 750, art: "goldphone", bg: "#ffc63b" },
  { id: "scheme_gnome", title: "Masche: «Ihr Gartenzwerg will auswandern»", text: "Der Zwerg hat Fernweh und braucht dringend einen Koffer.", price: 400, art: "gnome", bg: "#b9e3a0", scheme: "gnome" },
  { id: "scheme_vacuum", title: "Masche: «Ihr Staubsauger ist verliebt»", text: "Er seufzt jede Nacht den Besen an. Da hilft nur eine Paartherapie.", price: 550, art: "vacuum", bg: "#ff8ac6", scheme: "vacuum" },
  { id: "scheme_shadow", title: "Masche: «Ihr Schatten parkt falsch»", text: "Die teuerste Masche: Auch Schatten brauchen eine Parkerlaubnis.", price: 700, art: "shadow", bg: "#c9c3e0", scheme: "shadow" },
  { id: "scheme_stairs", title: "Masche: «Ihre Treppe geht nur noch nach oben»", text: "Nebenwirkung: Kein Satz kostet mehr als 4 Vertrauen.", price: 450, art: "stairs", bg: "#ffd9a8", scheme: "stairs" },
  { id: "scheme_monday", title: "Masche: «Ihr Montag ist undicht»", text: "Nebenwirkung: Das Gespräch dauert 45 Sekunden länger.", price: 500, art: "monday", bg: "#bfe6ff", scheme: "monday" },
  { id: "scheme_wifi", title: "Masche: «Ihr WLAN schlafwandelt»", text: "Nebenwirkung: Jede gehackte Datei bringt +8 Vertrauen.", price: 600, art: "wifi", bg: "#d6d0ff", scheme: "wifi" },
  { id: "scheme_echo", title: "Masche: «Ihr Echo hat gekündigt»", text: "Nebenwirkung: Alles zählt anderthalbfach, auch Fehler.", price: 700, art: "echo", bg: "#ffc9dd", scheme: "echo" },
  { id: "earmuffs", title: "Chef-Ohrenschützer", text: "Chef Bruno brüllt nur noch halb so laut. Rein kosmetisch, aber herrlich.", price: 150, art: "earmuffs", bg: "#e6dcff" },
  { id: "boots", title: "Magnetstiefel", text: "Anrufer schweben auf dem Mond erst nach 30 statt 15 Sekunden davon.", price: 400, art: "boots", bg: "#c9c3e0", branch: "moon" },
  { id: "antenna", title: "Riesen-Antenne", text: "Endlich Empfang auf dem Mond: Jedes Gespräch dauert 40 Sekunden länger.", price: 500, art: "antenna", bg: "#7cc8ff", branch: "moon" },
  { id: "anchor", title: "Anker Adelheid", text: "Hält das Schiff ruhig: Schlechte Sätze zählen in der Welle nur noch einfach.", price: 400, art: "anchor", bg: "#8ed1e6", branch: "ship" },
  { id: "parrot", title: "Papagei Krächz", text: "Ruft auf dem Schiff dazwischen: +2 Vertrauen für jeden Satz in einer Welle.", price: 500, art: "parrot", bg: "#b9e3a0", branch: "ship" },
  { id: "clock", title: "Kuckucksuhr Kunigunde", text: "Der Kuckuck hält die Zeit an: Jedes Gespräch dauert 20 Sekunden länger.", price: 250, art: "clock", bg: "#ffe0b8", cosy: true },
  { id: "board", title: "Pinnwand der Heldentaten", text: "Alle geben sich mehr Mühe: Die Tagesaufgabe bringt 50 % mehr.", price: 250, art: "board", bg: "#e8c79a", cosy: true },
  { id: "dog", title: "Wachdackel Waldemar", text: "Knurrt Scambaiter an: Sie klauen nur noch halb so viel.", price: 200, art: "dog", bg: "#cfe8ff", cosy: true },
  { id: "carpet", title: "Roter Teppich", text: "VIP-Anrufer fühlen sich willkommen und sind nicht mehr misstrauischer als andere.", price: 300, art: "carpet", bg: "#ffd3e6", cosy: true },
  { id: "pig", title: "Glücksschwein Gisela", text: "Oink! Jeder vierte Deal des Tages bringt 50 % mehr Bro-Bucks.", price: 500, art: "pig", bg: "#ffe3ec", cosy: true },
  { id: "disco", title: "Discokugel", text: "Jetzt ist hier Stimmung: Witze, die ankommen, bringen +3 Vertrauen.", price: 350, art: "disco", bg: "#d9ccff", cosy: true },
  { id: "tube", title: "Rohrpost", text: "Schwupp! Übernimmt ein Kollege einen Anruf, gibt es +6 Vertrauen.", soloText: "Schwupp! Verbindest du weiter und verstellst die Stimme, gibt es +6 Vertrauen.", price: 300, art: "tube", bg: "#b9e3a0", cosy: true },
  { id: "twin", title: "Doppelhörer", text: "Zwei Hörer, eine Schnur: Jeder Duo-Anruf startet schon mit einem Herz.", price: 300, art: "twin", bg: "#ffc4de", cosy: true },
  { id: "portrait", title: "Ölgemälde von Bruno", text: "Er ist so gerührt, dass er die Tagesquote um 5 % senkt.", price: 400, art: "portrait", bg: "#f3e2a0", cosy: true },
  { id: "files", title: "Kundenkartei", text: "Ihr merkt euch jeden Geburtstag: Zufriedene Stammkunden +6 Vertrauen, saure sind nur noch halb so sauer.", price: 350, art: "files", bg: "#c9f0dc", cosy: true },
  { id: "snacks", title: "Snack-Automat", text: "Sechs Snacks für zwischendurch. Jeder verändert für vier Sätze, wie du am Telefon klingst.", price: 320, art: "snacks", bg: "#ffd9c2", cosy: true },
  { id: "tunnelradio", title: "Tunnelfunk Tilda", text: "Pfeift durch jeden Tunnel: Bis zu 9 Wörter kommen ganz durch.", price: 400, art: "tunnelradio", bg: "#cfd6f5", branch: "train" },
  { id: "dining", title: "Speisewagen", text: "Suppe für alle: An jedem Halt vertrauen euch alle Anrufer 5 mehr.", price: 500, art: "dining", bg: "#ffd9b0", branch: "train" },
  { id: "fan", title: "Ventilator Volker", text: "Pustet mit: Jedes Fächeln kühlt den Vulkan doppelt so stark.", price: 400, art: "fan", bg: "#cdeaff", branch: "volcano" },
  { id: "icecream", title: "Eisautomat Frostine", text: "Eis für alle: Bei einem Ausbruch verlieren Anrufer nur 4 statt 12 Vertrauen.", price: 500, art: "icecream", bg: "#ffe3ec", branch: "volcano" },
];

/** Helps players who are alone in the shift. */
export const INTERN = {
  name: "Praktikant Paul",
  hello: "🧑‍🎓 Praktikant Paul hilft dir heute. Er hackt die PCs der Anrufer. Meistens die richtigen.",
  idle: ["☕ Kocht Kaffee", "📎 Sortiert Büroklammern", "🪴 Giesst den Plastikfarn", "🖨️ Streichelt den Drucker"],
  fails: [
    "Paul hat aus Versehen den Drucker gehackt. Er druckt jetzt Katzen.",
    "Paul hat das Passwort erraten. Leider das von unserem Kühlschrank.",
    "Paul ist drin! Ach nein, das ist der Taschenrechner.",
    "Paul hat Kaffee über die Tastatur geschüttet. Er versucht es nochmal.",
    "Paul hat sich selbst gehackt. Respekt.",
  ],
};

/** Symbols for the icon hack; neighbours look alike on purpose. */
export const HACK_ICONS = ["🧀", "🍕", "🥐", "🥨", "🦆", "🐧", "🐔", "🦉", "🐟", "🐠", "🐡", "🦐", "🌵", "🌴", "🌲", "🥦", "🧦", "🧤", "🧣", "👒", "🎩", "🍩", "🍪", "🥯"];

/** One bonus task per day for the whole team. {n} is the target. */
export interface MissionDef {
  id: "deals" | "hacks" | "intel" | "tips" | "variety" | "vip" | "bigdeal" | "handover" | "duo" | "combo" | "fast" | "trust" | "invent" | "expose" | "jokes" | "early" | "pet" | "clean" | "pickup";
  emoji: string;
  title: string;
  /** Target for a small team; `more` is added for 5 or more players. */
  goal: number;
  more: number;
  reward: number;
  /** First day it can come up. */
  fromDay: number;
  /** Needs a colleague. */
  team?: boolean;
}

export const MISSIONS: MissionDef[] = [
  { id: "deals", emoji: "🤝", title: "Schliesst {n} Deals ab", goal: 3, more: 2, reward: 150, fromDay: 1 },
  { id: "hacks", emoji: "💻", title: "Hackt {n} Dateien", goal: 3, more: 2, reward: 120, fromDay: 1, team: true },
  { id: "intel", emoji: "🔓", title: "Erwähnt {n}× Intel im Gespräch", goal: 2, more: 2, reward: 150, fromDay: 1 },
  { id: "tips", emoji: "🤫", title: "{n} Flüster-Tipps, die gesagt werden", goal: 2, more: 1, reward: 150, fromDay: 1, team: true },
  { id: "handover", emoji: "🔀", title: "Verbindet {n}× weiter und schliesst den Deal ab", goal: 1, more: 1, reward: 180, fromDay: 1, team: true },
  { id: "duo", emoji: "👯", title: "Schliesst {n}× zu zweit einen Deal ab", goal: 1, more: 1, reward: 180, fromDay: 1, team: true },
  { id: "variety", emoji: "🎭", title: "Verkauft {n} verschiedene Maschen", goal: 2, more: 1, reward: 150, fromDay: 1 },
  { id: "vip", emoji: "👑", title: "Überzeugt den VIP-Anrufer", goal: 1, more: 0, reward: 200, fromDay: 2 },
  { id: "bigdeal", emoji: "💰", title: "Ein einzelner Deal über 400 Bro-Bucks", goal: 1, more: 0, reward: 200, fromDay: 2 },
  { id: "combo", emoji: "🔥", title: "{n} Deals nacheinander, ohne dass jemand auflegt", goal: 2, more: 2, reward: 180, fromDay: 1 },
  { id: "fast", emoji: "⚡", title: "Ein Deal in unter 75 Sekunden", goal: 1, more: 1, reward: 180, fromDay: 2 },
  { id: "trust", emoji: "💚", title: "Erreicht {n}× 90 % Vertrauen in einem Gespräch", goal: 1, more: 1, reward: 150, fromDay: 1 },
  { id: "invent", emoji: "🧪", title: "Verkauft etwas aus der Werkstatt", goal: 1, more: 1, reward: 150, fromDay: 2 },
  { id: "expose", emoji: "🕵️", title: "Enttarnt den Scambaiter", goal: 1, more: 0, reward: 200, fromDay: 2 },
  { id: "jokes", emoji: "😂", title: "Erzählt {n} Witze, die ankommen", goal: 3, more: 2, reward: 150, fromDay: 1 },
  { id: "early", emoji: "🏁", title: "Knackt die Quote bis 15 Uhr", goal: 1, more: 0, reward: 200, fromDay: 1 },
  { id: "pet", emoji: "🐦", title: "Plaudert {n}× mit den Sachen im Büro", goal: 4, more: 2, reward: 100, fromDay: 1 },
  { id: "clean", emoji: "😇", title: "Niemand legt auf, bei mindestens 3 Anrufen", goal: 1, more: 0, reward: 220, fromDay: 1 },
  { id: "pickup", emoji: "📞", title: "Nehmt {n} Anrufe in den ersten 10 Sekunden ab", goal: 2, more: 2, reward: 150, fromDay: 1 },
];
export const BIG_DEAL = 400;
/** Limits of the daily tasks: seconds for a quick deal and a quick pick-up, trust, calls, and the hour for the quota (3 p.m. of a day from 9 to 5). */
export const TASK = { fast: 75, pickup: 10, trust: 90, calls: 3, early: (15 - 9) / (17 - 9) };

/** "Oma Lotte Löffel" → "Lotte", "Prof. Dr. Balduin Knopf" → "Balduin", "Bro Bernd" → "Bernd". */
export const shortName = (name: string): string => {
  // two on one line: "Hilde und Horst Streithahn" → "Hilde & Horst"
  const [, a, b] = name.match(/^(\S+) (?:und|and) (\S+)/) ?? [];
  return a && b ? `${a} & ${b}` : name.replace(/^(Prof\. Dr\. |Madame |Contrary |Gegenteil-|Herr |Frau |Oma |Graf |Tante |DJ |Bro |Mr\. |Granny |Count |Auntie |Direktor |Director |Baron von |Baron |Butler |Kapitänin |Captain |Königin |Queen |Botschafter |Ambassador )/, "").split(" ")[0];
};

/** The finale: one caller for the whole team. More of them are in clients.ts. */
const DONNER: Persona = {
  id: "donner",
  name: "Direktor Donnerwetter",
  tagline: "Konzernchef, 59 · besitzt 4000 Toaster und einen Vulkan",
  traits: ["🌩️ Sehr launisch", "💼 Steinreich", "📞 Ruft nur einmal an"],
  avatar: "donner",
  bg: "#8f86c9",
  startTrust: 30,
  patience: 80,
  wallet: 1,
  likes: [],
  dislikes: [],
  schemeAffinity: {},
  intel: [
    { id: "ente", label: "Seine Badeente heisst «Kapitän Quietsch».", keywords: ["quietsch", "badeente"], bonus: 8 },
    { id: "ballon", label: "Er hat Angst vor Luftballons.", keywords: ["luftballon", "ballon"], bonus: 8 },
    { id: "oper", label: "Er singt unter der Dusche Opern. Falsch, aber laut.", keywords: ["oper", "dusche"], bonus: 8 },
    { id: "clown", label: "Als Kind wollte er Clown werden.", keywords: ["clown"], bonus: 8 },
    { id: "keks", label: "In seinem Tresor liegt nur eine Keksdose.", keywords: ["keks", "tresor"], bonus: 8 },
  ],
  lines: {
    greet: ["DONNERWETTER HIER! Ich habe 4000 Toaster, 900 Kühlschränke und genau fünf Minuten. WER SPRICHT DA?"],
    up: ["Hm! Weiter!"],
    down: ["Unsinn!"],
    neutral: ["Lauter! Und schneller! Und besser!"],
    pay: ["DONNERWETTER! Ich unterschreibe! Für alle 4000 Toaster! So gut hat mich seit 30 Jahren niemand mehr unterhalten. Wo ist mein goldener Stift?"],
    hangup: ["SCHLUSS! Ich kaufe lieber noch einen Vulkan. *KNALL*"],
    timeout: ["Fünf Minuten sind um! Zeit ist Geld, und mein Geld bleibt hier. *KNALL*"],
  },
  big: {
    scheme: "mega",
    trick: { emoji: "📢", hint: "SCHREIBT GROSS! Er mag es laut.", note: "schön laut", caps: true },
    boss: "Der GROSSKUNDE! Wenn ihr DEN überzeugt, tanze ich auf dem Tisch!",
    swing: "Stimmungswechsel! Jetzt ist er",
    won: "4000 Toaster! VIERTAUSEND! Ich habe etwas im Auge. Das ist nur Kaffee. Bros, ihr seid LEGENDEN! Ab jetzt heisst die Firma «Eure Bros Inc.»!",
    lost: "Er hat aufgelegt. Der Grosskunde. Hat. Aufgelegt. Ich gehe jetzt auf den Balkon und schreie kurz. Dann versuchen wir es nochmal.",
    moods: [
      { id: "streng", emoji: "🧐", label: "streng", hint: "Er will Zahlen, Fakten und Garantien.", enter: ["Genug geplaudert! Ich will FAKTEN! Zahlen! Beweise! Schwarz auf weiss!", "So, jetzt mal ernsthaft. Mein Vorstand hört mit. Womit belegen Sie das?"] },
      { id: "gelangweilt", emoji: "🥱", label: "gelangweilt", hint: "Er will Witze, Tempo und Geschenke.", enter: ["GÄÄÄHN. Das ist ja langweiliger als mein Vulkan. Unterhalten Sie mich!", "Ich schlafe gleich ein! Mehr Schwung! Mehr Spass! MEHR!"] },
      { id: "geruehrt", emoji: "🥹", label: "gerührt", hint: "Er will Verständnis, Komplimente und Geschichten von früher.", enter: ["Ach… wissen Sie, manchmal ist es einsam mit 4000 Toastern. *schnief*", "Moment, ich habe etwas im Auge. Früher hatte ich nur EINEN Toaster. Das waren noch Zeiten…"] },
    ],
  },
};

const MEGA: Scheme = {
  id: "mega",
  title: "Alle Ihre Geräte sind gleichzeitig krank",
  emoji: "🏭🤒",
  goal: "«Bros-Rundumbetreuung»",
  amount: 2000,
  keywords: ["geräte", "krank", "toaster", "kühlschrank", "kühlschränke", "fieber", "angesteckt"],
  echo: "alle meine Geräte sind krank",
  things: "Geräte",
  dept: "Grosskunden-Notfälle",
  pitch: ["Alle Ihre Geräte sind gleichzeitig krank, vom Toaster bis zum Kühlschrank!", "Ein Toaster hat die anderen angesteckt. Jetzt haben alle 4000 Fieber!"],
};

/** Who may call for the finale, and what is wrong at their place. */
export const BIG_CLIENTS: Persona[] = [DONNER, ...MORE_CLIENTS];
export const BIG_SCHEMES: Scheme[] = [MEGA, ...MORE_BIG_SCHEMES];
