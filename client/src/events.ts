/** Events you can join in: they lie over the whole screen, also while you're on the phone. */
import { INSPECTION, INSPECTOR, KEYS, answersOf, keyName, suspicionOf, type Happening, type Lang, type PlayerView } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";
import { speak } from "./voice";
import { isTrouble, trouble } from "./trouble";

let shown = "";
const spot = (n: number, step: number, range: number, from: number) => from + ((n * step + 13) % range);

/** Draws the event once and then only takes away what is gone, so that nothing jumps. */
export function showEvent(box: HTMLElement, h: Happening | null, me: string, now: number, join: (n?: number) => void, room: { lang: Lang; busy: boolean; name: (id: string) => string; players: PlayerView[] }) {
  if (h && isTrouble(h) && now < h.endsAt) {
    shown = `${h.id}:${h.startedAt}`;
    return trouble(box, h, room.players, me, join);
  }
  const key = h && !isTrouble(h) && (h.notes || h.taps !== undefined || h.wished || h.inspect || h.menu) ? `${h.id}:${h.startedAt}` : "";
  if (box.dataset.ready !== "1") {
    box.dataset.ready = "1";
    shown = "";
    const tap = (e: Event) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-join]");
      if (!el || el.classList.contains("gone")) return;
      e.preventDefault();
      if (el.dataset.key) {
        sfx.key(Number(el.dataset.join)); // the keys stay
        join(Number(el.dataset.join));
      } else if (el.dataset.join !== "") {
        el.classList.add("gone"); // at once; the server has the last word on who gets the money
        sfx.up();
        join(Number(el.dataset.join));
      } else {
        sfx.poke();
        join();
      }
    };
    box.addEventListener("pointerdown", tap);
    box.addEventListener("click", (e) => (e as MouseEvent).detail === 0 && tap(e)); // Enter on the keyboard
    // the number keys work, too, unless somebody is writing
    const digits = (e: KeyboardEvent) => {
      if (!box.isConnected) return document.removeEventListener("keydown", digits);
      const keys = box.querySelector(".hotline:not(.busy) .hl-keys");
      if (!keys || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName ?? "") || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = KEYS.find((x) => keyName(x) === e.key);
      if (k !== undefined) keys.querySelector<HTMLElement>(`[data-join="${k}"]`)?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
    };
    document.addEventListener("keydown", digits);
  }
  if (key !== shown) {
    shown = key;
    box.innerHTML = !h || !key
      ? ""
      : h.notes
        ? h.notes.map((n) => `<button type="button" class="banknote" data-join="${n}" style="left:${spot(n, 37, 84, 4)}%; animation-delay:${((n * 9.5) / (Math.max(...h.notes!) + 1) - (now - h.startedAt) / 1000).toFixed(2)}s; --turn:${n % 2 ? 1 : -1}" aria-label="${L("Geldschein fangen", "Catch the banknote")}"><i>B</i><b>${h.worth}</b><i>B</i></button>`).join("")
        : h.menu
          ? `<div class="hotline panel" role="group" aria-label="${L("Die Hotline", "The hotline")}"></div>`
        : h.inspect
          ? `<div class="inspector panel" role="group" aria-label="${L("Die Inspektion", "The inspection")}"></div>`
        : h.taps !== undefined
          ? `<button type="button" class="thief" data-join="" aria-label="${L("Taube verscheuchen", "Shoo the pigeon")}">${art.thief}<span></span></button>`
          : `<button type="button" class="btn pink wish" data-join="">🎂 ${L("Gratulieren!", "Congratulate!")}</button>`;
  }
  if (!h || !key) return;
  if (h.menu) return hotline(box.querySelector<HTMLElement>(".hotline")!, h, room);
  if (h.inspect) return inspector(box.querySelector<HTMLElement>(".inspector")!, h, me);
  if (h.notes) for (const el of box.querySelectorAll<HTMLElement>(".banknote")) if (!h.notes.includes(Number(el.dataset.join))) el.classList.add("gone");
  if (h.taps !== undefined) {
    const el = box.querySelector<HTMLElement>(".thief")!;
    el.style.left = `${spot(h.taps, 47, 62, 10)}%`;
    el.style.top = `${spot(h.taps, 29, 46, 18)}%`;
    el.querySelector("span")!.textContent = h.taps > 0 ? `${h.taps}×` : L("Gurr!", "Coo!");
    el.classList.toggle("gone", h.taps <= 0);
  }
  if (h.wished) box.querySelector(".wish")!.classList.toggle("gone", h.wished.includes(me));
}

