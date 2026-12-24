/**
 * The workshop: the team puts its own scheme together from a thing, a problem and a cure.
 * A scheme built this way is only its id ("x-sofa-offended-apology"), so server and client can both make it.
 */
import type { Scheme } from "./content";
import type { Lang } from "./lang";

interface Part {
  id: string;
  emoji: string;
  /** Callers who like this part, and who don't. */
  fans: string[];
  foes: string[];
}
export interface Thing extends Part {
  de: { name: string; /** "Ihr" or "Ihre" */ your: string; my: string; many: string; words: string[] };
  en: { name: string; many: string; words: string[] };
}
export interface Trouble extends Part {
  /** The cure that is made for it. */
  cure: string;
  de: { is: string; words: string[]; pitch: [string, string] };
  en: { is: string; words: string[]; pitch: [string, string] };
}
export interface Cure extends Part {
  de: { name: string; dept: string; words: string[] };
  en: { name: string; dept: string; words: string[] };
}

export const THINGS: Thing[] = [
  { id: "kettle", emoji: "🫖", fans: ["lotte", "teekanne", "yeti", "blechbert"], foes: ["dezibel", "zisch"], de: { name: "Wasserkocher", your: "Ihr", my: "mein", many: "Wasserkocher", words: ["wasserkocher", "kocher"] }, en: { name: "kettle", many: "kettles", words: ["kettle", "kettles"] } },
  { id: "tub", emoji: "🛁", fans: ["zwirbel", "rentier", "kompass", "vesper"], foes: ["minka", "paragraf", "blechbert"], de: { name: "Badewanne", your: "Ihre", my: "meine", many: "Badewannen", words: ["badewanne", "wanne"] }, en: { name: "bathtub", many: "bathtubs", words: ["bathtub", "bathtubs"] } },
  { id: "umbrella", emoji: "☂️", fans: ["ottokar", "gustav", "paragraf", "vesper", "gerd"], foes: ["kiki", "blechbert", "konfetti"], de: { name: "Regenschirm", your: "Ihr", my: "mein", many: "Regenschirme", words: ["regenschirm", "schirm"] }, en: { name: "umbrella", many: "umbrellas", words: ["umbrella", "umbrellas"] } },
  { id: "sofa", emoji: "🛋️", fans: ["minka", "lotte", "rentier", "yeti", "buh", "konfetti"], foes: ["navina", "ronny", "kompass"], de: { name: "Sofa", your: "Ihr", my: "mein", many: "Sofas", words: ["sofa", "couch"] }, en: { name: "sofa", many: "sofas", words: ["sofa", "couch"] } },
  { id: "duck", emoji: "🦆", fans: ["wilma", "dezibel", "gustav", "kompass", "konfetti"], foes: ["minka", "balduin", "vesper", "gerd"], de: { name: "Gummiente", your: "Ihre", my: "meine", many: "Gummienten", words: ["gummiente", "ente"] }, en: { name: "rubber duck", many: "rubber ducks", words: ["rubber duck", "duck", "ducks"] } },
  { id: "remote", emoji: "📺", fans: ["kiki", "ronny"], foes: ["ottokar", "lotte", "murmel"], de: { name: "Fernbedienung", your: "Ihre", my: "meine", many: "Fernbedienungen", words: ["fernbedienung", "fernseher"] }, en: { name: "remote control", many: "remote controls", words: ["remote control", "remote"] } },
  { id: "lamp", emoji: "💡", fans: ["dezibel", "kiki", "zisch", "blechbert", "amor", "murmel"], foes: ["ottokar", "gustav", "vesper", "buh"], de: { name: "Stehlampe", your: "Ihre", my: "meine", many: "Stehlampen", words: ["stehlampe", "lampe"] }, en: { name: "floor lamp", many: "floor lamps", words: ["floor lamp", "lamp", "lamps"] } },
  { id: "mailbox", emoji: "📬", fans: ["navina", "ottokar", "paragraf", "balduin", "buh", "amor"], foes: ["wilma", "yeti"], de: { name: "Briefkasten", your: "Ihr", my: "mein", many: "Briefkästen", words: ["briefkasten", "briefkästen"] }, en: { name: "mailbox", many: "mailboxes", words: ["mailbox", "mailboxes"] } },
  { id: "washer", emoji: "🧺", fans: ["minka", "ronny", "wilma"], foes: ["zwirbel", "buh", "amor"], de: { name: "Waschmaschine", your: "Ihre", my: "meine", many: "Waschmaschinen", words: ["waschmaschine", "schleudergang"] }, en: { name: "washing machine", many: "washing machines", words: ["washing machine", "spin cycle"] } },
  { id: "palm", emoji: "🪴", fans: ["balduin", "zwirbel", "bluemchen", "kompass", "sphinx"], foes: ["rentier", "yeti"], de: { name: "Zimmerpalme", your: "Ihre", my: "meine", many: "Zimmerpalmen", words: ["zimmerpalme", "palme"] }, en: { name: "potted palm", many: "potted palms", words: ["potted palm", "palm", "palms"] } },
];

