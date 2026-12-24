/**
 * The emergency service: a customer's appliance has gone mad. One Bro sees the appliance, the others only have the manual,
 * so they have to talk. Everything here is made up anew for every round, so nobody can learn the manual by heart.
 * The puzzles are built here (the server does it), the words are added in the browser in everybody's own language.
 */
import type { Lang } from "./lang";

type Random = () => number;
type Words = Record<Lang, string>;
const w = (de: string, en: string): Words => ({ de, en });

export type ModuleKind = "fuses" | "ghost" | "dials" | "lamp" | "lingo";
export const MODULES: ModuleKind[] = ["fuses", "ghost", "dials", "lamp", "lingo"];
export const MODULE_NAME: Record<ModuleKind, { emoji: string } & Words> = {
  fuses: { emoji: "🔌", ...w("Die Sicherungen", "The Fuses") },
  ghost: { emoji: "👻", ...w("Der Gerätegeist", "The Ghost in the Machine") },
  dials: { emoji: "🎛️", ...w("Die Regler", "The Dials") },
  lamp: { emoji: "💡", ...w("Die Blinklampe", "The Blinking Lamp") },
  lingo: { emoji: "💬", ...w("Gerätisch", "Machinese") },
};

export const REPAIR = {
  strikes: 3,
  /** A mistake costs this many seconds. */
  penalty: 15,
  brief: 7,
  result: 9,
  /** Seconds for an appliance: a start, and more for every module. Alone you see both sides, so there is less time. */
  base: 70,
  perModule: 50,
  solo: 0.6,
  /** How many modules the appliances of a game have. */
  modules: [2, 3, 3, 4],
  solved: 100,
  perStrike: 10,
  perHalf: 10,
};

export const APPLIANCES: { id: string; emoji: string; name: Words; trouble: Words }[] = [
  { id: "toaster", emoji: "🍞", name: w("Toaster Krümel 3000", "Crumb 3000 toaster"), trouble: w("spuckt Toast bis an die Decke", "is shooting toast at the ceiling") },
  { id: "washer", emoji: "🧺", name: w("Waschmaschine Schleuderlotte", "Spin Doctor washing machine"), trouble: w("ist auf dem Weg zur Haustür", "is on its way to the front door") },
  { id: "fridge", emoji: "🧊", name: w("Kühlschrank Eisbert", "Frostbert fridge"), trouble: w("singt nachts Opern", "sings opera at night") },
  { id: "vacuum", emoji: "🌀", name: w("Staubsauger Rüssel Turbo", "Trunk Turbo vacuum"), trouble: w("hat den Vorhang verschluckt und will mehr", "has swallowed the curtain and wants more") },
  { id: "coffee", emoji: "☕", name: w("Kaffeemaschine Bohnanza", "Beananza coffee machine"), trouble: w("macht nur noch Suppe", "only makes soup now") },
  { id: "hairdryer", emoji: "💨", name: w("Föhn Sturmfrisur", "Stormy Hair hairdryer"), trouble: w("föhnt seit gestern das Aquarium", "has been drying the aquarium since yesterday") },
  { id: "tv", emoji: "📺", name: w("Fernseher Glotzmeister", "Starey McScreen TV"), trouble: w("schaut zurück", "is watching back") },
  { id: "doorbell", emoji: "🔔", name: w("Klingel Bimmelbert", "Dingbert doorbell"), trouble: w("lacht jeden Besuch aus", "laughs at every visitor") },
];

/* ---------------- fuses: a seating plan ---------------- */

