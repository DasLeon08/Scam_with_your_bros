/** What the callers with a rule of their own make of a reply: miaow it, puzzle over modern words, or give directions. */
import { GIMMICK, MODERN, RIDDLES, WAYS, riddleOf, type GimmickResult, type GimmickState, type Lang } from "@bros/shared";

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

/** The next riddle: one she hasn't asked yet, as long as there is one. */
export function nextRiddle(random: Random, g: GimmickState): string {
  const left = RIDDLES.filter((r) => r.id !== g.want && !g.used.includes(r.id));
  return pick(random, left.length ? left : RIDDLES).id;
}
export const sayRiddle = (id: string, lang: Lang) => (lang === "de" ? `Mein Rätsel: «${riddleOf(id)!.ask.de}»` : `My riddle: “${riddleOf(id)!.ask.en}”`);

/** What you are most likely to say next: one word out of the first suggestion, one out of the others. */
export function foresee(random: Random, suggest: string[], last: string, names: string[]): string {
  const old = last.toLowerCase().split("|");
  const own = names.map((x) => x.toLowerCase());
  const words = (text = "") => [...new Set(text.split(/[^\p{L}]+/u))].filter((w) => w.length >= 5 && !old.includes(w.toLowerCase()) && !own.includes(w.toLowerCase()) && !/^bros$/i.test(w));
  const one = words(suggest[0]);
  const a = one.length ? pick(random, one) : "";
  const others = suggest.slice(1).flatMap((x) => words(x)).filter((w) => w.toLowerCase().slice(0, 5) !== a.toLowerCase().slice(0, 5));
  const b = others.length ? pick(random, others) : "";
  return [a, b].filter(Boolean).join("|");
}
export function sayForeseen(random: Random, want: string, lang: Lang): string {
  const words = want.split("|").filter(Boolean).map((w) => (lang === "de" ? `«${w}»` : `“${w}”`)).join(lang === "de" ? " oder " : " or ");
  if (!words) return "";
  return pick(random, lang === "de"
    ? [`*schüttelt die Schneekugel* Gleich sagst du ${words}!`, `Ich sehe es im Schneegestöber: ${words}!`, `Dein nächstes Wort ist ${words}. Ich irre mich nie.`]
    : [`*shakes the snow globe* You are about to say ${words}!`, `I see it in the flurry: ${words}!`, `Your next word is ${words}. I am never wrong.`]);
}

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
  if (g.id === "taboo") {
    const L = (de: string[], en: string[]) => pick(random, lang === "de" ? de : en);
    const word = r.bad[0] ? (lang === "de" ? `«${r.bad[0]}»` : `“${r.bad[0]}”`) : "";
    if (word) return `${L([`HA! ${word}! Ich WUSSTE es!`, `${word}. Vorhersehbar wie der Dienstag.`, `*gähnt* ${word}. Das habe ich letzte Woche schon gehört.`], [`HA! ${word}! I KNEW it!`, `${word}. As predictable as Tuesday.`, `*yawns* ${word}. I heard that one last week.`])} ${reply}`;
    if (r.good.length) return `${L(["*klopft gegen die Schneekugel* Nanu?!", "Du hast es NICHT gesagt? Unerhört! Weiter!", "Das … stand nicht in der Kugel."], ["*taps the snow globe* Oh?!", "You did NOT say it? Outrageous! Go on!", "That … wasn't in the globe."])} ${reply}`;
    return reply;
  }
  if (g.id === "flip") {
    const L = (de: string[], en: string[]) => pick(random, lang === "de" ? de : en);
    const loud = r.flip ? (delta < 0 ? L(["Oh, wie WUNDERBAR! *knirscht mit den Zähnen*", "Du bist mir ja SO sympathisch! *dreht sich weg*"], ["Oh, how WONDERFUL! *grinds his teeth*", "I like you SO much! *turns away*"]) : L(["Wie gemein von dir! *strahlt*", "Hör sofort auf damit! *klatscht*"], ["How mean of you! *beams*", "Stop that at once! *claps*"])) : L(["Pfui, wie unsympathisch! *lächelt*", "Ich höre überhaupt nicht zu! *rückt näher*", "Furchtbar! Bitte nicht weiterreden! *nickt eifrig*"], ["Yuck, how unpleasant! *smiles*", "I'm not listening at all! *moves closer*", "Dreadful! Please don't go on! *nods eagerly*"]);
    return `${loud} (${lang === "de" ? "Umgekehrt heisst das" : "The other way round"}: ${lang === "de" ? `«${reply}»` : `“${reply}”`})`;
  }
  if (g.id === "riddle") {
    const open = riddleOf(g.want);
    const L = (de: string[], en: string[]) => pick(random, lang === "de" ? de : en);
    if (open && !r.good.length) {
      if (r.bad.length) return `${L([`${r.bad[0]}?! Falsch. Früher hätte ich dich jetzt gefressen.`, `${r.bad[0]}? *lacht Sand aus dem Hörer*`, `Falsch! ${r.bad[0]}, also wirklich.`], [`${r.bad[0]}?! Wrong. In the old days I would have eaten you now.`, `${r.bad[0]}? *laughs sand out of the receiver*`, `Wrong! ${r.bad[0]}, honestly.`])} ${reply} ${L(["Tipp:", "Ich helfe dir:"], ["Hint:", "Let me help you:"])} ${open.hint[lang]}`;
      return random() < 0.6 ? `${reply} ${L(["Und mein Rätsel? Ich warte. Darin bin ich gut.", "Du hast mein Rätsel überhört. Das hat zuletzt jemand vor 3000 Jahren gewagt."], ["And my riddle? I'm waiting. I'm good at that.", "You ignored my riddle. The last one who dared to do that lived 3000 years ago."])}` : reply;
    }
    const solved = g.used.length;
    g.want = nextRiddle(random, g);
    const praise = !open ? "" : solved === GIMMICK.riddles ? `${L(["Drei von drei! Dafür hättest du früher eine ganze Stadt bekommen.", "Drei Rätsel! *steht zum ersten Mal seit 1000 Jahren auf*"], ["Three out of three! In the old days that would have earned you a whole city.", "Three riddles! *gets up for the first time in 1000 years*"])} ` : `${L([`${r.good[0]}! Richtig.`, `${r.good[0]}. Hm. Du bist schlauer als deine Stimme.`, `Richtig! *kratzt es in den Sandstein*`], [`${r.good[0]}! Correct.`, `${r.good[0]}. Hm. You are smarter than you sound.`, `Correct! *scratches it into the sandstone*`])} `;
    return `${praise}${reply} ${sayRiddle(g.want, lang)}`;
  }
  const missed = r.delta < 0;
  g.want = nextWay(random, g.want);
  const again = lang === "de" ? pick(random, ["Route wird neu berechnet. *seufz*", "Sie sind falsch abgebogen. Im Gespräch.", "Das war eine Einbahnstrasse."]) : pick(random, ["Recalculating. *sigh*", "You took a wrong turn. In the conversation.", "That was a one-way street."]);
  return `${missed ? `${again} ` : ""}${reply} ${sayWay(random, g.want, lang)}`;
}
/** What the player reads about it. */
export function gimmickNotes(g: GimmickState, r: GimmickResult, lang: Lang): string[] {
  const L = (de: string, en: string) => (lang === "de" ? de : en);
  if (g.id === "taboo") return r.bad.length ? [`− ${L("vorhergesehen", "foreseen")}: ${r.bad.join(", ")} 🔮`] : r.good.length ? [`+ ${L("nicht vorhergesehen", "not foreseen")} 🔮`] : [];
  if (g.id === "flip") return [r.flip ? `· ${L("umgekehrt verstanden", "understood the wrong way round")} 🙃` : `+ ${L("schön verneint", "nicely denied")} 🙃`];
  if (g.id === "riddle") return r.good.length ? [`+ ${L("Rätsel gelöst", "riddle solved")}: ${r.good[0]} 🗿`] : r.bad.length ? [`− ${L("falsch geraten", "wrong guess")}: ${r.bad[0]}`] : [];
  if (g.id === "navi") return [r.delta > 0 ? `+ ${L("Richtung stimmt", "right direction")} ${r.good[0]}` : `− ${L("Abbiegen verpasst", "missed the turn")} 🚧`];
  if (g.id === "cat") return [r.good.length ? `+ ${L("Katzisch", "Cat")}: ${r.good.slice(0, 2).join(", ")} 😺` : `− ${L("kein Katzenwort", "no cat word")} 😾`];
  return [...(r.good.length ? [`+ ${r.good.slice(0, 2).join(", ")} 🎩`] : []), ...(r.bad.length ? [`− ${L("kennt er nicht", "never heard of it")}: ${r.bad.slice(0, 2).join(", ")} 🕰️`] : [])];
}