export const TROUBLES: Trouble[] = [
  {
    id: "offended", emoji: "😤", cure: "apology", fans: ["navina", "gustav", "zwirbel", "vesper", "amor"], foes: ["dezibel"],
    de: { is: "ist beleidigt", words: ["beleidigt", "schweigt", "schmollt"], pitch: ["{Ihr} {thing} ist beleidigt und schmollt seit Dienstag in der Ecke.", "Hören Sie das? Nichts? Genau: {Ihr} {thing} schweigt. Eindeutig beleidigt."] },
    en: { is: "is offended", words: ["offended", "sulking", "silent"], pitch: ["Your {thing} is offended and has been sulking in the corner since Tuesday.", "Can you hear that? Nothing? Exactly: your {thing} is silent. Clearly offended."] },
  },
  {
    id: "stage", emoji: "😰", cure: "coaching", fans: ["dezibel", "lotte", "zisch", "blechbert", "buh", "yeti"], foes: ["ronny"],
    de: { is: "hat Lampenfieber", words: ["lampenfieber", "zittert", "auftritt"], pitch: ["{Ihr} {thing} hat Lampenfieber und zittert, sobald jemand hinschaut.", "Vor jedem Auftritt wird {Ihr} {thing} ganz blass. Das ist Lampenfieber."] },
    en: { is: "has stage fright", words: ["stage fright", "trembling", "trembles", "performance"], pitch: ["Your {thing} has stage fright and trembles as soon as someone looks.", "Before every performance your {thing} turns pale. That's stage fright."] },
  },
  {
    id: "sleepless", emoji: "🥱", cure: "lullaby", fans: ["minka", "rentier", "lotte", "vesper", "amor"], foes: ["navina", "kiki", "dezibel", "kompass"],
    de: { is: "kann nicht schlafen", words: ["schlafen", "schlaf", "schlaflos", "wach"], pitch: ["{Ihr} {thing} kann nicht schlafen und zählt nachts Schafe.", "{Ihr} {thing} ist seit drei Nächten wach. Wir nennen das schlaflos."] },
    en: { is: "can't sleep", words: ["sleep", "sleepless", "awake"], pitch: ["Your {thing} can't sleep and counts sheep all night.", "Your {thing} has been awake for three nights. We call that sleepless."] },
  },
  {
    id: "lovesick", emoji: "💔", cure: "cuddle", fans: ["ottokar", "lotte", "wilma", "blechbert"], foes: ["paragraf", "kompass", "gerd"],
    de: { is: "hat Liebeskummer", words: ["liebeskummer", "verliebt", "seufzt"], pitch: ["{Ihr} {thing} hat Liebeskummer und seufzt den ganzen Tag.", "{Ihr} {thing} war verliebt, und jetzt ist es aus. Das ist Liebeskummer."] },
    en: { is: "is lovesick", words: ["lovesick", "in love", "sighing", "sighs"], pitch: ["Your {thing} is lovesick and sighs all day long.", "Your {thing} was in love, and now it's over. It is lovesick."] },
  },
  {
    id: "haunted", emoji: "👻", cure: "ghosts", fans: ["ottokar", "zwirbel", "gustav", "kiki", "buh", "vesper", "sphinx", "murmel"], foes: ["balduin", "zisch", "yeti"],
    de: { is: "wird von einem Geist bewohnt", words: ["geist", "geister", "spukt", "gespenst"], pitch: ["In {Ihr} {thing} wohnt ein Geist, und er zahlt keine Miete!", "Um Mitternacht spukt es: {Ihr} {thing} wird von einem Geist bewohnt."] },
    en: { is: "is haunted", words: ["haunted", "ghost", "ghosts", "spooky"], pitch: ["There's a ghost living in your {thing}, and it doesn't pay rent!", "At midnight it gets spooky: your {thing} is haunted."] },
  },
  {
    id: "bored", emoji: "😑", cure: "holiday", fans: ["kiki", "ronny", "wilma", "kompass", "gerd"], foes: ["lotte", "murmel"],
    de: { is: "langweilt sich zu Tode", words: ["langweilt", "gähnt", "abwechslung"], pitch: ["{Ihr} {thing} langweilt sich zu Tode und gähnt den ganzen Tag.", "Immer dasselbe Zimmer: {Ihr} {thing} braucht dringend Abwechslung."] },
    en: { is: "is bored to death", words: ["bored", "yawning", "yawns", "change"], pitch: ["Your {thing} is bored to death and yawns all day.", "Always the same room: your {thing} is bored and needs a change."] },
  },
  {
    id: "ticklish", emoji: "🤭", cure: "tickle", fans: ["wilma", "paragraf", "kompass", "konfetti"], foes: ["zwirbel", "blechbert", "vesper", "amor", "sphinx"],
    de: { is: "ist extrem kitzlig", words: ["kitzlig", "kitzelt", "kichert"], pitch: ["{Ihr} {thing} ist extrem kitzlig und kichert bei jeder Berührung.", "Haben Sie es kichern gehört? {Ihr} {thing} ist kitzlig, Stufe neun."] },
    en: { is: "is extremely ticklish", words: ["ticklish", "tickle", "giggles", "giggling"], pitch: ["Your {thing} is extremely ticklish and giggles at every touch.", "Did you hear it giggling? Your {thing} is ticklish, level nine."] },
  },
  {
    id: "famous", emoji: "🌟", cure: "autograph", fans: ["kiki", "dezibel", "ronny", "blechbert", "buh", "konfetti"], foes: ["ottokar", "gustav", "rentier", "yeti", "vesper"],
    de: { is: "will berühmt werden", words: ["berühmt", "ruhm", "star", "bühne"], pitch: ["{Ihr} {thing} will berühmt werden und übt schon Autogramme.", "{Ihr} {thing} hat das Zeug zum Star, es fehlt nur noch der Ruhm."] },
    en: { is: "wants to be famous", words: ["famous", "fame", "star"], pitch: ["Your {thing} wants to be famous and is already practising autographs.", "Your {thing} could be a star, the only thing missing is the fame."] },
  },
];

