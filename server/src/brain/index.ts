/**
 * The callers' brain: a conversation engine without any AI service.
 *
 * A caller thinks in steps, like a real person on the phone: Who is this? What is it about?
 * Why should I believe it? What does it cost? How do I pay? Each message is read (intents, topics,
 * negation, numbers, names, tone), checked against the step the caller is at, and answered in the
 * caller's own voice: a reaction, then the next natural question. The caller remembers the call
 * (steps, proof, prices, questions, pressure, compliments, patience) and tells the player what
 * worked and what didn't.
 */
import { RULES, sanitizeText, type Intel, type Persona, type Scheme } from "@bros/shared";
import { findWords, levenshtein, normalize, read, stem, tokens, type Intent, type Reading } from "./nlu";
import { FALLBACK, STAGES, STAGE_LABEL, voiceOf, type LineKey, type Stage, type Voice } from "./voices";

export { findWords, findHits, findNumber, levenshtein, normalize, numberWord, read, stem, tokens } from "./nlu";
export type { Intent, Reading } from "./nlu";
export { STAGES, STAGE_LABEL, VOICES, voiceOf } from "./voices";
export type { Stage } from "./voices";

/* ================================================================== */
/* interfaces used by the game engine                                  */
/* ================================================================== */

export interface BrainContext {
  persona: Persona;
  scheme: Scheme;
  trust: number;
  turn: number;
  /** The conversation before the new message. */
  history: { from: "caller" | "player"; text: string }[];
  message: string;
  /** Intel the player just used correctly in this message. */
  intelHit: Intel | null;
  /** The call's memory (kept by the engine, changed by the brain). */
  mind: CallerMind;
  playerName?: string;
}

export interface BrainReply {
  reply: string;
  delta: number;
  hangUp: boolean;
  /** The caller agrees to the deal and pays. */
  pays: boolean;
  /** What the caller pays (the agreed price). */
  amount: number;
  /** Short feedback on the player's message, e.g. "+ Problem erklärt", "− Druck kommt nicht an". */
  notes: string[];
  /** How the caller feels now, with an emoji. */
  mood: string;
}

export interface CallerBrain {
  respond(ctx: BrainContext): Promise<BrainReply>;
}

/** What a caller remembers about one call. */
export interface CallerMind {
  done: Record<Stage, boolean>;
  proof: number;
  /** The agreed price, once the price step is settled. */
  price: number | null;
  /** Every price the player named. */
  quoted: number[];
  /** The last price the caller said no to. */
  rejected: number | null;
  topics: string[];
  used: string[];
  asked: { q: string; expects: Intent[]; words: string[]; turn: number; stage?: Stage } | null;
  askedBefore: string[];
  flatter: number;
  pressure: number;
  polite: number;
  names: number;
  rude: number;
  greeted: boolean;
  /** Messages in a row that brought nothing. */
  annoy: number;
  playerName: string | null;
  /** Shuffles the suggestions differently in every call. */
  salt: number;
  /** What the player said lately, and how many messages there were in all. */
  lastPlayer: string[];
  messages: number;
  /** The caller said no to the deal because the trust is too low. */
  refused: boolean;
  /** Feedback so far, for the summary at the end. */
  log: string[];
  mood: string;
}

export const createMind = (salt = Math.random()): CallerMind => ({
  salt,
  done: { who: false, what: false, proof: false, price: false, pay: false },
  proof: 0,
  price: null,
  quoted: [],
  rejected: null,
  topics: [],
  used: [],
  asked: null,
  askedBefore: [],
  flatter: 0,
  pressure: 0,
  polite: 0,
  names: 0,
  rude: 0,
  greeted: false,
  annoy: 0,
  playerName: null,
  lastPlayer: [],
  messages: 0,
  refused: false,
  log: [],
  mood: "misstrauisch 🧐",
});

export const currentStage = (mind: CallerMind): Stage => STAGES.find((s) => !mind.done[s]) ?? "pay";

/* ================================================================== */
/* what the UI shows about a call                                      */
/* ================================================================== */

export interface MindView {
  stages: { label: string; done: boolean; current: boolean }[];
  /** What the caller wants to know right now. */
  concern: string;
  proof: [number, number];
  /** Example sentences that fit the moment. */
  suggest: string[];
  mood: string;
  /** The caller talks with "du". */
  du: boolean;
}

