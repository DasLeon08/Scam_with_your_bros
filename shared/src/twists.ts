/** Schemes with a side effect: they don't only sound different, they also play differently. */
import type { Lang } from "./lang";

export const TWIST = {
  /** stairs: no sentence costs more trust than this. echo: everything counts so many times. */
  stairs: 4,
  echo: 1.5,
  /** monday: seconds the call lasts longer. wifi: trust for every file from the caller's computer. */
  monday: 45,
  wifi: 8,
};
export type TwistId = "stairs" | "echo" | "monday" | "wifi";
export const TWISTS: Record<TwistId, { emoji: string; text: Record<Lang, string> }> = {
  stairs: { emoji: "⬆️", text: { de: `Es geht nur aufwärts: Kein Satz kostet mehr als ${TWIST.stairs} Vertrauen`, en: `It only goes up: no sentence costs more than ${TWIST.stairs} trust` } },
  echo: { emoji: "🔊", text: { de: "Alles zählt anderthalbfach, Gutes und Schlechtes", en: "Everything counts one and a half times, good and bad" } },
  monday: { emoji: "⏳", text: { de: `Undichte Zeit: Das Gespräch dauert ${TWIST.monday} Sekunden länger`, en: `Leaking time: the call lasts ${TWIST.monday} seconds longer` } },
  wifi: { emoji: "💻", text: { de: `Jede gehackte Datei bringt sofort +${TWIST.wifi} Vertrauen`, en: `Every hacked file brings +${TWIST.wifi} trust at once` } },
};
export const twistOf = (schemeId: unknown) => (typeof schemeId === "string" && Object.hasOwn(TWISTS, schemeId) ? TWISTS[schemeId as TwistId] : undefined);
/** Who likes these stories, and who doesn't. Everybody else is fine with them. */
export const TWIST_FANS: Record<TwistId, Record<string, number>> = {
  stairs: { zwirbel: 15, vesper: 15, ronny: 10, sphinx: 10, buh: 10, lotte: -10, gustav: 5, kiki: -5, navina: -10, krone: 10 },
  echo: { dezibel: 15, kompass: 10, buh: 15, blechbert: 10, yeti: -15, gustav: -10, murmel: 5, minka: -10, arie: 10 },
  monday: { rentier: 15, paragraf: 15, balduin: 10, gerd: 15, wilma: 10, amor: 5, konfetti: -15, ronny: -10, zisch: -5, navina: 10 },
  wifi: { kiki: 15, zisch: 5, blechbert: 15, dezibel: 5, ottokar: -20, lotte: -5, vesper: -10, yeti: 10, minka: 10, wlan: 15 },
};
