/** Four events with a hand movement of their own: buckets below leaks, ants to shoo, ice to knock off, a cat to stroke. */
import type { Happening, PlayerView } from "@bros/shared";
import * as art from "./art";
import { L } from "./i18n";
import { sfx } from "./sound";
import { S } from "./svg";

export const isTrouble = (h: Happening) => h.id === "leak" || h.id === "ants" || h.id === "frost" || h.id === "cat";

/** She lies where everybody wants to type. */
const lyingCat = S(230, `<path d="M190 70 Q226 66 222 38 Q220 20 208 24 Q212 44 184 52Z" fill="#ff9f4d"/><path d="M40 84 Q38 48 84 44 Q150 30 188 56 Q206 74 192 88 Q120 98 52 94Z" fill="#ffb04d"/><path d="M96 46 L102 62 M118 42 L122 60 M140 42 L142 58" stroke="#d9772b" stroke-width="5"/>
  <path d="M22 46 L20 18 L40 30 Q54 25 68 30 L88 18 L86 46 Q92 74 54 78 Q16 74 22 46Z" fill="#ffb04d"/><path d="M27 34 L26 25 L34 30Z M81 34 L82 25 L74 30Z" fill="#ff9db8" stroke="none"/><path d="M48 30 L50 40 M54 29 V41 M60 30 L58 40" stroke="#d9772b" stroke-width="3.500"/>
  <path class="eyes" d="M33 50 Q40 57 47 50 M61 50 Q68 57 75 50" fill="none" stroke-width="3.500"/><path d="M50 58 H58 L54 62Z" fill="#ff5d8f" stroke-width="2"/><path d="M54 62 Q50 68 45 65 M54 62 Q58 68 63 65" fill="none" stroke-width="2.500"/><path d="M28 60 L10 57 M28 65 L11 67 M80 60 L98 57 M80 65 L97 67" stroke-width="2"/>
  <path d="M58 92 Q56 82 68 82 H84 Q92 84 90 92Z M104 93 Q102 84 114 83 H130 Q138 85 136 93Z" fill="#fff"/>`, "0 0 230 104");
const bucket = S(58, `<path d="M20 38 Q50 4 80 38" fill="none" stroke-width="4"/><path d="M16 38 H84 L74 92 H26Z" fill="#7cc8ff"/><ellipse cx="50" cy="38" rx="34" ry="9" fill="#d6f0ff"/><path d="M34 54 L38 80" stroke="#fff" stroke-width="5"/>`);

let shown = "";
let petted = { x: 0, y: 0, way: 0, at: 0 };