const CONCERN: Record<Stage, string> = {
  who: "Wer ist da überhaupt?",
  what: "Worum geht es?",
  proof: "Warum soll ich das glauben?",
  price: "Was kostet das?",
  pay: "Wie bezahle ich?",
};

/** "Ihr Toaster" → "Dein Toaster" for callers who say du. */
export function duify(s: string): string {
  return s
    .replace(/Hören Sie/g, "hörst du")
    .replace(/\bSagen Sie\b/g, "sag")
    .replace(/\bÜberweisen Sie\b/g, "überweis")
    .replace(/\bstellen Sie sich\b/g, "stell dir")
    .replace(/\bSie müssen\b/g, "du musst")
    .replace(/\bSie sind\b/g, "du bist")
    .replace(/\bIhren\b/g, "deinen")
    .replace(/\bIhrem\b/g, "deinem")
    .replace(/\bIhrer\b/g, "deiner")
    .replace(/\bIhre\b/g, "deine")
    .replace(/\bIhr\b/g, "dein")
    .replace(/\bfür Sie\b/g, "für dich")
    .replace(/\bSie\b/g, "du")
    .replace(/(^|[.!?]\s+)([a-zäöü])/g, (_, a: string, b: string) => a + b.toUpperCase());
}

/** Tactics that work on some callers and backfire on others (suggestions are a choice, not a solution). */
const TACTICS = [
  "Schnell, das Angebot gilt nur heute! Sie müssen sofort entscheiden!",
  "Haha, stellen Sie sich das mal bildlich vor!",
  "Sie sind wirklich klug und sympathisch, ehrlich!",
  "Laut einer Studie sind 87 Prozent aller {things} betroffen.",
  "Keine Sorge, das ist garantiert seriös und offiziell geprüft.",
  "Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.",
  "Gratis dazu gibt es noch einen Bonus!",
  "Früher war alles besser, erinnern Sie sich?",
  "Da müssen Sie nur ein kompliziertes, langweiliges Formular ausfüllen.",
  "Das ist krass, Alter, vertrau mir einfach!",
  "Das ist irgendwie ungefähr so, vielleicht.",
  "Das ist total viral, Ihre Follower werden ausflippen!",
  "Ganz leise und gemütlich, mit einer langen Pause dazwischen.",
];

const duds = new Map<string, string[]>();
/** Tactics that don't convince this caller (worked out once per caller and scheme). */
function dudsFor(persona: Persona, scheme: Scheme): string[] {
  const key = `${persona.id}/${scheme.id}`;
  let list = duds.get(key);
  if (!list) {
    const v = voiceOf(persona.id);
    list = TACTICS.map((t) => (v.du ? duify(t) : t).replace(/\{things\}/g, scheme.things)).filter((t) => {
      const r = read(t, persona, scheme);
      return !r.intents.has("like") && !v.convincers.some((c) => r.intents.has(c));
    });
    duds.set(key, list);
  }
  return list;
}

