import * as art from "./art";
import { L } from "./i18n";

/** The short, skippable "So geht's" tour. */
export interface TutorialStep {
  title: string;
  text: string;
  art: string;
  bg: string;
}

const big = (s: string) => s.replace(/width="\d+" height="\d+"/, 'width="150" height="150"');

export const tour = (): TutorialStep[] => [
  {
    title: L("Willkommen bei Bros Inc.!", "Welcome to Bros Inc.!"),
    text: L("Ihr arbeitet zusammen im absurdesten Callcenter der Welt. Fiktive Anrufer melden sich, und ihr überzeugt sie mit den lächerlichsten Geschichten. Alles ist erfunden, Geld gibt es nur als Fantasie-«Bro-Bucks».", "You work together in the most absurd call center in the world. Fictional callers phone in, and you convince them with the silliest stories. Everything is made up, and the only money is fantasy “Bro-Bucks”."),
    art: big(art.bro("#ffc63b", "cap")),
    bg: "#ffc63b",
  },
  {
    title: L("1 · Raum per Code", "1 · Room by code"),
    text: L("Einer klickt «Raum erstellen» und bekommt einen 5-stelligen Code. Die anderen treten mit diesem Code bei (bis zu 8 Bros). Auf Toki geht das auch über «Freunde einladen». Der Host startet die Schicht. Alleine geht auch: Dann hilft dir Praktikant Paul.", "One of you clicks “Create a room” and gets a 5-character code. The others join with this code (up to 8 Bros). On Toki you can also use “Invite friends”. The host starts the shift. You can also play alone: then Paul the Intern helps you."),
    art: `<div class="tut-code">K7QX2</div>`,
    bg: "#7cc8ff",
  },
  {
    title: L("2 · Abnehmen und Masche wählen", "2 · Pick up and choose a scheme"),
    text: L("Klingelt ein Telefon, nimmst du ab und wählst eine Masche, zum Beispiel «Ihr Toaster hat einen Virus», oder bastelst in der 🧪 Werkstatt eine eigene. Dann schreibst du dem Anrufer im Chat. Jede Nachricht verändert seinen Vertrauensbalken.", "When a phone rings, pick it up and choose a scheme, for example “Your toaster has a virus”, or build your own in the 🧪 workshop. Then you write to the caller in the chat. Every message changes the trust bar."),
    art: big(art.caller("gustav", 150)),
    bg: "#5be3b0",
  },
  {
    title: L("3 · Wie ein echtes Gespräch", "3 · Like a real conversation"),
    text: L("Jeder Anrufer will der Reihe nach wissen: Wer bist du? Worum geht es? Warum soll er dir glauben? Was kostet es? Erst dann sagt er «Deal» und zahlt. Oben siehst du, wo ihr steht, und was er gerade wissen will. Unter deinen Nachrichten steht, was gut ankam. Die 💬-Vorschläge helfen, wenn dir nichts einfällt.", "Every caller wants to know, one after the other: Who are you? What is it about? Why should I believe you? What does it cost? Only then do they say “deal” and pay. At the top you see where you are and what they want to know. Below your messages you see what worked. The 💬 suggestions help if you're stuck."),
    art: `<div class="tut-steps"><span class="on">✔ ${L("Wer?", "Who?")}</span><span class="on">✔ ${L("Was?", "What?")}</span><span class="now">▶ ${L("Beweis", "Proof")}</span><span>· ${L("Preis", "Price")}</span><span>· Deal</span></div>`,
    bg: "#ff9a3c",
  },
  {
    title: L("4 · Im Team helfen", "4 · Help your team"),
    text: L("Wer gerade nicht telefoniert, hilft: 👂 Mithören und dem Kollegen Tipps flüstern (sagt er sie, gibt's Vertrauen extra). Oder den Comic-PC des Anrufers hacken: Codes der Reihe nach antippen (falsche Taste = −2 s). Gefundene Infos bringen viel Vertrauen. Mit 🔀 gibst du einen Anruf weiter, und ein Kollege spielt eine Rolle.", "If you're not on the phone, you help: 👂 listen in and whisper tips to your colleague (if they say them, trust goes up). Or hack the caller's cartoon PC: enter the codes in order (wrong key = −2 s). The info you find builds a lot of trust. With 🔀 you put a call through, and a colleague plays a role."),
    art: `<div class="tut-hex"><b>B4</b><b>7E</b><b class="on">1F</b><b>C0</b><b>FF</b><b>4C</b></div>`,
    bg: "#9b7bff",
  },
  {
    title: L("5 · Vorsicht, Scambaiter!", "5 · Beware of scambaiters!"),
    text: L("Manche Anrufer sind verdächtig nett und haben alle Zeit der Welt: Das sind verkleidete Scambaiter, und sie schlagen zurück! Hackt ihren PC, dann findet ihr den Beweis. Sprecht sie darauf an, und sie sind enttarnt. Oder legt einfach auf. Und ab 3 Spielern kann der Host in der Lobby 🕳️ den Maulwurf einschalten: Dann sabotiert einer von euch heimlich.", "Some callers are suspiciously nice and have all the time in the world: they are scambaiters in disguise, and they strike back! Hack their PC to find the proof. Confront them with it and they're exposed. Or just hang up. And from 3 players the host can switch on 🕳️ the mole in the lobby: then one of you secretly sabotages."),
    art: big(art.caller("agent", 150, true)),
    bg: "#ff5d8f",
  },
  {
    title: L("6 · Quote, Chef und Shop", "6 · Quota, boss and shop"),
    text: L("Knackt die Tagesquote und die Tagesaufgabe! Nach Tag 5 kommt das Finale: Der Grosskunde ruft an, und das ganze Team muss ihn überzeugen. Ihr sammelt Erfahrung, steigt auf und schaltet Hüte frei. Für zwischendurch gibt es 🎭 den Rollentausch: Einer von euch spielt den Anrufer! 📅 Die Tagesschicht ist jeden Tag neu und für alle gleich, und 👔 ab 3 Spielern kann einer von euch der Chef sein. 💾 Nach jedem Tag wird gespeichert. Viel Spass!", "Reach the daily quota and the daily task! After day 5 comes the finale: the big client calls, and the whole team has to convince him. You earn experience, climb the career ladder and unlock hats. For a change there is 🎭 role swap: one of you plays the caller! 📅 The daily shift is new every day and the same for everyone, and 👔 from 3 players one of you can be the boss. 💾 The game is saved after every day. Have fun!"),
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
