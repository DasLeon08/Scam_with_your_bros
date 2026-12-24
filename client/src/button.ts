/** The red button, and what happens if somebody can't resist. Rules and texts: shared/src/button.ts. */
import { CREDITS, prankOf, type ButtonView, type PrankId } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";

export function buttonPanel(b: ButtonView, by: string, ask: string, esc: (x: unknown) => string): string {
  if (b.pressed) return `<div class="panel redbtn over"><b>🔴 ${L("Der rote Knopf", "The red button")} ${ask}<span class="t">−${b.stake}</span></b><p>${prankOf(b.pressed.prank)!.emoji} ${esc(by)} ${L("hat gedrückt. Natürlich.", "pressed it. Of course.")}</p></div>`;
  return `<div class="panel redbtn tier${b.tier}"><b>🔴 ${L("Brunos Wette", "Bruno's bet")} ${ask}<span class="t">±${b.stake} BB</span></b>
    <div><button type="button" class="big-red" data-act="press" aria-label="${L("Der rote Knopf", "The red button")}"><i></i></button><p>${qu(esc(b.line[uiLang()]))}</p></div></div>`;
}

const COLOURS = ["#ff5d8f", "#ffc63b", "#5be3b0", "#7cc8ff", "#b79bff"];
let running = 0;
/** One of eight pranks. It lies on top of everything and never catches a tap. */
export function playPrank(id: PrankId) {
  const p = prankOf(id)!;
  stopPrank();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div");
  el.className = `prank prank-${id}`;
  el.setAttribute("aria-hidden", "true");
  const spread = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
  if (id === "confetti") el.innerHTML = `<div class="confetti">${spread(90, (i) => `<i style="left:${(i * 37) % 100}%; background:${COLOURS[i % 5]}; animation-delay:${(i % 15) * 0.12}s; animation-duration:${2 + (i % 5) * 0.5}s"></i>`)}</div>`;
  if (id === "ducks") el.innerHTML = spread(16, (i) => `<span class="duck" style="top:${4 + ((i * 53) % 88)}%; animation-delay:${((i * 0.41) % 4).toFixed(2)}s; animation-duration:${3.4 + (i % 4) * 0.6}s; font-size:${40 + (i % 5) * 13}px"><i>🦆</i></span>`);
  if (id === "credits") el.innerHTML = `<div>${CREDITS.map((x, i) => `<p class="${i ? "" : "end"}">${x[uiLang()]}</p>`).join("")}</div>`;
  if (id === "disco") el.innerHTML = `${spread(6, (i) => `<s style="left:${8 + i * 16}%; top:${(i % 3) * 30}%; background:radial-gradient(circle, ${COLOURS[i % 5]}, transparent 65%); animation-delay:${-i * 0.9}s"></s>`)}<div class="dancer">${art.bossBig()}</div><div class="ball">${art.item.disco ?? "🪩"}</div>`;
  if (id === "curtain") el.innerHTML = `<u></u><u></u><b>${L("PAUSE", "INTERVAL")}</b>`;
  if (id === "bruno") el.innerHTML = `<div class="laugh">${art.bossBig()}<b>HA HA HA!</b></div>`;
  document.body.append(el);
  if (!calm && (id === "flip" || id === "tiny")) document.body.classList.add(`is-${id}`);
  if (id === "confetti") sfx.fireworks();
  else if (id === "curtain" || id === "credits") sfx.clap();
  else sfx.alarm();
  running = window.setTimeout(stopPrank, p.seconds * 1000);
}
export function stopPrank() {
  clearTimeout(running);
  document.querySelectorAll(".prank").forEach((x) => x.remove());
  document.body.classList.remove("is-flip", "is-tiny");
}
