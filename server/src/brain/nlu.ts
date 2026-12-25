/**
 * Understanding what the player wrote: words (tolerant to typos, word forms and compounds),
 * intents, negation ("keine Eile", "nicht nach Ihrem Passwort"), yes/no, numbers (also as words),
 * names, questions and tone.
 */
import type { Lang, Persona, Scheme } from "@bros/shared";
import { EN, findNumberEn } from "./nlu.en";

/* ---------------- words ---------------- */

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[“”„«»"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(text: string): string[] {
  return normalize(text).split(/[^a-z0-9äöüéèà]+/).filter(Boolean);
}

const fold = (w: string) => w.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");

const ENDINGS: Record<Lang, string[]> = {
  de: ["ungen", "ung", "chen", "en", "er", "es", "em", "e", "n", "s"],
  en: ["edly", "ing", "ies", "ied", "ed", "es", "ly", "s", "e"],
};
const stems: Record<Lang, Map<string, string>> = { de: new Map(), en: new Map() };

export function stem(w: string, lang: Lang = "de"): string {
  const known = stems[lang];
  let s = known.get(w);
  if (s === undefined) {
    s = fold(w);
    for (const end of ENDINGS[lang]) {
      if (s.length - end.length >= 4 && s.endsWith(end)) {
        s = s.slice(0, -end.length);
        break;
      }
    }
    if (known.size > 4000) known.clear(); // players type anything; keep the cache small
    known.set(w, s);
  }
  return s;
}

/** Edit distance where swapped neighbours count as one edit (the most common typo). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 3) return 99;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const NEGATORS: Record<Lang, Set<string>> = {
  de: new Set(["nicht", "kein", "keine", "keinen", "keinem", "keiner", "nie", "niemals", "ohne", "null"]),
  en: EN.negators,
};
/** How many words before a hit a negation may stand ("not asking for your password"). */
const REACH: Record<Lang, number> = { de: 3, en: 4 };

export interface Hit {
  word: string;
  /** "keine Eile", "nicht dringend", "nicht nach Ihrem Passwort". */
  negated: boolean;
}

/** "virus" is in "toastervirus", but "lüge" is not in "kluge": what stands before it must be able to be a word. */
function inCompound(t: string, part: string): boolean {
  const at = t.indexOf(part);
  return at === 0 || (at >= 3 && /[aeiouy]/.test(t.slice(0, at)));
}

/** Harmless words with a bad one inside: "Ostflügel" is no "Lüge", a "Klappstuhl" is no "Klappe". */
const INNOCENT = /flügel|klappstuhl|klappstühl|klappergestell|klapprig|dummy|adressbuch|notfallkoffer|schnellhefter/;

function tokenMatches(t: string, lw: string, lang: Lang): boolean {
  // "Bücher" have nothing to do with "buchen", even if they look related
  if (lang === "de" && lw === "buchen" && !/^(buche|buchen|bucht|gebucht)$/.test(t)) return false;
  const sw = stem(lw, lang);
  if (t === lw || stem(t, lang) === sw) return true;
  if (lang === "de" && INNOCENT.test(t)) return false;
  // German glues words together ("Toastervirus", "Möwenfutter"); English only adds endings ("ideal" is no "deal")
  if (sw.length >= 4 && (lang === "de" ? inCompound(fold(t), sw) : t.startsWith(sw) && t.length - sw.length <= 3)) return true;
  const typos = lw.length >= 9 ? 2 : 1;
  if (lw.length < 6 || t.length < 5 || Math.abs(t.length - lw.length) > typos) return false;
  return levenshtein(fold(t), fold(lw)) <= typos;
}