export type Colour = "red" | "blue" | "green" | "yellow" | "purple";
const COLOURS: Colour[] = ["red", "blue", "green", "yellow", "purple"];
export const COLOUR: Record<Colour, { hex: string } & Words> = {
  red: { hex: "#ff4d5e", ...w("Rot", "Red") },
  blue: { hex: "#4aa8ff", ...w("Blau", "Blue") },
  green: { hex: "#3fc46a", ...w("Grün", "Green") },
  yellow: { hex: "#ffc63b", ...w("Gelb", "Yellow") },
  purple: { hex: "#a77bff", ...w("Lila", "Purple") },
};
export type FuseRule = { k: "first" | "last"; a: Colour } | { k: "next" | "apart" | "before"; a: Colour; b: Colour };
export function fuseRuleHolds(r: FuseRule, order: readonly Colour[]): boolean {
  const at = (c: Colour) => order.indexOf(c);
  switch (r.k) {
    case "first": return at(r.a) === 0;
    case "last": return at(r.a) === order.length - 1;
    case "next": return Math.abs(at(r.a) - at(r.b)) === 1;
    case "apart": return Math.abs(at(r.a) - at(r.b)) > 1;
    case "before": return at(r.a) < at(r.b);
  }
}
export function fuseText(r: FuseRule, lang: Lang): string {
  const a = COLOUR[r.a][lang];
  const b = "b" in r ? COLOUR[r.b][lang] : "";
  switch (r.k) {
    case "first": return tr(lang, `${a} braucht frische Luft und sitzt ganz links.`, `${a} needs fresh air and sits on the far left.`);
    case "last": return tr(lang, `${a} ist schüchtern und sitzt ganz rechts.`, `${a} is shy and sits on the far right.`);
    case "next": return tr(lang, `${a} und ${b} sind verliebt: immer direkt nebeneinander.`, `${a} and ${b} are in love: always right next to each other.`);
    case "apart": return tr(lang, `${a} und ${b} haben Streit: nie nebeneinander.`, `${a} and ${b} had a row: never next to each other.`);
    case "before": return tr(lang, `${a} drängelt sich vor: irgendwo links von ${b}.`, `${a} jumps the queue: somewhere to the left of ${b}.`);
  }
}
const tr = (lang: Lang, de: string, en: string) => (lang === "de" ? de : en);

const shuffle = <T,>(random: Random, xs: readonly T[]): T[] => {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const pick = <T,>(random: Random, xs: readonly T[]): T => xs[Math.floor(random() * xs.length)];
export const permutations = <T,>(xs: readonly T[]): T[][] => (xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest])));

function makeFuses(random: Random) {
  const order = shuffle(random, COLOURS).slice(0, 4);
  const pairs = order.flatMap((a) => order.filter((b) => b !== a).map((b) => ({ a, b })));
  const true_ = shuffle<FuseRule>(random, [
    { k: "first" as const, a: order[0] },
    { k: "last" as const, a: order[3] },
    ...pairs.flatMap(({ a, b }) => (["next", "apart"] as const).filter(() => a < b).map((k) => ({ k, a, b }))),
    ...pairs.map(({ a, b }) => ({ k: "before" as const, a, b })),
  ].filter((r) => fuseRuleHolds(r, order)));
  let left = permutations(order);
  let rules: FuseRule[] = [];
  for (const r of true_) {
    const next = left.filter((o) => fuseRuleHolds(r, o));
    if (next.length < left.length) rules.push(r);
    left = next;
    if (left.length === 1) break;
  }
  // nothing superfluous
  for (const r of [...rules]) {
    const without = rules.filter((x) => x !== r);
    if (permutations(order).filter((o) => without.every((x) => fuseRuleHolds(x, o))).length === 1) rules = without;
  }
  let start = shuffle(random, order);
  while (start.join() === order.join()) start = shuffle(random, order);
  return { device: { kind: "fuses" as const, order: start }, page: { kind: "fuses" as const, rules: shuffle(random, rules) }, key: order.join() };
}

/* ---------------- ghost: a wanted list ---------------- */

