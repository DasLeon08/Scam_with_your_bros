import * as art from "./art";

/** The short, skippable "So geht's" tour. */
export interface TutorialStep {
  title: string;
  text: string;
  art: string;
  bg: string;
}

const big = (s: string) => s.replace(/width="\d+" height="\d+"/, 'width="150" height="150"');

export const TUTORIAL: TutorialStep[] = [
  {
    title: "Willkommen bei Bros Inc.!",
    text: "Ihr arbeitet zusammen im absurdesten Callcenter der Welt. Fiktive Anrufer melden sich, und ihr überzeugt sie mit den lächerlichsten Geschichten. Alles ist erfunden, Geld gibt es nur als Fantasie-«Bro-Bucks».",
    art: big(art.bro("#ffc63b", "cap")),
    bg: "#ffc63b",
  },
  {
    title: "1 · Raum per Code",
    text: "Einer klickt «Raum erstellen» und bekommt einen 5-stelligen Code. Die anderen treten mit diesem Code bei (bis zu 8 Bros). Auf Toki geht das auch über «Freunde einladen». Der Host startet die Schicht. Alleine geht auch: Dann hilft dir Praktikant Paul.",
    art: `<div class="tut-code">K7QX2</div>`,
    bg: "#7cc8ff",
  },
  {
    title: "2 · Abnehmen und Masche wählen",
    text: "Klingelt ein Telefon, nimmst du ab und wählst eine Masche, zum Beispiel «Ihr Toaster hat einen Virus». Dann schreibst du dem Anrufer im Chat. Jede Nachricht verändert seinen Vertrauensbalken.",
    art: big(art.caller("gustav", 150)),
    bg: "#5be3b0",
  },
  {
    title: "3 · Wie ein echtes Gespräch",
    text: "Jeder Anrufer will der Reihe nach wissen: Wer bist du? Worum geht es? Warum soll er dir glauben? Was kostet es? Erst dann sagt er «Deal» und zahlt. Oben siehst du, wo ihr steht, und was er gerade wissen will. Unter deinen Nachrichten steht, was gut ankam. Die 💬-Vorschläge helfen, wenn dir nichts einfällt.",
    art: `<div class="tut-steps"><span class="on">✔ Wer?</span><span class="on">✔ Was?</span><span class="now">▶ Beweis</span><span>· Preis</span><span>· Deal</span></div>`,
    bg: "#ff9a3c",
  },
  {
    title: "4 · Im Team helfen",
    text: "Wer gerade nicht telefoniert, hilft: 👂 Mithören und dem Kollegen Tipps flüstern (sagt er sie, gibt's Vertrauen extra). Oder den Comic-PC des Anrufers hacken: Codes der Reihe nach antippen (falsche Taste = −2 s). Gefundene Infos bringen viel Vertrauen.",
    art: `<div class="tut-hex"><b>B4</b><b>7E</b><b class="on">1F</b><b>C0</b><b>FF</b><b>4C</b></div>`,
    bg: "#9b7bff",
  },
  {
    title: "5 · Vorsicht, Scambaiter!",
    text: "Manche Anrufer sind verdächtig nett und haben alle Zeit der Welt: Das sind verkleidete Scambaiter, und sie schlagen zurück! Hackt ihren PC, dann findet ihr den Beweis. Sprecht sie darauf an, und sie sind enttarnt. Oder legt einfach auf.",
    art: big(art.caller("agent", 150, true)),
    bg: "#ff5d8f",
  },
  {
    title: "6 · Quote, Chef und Shop",
    text: "Knackt die Tagesquote und die Tagesaufgabe! Im Büro ist immer etwas los: Der Chef hört mit, der Strom fällt aus, ein VIP ruft an. Anrufer merken sich euch, und niemand kauft gern zweimal dasselbe. Am Feierabend gibt es Sterne vom Chef, danach Upgrades und neue Maschen im Bro-Shop. Viel Spass!",
    art: big(art.boss(150)),
    bg: "#ffc63b",
  },
];

export const TUTORIAL_KEY = "bros.tutorial.done";

export function tutorialDone(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === "1";
  } catch {
    return true; // no storage: don't nag every time
  }
}

export function markTutorialDone() {
  try {
    localStorage.setItem(TUTORIAL_KEY, "1");
  } catch {}
}
