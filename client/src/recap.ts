/** The week in pictures: one slide after the other, like holiday photos. */
import { COLORS, SLIDES, slideText, type EndingRow, type Slide } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";

const SECONDS = 6;

export function showRecap(box: HTMLElement, slides: Slide[], rows: EndingRow[], esc: (x: unknown) => string) {
  let at = 0;
  let timer = 0;
  const close = () => {
    clearTimeout(timer);
    document.removeEventListener("keydown", keys);
    box.innerHTML = "";
  };
  const go = (n: number) => {
    if (n >= slides.length) return close();
    at = Math.max(0, n);
    draw();
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight" || e.key === " ") (e.preventDefault(), go(at + 1));
    else if (e.key === "ArrowLeft") go(at - 1);
  };
  const draw = () => {
    clearTimeout(timer);
    // the overlay may have been taken away with the screen
    if (!box.isConnected) return close();
    const s = slides[at];
    const def = SLIDES[s.id];
    const lang = uiLang();
    const bro = rows.find((r) => r.playerId === s.b);
    sfx[s.id === "end" || s.id === "big" || s.id === "rita" ? "cash" : s.id === "oops" || s.id === "worst" || s.id === "refund" ? "oops" : "up"]();
    box.innerHTML = `<div class="overlay recap" role="dialog" aria-label="${L("Euer Rückblick", "Your week")}"><div class="dim"></div>
      <button class="btn xs ghost rc-close" data-rc="close">${L("Schliessen ✕", "Close ✕")}</button>
      <div class="rc-photo t${at % 3}" data-rc="next" style="--bg:${COLORS[at % COLORS.length]}">
        <div class="rc-pic"><span class="rc-em">${def.emoji}</span>${s.a ? `<span class="rc-caller">${art.caller(s.a === "rita" ? "rita" : s.a, 170)}</span>` : ""}${bro ? `<span class="rc-bro">${art.bro(bro.color, bro.hair, s.a ? 120 : 190, bro.hat)}</span>` : ""}${!s.a && !bro ? `<span class="rc-boss">${art.boss(170)}</span>` : ""}</div>
        <h2>${def.title[lang]}</h2>${def.quote ? `<blockquote>${qu(esc(s.t))}</blockquote>` : ""}<p>${esc(slideText(s, lang))}</p></div>
      <div class="rc-nav"><button class="btn sm ghost" data-rc="prev" ${at ? "" : "disabled"} aria-label="${L("Zurück", "Back")}">◀</button><span>${slides.map((_, i) => `<i class="${i === at ? "now" : i < at ? "done" : ""}"></i>`).join("")}</span><button class="btn sm pink" data-rc="next">${at === slides.length - 1 ? L("Fertig", "Done") : L("Weiter ▶", "Next ▶")}</button></div></div>`;
    if (at < slides.length - 1) timer = window.setTimeout(() => go(at + 1), SECONDS * 1000);
  };
  box.onclick = (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>("[data-rc]")?.dataset.rc;
    if (!what) return;
    e.stopPropagation();
    if (what === "close") close();
    else go(at + (what === "prev" ? -1 : 1));
  };
  document.addEventListener("keydown", keys);
  draw();
}
