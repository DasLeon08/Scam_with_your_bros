/** Events you can join in: they lie over the whole screen, also while you're on the phone. */
import type { Happening } from "@bros/shared";
import * as art from "./art";
import { L } from "./i18n";
import { sfx } from "./sound";

let shown = "";
const spot = (n: number, step: number, range: number, from: number) => from + ((n * step + 13) % range);

/** Draws the event once and then only takes away what is gone, so that nothing jumps. */
export function showEvent(box: HTMLElement, h: Happening | null, me: string, now: number, join: (n?: number) => void) {
  const key = h && (h.notes || h.taps !== undefined || h.wished) ? `${h.id}:${h.startedAt}` : "";
  if (box.dataset.ready !== "1") {
    box.dataset.ready = "1";
    shown = "";
    const tap = (e: Event) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-join]");
      if (!el || el.classList.contains("gone")) return;
      e.preventDefault();
      if (el.dataset.join !== "") {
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
  }
  if (key !== shown) {
    shown = key;
    box.innerHTML = !h || !key
      ? ""
      : h.notes
        ? h.notes.map((n) => `<button type="button" class="banknote" data-join="${n}" style="left:${spot(n, 37, 84, 4)}%; animation-delay:${((n * 9.5) / (Math.max(...h.notes!) + 1) - (now - h.startedAt) / 1000).toFixed(2)}s; --turn:${n % 2 ? 1 : -1}" aria-label="${L("Geldschein fangen", "Catch the banknote")}"><i>B</i><b>${h.worth}</b><i>B</i></button>`).join("")
        : h.taps !== undefined
          ? `<button type="button" class="thief" data-join="" aria-label="${L("Taube verscheuchen", "Shoo the pigeon")}">${art.thief}<span></span></button>`
          : `<button type="button" class="btn pink wish" data-join="">🎂 ${L("Gratulieren!", "Congratulate!")}</button>`;
  }
  if (!h || !key) return;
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