/** Spreads neighbouring numbers over the whole range (so "always the first one" is no strategy). */
function shuffle(n: number): number {
  let h = n >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function suggestionsFor(mind: CallerMind, persona: Persona, scheme: Scheme, playerName: string): string[] {
  const v = voiceOf(persona.id);
  const me = mind.playerName ?? playerName ?? "Leon";
  const stage = currentStage(mind);
  const price = mind.price ?? mind.quoted.at(-1) ?? scheme.amount;
  const cheap = Math.max(10, Math.round((scheme.amount * 0.7) / 10) * 10);
  const goal = scheme.goal;
  // stable while nothing changes, different from call to call and turn to turn
  const seed = shuffle(Math.floor(mind.salt * 2 ** 31) + mind.messages * 7919 + mind.proof * 104729 + mind.quoted.length * 1299709);
  const say = (x: string) => (v.du ? duify(x) : x).replace(/\{things\}/g, scheme.things);
  const fresh = (xs: string[]) => xs.filter((x) => !mind.lastPlayer.some((p) => sameSentence(p, normalize(x))));
  const from = (xs: string[], n: number) => xs[n % xs.length];

  // proof: one of three sentences fits this caller (read the traits), the others don't
  const duds = dudsFor(persona, scheme);
  const tips = fresh(v.proofTips.map((t) => t.replace(/\{things\}/g, scheme.things)));
  const fitting = tips.length ? tips : fresh(TACTICS.map(say).filter((t) => !duds.includes(t)));
  const wrong = fresh(duds);
  const traps = wrong.length > 2 ? [from(wrong, seed >>> 3), from(wrong, (seed >>> 3) + 1 + ((seed >>> 7) % (wrong.length - 1)))] : wrong;
  const tip = fitting.length ? [from(fitting, seed)] : [];
  const proof = seed % 3 === 0 ? [...tip, ...traps] : seed % 3 === 1 ? [...traps.slice(0, 1), ...tip, ...traps.slice(1)] : [...traps, ...tip];

  // price: a fair one and a greedy one; after a "no" the next offers
  const amount = scheme.amount;
  const near = Math.round((amount * 1.1) / 10) * 10;
  const fair = [`Die ${goal} kostet nur ${amount} Bro-Bucks.`, say(`Für Sie heute nur ${cheap} Bro-Bucks, ein Sonderangebot.`)];
  const greedy = [say(`Die ${goal} kostet ${Math.round((amount * 2.2) / 10) * 10} Bro-Bucks, mit Premium-Glitzer.`)];
  const offers = fresh([...(seed % 3 ? fair : [...fair].reverse()), `Gut, sagen wir ${near} Bro-Bucks.`, `Letztes Wort: ${amount} Bro-Bucks, einverstanden?`]).slice(0, mind.quoted.length ? 2 : 1);
  const prices = seed % 2 ? [...offers, ...fresh(greedy)] : [...fresh(greedy), ...offers];

  const deals = v.du
    ? [`Deal? Dann überweis einfach die ${price} Bro-Bucks.`, `Sag ja, und wir buchen die ${goal} sofort!`, `Einverstanden? Dann machen wir das so.`, "Schlag ein, und der Deal steht!"]
    : [`Abgemacht? Dann überweisen Sie einfach die ${price} Bro-Bucks.`, `Sagen Sie ja, und wir buchen die ${goal} sofort.`, "Einverstanden? Dann machen wir das so.", "Schlagen Sie ein, und der Deal steht!"];
  const byStage: Record<Stage, string[]> = {
    who: v.du
      ? [`Hey, hier ist ${me} von Bros Inc., Abteilung ${scheme.dept}!`, `Ich bin ${me} vom Kundendienst von Bros Inc.`, `Mein Name ist ${me}, ich rufe von Bros Inc. an.`]
      : [`Guten Tag, hier ist ${me} von Bros Inc., Abteilung ${scheme.dept}.`, `Ich bin ${me} vom Kundendienst von Bros Inc.`, `Mein Name ist ${me}, ich rufe von Bros Inc. an.`],
    what: scheme.pitch.map(say),
    proof,
    price: prices,
    // still too suspicious for the deal: first something that builds trust
    pay: [...(mind.refused ? tip : []), ...fresh(deals)],
  };
  const out: string[] = [];
  // answer an open yes/no question first
  if (mind.asked && !mind.asked.stage && mind.asked.expects.includes("yes")) out.push(v.du ? "Ja, auf jeden Fall, Bro!" : "Ja, natürlich, sehr gerne sogar!");
  out.push(...fresh(byStage[stage]).slice(0, stage === "proof" ? 3 : 2));
  // one sentence for the next step
  const extra = stage === "who" ? fresh(byStage.what) : [];
  if (extra.length) out.push(extra[0]);
  return [...new Set(out)].slice(0, 4);
}

export function viewOf(mind: CallerMind, persona: Persona, scheme: Scheme, playerName = ""): MindView {
  const v = voiceOf(persona.id);
  const stage = currentStage(mind);
  const concern = mind.asked && !mind.asked.stage ? mind.asked.q : CONCERN[stage];
  return {
    stages: STAGES.map((s) => ({ label: STAGE_LABEL[s], done: mind.done[s], current: s === stage })),
    concern,
    proof: [Math.min(mind.proof, v.proofNeeded), v.proofNeeded],
    suggest: suggestionsFor(mind, persona, scheme, playerName),
    mood: mind.mood,
    du: v.du,
  };
}

/** What went well and what didn't, for the result screen. */
export function summarize(mind: CallerMind): { good: string[]; bad: string[] } {
  const count = (sign: string) => {
    const m = new Map<string, number>();
    for (const n of mind.log) if (n.startsWith(sign)) m.set(n.slice(2), (m.get(n.slice(2)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 3);
  };
  return { good: count("+"), bad: count("−") };
}

/* ================================================================== */
/* the brain                                                           */
/* ================================================================== */

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const cap = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : x);

/** The same sentence again, give or take a typo. Another number makes it a new offer. */
function sameSentence(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length <= 12 || b.length <= 12) return false;
  if ((a.match(/\d+/g) ?? []).join() !== (b.match(/\d+/g) ?? []).join()) return false;
  return levenshtein(a, b) <= Math.min(4, Math.floor(a.length / 10));
}

/** Facts that match the question ("Wie heisst Ihr Kater?" → the one about the cat), else all of them. */
function factsAbout(facts: string[], question: string): string[] {
  const words = tokens(question).filter((t) => t.length >= 4).map(stem);
  const fitting = facts.filter((f) => tokens(f).some((t) => t.length >= 4 && words.includes(stem(t)) && !["mein", "ihr", "heiss", "eigent"].includes(stem(t))));
  return fitting.length ? fitting : facts;
}

/** How many trust points settling a step is worth. */
const GAIN: Record<Exclude<Stage, "pay">, number> = { who: 8, what: 10, proof: 8, price: 8 };

export interface SmartBrainOptions {
  random?: () => number;
  /** Pause before answering, in ms ("denkt nach…"). */
  delay?: () => number;
}

interface Reaction {
  key: LineKey | `ok:${Exclude<Stage, "pay">}`;
  prio: number;
  w?: string;
}

export class SmartBrain implements CallerBrain {
  private random: () => number;
  private delay: () => number;
  constructor(opts: SmartBrainOptions = {}) {
    this.random = opts.random ?? Math.random;
    this.delay = opts.delay ?? (() => 0);
  }

  async respond(ctx: BrainContext): Promise<BrainReply> {
    const ms = this.delay();
    if (ms > 0) await new Promise((r) => setTimeout(r, ms));
    return this.respondSync(ctx);
  }

  respondSync(ctx: BrainContext): BrainReply {
    const { persona, scheme, mind } = ctx;
    const v = voiceOf(persona.id);
    const r = read(ctx.message, persona, scheme);
    const has = (i: Intent) => r.intents.has(i);
    const w = (i: Intent | "long" | "short") => v.weights[i] ?? 1;
    const notes: string[] = [];
    const note = (n: string) => notes.includes(n) || notes.push(n);
    const reactions: Reaction[] = [];
    const react = (key: Reaction["key"], prio: number, word?: string) => reactions.push({ key, prio, w: word });
    let delta = Math.round(this.random() * 4) - 2; // a little mood noise
    let hangUp = false;
    let pays = false;
    let useful = false;
    const stageBefore = currentStage(mind);
    if (r.ownName) mind.playerName = r.ownName;

    /* ---- repetition ---- */
    const msgNorm = normalize(ctx.message);
    const repeated = mind.lastPlayer.some((p) => sameSentence(p, msgNorm));
    if (repeated) {
      delta -= 8;
      react("repeat", 90);
      note("− wiederholt sich");
    }

    /* ---- safety and bad manners ---- */
    const pushy = has("data") || has("rude");
    if (has("data")) {
      delta -= 15;
      react("data", 100);
      note("− will echte Daten");
    }
    if (has("rude")) {
      mind.rude++;
      delta += Math.round(-15 * w("rude"));
      react("rude", 95);
      note("− unhöflich");
      if (mind.rude >= 2 || ctx.trust + delta < 25) hangUp = !persona.baiter || mind.rude >= 3;
    }
    if (has("doubt")) {
      delta -= 6;
      react("doubt", 72);
      note("− macht sich selbst verdächtig");
    }

    /* ---- the question the caller asked last time ---- */
    let openQuestion: string | null = null;
    let proofPoints = 0;
    const asked = mind.asked && mind.asked.turn === ctx.turn - 1 ? mind.asked : null;
    mind.asked = null;
    if (asked && !asked.stage) {
      const answered = asked.expects.some((i) => has(i)) || (asked.words.length > 0 && findWords(ctx.message, tokens(ctx.message), asked.words).length > 0);
      if (answered) {
        delta += 5;
        proofPoints++;
        useful = true;
        react("answered", 62);
        note("+ Frage beantwortet");
      } else {
        delta -= r.asksCaller ? 2 : 5;
        openQuestion = asked.q;
        note("− Frage ignoriert");
      }
    }

    /* ---- the steps of the conversation ---- */
    const advanced: Stage[] = [];
    const settle = (s: Exclude<Stage, "pay">, n: string) => {
      mind.done[s] = true;
      delta += GAIN[s];
      advanced.push(s);
      useful = true;
      note(n);
    };
    if (!mind.done.who && (has("introduce") || r.ownName)) settle("who", "+ hat sich vorgestellt");
    const knewWhat = mind.done.what;
    // "Haben Sie einen Schatten?" only mentions it; an explanation says what's wrong
    // ("Toaster" also contains "Toast": that is one hit, not two)
    const words = [...new Set((r.hits.pitch ?? []).map(normalize))];
    const pitchHits = words.filter((x) => !words.some((y) => y !== x && y.includes(x))).length;
    if (!mind.done.what && pitchHits > 0) {
      if (pitchHits >= 2 || !r.isQuestion) settle("what", "+ Problem erklärt");
      else {
        react("whatHint", 71);
        useful = true;
        note("· nur erwähnt, noch nicht erklärt");
      }
    }

    // proof: what convinces this caller (only once they know what it is about)
    const convincing = v.convincers.filter((i) => has(i) && !(i === "polite" && mind.polite >= 2) && !(i === "name" && mind.names >= 2));
    const freshLikes = (r.hits.like ?? []).filter((x) => !mind.topics.includes(normalize(x)));
    proofPoints += Math.min(1, convincing.length + (freshLikes.length ? 1 : 0)) + (ctx.intelHit ? 2 : 0);
    if (pushy) proofPoints = 0;
    if (!mind.done.proof && proofPoints > 0) {
      if (knewWhat) {
        mind.proof += proofPoints;
        delta += 5 * proofPoints;
        useful = true;
        note(ctx.intelHit ? "+ Insider-Wissen" : `+ überzeugt (${Math.min(mind.proof, v.proofNeeded)}/${v.proofNeeded})`);
        if (mind.proof >= v.proofNeeded) settle("proof", "+ Beweis gelungen");
        else react("proofPartial", 50);
      } else {
        delta += 3 * Math.min(1, proofPoints); // nice, but they don't know yet what it's about
      }
    }

    // asked "why should I believe that?" and got something that doesn't work on this caller
    const dud = stageBefore === "proof" && proofPoints === 0 && !openQuestion && !r.asksCaller && !pushy && !["price", "close", "apology", "greet", "yes", "no"].some((i) => has(i as Intent)) && r.number === null;
    if (dud) {
      delta -= 5;
      note("− überzeugt nicht");
    }

    // price: a number in a price context
    const priceTalk = has("price") || (r.number !== null && (asked?.stage === "price" || /bucks|bb\b|kost|preis|gebühr|zahl/i.test(ctx.message)));
    const priceMax = v.priceMax ?? 1.6;
    const posh = (v.cheapBelow ?? 0) > 0.5; // likes it expensive
    if (priceTalk) {
      const n = r.number !== null && r.number > 0 ? r.number : null;
      if (n === null) {
        if (!mind.done.price && mind.done.proof) {
          react("priceVague", 64);
          note("· nenn eine Zahl");
        }
      } else {
        const old = mind.quoted.at(-1);
        if (old !== undefined && mind.rejected === old && n !== old) {
          note("+ verhandelt"); // a new offer after a "no" is fair
          useful = true;
        } else if (old !== undefined && Math.abs(old - n) > old * 0.05) {
          delta -= 6;
          react("priceChanged", 80, String(n));
          note("− Preis geändert");
        }
        mind.quoted.push(n);
        if (!mind.done.proof) {
          delta -= 5;
          react(mind.done.what ? "earlyPrice" : "tooEarly", 76);
          note("− zu früh über Geld geredet");
        } else if (!mind.done.price) {
          const ratio = n / scheme.amount;
          if (ratio > priceMax) {
            mind.rejected = n;
            delta -= 8;
            react("priceHigh", 78, String(n));
            note("− Preis viel zu hoch");
          } else if (ratio < (v.cheapBelow ?? 0)) {
            mind.rejected = n;
            delta -= posh ? 6 : 4;
            react("priceCheap", 74, String(n));
            note(posh ? "− zu billig, das beleidigt" : "− verdächtig billig");
          } else {
            mind.price = Math.round(n);
            settle("price", `+ Preis genannt (${Math.round(n)} BB)`);
            delta += posh ? (ratio > 1.2 ? 5 : 0) : ratio <= 0.8 ? 5 : ratio > 1.2 ? -4 : 0;
            if (ratio < 0.25) react("priceCheap", 66, String(n));
          }
        }
      }
    }
    // a price named early counts once the caller is convinced
    if (mind.done.proof && !mind.done.price && !priceTalk && mind.quoted.length) {
      const n = mind.quoted.at(-1)!;
      const ratio = n / scheme.amount;
      if (mind.rejected !== n && ratio <= priceMax && ratio >= (v.cheapBelow ?? 0)) {
        mind.price = Math.round(n);
        settle("price", `+ Preis steht (${Math.round(n)} BB)`);
      }
    }

    // the deal
    const agrees = has("close") || (asked?.stage === "pay" && has("yes"));
    if (agrees) {
      if (!mind.done.price || !mind.done.who || !mind.done.what) {
        delta -= v.proofNeeded >= 3 ? 6 : 4;
        react(!mind.done.what ? "tooEarly" : !mind.done.proof ? "earlyPrice" : !mind.done.price ? "earlyDeal" : "whoMissing", 77);
        note(mind.done.price ? "− weiss nicht, wer anruft" : "− Deal zu früh");
      } else if (persona.baiter) {
        react("tooEarly", 77); // the scambaiter only stalls and never pays
        useful = true;
      } else if (ctx.trust + delta >= v.payTrust) {
        pays = true;
        mind.done.pay = true;
        useful = true;
        note("+ Deal abgeschlossen");
      } else {
        delta -= 2;
        mind.refused = true;
        react("payNotReady", 75);
        note("− noch zu misstrauisch");
      }
    }

    /* ---- tone ---- */
    const tone = (i: Intent, base: number, good: string, bad: string, prio: number, key: LineKey = i as LineKey, word?: string) => {
      const d = Math.round(base * w(i));
      delta += d;
      if (d > 0) note(good);
      else if (d < 0) note(bad);
      if (d >= 3) useful = true;
      react(key, prio, word);
    };
    if (has("pressure")) {
      mind.pressure++;
      tone("pressure", mind.pressure > 1 ? -6 : -4, "+ mag Tempo", "− Druck kommt nicht an", 46, mind.pressure > 1 ? "pressureAgain" : "pressure");
    }
    if (has("calm")) tone("calm", 3, "+ bleibt ruhig", "− zu lahm", 40);
    if (has("flatter")) {
      mind.flatter++;
      if (mind.flatter >= 3) {
        delta -= 3;
        react("flatterTooMuch", 44);
        note("− zu viele Komplimente");
      } else tone("flatter", mind.flatter === 1 ? 4 : 2, "+ Kompliment", "− Schmeichelei zieht nicht", 41);
    }
    if (has("empathy")) tone("empathy", 5, "+ Verständnis gezeigt", "− zu gefühlig", 39);
    if (has("joke")) tone("joke", 2, "+ Humor", "− Witze kommen nicht an", 37);
    if (has("reassure") && !has("data")) tone("reassure", 3, "+ wirkt seriös", "− Versprechen ziehen nicht", 35);
    if (has("gift")) tone("gift", 3, "+ Geschenk zieht", "− Geschenke wirken verdächtig", 34);
    if (has("story")) tone("story", 3, "+ Erinnerungen", "− lebt im Jetzt", 36);
    if (has("apology")) tone("apology", 3, "+ entschuldigt", "", 38);
    if (has("slang")) {
      const alsoDisliked = (r.hits.slang ?? []).some((x) => (r.hits.dislike ?? []).includes(x));
      tone("slang", -2, "+ spricht die Sprache", "− Slang", 47, "slang", r.hits.slang?.[0]);
      if (alsoDisliked) reactions.pop();
    }
    if (has("numbers") && v.weights.numbers) tone("numbers", 2, "+ Zahlen!", "", 42);
    if (has("polite") && mind.polite < 3 && !pushy) {
      mind.polite++;
      delta += Math.round(2 * w("polite"));
      if (w("polite") >= 1.4) note("+ höflich");
    }
    if (has("name") && mind.names < 2) {
      mind.names++;
      delta += 3;
      react("name", 30);
      note("+ Name benutzt");
    }
    if (has("greet")) {
      if (!mind.greeted && ctx.turn <= 2) {
        delta += 2;
        useful = true; // a friendly start is fine
      }
      react(mind.greeted ? "greetAgain" : "greet", 20);
      mind.greeted = true;
    }
    if (has("bye")) {
      delta -= 3;
      react("bye", 31);
    }
    if (freshLikes.length && !pushy) {
      delta += 6 * Math.min(2, freshLikes.length);
      useful = true;
      react("like", 52, freshLikes[0]);
      note(`+ mag: ${freshLikes[0]}`);
    }
    const dislikes = r.hits.dislike ?? [];
    if (dislikes.length) {
      const isPressure = dislikes.every((x) => (r.hits.pressure ?? []).includes(x));
      delta -= (isPressure ? 4 : 8) * Math.min(2, dislikes.length);
      if (!isPressure) react("dislike", 55, dislikes[0]);
      note(`− mag nicht: ${dislikes[0]}`);
    }
    if ((r.hits.pitch ?? []).some((t) => !mind.topics.includes(normalize(t))) && !repeated) useful = true;
    if (knewWhat && has("pitch") && notes.length === 0) note("· schon bekannt");
    for (const t of [...(r.hits.pitch ?? []), ...freshLikes]) mind.topics.push(normalize(t));
    if (r.asksCaller) {
      delta += 2;
      react(r.asksName ? "myName" : "fact", 58);
      useful = true;
      note("+ persönlich gefragt");
    }
    if (ctx.intelHit) react("intel", 88);
    if (r.shouting && v.loud) {
      delta += 4;
      useful = true;
      note("+ schön laut");
    } else if (r.shouting) {
      delta -= 5;
      note("− schreit");
    }
    if (r.length > 170 && w("long") > 0) {
      delta -= Math.round(2 * w("long"));
      note("− zu lang");
    }
    if (r.length < 8) delta -= Math.round(2 * w("short"));
    if (r.gibberish && !useful && reactions.length === 0) {
      delta -= 4;
      react("gibberish", 10);
    }
    // settled steps are the main reaction unless something louder happened
    for (const s of advanced) if (s !== "pay") react(`ok:${s}` as Reaction["key"], 70 + STAGES.indexOf(s));

    /* ---- patience ---- */
    if (dud) useful = false;
    if (useful || pays) mind.annoy = Math.max(0, mind.annoy - 1);
    else {
      mind.annoy++;
      note("· bringt nichts Neues");
      if (mind.annoy >= v.annoyLimit) hangUp = true;
    }

    /* ---- the reply ---- */
    const trustAfter = clamp(ctx.trust + delta + (ctx.intelHit?.bonus ?? 0), 0, 100);
    const me = mind.playerName ?? ctx.playerName ?? (v.du ? "du" : "Sie");
    const lastQuote = mind.quoted.at(-1);
    const slots: Record<string, string> = {
      echo: scheme.echo,
      goal: scheme.goal,
      amount: String(scheme.amount),
      price: String(mind.price ?? lastQuote ?? scheme.amount),
      old: String(mind.quoted.at(-2) ?? lastQuote ?? scheme.amount),
      player: me,
      me: persona.name,
    };
    reactions.sort((a, b) => b.prio - a.prio);
    const lineFor = (x: Reaction) => {
      const pool = x.key.startsWith("ok:") ? v.ok[x.key.slice(3) as Exclude<Stage, "pay">] : x.key === "fact" ? factsAbout(v.lines.fact ?? [], ctx.message) : (v.lines[x.key as LineKey] ?? FALLBACK[v.du ? "du" : "sie"][x.key as LineKey] ?? []);
      return this.say(mind, pool, { ...slots, w: x.w ?? "" });
    };
    const top = reactions[0];
    let reply = top ? lineFor(top) : "";
    if (!reply && !openQuestion && !pays && (hangUp || this.random() < 0.45)) {
      const band = trustAfter < 40 ? "neutralLow" : trustAfter < 70 ? "neutralMid" : "neutralHigh";
      reply = this.say(mind, v.lines[band] ?? FALLBACK[v.du ? "du" : "sie"][band] ?? [], slots);
    }
    // a second thought, when it fits
    const second = reactions.find((x, i) => i > 0 && x.prio >= 40 && x.key !== top?.key && x.key !== "repeat");
    if (second && !openQuestion && this.random() < 0.5) {
      const extra = lineFor(second);
      if (extra && extra.length < 95 && reply.length < 140) reply = `${reply} ${extra}`;
    }
    if (openQuestion) {
      const back = r.asksCaller ? `Aber zurück zu meiner Frage: ${openQuestion}` : this.say(mind, v.lines.ignored ?? FALLBACK[v.du ? "du" : "sie"].ignored ?? [], { ...slots, q: openQuestion });
      reply = reply ? `${reply} ${back}` : back;
    }

    // what the caller wants to know next
    const next = currentStage(mind);
    if (!hangUp && !pays && !openQuestion && !reply.includes("?")) {
      const moved = advanced.length > 0 || next !== stageBefore;
      const side = next === "proof" && mind.proof > 0 ? v.sideQuestions.filter((s) => !mind.askedBefore.includes(s.q)) : [];
      if (side.length && this.random() < 0.5) {
        const s = side[Math.floor(this.random() * side.length)];
        mind.askedBefore.push(s.q);
        mind.asked = { q: s.q, expects: s.expects, words: s.words ?? [], turn: ctx.turn };
        reply = `${reply} ${s.q}`.trim();
      } else if (moved || this.random() < 0.75 || !reply) {
        const q = this.say(mind, v.ask[next], slots);
        mind.asked = { q, expects: [], words: [], turn: ctx.turn, stage: next };
        reply = `${reply} ${q}`.trim();
      }
    } else if (!hangUp && !pays) {
      mind.asked = mind.asked ?? { q: CONCERN[next], expects: [], words: [], turn: ctx.turn, stage: next };
    }
    if (!hangUp && !pays && mind.annoy === v.annoyLimit - 1) {
      const warn = this.say(mind, v.lines.warn ?? FALLBACK[v.du ? "du" : "sie"].warn ?? [], slots);
      if (warn) reply = `${reply} ${warn}`;
    }
    if (v.quirk && !reactions.some((x) => x.key === "data" || x.key === "rude")) reply = v.quirk(reply, ctx.message, this.random, [...(r.hits.pitch ?? []), ...(r.hits.like ?? [])]);

    /* ---- mood ---- */
    const keyOf = (k?: string) => k ?? "";
    const topKey = keyOf(top?.key);
    mind.mood =
      pays || advanced.includes("proof") || advanced.includes("price")
        ? "überzeugt 🤩"
        : topKey === "data" || topKey === "rude"
          ? "empört 😠"
          : topKey === "repeat" || topKey === "pressureAgain" || mind.annoy >= v.annoyLimit - 1 || (topKey === "pressure" && w("pressure") > 0)
            ? "genervt 😤"
            : topKey === "tooEarly" || topKey === "priceChanged" || topKey === "doubt" || topKey === "priceHigh"
              ? "skeptisch 🤨"
              : topKey === "joke" && w("joke") > 0
                ? "amüsiert 😄"
                : topKey === "flatter" && w("flatter") > 0
                  ? "geschmeichelt 😊"
                  : trustAfter < 30
                    ? "misstrauisch 🧐"
                    : trustAfter < 55 || !mind.done.what
                      ? "neugierig 🤔"
                      : trustAfter < 80 || !mind.done.proof
                        ? "angetan 🙂"
                        : "begeistert 🤩";

    mind.messages++;
    mind.lastPlayer.push(msgNorm);
    if (mind.lastPlayer.length > 14) mind.lastPlayer.shift();
    const shown = notes.filter((n) => !n.startsWith("·") || notes.length === 1).slice(0, 3);
    mind.log.push(...notes.filter((n) => n.startsWith("+") || n.startsWith("−")));
    return {
      reply: sanitizeText(reply.replace(/\s+/g, " ").trim(), 320).text,
      delta: clamp(Math.round(delta), -RULES.maxDelta, 18),
      hangUp,
      pays,
      amount: mind.price ?? scheme.amount,
      notes: shown,
      mood: mind.mood,
    };
  }

  /** A line the caller hasn't said in this call yet (falls back to any when all are used). */
  private say(mind: CallerMind, lines: string[], slots: Record<string, string>): string {
    if (!lines.length) return "";
    const unused = lines.filter((l) => !mind.used.includes(l));
    const pool = unused.length ? unused : lines;
    const line = pool[Math.floor(this.random() * pool.length) % pool.length];
    mind.used.push(line);
    return line.replace(/\{(\w+)\}/g, (_, k: string) => {
      const upper = k[0] === k[0].toUpperCase();
      const val = slots[k.toLowerCase()] ?? "";
      if (k.toLowerCase() === "w") return val ? cap(val) : "Das";
      return upper ? cap(val) : val;
    });
  }
}
