/** Bruno's quiz after the shift: were you paying attention? Every question is about what has really happened today. */
import type { Lang } from "./lang";

export const QUIZ = {
  questions: 4,
  /** With fewer things to ask about there is no quiz. */
  least: 3,
  seconds: 15,
  reveal: 3.6,
  /** Per right answer and Bro, times the price factor of the team divided by its size. */
  prize: 25,
};
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
/** {c} a caller, {s} a sentence. */
export const QUESTIONS = {
  first: t("Wer hat heute als Erstes angerufen?", "Who was the first to call today?"),
  who: t("Wer hat mit {c} telefoniert?", "Who was on the phone with {c}?"),
  bought: t("Was habt ihr {c} heute verkauft?", "What did you sell to {c} today?"),
  paid: t("Wie viele Bro-Bucks hat {c} bezahlt?", "How many Bro-Bucks did {c} pay?"),
  hungup: t("Wer hat heute einfach aufgelegt?", "Who simply hung up today?"),
  said: t("Wer hat das gesagt: «{s}»", "Who said that: “{s}”"),
  heard: t("Zu wem wurde das gesagt: «{s}»", "Who was told that: “{s}”"),
  calls: t("Wie viele Gespräche habt ihr heute geführt?", "How many calls did you have today?"),
  event: t("Was ist heute im Büro passiert?", "What happened at the office today?"),
  motto: t("Welches Motto galt heute?", "What was today's motto?"),
  file: t("Was stand auf dem Computer von {c}?", "What was on {c}'s computer?"),
  words: t("Wie viele Wörter habt ihr heute ins Telefon geredet?", "How many words did you say on the phone today?"),
} satisfies Record<string, T>;
export type QuestionId = keyof typeof QUESTIONS;

export interface QuizView {
  /** Which question, of how many. */
  n: number;
  of: number;
  question: string;
  options: string[];
  endsAt: number;
  /** Who has answered. */
  done: string[];
  /** Only once it's over: the right one, and who picked what. */
  right: number;
  picks: Record<string, number>;
  scores: Record<string, number>;
  /** The end: what it has brought. */
  prize: number;
  over: boolean;
}
export const QUIZ_BRUNO: Record<Lang, { asks: string[]; right: string[]; wrong: string[]; end: [string, string, string] }> = {
  de: {
    asks: ["Augen auf, Bros! Wer hier schläft, hat verloren.", "Ich weiss die Antwort. Ich frage nur, ob IHR sie wisst.", "Keine Zettel! Ich sehe alles. Fast alles.", "Denkt nach. Nicht laut, das macht mich nervös."],
    right: ["RICHTIG! Ich bin fast stolz.", "Korrekt. Habt ihr etwa … aufgepasst?", "Stimmt! Das hätte ich auch gewusst. Glaube ich."],
    wrong: ["FALSCH! Wart ihr überhaupt da?", "Nein, nein und NEIN!", "Das war geraten. Und zwar schlecht."],
    end: ["Ihr wart heute hier, oder? Ich frage nur.", "Nicht schlecht. Morgen will ich ALLES richtig hören!", "Fehlerlos! Ihr hört ja besser zu als ich!"],
  },
  en: {
    asks: ["Eyes open, Bros! If you snooze, you lose.", "I know the answer. I'm just asking whether YOU do.", "No notes! I see everything. Almost everything.", "Think. Not aloud, it makes me nervous."],
    right: ["CORRECT! I'm almost proud.", "Right. Have you been … paying attention?", "That's it! I'd have known that, too. I think."],
    wrong: ["WRONG! Were you even there?", "No, no and NO!", "That was a guess. A bad one."],
    end: ["You were here today, weren't you? Just asking.", "Not bad. Tomorrow I want to hear EVERYTHING right!", "Flawless! You listen better than I do!"],
  },
};
