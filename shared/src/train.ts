/** The night train: tunnels that swallow words, and stations whose people all like the same thing. */
import type { Lang } from "./lang";

export const TRAIN = {
  /** One round in seconds: open track, tunnel, open track, station. */
  ride: 22,
  tunnel: 14,
  after: 8,
  stop: 12,
  /** So many words get through a tunnel in one piece; with the tunnel radio. And the bonus for keeping it short. */
  words: 5,
  wordsRadio: 9,
  short: 3,
  /** This share of the words gets lost otherwise. */
  lost: 0.45,
  /** What the people around the last station like: extra trust. */
  taste: 4,
  /** The dining car: trust for every caller at each stop. */
  dining: 5,
};
export const TRAIN_ROUND = TRAIN.ride + TRAIN.tunnel + TRAIN.after + TRAIN.stop;

type T = Record<Lang, string>;
export interface Station {
  id: string;
  /** The way of talking they like there (an intent of the brain). */
  likes: "joke" | "numbers" | "flatter" | "polite" | "empathy" | "gift" | "calm" | "pressure";
  emoji: string;
  name: T;
  taste: T;
  /** The announcement. */
  call: T;
  /** A sentence that goes down well there. */
  example: T;
}
const s = (id: string, likes: Station["likes"], emoji: string, name: [string, string], taste: [string, string], call: [string, string], example: [string, string]): Station => ({ id, likes, emoji, name: { de: name[0], en: name[1] }, taste: { de: taste[0], en: taste[1] }, call: { de: call[0], en: call[1] }, example: { de: example[0], en: example[1] } });

export const STATIONS: Station[] = [
  s("jokes", "joke", "🤡", ["Bad Witzbold", "Jokesbury"], ["Hier zünden Witze", "People here love jokes"], ["Nächster Halt: Bad Witzbold. Ausstieg in Fahrtrichtung lustig.", "Next stop: Jokesbury. Please leave the train on the funny side."], ["Haha, kennen Sie den Witz vom Toaster im Zug?", "Haha, do you know the joke about the toaster on the train?"]),
  s("numbers", "numbers", "🔢", ["Zahlenhausen an der Summe", "Numberton-on-Sum"], ["Hier zählen Zahlen", "Numbers count here"], ["Nächster Halt: Zahlenhausen an der Summe. Ankunft auf Gleis 7, abzüglich 2, macht 5.", "Next stop: Numberton-on-Sum. We arrive at platform 7, minus 2, makes 5."], ["Laut Studie sind 87 Prozent aller Fahrgäste zufrieden.", "According to a study, 87 percent of all passengers are happy."]),
  s("flattery", "flatter", "🪞", ["Schmeichelau", "Flatterby"], ["Hier wirken Komplimente", "Compliments work here"], ["Nächster Halt: Schmeichelau. Sie sehen heute übrigens bezaubernd aus.", "Next stop: Flatterby. You look charming today, by the way."], ["Sie sind wirklich klug, das merkt man sofort!", "You are really clever, one can tell at once!"]),
  s("manners", "polite", "🎩", ["Höflingen ob der Bitte", "Politeford"], ["Hier zählt Höflichkeit", "Manners matter here"], ["Nächster Halt: Höflingen ob der Bitte. Nach Ihnen. Nein, nach IHNEN.", "Next stop: Politeford. After you. No, after YOU."], ["Bitte entschuldigen Sie die späte Störung, vielen Dank!", "Please excuse the late call, thank you very much!"]),
  s("comfort", "empathy", "🫂", ["Trostbrücken", "Comfort Bridge"], ["Hier hilft Mitgefühl", "Sympathy helps here"], ["Nächster Halt: Trostbrücken. Taschentücher liegen unter Ihrem Sitz.", "Next stop: Comfort Bridge. You'll find tissues under your seat."], ["Ich verstehe Sie gut, das tut mir so leid.", "I understand you well, I'm so sorry."]),
  s("gifts", "gift", "🎁", ["Gratishofen", "Freebury"], ["Hier ziehen Geschenke", "Presents work here"], ["Nächster Halt: Gratishofen. Der Ausstieg ist kostenlos. Der Einstieg auch.", "Next stop: Freebury. Getting off is free. So is getting on."], ["Dazu gibt es gratis ein Geschenk!", "You get a free present on top!"]),
  s("calm", "calm", "🌙", ["Ruheborn", "Calm-on-Sea"], ["Hier mag man es gemütlich", "They like it slow here"], ["Nächster Halt: Ruheborn. *flüstert* Bitte leise aussteigen.", "Next stop: Calm-on-Sea. *whispers* Please get off quietly."], ["Lassen Sie sich ruhig Zeit, ganz in Ruhe.", "Take your time, nice and slowly."]),
  s("hurry", "pressure", "⏱️", ["Eilingen an der Hetz", "Hurryham"], ["Hier muss es schnell gehen", "Everything has to be fast here"], ["Nächster Halt: Eilingen. Wir halten nicht. Bitte springen Sie.", "Next stop: Hurryham. We're not stopping. Please jump."], ["Schnell, das Angebot gilt nur noch heute!", "Quick, this offer is only valid today!"]),
];
export const stationOf = (id: unknown): Station | undefined => STATIONS.find((x) => x.id === id);

export type TrainPart = "ride" | "tunnel" | "stop";
/** Where the train is, so many ms after the shift has begun: the part, how long it lasts, and how many stops there have been. */
export function trainAt(ms: number): { part: TrainPart; left: number; stops: number; share: number } {
  const round = Math.floor(ms / 1000 / TRAIN_ROUND);
  const at = ms / 1000 - round * TRAIN_ROUND;
  const marks: [TrainPart, number][] = [["ride", TRAIN.ride], ["tunnel", TRAIN.ride + TRAIN.tunnel], ["ride", TRAIN.ride + TRAIN.tunnel + TRAIN.after], ["stop", TRAIN_ROUND]];
  const [part, end] = marks.find(([, e]) => at < e)!;
  return { part, left: (end - at) * 1000, stops: round + (part === "stop" ? 1 : 0), share: at / TRAIN_ROUND };
}

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
/** What is left of a sentence after a tunnel. The first word always gets through, so that the caller knows somebody is there. */
export function swallow(text: string, random: () => number): string {
  const words = text.trim().split(/\s+/);
  const lost = new Set<number>();
  const n = Math.max(1, Math.round((words.length - 1) * TRAIN.lost));
  while (lost.size < n) lost.add(1 + Math.floor(random() * (words.length - 1)));
  return words.map((w, i) => (lost.has(i) ? "…" : w)).join(" ").replace(/…( …)+/g, "…");
}