/** Draws it when it starts, and afterwards only what has changed. */
export function trouble(box: HTMLElement, h: Happening, players: PlayerView[], me: string, join: (n?: number) => void) {
  const key = `${h.id}:${h.startedAt}`;
  let el = box.querySelector<HTMLElement>(".trouble");
  if (!el || shown !== key) {
    shown = key;
    box.innerHTML = `<div class="trouble ${h.id}"></div>`;
    el = box.querySelector<HTMLElement>(".trouble")!;
    if (h.id === "leak") el.innerHTML = `<div class="flood"><i></i></div><div class="drips"></div>`;
    if (h.id === "ants")
      el.innerHTML = h.notes!.map((n) => `<button type="button" class="ant ${n % 2 ? "back" : ""}" data-n="${n}" style="top:${8 + ((n * 31) % 78)}%; animation-duration:${(7 + (n % 4) * 1.6).toFixed(1)}s; animation-delay:${-((n * 2.3) % 7).toFixed(1)}s" aria-label="${L("Ameise verscheuchen", "Shoo the ant")}"><span>🐜</span></button>`).join("");
    if (h.id === "cat") {
      el.innerHTML = `<div class="kitty" role="button" tabindex="0" aria-label="${L("Katze streicheln", "Stroke the cat")}">${lyingCat}<div class="purr"><i></i></div><b>${L("Streichel mich!", "Stroke me!")}</b></div>`;
      const cat = el.querySelector<HTMLElement>(".kitty")!;
      // moving over her counts, with a finger or with the mouse; no need to press
      cat.addEventListener("pointermove", (e) => {
        petted.way += Math.min(60, Math.hypot(e.clientX - petted.x, e.clientY - petted.y));
        petted.x = e.clientX;
        petted.y = e.clientY;
        if (petted.way < 60 || Date.now() - petted.at < 130) return;
        petted = { ...petted, way: 0, at: Date.now() };
        stroke(cat, join);
      });
      cat.addEventListener("pointerdown", (e) => {
        petted.x = e.clientX;
        petted.y = e.clientY;
        e.preventDefault();
      });
      cat.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          stroke(cat, join);
        }
      });
    }
    const tap = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("button[data-n]");
      if (!b || b.classList.contains("gone")) return;
      e.preventDefault();
      const n = b.dataset.n === "" ? undefined : Number(b.dataset.n);
      if (h.id !== "frost") b.classList.add("gone");
      else {
        b.classList.remove("hit");
        void b.offsetWidth;
        b.classList.add("hit");
      }
      (h.id === "leak" ? sfx.bonk : h.id === "frost" ? sfx.tap : sfx.poke)();
      join(n);
    };
    el.addEventListener("pointerdown", tap);
    el.addEventListener("click", (e) => (e as MouseEvent).detail === 0 && tap(e));
  }
  if (h.id === "leak") {
    el.querySelector<HTMLElement>(".flood")!.style.height = `${Math.round(h.water! * 0.45)}%`;
    const list = el.querySelector<HTMLElement>(".drips")!;
    const ids = new Set(h.drips!.map((d) => String(d.id)));
    for (const b of [...list.children] as HTMLElement[]) if (!ids.has(b.dataset.n!) && !b.classList.contains("gone")) b.classList.add("gone");
    for (const d of h.drips!) {
      if (list.querySelector(`[data-n="${d.id}"]`)) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "drip";
      b.dataset.n = String(d.id);
      b.style.left = `${d.x}%`;
      b.style.top = `${d.y}%`;
      b.setAttribute("aria-label", L("Eimer unterstellen", "Put a bucket below"));
      b.innerHTML = `<span><i>💧</i><i>💧</i></span>${bucket}`;
      list.append(b);
      setTimeout(() => list.children.length > 14 && list.firstElementChild?.remove());
    }
  }
  if (h.id === "ants") for (const b of el.querySelectorAll<HTMLElement>(".ant")) if (!h.notes!.includes(Number(b.dataset.n))) b.classList.add("gone");
  if (h.id === "cat") {
    const kitty = el.querySelector<HTMLElement>(".kitty")!;
    const all = Number((kitty.dataset.all ??= String(h.taps)));
    kitty.querySelector<HTMLElement>(".purr i")!.style.width = `${Math.round(100 - (Math.max(0, h.taps!) / Math.max(1, all)) * 100)}%`;
    if (h.taps! <= 0) {
      kitty.classList.add("happy");
      kitty.querySelector("b")!.textContent = "Prrrrrrr. ❤️";
    }
  }
  if (h.id === "frost") {
    const mine = h.ice![me] ?? 0;
    const mates = players.map((p, n) => ({ p, n, ice: h.ice![p.id] ?? 0 })).filter((x) => x.p.id !== me && x.ice > 0 && x.p.connected);
    const state = JSON.stringify([mine, mates.map((x) => [x.n, x.ice])]);
    if (el.dataset.state === state) return;
    el.dataset.state = state;
    const block = (p: PlayerView | undefined, n: string, ice: number, size: number) => `<button type="button" class="block" data-n="${n}" style="--ice:${Math.min(1, ice / 7).toFixed(2)}" aria-label="${L("Eis abklopfen", "Knock off the ice")}">${p ? art.bro(p.color, p.hair, size, p.hat) : ""}<i></i><b>${ice}</b></button>`;
    el.classList.toggle("free", !mine);
    el.innerHTML = mine
      ? `<div class="panel icebox">${block(players.find((p) => p.id === me), "", mine, 96)}<p>${L("Du bist eingefroren! Klopf dich frei.", "You are frozen! Knock yourself free.")}</p>${mates.length ? `<small>${L("Einem anderen helfen geht doppelt so schnell:", "Helping somebody else is twice as fast:")}</small><div class="mates">${mates.map((x) => block(x.p, String(x.n), x.ice, 46)).join("")}</div>` : ""}</div>`
      : mates.length
        ? `<div class="panel icebox small"><p>${L("Du bist frei! Hilf den anderen:", "You are free! Help the others:")}</p><div class="mates">${mates.map((x) => block(x.p, String(x.n), x.ice, 46)).join("")}</div></div>`
        : "";
  }
}
function stroke(cat: HTMLElement, join: (n?: number) => void) {
  cat.classList.remove("petted");
  void cat.offsetWidth;
  cat.classList.add("petted");
  sfx.purr();
  join();
}