/** Which of `words` the text contains, and whether a "nicht"/"kein" stands right before it. */
export function findHits(text: string, toks: string[], words: string[], lang: Lang = "de"): Hit[] {
  const hits: Hit[] = [];
  const norm = ` ${normalize(text)} `;
  const no = NEGATORS[lang];
  for (const w of words) {
    const lw = normalize(w);
    if (lw.includes(" ")) {
      // whole words in English ("is ill" is not in "this illusion"), the start of a word in German ("eine Falle" is not in "keine Falle")
      const at = lang === "de" ? norm.indexOf(` ${lw}`) + 1 : norm.replace(/[^a-z0-9]/g, " ").indexOf(` ${lw} `) + 1;
      if (at <= 0) continue;
      const before = norm.slice(Math.max(0, at - 24), at).trim().split(/\s+/).slice(-REACH[lang]);
      hits.push({ word: w, negated: before.some((b) => no.has(b)) });
      continue;
    }
    const i = toks.findIndex((t) => tokenMatches(t, lw, lang));
    if (i < 0) continue;
    const before = toks.slice(Math.max(0, i - REACH[lang]), i);
    hits.push({ word: w, negated: before.some((b) => no.has(b)) });
  }
  return hits;
}

/** Plain list of the words found (negation ignored). */
export function findWords(text: string, toks: string[], words: string[], lang: Lang = "de"): string[] {
  return findHits(text, toks, words, lang).map((h) => h.word);
}

/* ---------------- numbers ---------------- */