export const CURES: Cure[] = [
  { id: "apology", emoji: "💐", fans: ["navina", "ottokar", "gustav", "lotte", "buh", "yeti", "amor"], foes: ["ronny"], de: { name: "Entschuldigungs-Schulung", dept: "Streitschlichtung", words: ["schulung", "versöhnung"] }, en: { name: "Apology Course", dept: "Peace Talks", words: ["apology course", "course"] } },
  { id: "coaching", emoji: "🎤", fans: ["ronny", "kiki", "zisch", "buh", "blechbert", "gerd"], foes: ["gustav", "vesper"], de: { name: "Auftritts-Beratung", dept: "Bühnenreife", words: ["beratung", "auftritts"] }, en: { name: "Stage Coaching", dept: "Showtime", words: ["stage coaching", "coaching"] } },
  { id: "lullaby", emoji: "🌙", fans: ["lotte", "rentier", "yeti", "vesper", "amor", "murmel"], foes: ["navina", "dezibel", "kompass", "gerd"], de: { name: "Gutenacht-Flatrate", dept: "Traumdienst", words: ["gutenacht", "flatrate", "schlaflied"] }, en: { name: "Lullaby Subscription", dept: "Dream Service", words: ["lullaby", "subscription"] } },
  { id: "cuddle", emoji: "🧸", fans: ["minka", "rentier", "wilma", "yeti", "buh", "amor"], foes: ["paragraf", "balduin", "sphinx"], de: { name: "Kuschel-Therapie", dept: "Herzensangelegenheiten", words: ["kuschel", "therapie"] }, en: { name: "Cuddle Therapy", dept: "Matters of the Heart", words: ["cuddle", "therapy"] } },
  { id: "ghosts", emoji: "🚚", fans: ["zwirbel", "kompass", "vesper", "sphinx"], foes: ["rentier", "zisch", "buh"], de: { name: "Geister-Umsiedlung", dept: "Spuk und Poltern", words: ["umsiedlung", "umzug"] }, en: { name: "Ghost Relocation", dept: "Bumps in the Night", words: ["relocation"] } },
  { id: "holiday", emoji: "🏝️", fans: ["navina", "kiki", "dezibel", "kompass"], foes: ["minka", "paragraf", "yeti", "vesper", "amor"], de: { name: "Abenteuer-Reise", dept: "Freizeit für Geräte", words: ["reise", "abenteuer", "urlaub"] }, en: { name: "Adventure Holiday", dept: "Appliance Leisure", words: ["adventure", "holiday"] } },
  { id: "tickle", emoji: "📋", fans: ["paragraf", "balduin", "konfetti"], foes: ["kiki", "blechbert", "buh", "amor", "murmel"], de: { name: "Kitzel-Police", dept: "Kicher-Schäden", words: ["police", "kitzel"] }, en: { name: "Tickle Policy", dept: "Giggle Damages", words: ["policy"] } },
  { id: "autograph", emoji: "✍️", fans: ["kiki", "zwirbel", "blechbert", "konfetti"], foes: ["rentier", "yeti"], de: { name: "Autogramm-Stunde", dept: "Promi-Betreuung", words: ["autogramm", "autogramme"] }, en: { name: "Autograph Session", dept: "Celebrity Care", words: ["autograph", "autographs"] } },
];

