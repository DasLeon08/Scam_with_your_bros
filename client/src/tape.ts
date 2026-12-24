/** The answering machine at the office: listen, then call back or throw away. */
import type { Lang, TapeView } from "@bros/shared";
import { L, qu } from "./i18n";
import * as art from "./art";
import { speak } from "./voice";
import { sfx } from "./sound";

/** Which message is playing on this screen (everybody listens for themselves). */
let open = "";
const heard = new Set<string>();

const machine = (spin: boolean, count: number) => `<svg class="tp-box ${spin ? "spin" : ""}" viewBox="0 0 96 64" width="96" height="64" aria-hidden="true"><rect x="3" y="8" width="90" height="50" rx="9" fill="#7a5bd0" stroke="var(--ink)" stroke-width="4"/><rect x="12" y="16" width="56" height="26" rx="6" fill="#2b2140" stroke="var(--ink)" stroke-width="3"/>${[27, 53].map((x) => `<g class="reel" style="transform-origin:${x}px 29px"><circle cx="${x}" cy="29" r="9" fill="#fff6dd" stroke="var(--ink)" stroke-width="2.5"/><path d="M${x} 22v14M${x - 6} 25.5l12 7M${x + 6} 25.5l-12 7" stroke="var(--ink)" stroke-width="2"/></g>`).join("")}<circle class="led" cx="80" cy="22" r="5" fill="${count ? "#ff5d5d" : "#6b5f80"}" stroke="var(--ink)" stroke-width="2.5"/><path d="M75 34h10M75 40h10M14 50h44" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/></svg>`;
const clock = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

/** key: changes only when there is something else to see. */
export function tapePanel(tape: TapeView[], esc: (x: unknown) => string, ask: string): string {
  if (!tape.length) return "";
  const at = tape.findIndex((m) => m.id === open);
  const title = L("Anrufbeantworter", "Answering machine");
  if (at < 0) return `<div class="tape"><span>${machine(false, tape.length)}</span><div><b>${title} ${ask}</b><p>${tape.length === 1 ? L("Eine Nachricht von gestern Nacht", "One message from last night") : L(`${tape.length} Nachrichten von gestern Nacht`, `${tape.length} messages from last night`)}</p></div><button class="btn sm mint" aria-label="${L("Abhören", "Play")}" data-act="tape" data-v="${(tape.find((m) => !heard.has(m.id)) ?? tape[0]).id}">▶ <span class="lbl">${L("Abhören", "Play")}</span></button></div>`;
  const m = tape[at];
  return `<div class="tape open"><span>${machine(true, tape.length)}</span><div><b>${m.emoji && !m.avatar ? `<i class="tp-em">${m.emoji}</i>` : `<i class="tp-face">${m.avatar === "boss" ? art.boss(44) : art.caller(m.avatar, 44)}</i>`}${esc(m.name)} <small>${clock(m.time)} · ${at + 1}/${tape.length}</small></b><p class="tp-text">${qu(esc(m.text))}</p></div>
    <div class="tp-btns"><button class="btn sm pink" data-act="tapecall" data-v="${m.id}">📞 ${L("Zurückrufen", "Call back")}</button><button class="btn sm ghost" data-act="tapedel" data-v="${m.id}">🗑️ ${L("Löschen", "Delete")}</button>${tape.length > 1 ? `<button class="btn sm ghost" data-act="tape" data-v="${tape[(at + 1) % tape.length].id}">${L("Nächste", "Next")} ▶</button>` : `<button class="btn sm ghost" data-act="tape" data-v="">${L("Zu", "Close")}</button>`}</div></div>`;
}
export function playTape(id: string, tape: TapeView[], lang: Lang) {
  open = id;
  const m = tape.find((x) => x.id === id);
  if (!m) return;
  heard.add(id);
  sfx.beep();
  speak(m.voice, m.text, lang);
}
export const closeTape = () => void (open = "");
