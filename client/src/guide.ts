/**
 * The guided start: Paul explains the first shift step by step, and the more advanced things come one day at a time.
 * Only for people who say they are new; everybody else has everything from the start.
 */
import type { RoomState } from "@bros/shared";
import { L } from "./i18n";

const KEY = "bros.guide";
/** After so many shifts you know everything. */
const SHIFTS = 3;

/** Shifts played with the guide (-1 when it's off), and the shift that was counted last. */
let step = -1;
let counted = "";
try {
  const g = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  if (Number.isInteger(g.step) && g.step >= 0 && g.step < SHIFTS) step = g.step;
  counted = String(g.counted ?? "");
} catch {
  /* no storage: no guide */
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ step, counted }));
  } catch {
    /* private mode: the guide lasts until the tab is closed */
  }
};
export const guided = () => step >= 0;
export function startGuide() {
  step = 0;
  save();
}
export function stopGuide() {
  step = -1;
  save();
}

/** What comes on which day. */
const UNLOCKS: Record<string, number> = { transfer: 1, workshop: 1, duo: 2 };
export const knows = (feature: "transfer" | "workshop" | "duo") => !guided() || step >= UNLOCKS[feature];

/** The very first shift is still ahead. */
export const firstShift = () => step === 0;

/** A shift is over (each one counts once, also after a reload). Returns what to say about it ("" = nothing). */
export function guideShiftDone(key: string): string {
  if (!guided() || counted === key) return "";
  counted = key;
  step++;
  const over = step >= SHIFTS;
  if (over) step = -1;
  save();
  return over ? L("🎓 Du kennst jetzt alles. Paul ist stolz auf dich!", "🎓 You know everything now. Paul is proud of you!") : "";
}

export interface Hint {
  id: string;
  text: string;
  /** What to tap next: it glows. */
  target?: string;
}

const closed = new Set<string>();
/** "All right": this hint isn't shown again. */
export const closeHint = (id: string) => void closed.add(id);

/** What Paul says right now, or null. */
export function hint(s: RoomState, me: string, typed: boolean, outcome: string | null): Hint | null {
  if (!guided() || s.phase !== "day" || s.finale || s.chief?.playerId === me) return null;
  const call = s.calls.find((c) => !c.ended && (c.playerId === me || c.duo?.id === me));
  const mine = s.players.find((p) => p.id === me);
  const alone = s.players.filter((p) => p.connected).length === 1;
  const hacking = s.hacks.some((h) => h.playerId === me && !h.result);
  const all: (Hint | false | null | undefined)[] = [
    step === 1 && { id: "new1", text: L("🆕 Neu für dich: 🔀 Weiterverbinden (ein Kollege spielt eine Rolle) und 🧪 die Werkstatt, in der du eigene Maschen bastelst.", "🆕 New for you: 🔀 putting calls through (a colleague plays a role) and 🧪 the workshop, where you build your own schemes.") },
    step === 2 && { id: "new2", text: alone ? L("🆕 Neu für dich: 👯 Hol mich mit ans Telefon! Einer ist nett, einer streng.", "🆕 New for you: 👯 bring me in on the phone! One is kind, one is strict.") : L("🆕 Neu für dich: 👯 Ihr könnt zu zweit mit einem Anrufer reden. Einer ist nett, einer streng.", "🆕 New for you: 👯 two of you can talk to one caller. One is kind, one is strict.") },
  ];
  if (step === 0) {
    const stage = call?.stages.find((x) => x.current)?.id;
    if (hacking) all.push({ id: "hack", text: L("Tipp der Reihe nach an, was oben steht. Beim ersten Mal ist es leicht.", "Tap what's shown above, in the right order. The first one is easy.") });
    else if (outcome === "paid") all.push({ id: "paid", text: L("Dein erster Deal! 🎉 Oben wächst die Quote. Erreicht ihr sie bis Feierabend, ist Chef Bruno zufrieden.", "Your first deal! 🎉 The quota grows at the top. Reach it before closing time and Boss Bruno is happy.") });
    else if (outcome === "exposed") all.push({ id: "exposed", text: L("Wow, ein Scambaiter, und du hast ihn enttarnt! Dafür habe ich Wochen gebraucht.", "Wow, a scambaiter, and you exposed them! That took me weeks.") });
    else if (outcome) all.push({ id: "lost", text: L("Kommt vor, mir passiert das ständig! Gleich klingelt der Nächste.", "It happens, to me all the time! The next one will ring in a moment.") });
    else if (!call)
      all.push(
        s.queue.length > 0 && { id: "answer", text: L("Da klingelt es! Drück auf «Abnehmen».", "It's ringing! Tap “Pick up”."), target: ".office [data-act=answer]" },
        !alone && s.calls.some((c) => !c.ended && c.hiddenIntel > 0) && { id: "help", text: L("Dein Kollege telefoniert. Hack den PC seines Anrufers, das hilft ihm sehr.", "Your colleague is on the phone. Hack the caller's PC, that helps a lot."), target: ".office [data-act=hack]" },
        { id: "quiet", text: L("Gerade ist Ruhe. Tipp im Büro mal auf Taube Gudrun, sie hat viel zu erzählen.", "All quiet. Tap Gudrun the pigeon in the office, she has a lot to say."), target: ".thing.t-pigeon" },
      );
    else if (!call.schemeId) all.push({ id: "scheme", text: L("Such dir eine Geschichte aus, die du erzählst. Steht «Passt gut» dabei, mag der Anrufer so etwas.", "Choose the story you want to tell. If it says it fits well, this caller likes that sort of thing."), target: ".scard:not(.make)" });
    else {
      const send = typed ? "#say-btn" : ".sugg .chip.say";
      all.push(
        call.trust < 22 && { id: "low", text: L("Autsch, das Vertrauen ist fast weg. Sei nett zu ihm, oder leg auf und nimm den Nächsten.", "Ouch, the trust is almost gone. Be nice, or hang up and take the next one.") },
        call.intel.some((i) => !i.used) && { id: "intel", text: L("Auf dem PC des Anrufers wurde etwas gefunden! Tipp auf 🔓, das bringt viel Vertrauen.", "Something was found on the caller's PC! Tap 🔓, that brings a lot of trust."), target: typed ? "#say-btn" : ".sugg .chip.hot" },
        stage === "who" && { id: "who", text: typed ? L("Und jetzt auf «Senden».", "And now tap “Send”.") : L("Stell dich zuerst vor: Tipp auf einen Vorschlag, oder schreib selber etwas.", "Introduce yourself first: tap a suggestion, or write something yourself."), target: send },
        stage === "what" && { id: "what", text: L("Jetzt will er wissen, worum es geht. Erzähl ihm die Geschichte!", "Now they want to know what it's about. Tell them the story!"), target: send },
        stage === "proof" && { id: "proof", text: L("Er glaubt dir noch nicht. Welcher Satz passt zu ihm? Die Schilder beim Bild verraten, was er mag. Unter deinem Satz steht, was ankam.", "They don't believe you yet. Which sentence suits them? The labels below the portrait tell you what they like. Below your sentence you see what worked."), target: typed ? "#say-btn" : undefined },
        stage === "price" && { id: "price", text: L("Fast geschafft! Nenn einen Preis, aber sei nicht zu gierig.", "Almost there! Name a price, but don't be too greedy."), target: send },
        stage === "pay" && { id: "pay", text: L("Er ist dabei! Sag ihm, dass ihr euch einig seid.", "They're in! Tell them it's a deal."), target: send },
      );
    }
  }
  return all.find((h): h is Hint => !!h && !closed.has(h.id)) ?? null;
}

