/** What the callers with a rule of their own make of a reply: miaow it, puzzle over modern words, or give directions. */
import { MODERN, WAYS, type GimmickResult, type GimmickState, type Lang } from "@bros/shared";

type Random = () => number;
const pick = <T,>(random: Random, xs: readonly T[]): T => xs[Math.floor(random() * xs.length)];

const MIAOWS: Record<Lang, { good: string[]; bad: string[]; ask: string[]; plain: string[]; translator: string; wrong: string[]; sure: (n: number, text: string) => string }> = {
  de: {
    good: ["Prrrrr. *reibt sich am Hörer*", "Mrrrau! *Schwanz hoch*", "Miau-miau! *tretelt auf der Tastatur*", "Prrr. *blinzelt langsam*"],
    bad: ["*faucht*", "MRRRAU! *Ohren nach hinten*", "*schiebt die Kaffeetasse vom Tisch*", "Grrrau. *dreht sich um und zeigt den Po*"],
    ask: ["Miau?", "Mau-mau-miau? *legt den Kopf schief*", "Mrrr? *tippt mit der Pfote auf den Hörer*"],
    plain: ["Miau.", "Mau. *putzt sich die Pfote*", "Mrau. *starrt an die Wand*"],
    translator: "🐾 Übersetzer",
    wrong: ["Ihre Waschmaschine ist sehr hübsch.", "Bitte zweimal Pommes ohne alles.", "Ich bin ein Traktor.", "Hinter dir steht niemand. Fast niemand.", "Dienstag ist mir zu eckig."],
    sure: (n, text) => `(🐾 Übersetzer, zu ${n} % sicher: «${text}»)`,
  },
  en: {
    good: ["Prrrrr. *rubs against the receiver*", "Mrrrow! *tail up*", "Miaow-miaow! *kneads the keyboard*", "Prrr. *blinks slowly*"],
    bad: ["*hisses*", "MRRROW! *ears back*", "*pushes the coffee cup off the table*", "Grrrow. *turns around and shows you her bottom*"],
    ask: ["Miaow?", "Mew-mew-miaow? *tilts her head*", "Mrrr? *taps the receiver with a paw*"],
    plain: ["Miaow.", "Mew. *washes a paw*", "Mrow. *stares at the wall*"],
    translator: "🐾 Translator",
    wrong: ["Your washing machine is very pretty.", "Two portions of chips with nothing, please.", "I am a tractor.", "There's nobody behind you. Almost nobody.", "Tuesday is too square for me."],
    sure: (n, text) => `(🐾 Translator, ${n}% sure: “${text}”)`,
  },
};

/** A new direction, never the same one twice in a row. */
export const nextWay = (random: Random, last = "") => pick(random, Object.keys(WAYS).filter((x) => x !== last));
export const sayWay = (random: Random, way: string, lang: Lang) => pick(random, WAYS[way].say[lang]);

/** Changes the caller's reply. The satnav gets her next direction here, too. */
export function gimmickReply(g: GimmickState, r: GimmickResult, reply: string, delta: number, lang: Lang, random: Random): string {
  if (g.id === "cat") {
    const m = MIAOWS[lang];
    const sound = pick(random, delta < 0 ? m.bad : reply.includes("?") ? m.ask : delta > 4 ? m.good : m.plain);
    // sometimes the translator is having a bad day; what she wants to know is shown above the input anyway
    const wrong = random() < 0.16;
    return `${sound} ${m.sure(wrong ? 3 + Math.floor(random() * 9) : 71 + Math.floor(random() * 28), wrong ? pick(random, m.wrong) : reply)}`;
  }
  if (g.id === "old") return r.bad.length ? `${MODERN[lang][r.bad[0]]} ${reply}` : reply;
  const missed = r.delta < 0;
  g.want = nextWay(random, g.want);
  const again = lang === "de" ? pick(random, ["Route wird neu berechnet. *seufz*", "Sie sind falsch abgebogen. Im Gespräch.", "Das war eine Einbahnstrasse."]) : pick(random, ["Recalculating. *sigh*", "You took a wrong turn. In the conversation.", "That was a one-way street."]);
  return `${missed ? `${again} ` : ""}${reply} ${sayWay(random, g.want, lang)}`;
}
/** What the player reads about it. */
export function gimmickNotes(g: GimmickState, r: GimmickResult, lang: Lang): string[] {
  const L = (de: string, en: string) => (lang === "de" ? de : en);
  if (g.id === "navi") return [r.delta > 0 ? `+ ${L("Richtung stimmt", "right direction")} ${r.good[0]}` : `− ${L("Abbiegen verpasst", "missed the turn")} 🚧`];
  if (g.id === "cat") return [r.good.length ? `+ ${L("Katzisch", "Cat")}: ${r.good.slice(0, 2).join(", ")} 😺` : `− ${L("kein Katzenwort", "no cat word")} 😾`];
  return [...(r.good.length ? [`+ ${r.good.slice(0, 2).join(", ")} 🎩`] : []), ...(r.bad.length ? [`− ${L("kennt er nicht", "never heard of it")}: ${r.bad.slice(0, 2).join(", ")} 🕰️`] : [])];
}
