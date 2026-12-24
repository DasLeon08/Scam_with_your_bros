/** The snack machine: whatever a Bro has just eaten can be heard on the phone for a few sentences. */
import type { Lang } from "./lang";

export const SNACK = {
  price: 20,
  /** Sentences it lasts, and snacks per Bro and shift. */
  lasts: 4,
  perShift: 2,
};
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export type SnackId = "chili" | "twister" | "fizz" | "caramel" | "cookie" | "mint";
export interface Snack {
  id: SnackId;
  emoji: string;
  name: T;
  effect: T;
  /** Trust per sentence; seconds for the call at once; how much of a bad reaction is left. */
  trust: number;
  seconds: number;
  soft: number;
  note: T;
  /** What comes out of the receiver. */
  say: (text: string, random: () => number) => string;
}
const words = (text: string, f: (w: string, i: number) => string) => {
  let i = 0;
  return text.replace(/\p{L}+/gu, (w) => f(w, i++));
};
const vowels = /([aeiouäöüy])/i;
/** "Toaster Virus" → "Voaster Tirus": the beginnings of two longer words change places. */
function twist(text: string): string {
  const all = [...text.matchAll(/\p{L}+/gu)].filter((m) => m[0].length > 3 && !vowels.test(m[0][0]));
  const starts = all.map((m) => /^(sch|str|spr|ch|st|sp|sh|th|tr|br|bl|kl|kr|gr|gl|fr|fl|pr|pl|qu|.)/i.exec(m[0])![0]);
  let out = "";
  let at = 0;
  for (let i = 0; i + 1 < all.length; i += 2) {
    const swap = (own: string, other: string) => (own[0] === own[0].toUpperCase() ? other[0].toUpperCase() + other.slice(1).toLowerCase() : other.toLowerCase());
    for (const [k, o] of [[i, i + 1], [i + 1, i]] as const) {
      const m = all[k];
      out += text.slice(at, m.index) + swap(starts[k], starts[o]) + m[0].slice(starts[k].length);
      at = m.index! + m[0].length;
    }
  }
  return out + text.slice(at);
}
export const SNACKS: Snack[] = [
  { id: "chili", emoji: "🌶️", name: t("Chili-Chips", "Chilli Crisps"), effect: t("Du BRÜLLST. Das macht Eindruck: +5 pro Satz. Der Anruf wird aber 20 Sekunden kürzer.", "You YELL. It makes an impression: +5 per sentence. But the call gets 20 seconds shorter."), trust: 5, seconds: -20, soft: 1, note: t("Feuer im Mund", "a mouth on fire"), say: (x) => `${x.toUpperCase().replace(/[.!?…]*$/, "")}!!! 🔥` },
  { id: "twister", emoji: "🍬", name: t("Zungenbrecher-Bonbon", "Tongue Twister Sweet"), effect: t("Die Wörter vertauschen ihren Anfang. Anrufer finden das hinreissend: +4 pro Satz.", "The words swap their beginnings. Callers find it charming: +4 per sentence."), trust: 4, seconds: 0, soft: 1, note: t("Knoten in der Zunge", "a knot in the tongue"), say: (x) => twist(x) },
  { id: "fizz", emoji: "🫧", name: t("Brausepulver", "Sherbet"), effect: t("Es blubbert mitten im Satz. +3 pro Satz, und der Anruf dauert 10 Sekunden länger.", "It bubbles in the middle of the sentence. +3 per sentence, and the call lasts 10 seconds longer."), trust: 3, seconds: 10, soft: 1, note: t("es blubbert", "it's bubbling"), say: (x, random) => { const w = x.split(" "); w.splice(1 + Math.floor(random() * Math.max(1, w.length - 1)), 0, "*blubb*"); return `${w.join(" ")} *blubb*`; } },
  { id: "caramel", emoji: "🍯", name: t("Karamell-Klotz", "Caramel Brick"), effect: t("Duuu redest gaaanz laaangsam. Der Anruf dauert 45 Sekunden länger, +1 pro Satz.", "Yooou talk veeery slooowly. The call lasts 45 seconds longer, +1 per sentence."), trust: 1, seconds: 45, soft: 1, note: t("Zähne kleben", "teeth are stuck"), say: (x) => words(x, (w, i) => (i % 2 === 0 || w.length > 6 ? w.replace(vowels, "$1$1$1") : w)) },
  { id: "cookie", emoji: "🦜", name: t("Papageien-Keks", "Parrot Biscuit"), effect: t("Du wiederholst dich. Wiederholst dich. +3 pro Satz.", "You repeat yourself. Repeat yourself. +3 per sentence."), trust: 3, seconds: 0, soft: 1, note: t("Echo, Echo", "echo, echo"), say: (x) => { const end = x.replace(/[.!?…]+$/, "").split(" ").slice(-2).join(" "); return `${x} ${end[0]?.toUpperCase() ?? ""}${end.slice(1)}! Krah!`; } },
  { id: "mint", emoji: "🧊", name: t("Eiskalt-Kaugummi", "Ice-Cold Gum"), effect: t("Br-r-r! Du bleibst eiskalt: Was schlecht ankommt, kostet nur ein Drittel.", "Br-r-r! You stay ice-cold: whatever goes down badly costs only a third."), trust: 0, seconds: 0, soft: 1 / 3, note: t("eiskalt geblieben", "stayed ice-cold"), say: (x) => words(x, (w, i) => (i % 3 === 0 && w.length > 2 ? `${w[0]}-${w[0].toLowerCase()}-${w.slice(0)}` : w)) },
];
export const snackOf = (id: unknown) => SNACKS.find((x) => x.id === id);
