/**
 * The red button. Once a week Bruno bets that the team can't leave it alone for a whole shift. The button begs, lures and
 * lies. Whoever presses it loses the bet, and finds out what it does (something else every time).
 */
import type { Lang } from "./lang";

export const BUTTON = {
  /** On the last day of every week. */
  weekday: 0,
  /** The stake: a share of the quota. */
  stake: 0.2,
  /** Says something new so many times per shift. */
  steps: 9,
};
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
/** From innocent to desperate. */
export const LURES: T[][] = [
  [t("NICHT DRÜCKEN.", "DO NOT PRESS."), t("Ich bin nur ein Knopf. Geh weiter.", "I'm just a button. Move along."), t("Hier gibt es nichts zu drücken.", "Nothing to press here.")],
  [t("Niemand schaut gerade.", "Nobody's looking right now."), t("Ich bin übrigens sehr weich.", "I'm very soft, by the way."), t("Nur mal anfassen?", "Just a little touch?"), t("Die anderen hätten längst gedrückt.", "The others would have pressed ages ago.")],
  [t("Vielleicht ist Kuchen drin.", "Maybe there's cake inside."), t("Wetten, du traust dich nicht?", "Bet you don't dare?"), t("Drück mich, dann höre ich auf.", "Press me and I'll stop."), t("Ich zähle bis drei. Zwei. Zweieinhalb.", "I'll count to three. Two. Two and a half.")],
  [t("Gudrun hat gesagt, du darfst.", "Gudrun said you may."), t("Ich habe heute Geburtstag.", "It's my birthday today."), t("Das hier ist ein ganz normaler «Weiter»-Knopf.", "This is a perfectly normal “Next” button."), t("Hinter mir ist Feierabend.", "Closing time is right behind me.")],
  [t("BITTE.", "PLEASE."), t("Ich bin gar nicht böse. Nur enttäuscht.", "I'm not angry. Just disappointed."), t("Gut, dann eben nicht. … Und jetzt?", "Fine, then don't. … And now?"), t("Ich drücke mich gleich selber.", "I'm about to press myself.")],
];
export type PrankId = "confetti" | "flip" | "ducks" | "credits" | "disco" | "tiny" | "curtain" | "bruno";
export const PRANKS: { id: PrankId; emoji: string; seconds: number; say: T }[] = [
  { id: "confetti", emoji: "🎊", seconds: 9, say: t("Es war Konfetti. Vierhundert Kilo Konfetti.", "It was confetti. Four hundred kilos of confetti.") },
  { id: "flip", emoji: "🙃", seconds: 7, say: t("Das Büro steht kopf. Bitte festhalten!", "The office is upside down. Please hold on!") },
  { id: "ducks", emoji: "🦆", seconds: 9, say: t("Jetzt sind die Enten frei. Alle.", "Now the ducks are loose. All of them.") },
  { id: "credits", emoji: "🎬", seconds: 9, say: t("Moment. Das war doch noch gar nicht das Ende!", "Wait. That wasn't the end at all!") },
  { id: "disco", emoji: "🪩", seconds: 10, say: t("Discolicht. Bruno tanzt. Man kann es nicht ungesehen machen.", "Disco lights. Bruno is dancing. It can't be unseen.") },
  { id: "tiny", emoji: "🔬", seconds: 7, say: t("Wer hat das Büro geschrumpft?", "Who shrank the office?") },
  { id: "curtain", emoji: "🎭", seconds: 6, say: t("Vorhang zu. Pause. Vorhang auf.", "Curtain down. Interval. Curtain up.") },
  { id: "bruno", emoji: "🥸", seconds: 6, say: t("HAHAHA! Ich WUSSTE es!", "HAHAHA! I KNEW it!") },
];
export const prankOf = (id: unknown) => PRANKS.find((p) => p.id === id);
/** The end that wasn't one. */
export const CREDITS: T[] = [
  t("ENDE", "THE END"), t("Regie: ein Knopf", "Directed by: a button"), t("Drehbuch: niemand, das merkt man", "Written by: nobody, and it shows"), t("Stunts: Praktikant Paul (unfreiwillig)", "Stunts: Paul the Intern (not on purpose)"),
  t("Catering: Kaffee von gestern", "Catering: yesterday's coffee"), t("Musik: die Warteschleife", "Music: the hold line"), t("Tierbetreuung: Gudrun", "Animal care: Gudrun"), t("Bei den Dreharbeiten kam kein Toaster zu Schaden.", "No toasters were harmed."), t("Nur einer.", "Just one."),
];
export interface ButtonView {
  stake: number;
  /** What it says right now. */
  line: T;
  /** How desperate it is (0 to 4). */
  tier: number;
  /** Too late. */
  pressed: { by: string; prank: PrankId } | null;
}