/** The inspector: what he points at, three excuses, and how suspicious he is by now. */
let before = "";
function inspector(el: HTMLElement, h: Happening, me: string) {
  const i = h.inspect!;
  const lang = uiLang();
  const him = INSPECTOR[lang];
  const x = suspicionOf(i.id);
  const state = `${h.startedAt}:${i.n}:${i.said ? 1 : 0}:${i.end}:${lang}`;
  if (before === state && el.childElementCount) return;
  if (before !== state) (i.end ? (i.end === "busted" ? sfx.oops : sfx.cash) : i.said ? (i.said.ok ? sfx.up : sfx.oops) : sfx.tap)();
  before = state;
  const strikes = `<span class="in-strikes" title="${L("Verdacht", "Suspicion")}">${Array.from({ length: INSPECTION.strikes }, (_, n) => `<i class="${n < i.strikes ? "on" : ""}">🔍</i>`).join("")}</span>`;
  const head = `<div class="in-head">${art.caller("penibel", 74)}<div><b>${him.name} <button type="button" class="ask" data-act="book" data-v="inspection" title="${L("Im Handbuch nachschlagen", "Look it up in the handbook")}" aria-label="${L("Im Handbuch nachschlagen", "Look it up in the handbook")}">?</button></b><small>${L("Amt für Ordentlichkeit", "Office of Neatness")}</small>${strikes}</div>${i.end ? "" : `<span class="in-n">${i.n}/${INSPECTION.questions}<br><i data-ends="${i.until}"></i></span>`}</div>`;
  if (i.end || !x) {
    el.innerHTML = `${head}<p class="in-say">${qu(him[i.end || "bye"])}</p>`;
    el.dataset.end = i.end;
    return;
  }
  delete el.dataset.end;
  const answers = answersOf(x, i.order, lang);
  el.innerHTML = `${head}<p class="in-say">${i.said ? qu(i.said.line) : `${x.emoji} ${qu(x.ask[lang])}`}</p>
    <div class="in-answers">${answers.map((a, n) => `<button type="button" ${i.said ? "disabled" : `data-join="${n}"`} class="${i.said ? (i.order[n] === 0 ? "good" : i.said.choice === n ? "bad" : "off") : ""}">${a}${i.said?.choice === n && i.said.playerId !== me ? " 👈" : ""}</button>`).join("")}</div>
    <small class="in-hint">${i.said ? (i.said.choice < 0 ? L("Zu langsam!", "Too slow!") : i.said.ok ? L("🌷 Puh. Das hat er geglaubt.", "🌷 Phew. He believed it.") : L("🥀 Das war zu ehrlich.", "🥀 That was too honest.")) : L("Die erste Antwort zählt!", "The first answer counts!")}</small>`;
}

/** The hotline: what the voice says, how far we are, and the keys. On the phone already? Then only watch. */
function hotline(el: HTMLElement, h: Happening, room: { lang: Lang; busy: boolean; name: (id: string) => string }) {
  const m = h.menu!;
  const state = `${h.startedAt}:${m.n}:${m.stage}:${m.wrong}:${m.text}`;
  el.classList.toggle("busy", room.busy);
  if (before === state && el.childElementCount) return;
  const fresh = before !== state;
  before = state;
  if (fresh) {
    if (m.stage === "human") sfx.cash();
    else if (m.stage === "hold") sfx.oops();
    else if (m.n) sfx.up();
    if (!room.busy) speak("hotline", m.text, room.lang);
  }
  const key = m.key === null ? "" : `<small class="${m.ok ? "good" : "bad"}">${m.ok ? "✔" : "✘"} ${keyName(m.key)} · ${room.name(m.by)}</small>`;
  el.dataset.stage = m.stage;
  el.innerHTML = `<div class="hl-top"><b>📵 ${L("Hotline", "Hotline")} <button type="button" class="ask" data-act="book" data-v="hotline" title="${L("Im Handbuch nachschlagen", "Look it up in the handbook")}" aria-label="${L("Im Handbuch nachschlagen", "Look it up in the handbook")}">?</button></b><span class="hl-dots">${Array.from({ length: m.of }, (_, i) => `<i class="${i < m.n ? "on" : i === m.n ? "now" : ""}"></i>`).join("")}</span><span class="t" data-ends="${h.endsAt}"></span></div>
    <p class="hl-say">${m.stage === "hold" ? "🎵 " : m.stage === "human" ? "🙋 " : "🤖 "}${m.text}</p>${key}
    ${m.stage === "human" ? "" : `<div class="hl-keys">${KEYS.map((k) => `<button type="button" data-key="1" data-join="${k}" ${m.stage === "hold" ? "disabled" : ""}>${keyName(k)}</button>`).join("")}</div>`}`;
  if (m.stage === "human") el.querySelector(".t")?.remove();
}