export interface Look {
  body: "round" | "square" | "tall";
  eyes: 1 | 2 | 3;
  hat: "none" | "party" | "crown" | "pot";
  mouth: "smile" | "teeth" | "tongue";
}
const LOOKS = { body: ["round", "square", "tall"], eyes: [1, 2, 3], hat: ["none", "party", "crown", "pot"], mouth: ["smile", "teeth", "tongue"] } as const;
const LOOK_TEXT: { [K in keyof Look]: Record<string, Words> } = {
  body: { round: w("rund", "round"), square: w("eckig", "square"), tall: w("lang und dünn", "tall and thin") },
  eyes: { 1: w("ein Auge", "one eye"), 2: w("zwei Augen", "two eyes"), 3: w("drei Augen", "three eyes") },
  hat: { none: w("nichts auf dem Kopf", "nothing on its head"), party: w("Partyhut", "party hat"), crown: w("Krone", "crown"), pot: w("Kochtopf auf dem Kopf", "saucepan on its head") },
  mouth: { smile: w("lächelt", "smiling"), teeth: w("zeigt die Zähne", "showing its teeth"), tongue: w("streckt die Zunge raus", "sticking out its tongue") },
};
export const lookText = (l: Look, lang: Lang) => (["body", "eyes", "hat", "mouth"] as const).map((k) => LOOK_TEXT[k][String(l[k])][lang]).join(", ");
/** Names that are easy to mix up on the phone. */
export const GHOST_NAMES = [
  ["WUFFEL", "WAFFEL", "WUFFIL", "WIFFEL", "MUFFEL", "WUFFLE"],
  ["BLUBSI", "BLOBSI", "BLUPSI", "PLUBSI", "BLUBSO", "BLABSI"],
  ["KNORZ", "KNURZ", "KNARZ", "GNORZ", "KNORX", "KNORTZ"],
  ["SCHNUPF", "SCHNAPF", "SCHNUPS", "SCHUPF", "SCHNOPF", "SCHLUPF"],
  ["ZIPPEL", "ZAPPEL", "ZIPFEL", "SIPPEL", "ZUPPEL", "ZIPPLE"],
  ["GRUMSEL", "KRUMSEL", "GRAMSEL", "GRUNSEL", "GRUMMEL", "BRUMSEL"],
];
function makeGhost(random: Random) {
  const some = (): Look => ({ body: pick(random, LOOKS.body), eyes: pick(random, LOOKS.eyes), hat: pick(random, LOOKS.hat), mouth: pick(random, LOOKS.mouth) });
  const look = some();
  const list = [look];
  while (list.length < 6) {
    // relatives: one or two things are different
    const other: Look = { ...look };
    for (const k of shuffle(random, ["body", "eyes", "hat", "mouth"] as const).slice(0, 1 + Math.floor(random() * 2))) Object.assign(other, { [k]: some()[k] });
    if (!list.some((x) => JSON.stringify(x) === JSON.stringify(other))) list.push(other);
  }
  const names = shuffle(random, pick(random, GHOST_NAMES));
  const entries = list.map((l, i) => ({ look: l, name: names[i] }));
  return { device: { kind: "ghost" as const, look, names: shuffle(random, names) }, page: { kind: "ghost" as const, entries: shuffle(random, entries) }, key: names[0] };
}

/* ---------------- dials: what the plate says ---------------- */