const UNITS: Record<string, number> = { ein: 1, eins: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
const TENS: Record<string, number> = { zehn: 10, zwanzig: 20, dreissig: 30, vierzig: 40, fünfzig: 50, fuenfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90, elf: 11, zwölf: 12 };

/** "zweihundertfünfzig" → 250, "tausend" → 1000, "fünfzig" → 50. */
export function numberWord(word: string): number | null {
  let w = normalize(word);
  let total = 0;
  const th = w.match(/^(.*?)tausend(.*)$/);
  if (th) {
    total += (th[1] ? (UNITS[th[1]] ?? 0) : 1) * 1000;
    w = th[2];
    if (!w) return total;
  }
  const hu = w.match(/^(.*?)hundert(.*)$/);
  if (hu) {
    total += (hu[1] ? (UNITS[hu[1]] ?? 0) : 1) * 100;
    w = hu[2];
    if (!w) return total || null;
  }
  const m = w.match(/^(?:(ein|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun)und)?(zehn|zwanzig|dreissig|vierzig|fünfzig|fuenfzig|sechzig|siebzig|achtzig|neunzig|elf|zwölf)$/);
  if (m) return total + (m[1] ? UNITS[m[1]] : 0) + TENS[m[2]];
  if (UNITS[w] !== undefined && total > 0) return total + UNITS[w];
  return total > 0 ? total : null;
}

/** The first amount in a text: digits ("200", "1'000", "99,5") or words ("zweihundert"). */
export function findNumber(text: string, lang: Lang = "de"): number | null {
  const d = text.match(/(\d[\d'’.]*(?:,\d+)?)/);
  if (d) {
    const n = Number(d[1].replace(/['’]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
    if (Number.isFinite(n)) return n;
  }
  if (lang === "en") return findNumberEn(tokens(text));
  for (const t of tokens(text)) {
    if (t.length < 4) continue;
    const n = numberWord(t);
    if (n !== null && n >= 10) return n;
  }
  return null;
}

/* ---------------- intents ---------------- */

export type Intent =
  | "greet" | "introduce" | "pitch" | "price" | "close" | "pressure" | "calm" | "flatter" | "empathy" | "joke"
  | "rude" | "data" | "question" | "reassure" | "doubt" | "gift" | "bye" | "polite" | "numbers" | "slang"
  | "like" | "dislike" | "apology" | "story" | "yes" | "no" | "name";

const LEX_DE: Partial<Record<Intent, string[]>> = {
  greet: ["hallo", "guten tag", "grüezi", "gruezi", "hoi", "servus", "moin", "salut", "guten morgen", "guten abend", "hi", "hey", "tag auch", "grüss gott"],
  introduce: ["bros inc", "abteilung", "ich bin", "mein name", "wir sind", "im auftrag", "kundendienst", "kundenservice", "hier spricht", "hier ist", "ich rufe", "ich arbeite", "firma", "ich heisse", "von bros"],
  price: ["kostet", "kosten", "preis", "gebühr", "gebuehr", "bro-bucks", "bucks", "bezahlen", "zahlen", "betrag", "franken", "euro", "günstig", "teuer", "billig"],
  close: ["abschliessen", "abschluss", "deal", "abgemacht", "einverstanden", "unterschreiben", "bestätigen", "buchen", "überweisen", "ueberweisen", "jetzt zahlen", "zahlen sie", "sind wir uns einig", "machen wir das", "so machen wir", "machen wir's", "schlagen sie ein", "sagen sie ja", "kaufen", "bestellen", "loslegen"],
  pressure: ["sofort", "dringend", "schnell", "nur heute", "letzte chance", "eilig", "gefahr", "explodiert", "notfall", "beeilen", "keine zeit", "jetzt sofort", "läuft ab", "katastrophe", "eile"],
  calm: ["in ruhe", "ganz ruhig", "lassen sie sich zeit", "kein stress", "keine eile", "ohne eile", "gemütlich", "ganz entspannt", "zeit lassen"],
  flatter: ["toll", "super", "klug", "schlau", "sympathisch", "charmant", "wunderbar", "beeindruckend", "genial", "kompliment", "grossartig", "fantastisch", "wunderschön", "intelligent", "angenehm", "lieb", "nett", "stark"],
  empathy: ["verstehe", "verständlich", "keine sorge", "ich höre", "nachvollziehbar", "tut mir leid", "beruhigen", "keine angst", "kenne das", "geht mir auch so", "zu recht", "berechtigt"],
  joke: ["haha", "hihi", "lol", "witz", "😂", "😄", "🤣", "xd", "lustig", "spass"],
  rude: ["dumm", "idiot", "blöd", "bloed", "halt die klappe", "klappe", "du spinnst", "lächerlich", "trottel", "depp", "nervig", "verpiss", "schnauze", "doof", "alte schachtel"],
  data: ["passwort", "password", "pin", "iban", "kontonummer", "kreditkarte", "kartennummer", "ihre karte", "deine karte", "cvv", "ausweis", "ahv", "sozialversicherung", "tan", "zugangsdaten", "login", "bankdaten", "geheimzahl", "sicherheitscode", "adresse", "geburtsdatum"],
  reassure: ["seriös", "keine falle", "serioes", "garantiert", "offiziell", "zertifiziert", "sicher", "vertrauen", "versprochen", "geprüft", "geprueft", "ehrlich", "wirklich", "echt", "staatlich", "geprüfte"],
  doubt: ["betrug", "betrügen", "betrüger", "abzocke", "scam", "eine falle", "in die falle", "lüge", "luege", "gelogen", "fake"],
  gift: ["gratis", "rabatt", "geschenk", "bonus", "sonderangebot", "extra", "umsonst", "aktion", "prämie", "praemie", "obendrauf"],
  bye: ["tschüss", "tschuess", "auf wiederhören", "bye", "ciao", "adieu", "bis bald", "schönen tag"],
  polite: ["bitte", "danke", "gerne", "freundlich", "herzlich", "merci"],
  slang: ["lol", "krass", "digga", "alter", "chillig", "cringe", "bro", "geil", "safe", "wild", "lit", "yo"],
  apology: ["entschuldigung", "sorry", "verzeihung", "entschuldigen"],
  story: ["früher", "damals", "erinnern", "erinnerung", "geschichte", "als ich", "kenne ich"],
};

const YES_DE = /^(ja|jaa+|jo|jep|jawohl|klar|genau|natürlich|sicher|selbstverständlich|absolut|richtig|stimmt|yes|yep|logisch|na klar)\b/i;
const NO_DE = /^(nein|nee|nö|noe|ne|niemals|auf keinen fall|no)\b/i;

export interface Reading {
  intents: Set<Intent>;
  hits: Partial<Record<Intent, string[]>>;
  number: number | null;
  isQuestion: boolean;
  /** The player asks the caller something personal ("Wie geht es Ihrer Möwe?"). */
  asksCaller: boolean;
  /** "Wer sind Sie?" / "Wie heisst du?" */
  asksName: boolean;
  shouting: boolean;
  length: number;
  gibberish: boolean;
  /** "Ich bin Leon" → Leon. */
  ownName: string | null;
  /** The player used the caller's name. */
  usedCallerName: boolean;
}

const NAME_DE = /(?:^|[^a-zäöüß])(?:ich bin|mein name ist|ich hei(?:ss|ß)e|hier ist|hier spricht)\s+(?:der |die |bro )?([a-zäöüß]{2,15}(?:-[a-zäöüß]{2,15})?)(?![a-zäöüß])(\s+vo[nm]\b)?/i;
const NOT_NAMES_DE = new Set(["bros", "ihr", "ihre", "der", "die", "das", "von", "vom", "kundendienst", "ihnen", "sie", "hier", "ein", "eine", "es", "so", "nicht", "nur", "auch", "ja", "dein", "deine", "der", "beauftragter", "bernds"]);

/** Everything that differs between the languages. */
export interface Grammar {
  lex: Partial<Record<Intent, string[]>>;
  yes: RegExp;
  no: RegExp;
  /** Group 1: the name, group 2: "von …" / "from …". */
  name: RegExp;
  notNames: Set<string>;
  /** Phrases with "sofort"/"immediately" that describe instead of push. */
  describes: RegExp;
  percent: RegExp;
  stats: RegExp;
  question: RegExp;
  you: RegExp;
  asksName: RegExp;
  /** Titles that are no name ("Herr", "Prof"). */
  titles: string[];
}

const GRAMMAR: Record<Lang, Grammar> = {
  de: {
    lex: LEX_DE,
    yes: YES_DE,
    no: NO_DE,
    name: NAME_DE,
    notNames: NOT_NAMES_DE,
    describes: /\b(merkt?|sieht|sehe|erkennt?|spürt?|höre?|hört) (man |ich )?(sofort|schnell)/gi,
    percent: /\d+(?:[.,]\d+)?\s*(?:%|prozent)/gi,
    stats: /\b(?:studien?|statistik|messung|messwert)|prozent|quote/i,
    question:
      /^(wer|was|wie|wo|wann|warum|wieso|weshalb|welche|haben sie|können sie|mögen sie|sind sie|kennen sie|darf ich|(ich wollte |wollte |ich möchte )?(nur )?(mal )?fragen,? ob|hast du|bist du|kennst du|magst du)\b/i,
    you: /\b(sie|ihr|ihre|ihrer|ihren|ihrem|ihres|ihnen|du|dein|deine|deiner|deinem|deinen|dir|dich)\b/i,
    asksName: /\b(wer (sind sie|bist du)|wie (heissen|heißen) sie|wie (heisst|heißt) du|(ihr|dein) name)\b/i,
    titles: ["herr", "frau", "prof", "oma"],
  },
  en: EN,
};

/** "Ich bin Mia" → Mia. Lower case only counts with "von …" ("ich bin sam von bros"), because of "ich bin müde". */
function findOwnName(text: string, shouting: boolean, g: Grammar): string | null {
  const m = text.match(g.name);
  if (!m || g.notNames.has(m[1].toLowerCase())) return null;
  const capital = m[1][0] !== m[1][0].toLowerCase();
  if (!capital && !m[2]) return null;
  return shouting || !capital ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : m[1];
}

/** Reads a player message: what it does, which words it uses, its tone. */
export function read(said: string, persona: Persona, scheme: Scheme): Reading {
  // the name of the department says nothing ("Grosskunden-Notfälle" is no "Notfall", "Toasterheilkunde" no explanation)
  const text = scheme.dept ? said.replace(new RegExp(scheme.dept, "gi"), " ") : said;
  const lang = persona.lang ?? "de";
  const g = GRAMMAR[lang];
  const toks = tokens(text);
  // the game's own words are no slang ("Bro-Bucks", "Bros Inc.")
  const plainText = text.replace(/bro-?\s?bucks|bros\.? inc\.?/gi, " ").replace(/\bBro (?=[A-ZÄÖÜ][a-zäöüß])/g, " ");
  const plainToks = tokens(plainText);
  const hits: Partial<Record<Intent, string[]>> = {};
  const intents = new Set<Intent>();
  const add = (i: Intent, words: string[]) => {
    if (words.length) {
      intents.add(i);
      hits[i] = [...(hits[i] ?? []), ...words];
    }
  };
  // "man merkt sofort" describes, it doesn't push
  const calmText = text.replace(g.describes, " ");
  const lex = (i: Intent) => {
    const words = g.lex[i] ?? [];
    if (i === "pressure") return findHits(calmText, tokens(calmText), words, lang);
    if (i === "slang" || i === "flatter") return findHits(plainText, plainToks, words, lang);
    return findHits(text, toks, words, lang);
  };

  // negation turns some intents around
  for (const i of Object.keys(g.lex) as Intent[]) {
    const found = lex(i);
    const plain = found.filter((h) => !h.negated).map((h) => h.word);
    const negated = found.filter((h) => h.negated).map((h) => h.word);
    if (i === "pressure") {
      add("pressure", plain);
      add("calm", negated); // "keine Eile", "nicht dringend"
    } else if (i === "data") {
      add("data", plain);
      add("reassure", negated); // "ich frage Sie nicht nach Ihrem Passwort"
    } else if (i === "reassure") {
      add("reassure", plain);
      add("doubt", negated); // "nicht seriös"
    } else if (i === "rude" || i === "doubt") {
      add(i, plain); // "nicht dumm", "kein Betrug" are no insults/doubts
      if (i === "doubt") add("reassure", negated);
    } else if (i === "price") {
      add("price", found.map((h) => h.word));
      if (negated.some((w) => w === "teuer" || w === "expensive")) add("gift", ["nicht teuer"]);
    } else {
      add(i, plain);
    }
  }
  const pitch = findHits(text, toks, scheme.keywords, lang);
  add("pitch", pitch.map((h) => h.word));
  const likes = findHits(plainText, plainToks, persona.likes, lang).filter((h) => !h.negated).map((h) => h.word);
  // a liked word inside a scheme word ("toast" in "Toaster") is the scheme topic, not a hobby
  const taken = new Set([...(hits.joke ?? []), ...(hits.polite ?? []), ...(hits.flatter ?? []), ...(hits.slang ?? [])].map(normalize));
  add("like", likes.filter((l) => !taken.has(normalize(l)) && findWords(l, tokens(l), scheme.keywords, lang).length === 0 && !(hits.pitch ?? []).some((p) => normalize(p).includes(normalize(l)) || normalize(l).includes(normalize(p)))));
  add("dislike", findHits(plainText, plainToks, persona.dislikes, lang).filter((h) => !h.negated).map((h) => h.word));
  if (hits.close && hits.price) hits.price = hits.price.filter((w) => !hits.close!.some((c) => c.includes(w)));

  // "87 Prozent" is a statistic, never a price
  const number = findNumber(text.replace(g.percent, " "), lang);
  if (text.search(g.percent) >= 0 || g.stats.test(text)) add("numbers", ["studie"]);

  const trimmed = text.trim();
  if (g.yes.test(trimmed)) intents.add("yes");
  if (g.no.test(trimmed)) intents.add("no");
  const isQuestion = /\?\s*$/.test(trimmed) || g.question.test(trimmed);
  if (isQuestion) intents.add("question");
  const asksCaller = isQuestion && g.you.test(text) && !intents.has("data");
  const asksName = g.asksName.test(text);

  const letters = text.replace(/[^A-Za-zÄÖÜäöü]/g, "");
  const shouting = letters.length > 8 && letters.replace(/[^A-ZÄÖÜ]/g, "").length / letters.length > 0.6;
  const ownName = findOwnName(text, shouting, g);
  if (ownName) add("introduce", [ownName]);
  const callerNames = normalize(persona.name)
    .split(/[\s.]+/)
    .filter((n) => n.length >= 4 && !g.titles.includes(n));
  const usedCallerName = callerNames.some((n) => toks.includes(n));
  if (usedCallerName) intents.add("name");

  const vowels = (letters.match(/[aeiouäöüAEIOUÄÖÜ]/g) ?? []).length;
  const gibberish = letters.length < 2 || (letters.length > 6 && vowels / letters.length < 0.15);
  return { intents, hits, number, isQuestion, asksCaller, asksName, shouting, length: trimmed.length, gibberish, ownName, usedCallerName };
}
