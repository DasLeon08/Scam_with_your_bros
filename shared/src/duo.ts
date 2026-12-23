/** Two Bros on one call: the kind colleague and the strict one. */
import type { Lang } from "./lang";

export type DuoRole = "kind" | "strict";
export const DUO_ROLES: Record<DuoRole, { emoji: string; name: Record<Lang, string>; hint: Record<Lang, string> }> = {
  kind: { emoji: "😇", name: { de: "nett", en: "kind" }, hint: { de: "Ruhe, Verständnis, Komplimente, Geschichten, Witze", en: "calm, understanding, compliments, stories, jokes" } },
  strict: { emoji: "😎", name: { de: "streng", en: "strict" }, hint: { de: "Zahlen, Fakten, Garantien, Tempo", en: "numbers, facts, guarantees, speed" } },
};
export const otherRole = (r: DuoRole): DuoRole => (r === "kind" ? "strict" : "kind");

export const DUO = {
  /** Trust for taking turns, and for sounding like your role. */
  turn: 3,
  role: 3,
  /** Naming another price than your colleague did. */
  clash: 8,
  /** Harmony: grows when both fit, up to this; every point makes the deal pay more. */
  harmony: 5,
  payEach: 0.06,
  /** Two people talk more, so the caller stays longer. */
  patience: 6,
  /** When the first one loses the line, the second one goes on after so many seconds. */
  takeOver: 4,
  /** Paul: seconds until he says something, how often it goes wrong, and what that costs. */
  paulSeconds: 3,
  paulFails: 0.2,
  paulLoss: 2,
};

/** Sentences for each role. {things} = what the scheme is about, {name} = the colleague. */
export const DUO_LINES: Record<Lang, Record<DuoRole, { sie: string[]; du: string[] }>> = {
  de: {
    kind: {
      sie: [
        "{name} meint es nicht böse. Lassen Sie sich ruhig Zeit, wir machen das ganz in Ruhe.",
        "Ich verstehe Sie gut. {name} ist manchmal etwas streng, aber sehr lieb.",
        "Keine Sorge, ich passe auf {name} auf. Sie haben das wunderbar gemacht!",
        "Früher war {name} auch mal nett, erinnern Sie sich? Ich leider nicht, haha!",
      ],
      du: [
        "{name} meint es nicht böse. Kein Stress, wir machen das ganz in Ruhe.",
        "Ich verstehe dich gut. {name} ist manchmal etwas streng, aber sehr lieb.",
        "Keine Sorge, ich passe auf {name} auf. Du bist super!",
        "Früher war {name} auch mal nett, haha! Lustige Geschichte, erzähl ich dir später.",
      ],
    },
    strict: {
      sie: [
        "{name} ist zu nett. Fakt ist: 87 Prozent aller {things} sind betroffen.",
        "Moment, hier spricht die Kontrolle: Das ist offiziell geprüft, garantiert.",
        "Unsere Messung zeigt exakt 99 Prozent. {name} hat das nur schöner gesagt.",
        "Genug geplaudert, {name}! Das Ergebnis der Studie ist eindeutig, mit Garantie.",
      ],
      du: [
        "{name} ist zu nett. Fakt ist: 87 Prozent aller {things} sind betroffen.",
        "Moment, hier spricht die Kontrolle: Das ist offiziell geprüft, garantiert.",
        "Unsere Messung zeigt exakt 99 Prozent. {name} hat das nur schöner gesagt.",
        "Genug geplaudert, {name}! Das Ergebnis der Studie ist eindeutig, mit Garantie.",
      ],
    },
  },
  en: {
    kind: {
      sie: [
        "{name} doesn't mean it like that. Take your time, there's no rush.",
        "I understand you well. {name} is a bit strict sometimes, but very kind.",
        "Don't worry, I'm keeping an eye on {name}. You're doing great!",
        "Back in the day {name} used to be nice, remember? I don't, haha!",
      ],
      du: [],
    },
    strict: {
      sie: [
        "{name} is too nice. The fact is: 87 percent of all {things} are affected.",
        "One moment, this is quality control: it's officially tested, guaranteed.",
        "Our measurements show exactly 99 percent. {name} just said it more nicely.",
        "Enough chatting, {name}! The study is quite clear, and that's guaranteed.",
      ],
      du: [],
    },
  },
};
export const duoLine = (lang: Lang, role: DuoRole, du: boolean, n: number) => {
  const lines = DUO_LINES[lang][role];
  const list = du && lines.du.length ? lines.du : lines.sie;
  return list[n % list.length];
};

/** Paul the intern joins in when you are alone. Sometimes he gets it wrong. */
export const PAUL_LINES: Record<Lang, Record<DuoRole | "oops", string[]>> = {
  de: {
    kind: ["Hallo! Ich bin der Paul. Ich finde Sie sehr nett!", "Kein Stress! Ich habe auch gerade keinen.", "Möchten Sie einen Keks? Ich halte ihn an den Hörer.", "Das haben Sie ganz toll gefragt!"],
    strict: ["Hier spricht Paul, streng. Laut Zettel sind es 87 Prozent!", "Das ist GEPRÜFT! Ich war dabei. Also im Nebenzimmer.", "Fakten! Ich habe hier sehr viele Fakten!", "So geht das nicht! … Habe ich das gut gesagt?"],
    oops: ["Äh… ich sollte jetzt etwas sagen. Was war das nochmal?", "Hallo Mama! … Oh. Falsche Leitung.", "Mein Kollege hat gesagt, ich soll hier nicht «Falle» sagen.", "*klirr* Das war die Tasse. Es ist nichts passiert. Fast nichts."],
  },
  en: {
    kind: ["Hello! I'm Paul. I think you're very nice!", "No stress! I don't have any right now either.", "Would you like a cookie? I'm holding it to the phone.", "That was a really good question!"],
    strict: ["This is Paul, being strict. My note says 87 percent!", "It's been TESTED! I was there. Well, in the next room.", "Facts! I have a lot of facts here!", "That's not how it works! … Did I say that right?"],
    oops: ["Er… I was supposed to say something. What was it again?", "Hi Mum! … Oh. Wrong line.", "My colleague told me not to say “trap”.", "*crash* That was the mug. Nothing happened. Almost nothing."],
  },
};
