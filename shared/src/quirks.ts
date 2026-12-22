/** Role swap: what the player who is the caller secretly likes. The others have to find out. */
import type { Lang } from "./lang";

export interface Quirk {
  id: string;
  emoji: string;
  /** Short, for guessing: "Käse". */
  name: Record<Lang, string>;
  /** On the secret card. */
  card: Record<Lang, string>;
}

const quirk = (id: string, emoji: string, de: string, en: string, cardDe: string, cardEn: string): Quirk => ({ id, emoji, name: { de, en }, card: { de: cardDe, en: cardEn } });

export const QUIRKS: Quirk[] = [
  quirk("cheese", "🧀", "Käse", "Cheese", "Du liebst alles, was mit Käse zu tun hat.", "You love everything about cheese."),
  quirk("animals", "🦆", "Tiere", "Animals", "Sobald ein Tier vorkommt, schmilzt dein Herz.", "As soon as there's an animal, your heart melts."),
  quirk("family", "👵", "Familie", "Family", "Du wirst weich, wenn jemand von Oma oder Familie redet.", "You go soft when someone mentions grandma or family."),
  quirk("winning", "🏆", "Gewinnen", "Winning", "Du willst immer die Nummer eins sein.", "You always want to be number one."),
  quirk("ghosts", "👻", "Gruseliges", "Spooky things", "Du liebst alles, was ein bisschen gruselig ist.", "You love everything that is a little spooky."),
  quirk("rhymes", "🎶", "Reime", "Rhymes", "Wenn sich etwas reimt, glaubst du es sofort.", "If it rhymes, you believe it."),
  quirk("flattery", "💐", "Komplimente", "Compliments", "Für ein Kompliment tust du fast alles.", "You'd do almost anything for a compliment."),
  quirk("numbers", "🔢", "Zahlen", "Numbers", "Je mehr Zahlen, desto besser.", "The more numbers, the better."),
  quirk("space", "🚀", "Weltraum", "Space", "Du träumst heimlich vom Weltraum.", "You secretly dream of outer space."),
  quirk("sleep", "😴", "Schlafen", "Sleeping", "Du bist müde und willst nur ins Bett.", "You're tired and just want to go to bed."),
  quirk("cake", "🍰", "Süsses", "Sweets", "Kuchen, Kekse, Schokolade: Damit kriegt man dich.", "Cake, cookies, chocolate: that's how to get you."),
  quirk("secrets", "🤫", "Geheimnisse", "Secrets", "Du liebst Geheimnisse und Verschwörungen.", "You love secrets and conspiracies."),
  quirk("short", "⚡", "Kurze Sätze", "Short sentences", "Alles über fünf Wörter langweilt dich.", "Anything longer than five words bores you."),
  quirk("drama", "🎭", "Drama", "Drama", "Je dramatischer, desto besser. Ohne Tränen glaubst du nichts.", "The more dramatic, the better. No tears, no trust."),
  quirk("free", "🎁", "Gratis-Sachen", "Free stuff", "Hauptsache gratis. Egal was.", "As long as it's free. No matter what."),
  quirk("polite", "🎩", "Höflichkeit", "Politeness", "Ohne «bitte» und «danke» geht bei dir gar nichts.", "Without “please” and “thank you”, nothing works on you."),
];

export const quirkById = (id: string) => QUIRKS.find((q) => q.id === id);

export const SWAP = {
  minPlayers: 3,
  /** Questions per round; fewer for big teams, so the game doesn't drag on. */
  questions: 3,
  questionsBig: 2,
  bigTeam: 6,
  seconds: { card: 25, write: 50, judge: 45, reveal: 8, guess: 25, score: 9 },
  /** Points for the caller's favourite, the runner-up and the worst sentence. */
  gold: 3,
  silver: 1,
  bad: -1,
  /** Found out the secret: for the guesser, and for the caller per right guess. */
  guess: 2,
  acted: 1,
  options: 4,
  maxLines: 8,
};
