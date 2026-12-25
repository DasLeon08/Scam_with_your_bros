/**
 * The commercial: a star, a place, something that happens, a slogan. Everything has a flavour, and the more of the same, the
 * better the spot. On the next day everybody has seen it, and those who like that flavour are already half convinced.
 */
import type { Lang } from "./lang";
import type { Scenery } from "./postcards";

export const SPOT = {
  fromDay: 3,
  cost: 120,
  /** Trust at the start of a call: for those who like the flavour, and for everybody else. By how many parts match. */
  fans: [0, 3, 5, 8, 11],
  rest: [0, 3, 1, 2, 3],
};
export type Flavour = "loud" | "funny" | "weird" | "cosy" | "classy";
export type SpotSlot = "star" | "place" | "action" | "slogan";
export const SPOT_SLOTS: SpotSlot[] = ["star", "place", "action", "slogan"];
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export const FLAVOURS: Record<Flavour, { emoji: string; name: T; fans: string[] }> = {
  loud: { emoji: "📢", name: t("laut", "loud"), fans: ["dezibel", "ronny", "kompass", "zisch", "konfetti", "gerd"] },
  funny: { emoji: "🤡", name: t("lustig", "funny"), fans: ["kiki", "wilma", "ronny", "buh", "konfetti"] },
  weird: { emoji: "👽", name: t("seltsam", "weird"), fans: ["sphinx", "murmel", "navina", "balduin", "gerd"] },
  cosy: { emoji: "🧸", name: t("gemütlich", "cosy"), fans: ["lotte", "gustav", "yeti", "minka", "buh", "rentier", "amor"] },
  classy: { emoji: "🎩", name: t("vornehm", "classy"), fans: ["zwirbel", "vesper", "blechbert", "paragraf", "ottokar"] },
};
export interface SpotPart { id: string; slot: SpotSlot; flavour: Flavour; emoji: string; text: T; scene?: Scenery }
const part = (slot: SpotSlot, flavour: Flavour, id: string, emoji: string, de: string, en: string, scene?: Scenery): SpotPart => ({ id, slot, flavour, emoji, text: t(de, en), scene });
export const SPOT_PARTS: SpotPart[] = [
  part("star", "loud", "bruno", "👔", "Chef Bruno", "Boss Bruno"), part("star", "loud", "dezibel", "🎧", "DJ Dezibel", "DJ Decibel"),
  part("star", "funny", "paul", "🧑‍🎓", "Praktikant Paul", "Paul the Intern"), part("star", "funny", "wilma", "🐌", "Wilma Wirbelwind", "Wilma Whirlwind"),
  part("star", "weird", "gudrun", "🐦", "Taube Gudrun", "Gudrun the pigeon"), part("star", "weird", "murmel", "🔮", "Madame Murmel", "Madame Mumble"),
  part("star", "cosy", "kurt", "🌵", "Kaktus Kurt", "Curt the cactus"), part("star", "cosy", "lotte", "🍪", "Oma Lotte", "Granny Lottie"),
  part("star", "classy", "zwirbel", "🎩", "Graf Zwirbel", "Count Twirl"), part("star", "classy", "blechbert", "🤖", "Butler Blechbert", "Butler Tinbert"),

  part("place", "loud", "crossing", "🚦", "mitten auf der Kreuzung", "in the middle of the crossing", "city"), part("place", "loud", "fireworks", "🎆", "unter einem Feuerwerk", "under the fireworks", "night"),
  part("place", "funny", "gnomes", "🌻", "im Zwergengarten", "in the gnome garden", "garden"), part("place", "funny", "desert", "🏜️", "in der Wüste, mit Schal", "in the desert, with a scarf", "desert"),
  part("place", "weird", "zorp", "🪐", "auf Zorp 7", "on Zorp 7", "space"), part("place", "weird", "cave", "🦇", "in einer Höhle voller Faxgeräte", "in a cave full of fax machines", "cave"),
  part("place", "cosy", "cabin", "⛄", "in der verschneiten Hütte", "in a snowed-in cabin", "snow"), part("place", "cosy", "picnic", "🧺", "beim Picknick auf dem Hügel", "at a picnic on the hill", "hills"),
  part("place", "classy", "castle", "🏰", "im Schlosspark", "in the castle grounds", "castle"), part("place", "classy", "yacht", "🛥️", "auf einer viel zu grossen Jacht", "on a yacht that is much too big", "sea"),

  part("action", "loud", "shout", "📣", "brüllt in ein Megafon", "yells into a megaphone"), part("action", "loud", "wall", "🧱", "springt durch eine Wand", "jumps through a wall"),
  part("action", "funny", "slip", "🍌", "rutscht auf einer Banane aus", "slips on a banana"), part("action", "funny", "juggle", "🍞", "jongliert mit Toastern", "juggles toasters"),
  part("action", "weird", "float", "🎈", "schwebt rückwärts davon", "floats away backwards"), part("action", "weird", "double", "👯", "verdoppelt sich ohne Grund", "doubles for no reason"),
  part("action", "cosy", "cocoa", "☕", "trinkt sehr langsam Kakao", "drinks cocoa very slowly"), part("action", "cosy", "hug", "🤗", "umarmt einen Toaster", "hugs a toaster"),
  part("action", "classy", "bow", "🙇", "verbeugt sich in Zeitlupe", "takes a bow in slow motion"), part("action", "classy", "waltz", "☎️", "tanzt Walzer mit einem Telefon", "waltzes with a telephone"),

  part("slogan", "loud", "call", "📢", "ANRUFEN! JETZT! ODER SPÄTER! ABER ANRUFEN!", "CALL NOW! OR LATER! BUT CALL!"), part("slogan", "loud", "wake", "⏰", "WIR RUFEN ZURÜCK, BIS SIE WACH SIND!", "WE'LL CALL BACK UNTIL YOU'RE AWAKE!"),
  part("slogan", "funny", "percent", "🧮", "Jetzt mit 20 % mehr Prozent.", "Now with 20% more percent."), part("slogan", "funny", "noidea", "🤷", "Wir wissen auch nicht, wie das geht.", "We don't know how it works, either."),
  part("slogan", "weird", "knows", "👁️", "Ihr Toaster weiss es schon.", "Your toaster already knows."), part("slogan", "weird", "fridge", "🧊", "Fragen Sie Ihren Kühlschrank.", "Ask your fridge."),
  part("slogan", "cosy", "blanket", "🧣", "Wie eine Decke. Nur am Telefon.", "Like a blanket. Only on the phone."), part("slogan", "cosy", "first", "💛", "Wir legen nie zuerst auf.", "We never hang up first."),
  part("slogan", "classy", "tradition", "🏛️", "Tradition seit gestern.", "Tradition since yesterday."), part("slogan", "classy", "gloves", "🧤", "Mit weissen Handschuhen verbunden.", "Connected with white gloves."),
];
export const spotPart = (slot: SpotSlot, id: unknown) => SPOT_PARTS.find((x) => x.slot === slot && x.id === id);
/** A finished spot: one part for every slot. */
export type SpotCut = Record<SpotSlot, string>;
export function cleanCut(raw: unknown): SpotCut | null {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return SPOT_SLOTS.every((s) => spotPart(s, r[s])) ? { star: String(r.star), place: String(r.place), action: String(r.action), slogan: String(r.slogan) } : null;
}
export type SpotGrade = "cult" | "hit" | "nice" | "both" | "art";
export const SPOT_GRADES: Record<SpotGrade, { emoji: string; name: T; says: T }> = {
  cult: { emoji: "🏆", name: t("KULT!", "CULT!"), says: t("Alles aus einem Guss. Darüber redet morgen die ganze Stadt.", "All of a piece. The whole town will talk about it tomorrow.") },
  hit: { emoji: "🔥", name: t("Ein Hit!", "A hit!"), says: t("Drei Teile passen, das vierte macht neugierig.", "Three parts match, and the fourth makes them curious.") },
  nice: { emoji: "🙂", name: t("Ganz nett", "Quite nice"), says: t("Man schaltet nicht um. Das ist schon viel.", "Nobody changes the channel. That's something.") },
  both: { emoji: "⚖️", name: t("Für jeden etwas", "Something for everybody"), says: t("Zwei Geschmäcker in einem Spot: Zwei Gruppen fühlen sich gemeint.", "Two tastes in one spot: two groups feel addressed.") },
  art: { emoji: "🎨", name: t("Kunst!", "Art!"), says: t("Nichts passt zusammen. Niemand versteht es, alle nicken.", "Nothing goes together. Nobody understands it, everybody nods.") },
};
/** What it is worth, and who likes it. */
export function judgeSpot(cut: SpotCut): { grade: SpotGrade; flavours: Flavour[]; fans: string[]; bonus: number; rest: number } {
  const count = new Map<Flavour, number>();
  for (const s of SPOT_SLOTS) { const f = spotPart(s, cut[s])!.flavour; count.set(f, (count.get(f) ?? 0) + 1); }
  const most = Math.max(...count.values());
  const flavours = most === 1 ? [] : [...count].filter(([, n]) => n === most).map(([f]) => f);
  const grade: SpotGrade = most === 4 ? "cult" : most === 3 ? "hit" : most === 1 ? "art" : flavours.length === 2 ? "both" : "nice";
  return { grade, flavours, fans: [...new Set(flavours.flatMap((f) => FLAVOURS[f].fans))], bonus: SPOT.fans[most], rest: SPOT.rest[most] };
}
/** "Gudrun the pigeon juggles toasters on Zorp 7" */
export const spotPlot = (cut: SpotCut, lang: Lang) => (["star", "action", "place"] as const).map((s) => spotPart(s, cut[s])!.text[lang]).join(" ");
export const SEEN: Record<Lang, string[]> = {
  de: ["Ich kenne Sie aus dem Fernsehen! {plot}, ich habe es dreimal geschaut!", "Moment, SIE sind das? {plot}! Meine ganze Familie redet davon!", "Oh! Der Spot! {plot}. Endlich mal gutes Programm!"],
  en: ["I know you from television! {plot}, I've watched it three times!", "Wait, that's YOU? {plot}! My whole family talks about it!", "Oh! The commercial! {plot}. Finally something good on!"],
};
/** Every day one part of each flavour is in the prop room. */
export const spotOffer = (random: () => number): Record<SpotSlot, string[]> =>
  Object.fromEntries(SPOT_SLOTS.map((s) => [s, (Object.keys(FLAVOURS) as Flavour[]).map((f) => { const all = SPOT_PARTS.filter((x) => x.slot === s && x.flavour === f); return all[Math.floor(random() * all.length)].id; }).map((v) => ({ v, r: random() })).sort((a, b) => a.r - b.r).map((x) => x.v)])) as Record<SpotSlot, string[]>;
export interface SpotView { offer: Record<SpotSlot, string[]>; pick: SpotCut; /** Today's, once it is shot. */ shot: SpotCut | null }
