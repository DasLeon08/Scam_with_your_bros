/**
 * What a Bro looks like. Everything travels in the old "hair" field as one short code, "curls:2:4:1" (cut, skin, hair colour, face),
 * so that every place that draws a Bro knows all of it. The old codes ("cap") still work.
 */
import type { Lang } from "./lang";

type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export const CUTS: { id: string; name: T }[] = [
  { id: "cap", name: t("Kappe", "Cap") }, { id: "bun", name: t("Dutt", "Bun") }, { id: "glasses", name: t("Scheitel mit Brille", "Parting with glasses") }, { id: "none", name: t("Glatze", "Bald") },
  { id: "curls", name: t("Locken", "Curls") }, { id: "long", name: t("Lange Haare", "Long hair") }, { id: "tail", name: t("Pferdeschwanz", "Ponytail") }, { id: "braids", name: t("Zöpfe", "Braids") },
  { id: "afro", name: t("Afro", "Afro") }, { id: "bowl", name: t("Topfschnitt", "Bowl cut") }, { id: "quiff", name: t("Tolle", "Quiff") }, { id: "spikes", name: t("Stacheln", "Spikes") },
  { id: "mohawk", name: t("Irokese", "Mohawk") }, { id: "scarf", name: t("Kopftuch", "Headscarf") },
];
export const SKINS = ["#ffd9b0", "#ffe9d6", "#f0c090", "#cf9560", "#9a6239", "#6b4226", "#a9e29b", "#9fd0ff"];
/** The first one is whatever suits the cut. */
export const TINTS = ["", "#1b1530", "#6b3b2a", "#e8b04a", "#d2562a", "#c9c5d2", "#ff5d8f", "#4aa8ff", "#5be3b0", "#9b7bff"];
export const FACES: { id: string; emoji: string; name: T }[] = [
  { id: "plain", emoji: "🙂", name: t("Einfach so", "Plain") }, { id: "specs", emoji: "👓", name: t("Brille", "Glasses") }, { id: "freckles", emoji: "🟤", name: t("Sommersprossen", "Freckles") }, { id: "beard", emoji: "🧔", name: t("Bart", "Beard") },
  { id: "stubble", emoji: "🪒", name: t("Dreitagebart", "Stubble") }, { id: "lashes", emoji: "👁️", name: t("Lange Wimpern", "Long lashes") }, { id: "plaster", emoji: "🩹", name: t("Pflaster", "Plaster") }, { id: "star", emoji: "⭐", name: t("Stern-Schminke", "Star make-up") },
];
export interface BroLook { cut: string; skin: number; tint: number; face: number }
const num = (x: string | undefined, max: number) => { const n = Number(x ?? 0); return Number.isInteger(n) && n >= 0 && n < max ? n : 0; };
export function parseLook(raw: unknown): BroLook | null {
  if (typeof raw !== "string" || raw.length > 24) return null;
  const [cut, skin, tint, face] = raw.split(":");
  return CUTS.some((x) => x.id === cut) ? { cut, skin: num(skin, SKINS.length), tint: num(tint, TINTS.length), face: num(face, FACES.length) } : null;
}
export const lookCode = (x: BroLook) => (x.skin || x.tint || x.face ? `${x.cut}:${x.skin}:${x.tint}:${x.face}` : x.cut);
/** A valid code, or nothing. */
export const cleanLook = (raw: unknown): string | null => { const x = parseLook(raw); return x && lookCode(x); };
export const randomLook = (random: () => number): string => {
  const n = (max: number) => Math.floor(random() * max);
  return lookCode({ cut: CUTS[n(CUTS.length)].id, skin: random() < 0.12 ? 6 + n(2) : n(6), tint: random() < 0.4 ? 0 : 1 + n(TINTS.length - 1), face: random() < 0.45 ? 0 : 1 + n(FACES.length - 1) });
};
