/** Bruno's quiz: one question at a time, on every screen at once. */
import { QUIZ_BRUNO, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";

let shown = "";
/** Draws the quiz into the overlay (only when something has changed). */
export function drawQuiz(box: HTMLElement, s: RoomState, me: string, esc: (x: unknown) => string) {
  const q = s.quiz!;
  const mine = q.done.includes(me);
  const open = q.right < 0;
  const key = `${s.day}:${q.n}:${q.right}:${q.over}:${q.done.join()}:${uiLang()}`;
  if (box.querySelector(".quiz") && key === shown) return;
  const fresh = !box.querySelector(".quiz") || shown.split(":").slice(0, 4).join() !== key.split(":").slice(0, 4).join();
  shown = key;
  const say = QUIZ_BRUNO[uiLang()];
  const people = s.players.filter((p) => p.connected);
  const face = (id: string, w = 30) => { const p = s.players.find((x) => x.id === id); return p ? `<span title="${esc(p.name)}">${art.bro(p.color, p.hair, w, p.hat)}</span>` : ""; };
  const hit = q.picks[me] === q.right;
  const total = Object.values(q.scores).reduce((n, x) => n + x, 0);
  const line = q.over ? say.end[total === 0 ? 0 : total >= people.length * q.of ? 2 : 1] : open ? say.asks[q.n % say.asks.length] : (hit ? say.right : say.wrong)[q.n % 3];
  if (fresh) (q.over ? sfx.cash : open ? sfx.intel : hit ? sfx.up : sfx.oops)();
  const body = q.over
    ? `<h2>🧠 ${L("Ausgefragt!", "Quiz over!")}</h2><div class="qz-score">${people.map((p) => ({ p, n: q.scores[p.id] ?? 0 })).sort((a, b) => b.n - a.n).map(({ p, n }) => `<div>${face(p.id, 44)}<b>${esc(p.name)}</b><span>${"✔".repeat(n)}<i>${"✔".repeat(Math.max(0, q.of - n))}</i></span></div>`).join("")}</div><p class="qz-prize">${q.prize ? `💰 +${q.prize} Bro-Bucks ${L("in die Team-Kasse", "for the team wallet")}` : L("Heute gibt es nichts. Aber morgen!", "Nothing today. But tomorrow!")}</p><button class="btn pink" data-act="quizclose">${L("Fertig", "Done")}</button>`
    : `<div class="qz-top"><b>🧠 ${L("Frage", "Question")} ${q.n + 1}/${q.of}</b>${open ? `<span class="chip">⏱ <span data-ends="${q.endsAt}"></span></span>` : ""}<span class="qz-in">${q.done.map((id) => face(id)).join("")}</span></div>
      <h2>${esc(q.question)}</h2>
      <div class="qz-options">${q.options.map((x, i) => `<button type="button" data-act="quizpick" data-v="${i}" ${mine || !open ? "disabled" : ""} class="${open ? "" : i === q.right ? "right" : q.picks[me] === i ? "wrong" : "off"}"><i>${"ABCD"[i]}</i><b>${esc(x)}</b><span>${Object.entries(q.picks).filter(([, k]) => k === i).map(([id]) => face(id, 28)).join("")}</span></button>`).join("")}</div>
      <p class="hint">${!open ? "" : mine ? L("Abgegeben. Gleich wird aufgelöst.", "Locked in. The answer is coming.") : L("Einmal tippen, dann gilt es.", "One tap and it counts.")}</p>`;
  box.innerHTML = `<div class="overlay"><div class="dim"></div><div class="panel modal quiz" role="dialog" aria-label="${L("Brunos Quiz", "Bruno's quiz")}"><div class="qz-boss">${art.boss(96)}<p class="${open ? "" : hit || q.over ? "good" : "bad"}">${qu(line)}</p></div>${body}</div></div>`;
}