export type DialId = "crumbs" | "foam" | "jazz" | "courage" | "glitter";
export const DIAL: Record<DialId, { emoji: string } & Words> = {
  crumbs: { emoji: "🥐", ...w("Krümel", "Crumbs") },
  foam: { emoji: "🫧", ...w("Schaum", "Foam") },
  jazz: { emoji: "🎷", ...w("Jazz", "Jazz") },
  courage: { emoji: "🦁", ...w("Mut", "Courage") },
  glitter: { emoji: "✨", ...w("Glitzer", "Glitter") },
};
export interface Plate {
  letter: string;
  number: number;
  year: number;
  owner: string;
}
export type DialRule = { dial: DialId } & ({ k: "year" } | { k: "name" } | { k: "tens" } | { k: "vowel" | "even"; yes: number; no: number } | { k: "like"; of: DialId; plus: number });
const letters = (name: string) => (name.match(/\p{L}/gu) ?? []).length;
export function dialValue(r: DialRule, plate: Plate, others: Partial<Record<DialId, number>>): number {
  switch (r.k) {
    case "year": return plate.year % 10;
    case "name": return Math.min(9, letters(plate.owner));
    case "tens": return Math.floor(plate.number / 10);
    case "vowel": return "AEIOU".includes(plate.letter) ? r.yes : r.no;
    case "even": return plate.number % 2 === 0 ? r.yes : r.no;
    case "like": return (others[r.of] ?? 0) + r.plus;
  }
}
export function dialText(r: DialRule, lang: Lang): string {
  switch (r.k) {
    case "year": return tr(lang, "Die letzte Ziffer vom Baujahr.", "The last digit of the year it was built.");
    case "name": return tr(lang, "So viele, wie der Name auf dem Schild Buchstaben hat.", "As many as there are letters in the name on the plate.");
    case "tens": return tr(lang, "Die erste Ziffer der Seriennummer.", "The first digit of the serial number.");
    case "vowel": return tr(lang, `Beginnt die Seriennummer mit A, E, I, O oder U: ${r.yes}. Sonst ${r.no}.`, `If the serial number starts with A, E, I, O or U: ${r.yes}. Otherwise ${r.no}.`);
    case "even": return tr(lang, `Endet die Seriennummer auf 0, 2, 4, 6 oder 8: ${r.yes}. Sonst ${r.no}.`, `If the serial number ends in 0, 2, 4, 6 or 8: ${r.yes}. Otherwise ${r.no}.`);
    case "like": {
      const other = DIAL[r.of][lang];
      const n = Math.abs(r.plus);
      return tr(lang, `${n} ${r.plus > 0 ? "mehr" : "weniger"} als ${other}.`, `${n} ${r.plus > 0 ? "more" : "less"} than ${other}.`);
    }
  }
}
function makeDials(random: Random, owner: string) {
  const plate: Plate = { letter: pick(random, [..."AEIOUBKMRTXZ"]), number: 10 + Math.floor(random() * 90), year: 1950 + Math.floor(random() * 75), owner };
  const ids = shuffle(random, Object.keys(DIAL) as DialId[]).slice(0, 3);
  const two = () => { const [yes, no] = shuffle(random, [1, 2, 3, 4, 5, 6, 7, 8, 9]); return { yes, no }; };
  const plain = shuffle(random, [{ k: "year" as const }, { k: "name" as const }, { k: "tens" as const }, { k: "vowel" as const, ...two() }, { k: "even" as const, ...two() }]);
  const values: Partial<Record<DialId, number>> = {};
  const rules: DialRule[] = ids.map((dial, i) => {
    let rule: DialRule = { dial, ...plain[i] };
    if (i === 2) {
      const of = pick(random, ids.slice(0, 2));
      const plus = pick(random, [-3, -2, -1, 1, 2, 3].filter((n) => values[of]! + n >= 0 && values[of]! + n <= 9));
      rule = { dial, k: "like", of, plus };
    }
    values[dial] = dialValue(rule, plate, values);
    return rule;
  });
  return { device: { kind: "dials" as const, ids: shuffle(random, ids), values: [0, 0, 0], plate }, page: { kind: "dials" as const, rules: shuffle(random, rules) }, key: JSON.stringify(values), solution: values };
}

/* ---------------- lamp: long and short ---------------- */

