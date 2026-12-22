/** Little things for everybody: the soundboard, and the office that grows with the shop. */

export type HornId = "airhorn" | "applause" | "drums" | "duck" | "drama" | "violin";
export const HORNS: { id: HornId; emoji: string; de: string; en: string }[] = [
  { id: "airhorn", emoji: "📯", de: "Tröte", en: "Air horn" },
  { id: "applause", emoji: "👏", de: "Applaus", en: "Applause" },
  { id: "drums", emoji: "🥁", de: "Trommelwirbel", en: "Drum roll" },
  { id: "duck", emoji: "🦆", de: "Ente", en: "Duck" },
  { id: "drama", emoji: "😱", de: "Drama", en: "Drama" },
  { id: "violin", emoji: "🎻", de: "Traurige Geige", en: "Sad violin" },
];
/** Seconds between two sounds or pokes: of one player, and in the whole room. */
export const FUN = { player: 2, room: 0.5 };

/** These are in the office from the start; everything else comes from the shop. */
export const OFFICE_BASICS = ["pigeon", "printer"];