const PREFIX = "x-";
export const customId = (thing: string, trouble: string, cure: string) => `${PREFIX}${thing}-${trouble}-${cure}`;

/** The three parts of a scheme from the workshop, or null for any other id. */
export function partsOf(id: string): { thing: Thing; trouble: Trouble; cure: Cure } | null {
  if (typeof id !== "string" || !id.startsWith(PREFIX)) return null; // it may come from anywhere
  const [t, p, c, more] = id.slice(PREFIX.length).split("-");
  const thing = THINGS.find((x) => x.id === t);
  const trouble = TROUBLES.find((x) => x.id === p);
  const cure = CURES.find((x) => x.id === c);
  return thing && trouble && cure && more === undefined ? { thing, trouble, cure } : null;
}
export const isCustom = (id: string) => partsOf(id) !== null;
/** The cure is made for this problem. */
export const isPerfect = (id: string) => {
  const p = partsOf(id);
  return !!p && p.trouble.cure === p.cure.id;
};

export const CUSTOM = { amount: 190, perfectAmount: 260, part: 6, perfect: 5, clumsy: -4 };

const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
const made = new Map<string, Scheme>();

export function customScheme(id: string, lang: Lang): Scheme | undefined {
  const known = made.get(`${lang}/${id}`);
  if (known) return known;
  const parts = partsOf(id);
  if (!parts) return undefined;
  const { thing, trouble, cure } = parts;
  const base = { id, emoji: `${thing.emoji}${trouble.emoji}`, amount: isPerfect(id) ? CUSTOM.perfectAmount : CUSTOM.amount };
  let scheme: Scheme;
  if (lang === "en") {
    const fill = (x: string) => x.replace("{thing}", thing.en.name);
    scheme = {
      ...base,
      lang,
      title: `Your ${thing.en.name} ${trouble.en.is}`,
      goal: `“${cure.en.name}”`,
      keywords: [...thing.en.words, ...trouble.en.words, ...cure.en.words],
      echo: `my ${thing.en.name} ${trouble.en.is}`,
      things: thing.en.many,
      dept: cure.en.dept,
      pitch: trouble.en.pitch.map(fill),
    };
  } else {
    // "in Ihrer Badewanne", "in Ihrem Sofa": the only sentence that needs another case
    const inYour = thing.de.your === "Ihre" ? "Ihrer" : "Ihrem";
    const fill = (x: string) => cap(x.replace("In {Ihr}", `In ${inYour}`).replace("{Ihr}", thing.de.your).replace("{thing}", thing.de.name));
    scheme = {
      ...base,
      title: `${thing.de.your} ${thing.de.name} ${trouble.de.is}`,
      goal: `«${cure.de.name}»`,
      keywords: [...thing.de.words, ...trouble.de.words, ...cure.de.words],
      echo: `${thing.de.my} ${thing.de.name} ${trouble.de.is}`,
      things: thing.de.many,
      dept: cure.de.dept,
      pitch: trouble.de.pitch.map(fill),
    };
  }
  if (made.size > 2000) made.clear();
  made.set(`${lang}/${id}`, scheme);
  return scheme;
}

/** How much a caller likes a scheme from the start (trust points). */
export function affinity(persona: { id: string; schemeAffinity: Record<string, number> }, schemeId: string): number {
  const parts = partsOf(schemeId);
  if (!parts) return persona.schemeAffinity[schemeId] ?? 0;
  let n = isPerfect(schemeId) ? CUSTOM.perfect : CUSTOM.clumsy;
  for (const p of [parts.thing, parts.trouble, parts.cure]) n += p.fans.includes(persona.id) ? CUSTOM.part : p.foes.includes(persona.id) ? -CUSTOM.part : 0;
  return n;
}

export function randomCustom(random: () => number): string {
  const pick = <T,>(xs: T[]) => xs[Math.floor(random() * xs.length) % xs.length];
  const trouble = pick(TROUBLES);
  return customId(pick(THINGS).id, trouble.id, random() < 0.6 ? trouble.cure : pick(CURES).id);
}