export const ANIMALS: { id: string; emoji: string; name: Words }[] = [
  { id: "duck", emoji: "🦆", name: w("Ente", "Duck") },
  { id: "frog", emoji: "🐸", name: w("Frosch", "Frog") },
  { id: "hen", emoji: "🐔", name: w("Huhn", "Chicken") },
  { id: "pig", emoji: "🐷", name: w("Schwein", "Pig") },
  { id: "cow", emoji: "🐮", name: w("Kuh", "Cow") },
  { id: "lion", emoji: "🦁", name: w("Löwe", "Lion") },
  { id: "snake", emoji: "🐍", name: w("Schlange", "Snake") },
  { id: "octopus", emoji: "🐙", name: w("Krake", "Octopus") },
];
/** Five blinks; none of them is another one that just started later. */
export const RHYTHMS = ["LLLLL", "LLLLS", "LLLSS", "LLSLS", "LLSSS", "LSLSS", "LSSSS", "SSSSS"];
function makeLamp(random: Random) {
  const rhythms = shuffle(random, RHYTHMS).slice(0, 6);
  const animals = shuffle(random, ANIMALS).slice(0, 6).map((a) => a.id);
  const turned = rhythms.map((r) => { const at = Math.floor(random() * 5); return r.slice(at) + r.slice(0, at); });
  const rows = turned.map((rhythm, i) => ({ rhythm, animal: animals[i] }));
  return { device: { kind: "lamp" as const, rhythm: turned[0], animals: shuffle(random, animals) }, page: { kind: "lamp" as const, rows: shuffle(random, rows) }, key: animals[0] };
}

/* ---------------- lingo: the appliance speaks ---------------- */

export type Meaning = { k: "colour"; c: Colour } | { k: "count"; n: number } | { k: "twist"; t: "double" | "less" | "right" };
export const BUTTONS: Colour[] = ["red", "blue", "green", "yellow"];
export const LINGO = ["blorp", "fnik", "zaa", "quonk", "mippel", "trrrt", "schnab", "wubbel", "gloing", "pfft", "krkrk", "nomnom", "ziwitt", "plonk", "hmpf", "brzzl", "tutut", "flapp", "gnaa", "ixi", "moff", "dönk", "blarp", "fnek", "quink", "wobbel", "glong", "plink", "brzl", "tatut"];
export function meaningText(m: Meaning, lang: Lang): string {
  if (m.k === "colour") return tr(lang, `der Knopf ${COLOUR[m.c].de}`, `the ${COLOUR[m.c].en.toLowerCase()} button`);
  if (m.k === "count") return tr(lang, `${m.n}× drücken`, `press ${m.n}×`);
  return { double: tr(lang, "doppelt so oft", "twice as often"), less: tr(lang, "einmal weniger", "once less"), right: tr(lang, "nein, der Knopf rechts davon (nach Gelb kommt wieder Rot)", "no, the button to the right of it (after yellow comes red again)") }[m.t];
}
function makeLingo(random: Random) {
  const words = shuffle(random, LINGO);
  const meanings: Meaning[] = [...BUTTONS.map((c) => ({ k: "colour" as const, c })), ...[1, 2, 3, 4].map((n) => ({ k: "count" as const, n })), ...(["double", "less", "right"] as const).map((t) => ({ k: "twist" as const, t }))];
  const entries = meanings.map((meaning, i) => ({ word: words[i], meaning }));
  const say = (f: (m: Meaning) => boolean) => pick(random, entries.filter((e) => f(e.meaning)));
  const twist = say((m) => m.k === "twist");
  const less = twist.meaning.k === "twist" && twist.meaning.t === "less";
  const count = say((m) => m.k === "count" && (!less || m.n > 1));
  const colour = say((m) => m.k === "colour");
  let c = (colour.meaning as { c: Colour }).c;
  let n = (count.meaning as { n: number }).n;
  const t = (twist.meaning as { t: string }).t;
  if (t === "double") n *= 2;
  if (t === "less") n -= 1;
  if (t === "right") c = BUTTONS[(BUTTONS.indexOf(c) + 1) % BUTTONS.length];
  return {
    device: { kind: "lingo" as const, words: shuffle(random, [colour.word, count.word, twist.word]), pressed: null as { c: Colour; n: number } | null },
    page: { kind: "lingo" as const, entries: [...entries].sort((a, b) => a.word.localeCompare(b.word)) },
    key: `${c}${n}`,
  };
}

