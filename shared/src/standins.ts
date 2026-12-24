/**
 * Bruno is at the dentist's, and somebody else is the boss for a day. Everybody who steps in has a rule of their own, and
 * whatever Bruno would have yelled comes out in their way of speaking.
 */
import type { Lang } from "./lang";

type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export type StandinId = "granny" | "robot" | "yoga" | "paul";
export interface Standin {
  id: StandinId;
  emoji: string;
  name: T;
  /** Where Bruno is. */
  away: T;
  hello: T;
  rule: T;
  /** Trust at the start, pay, patience on hold, seconds per call, and the quota. */
  trust: number;
  pay: number;
  wait: number;
  seconds: number;
  quota: number;
  /** What they add to everything. */
  ends: Record<Lang, string[]>;
}
export const STANDINS: Standin[] = [
  {
    id: "granny", emoji: "👵", name: t("Oma Brüllmann", "Granny Bellow"), away: t("Bruno ist beim Zahnarzt. Seine Mutter passt auf euch auf.", "Bruno is at the dentist's. His mother is looking after you."),
    hello: t("So, Kinder. Heute wird erst gegessen und dann telefoniert.", "Right, children. Today we eat first, and then we make calls."),
    rule: t("Es gibt Kekse: Anrufer starten mit +5 Vertrauen. Dafür wird langsam gezahlt, Deals bringen 6 % weniger.", "There are biscuits: callers start with +5 trust. But they take their time paying, deals bring 6% less."),
    trust: 5, pay: 0.94, wait: 1, seconds: 0, quota: 1,
    ends: { de: ["Und zieht euch etwas Warmes an.", "Möchte jemand einen Keks?", "Ihr seht dünn aus, Schätzchen.", "Der Bruno war auch einmal so klein wie ihr."], en: ["And put something warm on.", "Would anybody like a biscuit?", "You look thin, my dears.", "Bruno used to be as small as you once."] },
  },
  {
    id: "robot", emoji: "🤖", name: t("Chef 3000", "Boss 3000"), away: t("Bruno wird gerade geölt. Nein, umgekehrt. Heute leitet Chef 3000.", "Bruno is being oiled. No, the other way round. Boss 3000 is in charge today."),
    hello: t("Guten Tag, Arbeitseinheiten. Ich habe Gefühle geladen. Fehler. Ich habe keine Gefühle.", "Good day, work units. I have loaded feelings. Error. I have no feelings."),
    rule: t("Effizienz: Deals zahlen 15 % mehr. Gespräche dauern dafür 25 Sekunden weniger.", "Efficiency: deals pay 15% more. But calls last 25 seconds less."),
    trust: 0, pay: 1.15, wait: 1, seconds: -25, quota: 1,
    ends: { de: ["Ende der Durchsage.", "Lob wird berechnet … Lob nicht gefunden.", "Bitte lächeln Sie zu 74 Prozent.", "Akku bei 12 Prozent."], en: ["End of announcement.", "Calculating praise … praise not found.", "Please smile at 74 percent.", "Battery at 12 percent."] },
  },
  {
    id: "yoga", emoji: "🧘", name: t("Serena Säusel", "Serena Softly"), away: t("Bruno muss einmal durchatmen. Yogalehrerin Serena Säusel übernimmt.", "Bruno needs to take a deep breath. Yoga teacher Serena Softly takes over."),
    hello: t("Schliesst die Augen. Hört das Telefon. Es klingelt nicht. Es singt.", "Close your eyes. Hear the phone. It isn't ringing. It's singing."),
    rule: t("Keine Hektik: Gespräche dauern 40 Sekunden länger, und am Telefon wartet man 40 % geduldiger. Die Quote ist aber 10 % höher.", "No rush: calls last 40 seconds longer, and people wait 40% more patiently. But the quota is 10% higher."),
    trust: 0, pay: 1, wait: 1.4, seconds: 40, quota: 1.1,
    ends: { de: ["Und ausatmen.", "Spürt den Hörer.", "Werdet eins mit der Quote.", "Lasst den Toaster los."], en: ["And breathe out.", "Feel the receiver.", "Become one with the quota.", "Let go of the toaster."] },
  },
  {
    id: "paul", emoji: "🧑‍🎓", name: t("Paul (Aushilfe)", "Paul (standing in)"), away: t("Bruno hat verschlafen. Und Paul hat den Schlüssel.", "Bruno has overslept. And Paul has the key."),
    hello: t("Also, ähm. Ich bin heute euer Chef? Bitte sagt niemandem etwas.", "So, um. I'm your boss today? Please don't tell anybody."),
    rule: t("Paul traut sich nicht, viel zu verlangen: Die Quote ist 20 % kleiner. Die Anrufer nehmen euch aber nicht ganz ernst, −3 Vertrauen.", "Paul doesn't dare to ask for much: the quota is 20% smaller. But callers don't take you quite seriously, −3 trust."),
    trust: -3, pay: 1, wait: 1, seconds: 0, quota: 0.8,
    ends: { de: ["Sagt man das so als Chef?", "Darf ich das überhaupt?", "Ich hole dann mal Kaffee. Für euch, meine ich.", "Bitte seid nicht böse."], en: ["Is that how bosses say it?", "Am I even allowed to do that?", "I'll get some coffee, then. For you, I mean.", "Please don't be cross."] },
  },
];
export const standinOf = (id: unknown) => STANDINS.find((x) => x.id === id);

/** In the first week on the fourth day, later on twice a week. */
export const standinDay = (day: number) => (day <= 5 ? day === 4 : (day - 1) % 5 === 1 || (day - 1) % 5 === 3);

/** Small words that aren't written with a capital letter in the middle of a sentence. */
const SMALL = new Set("ich du er sie es wir ihr ihn ihm mich dich euch uns nie nichts nicht kein keine alles alle sofort jetzt mehr danke bitte los war ist sind bin seid wart und oder aber auch noch schon ganz fast nur wer was wo wie wann das die der den dem ein eine mein meine meiner meinem meinen meins euer eure hört halt zurück gehört laut schnell langsam richtig falsch fehlerlos stimmt zufrieden stolz heute morgen niemand niemandem jemand irgendjemanden hier da so doch ja nein".split(" "));
/** Nobody but Bruno yells. */
function calm(text: string, lang: Lang): string {
  return text.replace(/\p{L}[\p{L}\d]*/gu, (w, at: number) => {
    if (w.length < 2 || w !== w.toUpperCase() || w === w.toLowerCase() || /^(BB|PC|VIP|OK|TV)$/.test(w)) return w;
    const low = w.toLowerCase();
    const starts = /(^|[.!?…:«“]\s*)$/.test(text.slice(0, at));
    return starts || (lang === "de" && !SMALL.has(low)) ? low[0].toUpperCase() + low.slice(1) : low === "i" ? "I" : low;
  });
}
/** What Bruno says, as somebody else would put it. n: any number, decides what they add. */
export function sayLike(id: StandinId, line: string, lang: Lang, n: number): string {
  const x = standinOf(id)!;
  const end = x.ends[lang][Math.abs(Math.floor(n)) % x.ends[lang].length];
  let s = calm(line, lang).replace(/\s*[!?]*!+[!?]*/g, (m) => (m.includes("?") ? "?" : id === "yoga" ? " …" : "."));
  if (id === "robot") s = `${lang === "de" ? "Piep." : "Beep."} ${s}`;
  if (id === "paul") s = s.replace(/^(\S+?)([,.?]?) /, (_, w, p) => `${w}${p || ","} ${lang === "de" ? "ähm" : "um"}${p ? "," : ","} `);
  return `${s.trim()} ${end}`;
}
