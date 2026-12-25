/** "The hot line": one caller after the other, three sentences, a few seconds. Rules: shared/src/rush.ts. */
import { RUSH_RANKS, pack, rushRank, rushTimes, type ClientMsg, type RoomState, type RushLine, type RushView } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { brand } from "./logo";
import { sfx } from "./sound";

export interface RushDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  now(): number;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  soundButton(): string;
  updateChat(): void;
  tickTimers(): void;
  /** At the end: XP and records. Says whether it is a personal best. */
  reward(score: number, best: number): string;
}
const KEYS = ["A", "B", "C"];

export function mountRush(d: RushDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap rush-game">
    <div class="panel sw-top" id="ru-top"></div>
    <div class="panel ru-main" id="ru-main"></div>
    <div class="sw-right ru-right"><div class="panel ru-team" id="ru-team"></div>${d.chatPanel(270)}</div>
    <div class="fl-over" id="ru-over"></div>
  </section>`;
  const $ = (id: string) => d.stage.querySelector<HTMLElement>(`#${id}`)!;
  const mine = () => d.state().rush?.lines[d.me()];
  let drawn = "";
  let heard = "";
  let ended = false;
  let raf = 0;

  const pick = (i: number) => {
    const x = mine();
    if (!x || x.picked >= 0 || i >= x.options.length) return;
    d.send({ t: "rush", do: "pick", n: x.n, i });
    // the button reacts at once, the answer comes from the server
    d.stage.querySelectorAll<HTMLElement>("[data-ru=pick]").forEach((b) => { b.classList.toggle("o-sent", Number(b.dataset.v) === i); (b as HTMLButtonElement).disabled = true; });
  };
  d.stage.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-ru]");
    if (!b || b.hasAttribute("disabled")) return;
    if (b.dataset.ru === "pick") return pick(Number(b.dataset.v));
    sfx.tap();
    const what = b.dataset.ru as "again" | "lobby" | "stop";
    if (what !== "stop" || confirm(L("Schon auflegen? Eure Punkte zählen.", "Hang up already? Your points count."))) d.send({ t: "rush", do: what });
  });
  const keys = (e: KeyboardEvent) => {
    if (!d.stage.isConnected || !d.stage.querySelector(".rush-game")) return void document.removeEventListener("keydown", keys);
    if ((e.target as HTMLElement).matches?.("input, textarea")) return;
    const i = ["1", "2", "3"].indexOf(e.key) >= 0 ? Number(e.key) - 1 : KEYS.indexOf(e.key.toUpperCase());
    if (i >= 0) pick(i);
  };
  document.addEventListener("keydown", keys);

  const hearts = (v: RushView) => `<span class="ru-lives" aria-label="${v.lives} ${L("Leben", "lives")}">${Array.from({ length: v.most }, (_, i) => `<i class="${i < v.lives ? "" : "is-lost"}">${i < v.lives ? "❤️" : "🖤"}</i>`).join("")}</span>`;
  const card = (x: RushLine) => {
    const p = pack(uiLang()).persona(x.persona);
    const real = pack(d.state().lang).persona(x.persona) ?? p;
    if (!p || !real) return "";
    const state = x.picked < 0 ? "ask" : x.picked === x.right ? "yes" : "no";
    return `<div class="ru-card is-${state}"><div class="ru-face" style="background:${esc(real.bg ?? "#ffe27a")}">${art.caller(real.avatar, 210, state !== "ask" && x.kind === "baiter" && x.picked === x.right)}<span class="ru-stamp">${state === "yes" ? "✔" : state === "no" ? "✘" : ""}</span></div>
      <div class="ru-say"><b>${esc(real.name)}</b><div class="ru-traits">${real.traits.slice(0, 3).map((t: string) => `<span class="chip">${esc(t)}</span>`).join("")}</div><p>${qu(esc(state === "ask" ? x.ask : x.reply))}</p>${x.won ? `<em class="ru-won">+${x.won}</em>` : ""}</div></div>
      <div class="ru-time"><i id="ru-bar"></i></div>
      <div class="ru-options">${x.options.map((o, i) => `<button type="button" data-ru="pick" data-v="${i}" class="${x.picked >= 0 ? (i === x.right ? "o-right" : i === x.picked ? "o-wrong" : "o-dim") : ""}" ${x.picked >= 0 ? "disabled" : ""}><kbd>${KEYS[i]}</kbd><span>${esc(o)}</span></button>`).join("")}</div>`;
  };
  const frame = () => {
    if (!d.stage.isConnected || !d.stage.querySelector(".rush-game")) return;
    raf = requestAnimationFrame(frame);
    const v = d.state().rush;
    const bar = $("ru-bar");
    const x = mine();
    if (bar && x) {
      const left = x.picked >= 0 ? Number(bar.dataset.left ?? 0) : Math.max(0, Math.min(1, (x.endsAt - d.now()) / (x.endsAt - x.startAt)));
      if (x.picked < 0) bar.dataset.left = String(left);
      bar.style.transform = `scaleX(${left.toFixed(3)})`;
      bar.className = left < 0.3 ? "is-late" : "";
    }
    const count = d.stage.querySelector<HTMLElement>("#ru-count");
    if (count && v?.stage === "ready") count.textContent = String(Math.max(1, Math.ceil((v.endsAt - d.now()) / 1000)));
  };
  raf = requestAnimationFrame(frame);
  void raf;

  const update = () => {
    const s = d.state();
    const v = s.rush;
    if (!v) return;
    const host = s.hostId === d.me();
    const times = rushTimes(v.combo);
    $("ru-top").innerHTML = `${brand()}<h2>⚡ ${L("Der heisse Draht", "The Hot Line")}</h2>${hearts(v)}<span class="ru-score">${v.score}</span><span class="chip ru-combo x${times} ${v.combo ? "on" : ""}">${v.combo ? `🔥 ${v.combo}` : L("Serie", "Combo")}${times > 1 ? ` · ×${times}` : ""}</span>${d.soundButton()}${host && v.stage === "play" ? `<button class="btn xs ghost" data-ru="stop" title="${L("Aufhören", "Stop")}">🏁</button>` : ""}<button class="btn xs ghost" data-act="leave" title="${L("Raum verlassen", "Leave room")}">🚪</button>`;
    const x = v.lines[d.me()];
    const html = v.stage === "ready" ? `<div class="ru-ready"><b id="ru-count">3</b><h1>${L("Ein Anrufer, drei Sätze: Was will er hören?", "One caller, three sentences: what do they want to hear?")}</h1><p>${L("Schau auf die Schilder unter dem Namen. Wer schnell ist, bekommt mehr Punkte. Verdächtige einfach auflegen!", "Look at the labels below the name. Be quick for more points. If somebody is suspicious, just hang up!")}</p></div>`
      : x ? card(x) : v.stage === "play" ? `<div class="ru-ready"><h1>☎️ …</h1></div>` : "";
    if (html !== drawn) $("ru-main").innerHTML = drawn = html;
    // a sound for my own answer, once
    if (x && x.picked >= 0 && heard !== `${s.game}:${x.n}`) {
      heard = `${s.game}:${x.n}`;
      (x.picked === x.right ? (rushTimes(v.combo) > rushTimes(v.combo - 1) ? sfx.up : sfx.cash) : sfx.down)();
    }
    const people = s.players.filter((p) => p.connected);
    $("ru-team").innerHTML = `<h3>☎️ ${L("Eure Leitungen", "Your lines")}</h3>${people.map((p) => {
      const l = v.lines[p.id];
      const t = v.team.find((y) => y.id === p.id);
      const who = l && pack(s.lang).persona(l.persona);
      return `<div class="ru-line ${l ? (l.picked < 0 ? "" : l.picked === l.right ? "is-yes" : "is-no") : ""}">${art.bro(p.color, p.hair, 34, p.hat)}<b>${esc(p.name)}</b>${who ? art.caller(who.avatar, 30) : ""}<span>${l ? (l.picked < 0 ? "…" : l.picked === l.right ? "✔" : "✘") : ""}</span><small>${t?.hits ?? 0}</small></div>`;
    }).join("")}<p class="hint">${L("Leben und Serie gehören euch allen.", "Lives and combo belong to all of you.")}</p>`;
    if (v.stage === "end" && !ended) {
      ended = true;
      const rank = rushRank(v.score);
      const next = RUSH_RANKS.find((r) => r.from > v.score);
      (v.score >= RUSH_RANKS[2].from ? sfx.up : sfx.hangup)();
      const top = [...v.team].sort((a, b) => b.hits - a.hits);
      $("ru-over").className = "fl-over on";
      $("ru-over").innerHTML = `<div class="panel fl-card ru-end"><small>${L("Leitung überhitzt", "The line has overheated")}</small><h1>${rank.emoji} ${esc(rank.name[uiLang()])}</h1><b class="ru-big">${v.score}</b>
        <p>${v.hits} ${L("überzeugt", "convinced")} · ${L("längste Serie", "longest combo")} ${v.best}${next ? ` · ${L("bis", "until")} ${next.emoji} ${esc(next.name[uiLang()])}: ${next.from - v.score}` : ""}</p>
        ${top.length > 1 ? `<div class="ru-top3">${top.slice(0, 8).map((t) => { const p = s.players.find((y) => y.id === t.id); return p ? `<span>${art.bro(p.color, p.hair, 40, p.hat)}<b>${esc(p.name)}</b> ${t.hits}</span>` : ""; }).join("")}</div>` : ""}
        ${d.reward(v.score, v.best)}
        <div class="row" style="justify-content:center; gap:10px">${host ? `<button class="btn ghost" data-ru="lobby">🏠 Lobby</button><button class="btn pink" data-ru="again">⚡ ${L("Noch einmal!", "Once more!")}</button>` : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(s.players.find((p) => p.id === s.hostId)?.name ?? "…")}</p>`}</div></div>`;
    } else if (v.stage !== "end" && ended) {
      ended = false;
      drawn = "";
      $("ru-over").className = "fl-over";
      $("ru-over").innerHTML = "";
    }
    d.updateChat();
    d.tickTimers();
  };
  return { key: "rush", update };
}