/* ---------------- an appliance ---------------- */

export type DeviceModule = (ReturnType<typeof makeFuses> | ReturnType<typeof makeGhost> | ReturnType<typeof makeDials> | ReturnType<typeof makeLamp> | ReturnType<typeof makeLingo>)["device"];
export type ManualPage = (ReturnType<typeof makeFuses> | ReturnType<typeof makeGhost> | ReturnType<typeof makeDials> | ReturnType<typeof makeLamp> | ReturnType<typeof makeLingo>)["page"];
export interface Puzzle {
  kind: ModuleKind;
  device: DeviceModule;
  page: ManualPage;
  /** What the module has to say when it is right; only the server knows. */
  key: string;
}
export function makePuzzle(kind: ModuleKind, random: Random, owner: string): Puzzle {
  switch (kind) {
    case "fuses": return { kind, ...makeFuses(random) };
    case "ghost": return { kind, ...makeGhost(random) };
    case "dials": return { kind, ...makeDials(random, owner) };
    case "lamp": return { kind, ...makeLamp(random) };
    case "lingo": return { kind, ...makeLingo(random) };
  }
}

/** What the customer shouts: when it begins, after a mistake, when something works again, and at the end. */
export const CUSTOMER: Record<"start" | "strike" | "module" | "won" | "lost", { de: string[]; en: string[] }> = {
  start: {
    de: ["Hilfe! Es brummt! Und es brummt FALSCH!", "Schnell! Es hat gerade meinen Namen gesagt!", "Ich habe nur kurz draufgeschaut, ich schwöre!", "Es riecht nach Regenbogen. Ist das schlimm?"],
    en: ["Help! It's humming! And it's humming WRONG!", "Quick! It just said my name!", "I only looked at it for a second, I swear!", "It smells of rainbows. Is that bad?"],
  },
  strike: {
    de: ["AUTSCH! Jetzt raucht es! In Rosa!", "Nein! Jetzt pfeift es Weihnachtslieder!", "Es hat mich angeknurrt!", "Die Katze sitzt auf dem Schrank. Und der Schrank zittert!", "Das war der falsche Knopf, oder? ODER?"],
    en: ["OUCH! Now it's smoking! In pink!", "No! Now it's whistling carols!", "It growled at me!", "The cat is on top of the wardrobe. And the wardrobe is trembling!", "That was the wrong button, wasn't it? WASN'T IT?"],
  },
  module: {
    de: ["Oh! Ein Teil davon schnurrt wieder!", "Es hat sich bei mir entschuldigt!", "Das Lämpchen ist grün! GRÜN!", "Weiter so! Die Katze kommt langsam runter."],
    en: ["Oh! Part of it is purring again!", "It apologised to me!", "The little light is green! GREEN!", "Keep going! The cat is slowly coming down."],
  },
  won: {
    de: ["Es läuft wieder! Und es macht jetzt sogar Komplimente!", "Repariert! Ihr seid Helden mit Headset!", "Danke! Ich kaufe gleich noch eins. Zum Reden."],
    en: ["It works again! It even gives compliments now!", "Fixed! You are heroes with headsets!", "Thank you! I'll buy another one. For company."],
  },
  lost: {
    de: ["*RUMMS* … Es regnet Konfetti. Ich nehme an, das war's.", "*PUFF* … Jetzt ist es eine Blumenvase. Auch schön.", "Es ist ausgezogen. Mit meinem Koffer."],
    en: ["*BOOM* … It's raining confetti. I suppose that's it.", "*POOF* … Now it's a flower vase. That's nice, too.", "It has moved out. With my suitcase."],
  },
};
