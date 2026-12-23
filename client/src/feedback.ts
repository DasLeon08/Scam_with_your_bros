/** "Was hat genervt?" – and crashes that report themselves. Goes to our own server log, without names. */
import { L, uiLang } from "./i18n";
import { serverUrl } from "./net";

declare const __VERSION__: string;

export type FeedbackKind = "bad" | "good" | "idea" | "crash";
/** Where in the game somebody is; set by the main screen code. */
export const place = { screen: "title", day: 0, players: 0 };

export async function sendFeedback(kind: FeedbackKind, text: string, at?: string): Promise<boolean> {
  const res = await fetch(`${serverUrl()}/api/feedback`, {
    method: "POST",
    body: JSON.stringify({ kind, text: text.slice(0, 500), at, ...place, lang: uiLang(), phone: document.body.classList.contains("phone"), v: typeof __VERSION__ === "string" ? __VERSION__ : "" }),
    keepalive: true,
  }).catch(() => null);
  return !!res?.ok;
}

/* ---------------- crashes ---------------- */

const told = new Set<string>();
function crashed(error: unknown) {
  const e = error instanceof Error ? error : new Error(String(error));
  const text = `${e.name}: ${e.message}`.slice(0, 200);
  // every crash once, and never more than a few
  if (told.has(text) || told.size >= 3) return;
  told.add(text);
  void sendFeedback("crash", text, (e.stack ?? "").split("\n").slice(1, 5).join(" | "));
}
export function watchCrashes() {
  window.addEventListener("error", (e) => {
    // errors of browser extensions and other sites are none of our business
    if (e.filename && !e.filename.startsWith(location.origin)) return;
    if (e.error) crashed(e.error);
  });
  window.addEventListener("unhandledrejection", (e) => e.reason instanceof Error && crashed(e.reason));
}

/* ---------------- the window ---------------- */

const KINDS: [FeedbackKind, string, () => string][] = [
  ["bad", "😤", () => L("Das hat genervt", "That was annoying")],
  ["good", "😂", () => L("Das war lustig", "That was funny")],
  ["idea", "💡", () => L("Ich habe eine Idee", "I have an idea")],
];

export function showFeedback(box: HTMLElement) {
  let kind: FeedbackKind = "bad";
  const close = () => (box.innerHTML = "");
  box.innerHTML = `<div class="overlay" data-feedback><div class="dim" data-fb="close"></div><form class="panel modal fb" role="dialog" aria-label="Feedback" autocomplete="off">
    <button type="button" class="btn xs ghost tut-skip" data-fb="close">✕</button>
    <h2>💬 ${L("Sag uns die Meinung!", "Tell us what you think!")}</h2>
    <div class="fb-kinds"></div>
    <textarea class="input" id="fb-text" maxlength="500" rows="4" placeholder="${L("Was ist passiert? Ein Satz reicht.", "What happened? One sentence is enough.")}"></textarea>
    <p class="disc">${L("Geht ohne deinen Namen an die Entwickler. Schreib bitte keine Adressen oder Nummern hinein. Stürzt das Spiel ab, meldet es das ebenfalls ohne Namen. Der Server zählt ausserdem, was gespielt wird, aber nie, von wem.", "Goes to the developers without your name. Please don't include addresses or numbers. If the game crashes, it reports that without your name, too. The server also counts what gets played, but never by whom.")}</p>
    <button class="btn pink" id="fb-send">${L("Abschicken", "Send")} ➤</button></form></div>`;
  const root = box.querySelector<HTMLElement>("[data-feedback]")!;
  const text = root.querySelector<HTMLTextAreaElement>("#fb-text")!;
  const button = root.querySelector<HTMLButtonElement>("#fb-send")!;
  const draw = () => (root.querySelector(".fb-kinds")!.innerHTML = KINDS.map(([id, em, name]) => `<button type="button" class="${kind === id ? "on" : ""}" data-fb="${id}"><span>${em}</span>${name()}</button>`).join(""));
  draw();
  root.addEventListener("click", (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>("[data-fb]")?.dataset.fb;
    if (what === "close") close();
    else if (what) {
      kind = what as FeedbackKind;
      draw();
    }
  });
  root.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!text.value.trim() || button.disabled) return text.focus();
    button.disabled = true;
    const ok = await sendFeedback(kind, text.value.trim());
    if (!root.isConnected) return;
    if (ok) {
      root.querySelector(".fb")!.innerHTML = `<div style="font-size:64px">💌</div><h2>${L("Danke!", "Thank you!")}</h2><p>${L("Das hilft uns wirklich.", "That really helps us.")}</p><button type="button" class="btn mint" data-fb="close">${L("Weiter", "Continue")}</button>`;
    } else {
      button.disabled = false;
      button.textContent = L("Hat nicht geklappt. Nochmal?", "That didn't work. Try again?");
    }
  });
}
