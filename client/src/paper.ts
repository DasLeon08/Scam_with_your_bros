/** "The Evening Paper": hand in words blind, then read what became of them. */
import { GAPS, articleOf, pieces, type BestLine, type ClientMsg, type PaperView, type PaperWord, type PlayerView, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";
import { hush, speak } from "./voice";

export interface PaperDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  soundButton(): string;
  updateChat(): void;
  tickTimers(): void;
  card(best: BestLine): void;
  reward(hearts: number, extras: number, most: boolean): string;
}
type Printed = PaperView["articles"][number];

export function mountPaper(d: PaperDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap paper-game">
    <div class="panel sw-top" id="pa-top"></div>
    <div class="panel sw-left" id="pa-left"></div>
    <div class="panel sw-mid" id="pa-mid"></div>
    <div class="sw-right"><div class="panel sw-scores" id="pa-crew"></div>${d.chatPanel(230)}</div>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".paper-game")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const v = () => d.state().paperGame!;
  const isHost = () => d.state().hostId === d.me();
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  let midKey = "";
  let heard = "";
  let kept: string[] = [];

  /** The article with everybody's words in it. */
  const print = (x: Printed, vote: boolean, plain = false): string => {
    const def = articleOf(x.id)!;
    const word = (w: PaperWord | null, i: number) => {
      if (!w) return "…";
      const p: PlayerView | undefined = player(w.playerId);
      const mine = w.playerId === d.me();
      const inner = `${esc(w.text)}${w.hearts.length ? `<sup>${"❤️".repeat(Math.min(4, w.hearts.length))}</sup>` : ""}`;
      return `<${vote && !mine ? `button type="button" data-pa="heart" data-v="${i}"` : "span"} class="pa-word ${w.hearts.includes(d.me()) ? "on" : ""}" style="--c:${p?.color ?? "#c9c2da"}" title="${esc(w.name)}">${inner}</${vote && !mine ? "button" : "span"}>`;
    };
    const text = def.text[d.state().lang].slice(0, x.lines).map((line) => pieces(line, x.names).map((y) => (typeof y === "number" ? word(x.words[y], y) : esc(y))).join(""));
    return `<article class="pa-article ${plain ? "small" : ""}"><h2>${def.emoji} ${text[0]}</h2>${text.slice(1).map((y, i) => `<p class="${!plain && i === text.length - 2 ? "new" : ""}">${y}</p>`).join("")}</article>`;
  };
  const spoken = (x: Printed, n: number) => pieces(articleOf(x.id)!.text[d.state().lang][n], x.names).map((y) => (typeof y === "number" ? (x.words[y]?.text ?? "") : y)).join("");
  const masthead = () => `<div class="pa-head"><b>${L("Der Abendgurrer", "The Evening Coo")}</b><small>${L("Unabhängig, überparteilich, meistens falsch", "Independent, impartial, mostly wrong")}</small></div>`;

  /* ---------------- writing ---------------- */

  function desk(x: PaperView): string {
    const mine = x.desks.find((k) => k.playerId === d.me());
    if (!mine) return `<div class="sw-wait"><div class="rp-em">🗞️</div><h1>${L("Die Redaktion schreibt gerade", "The editors are writing")}</h1><p class="hint">${L("Du bist beim Vorlesen dabei. Gleich geht's los!", "You'll be there for the reading. Not long now!")}</p></div>`;
    return `<h1>🗞️ ${L("Die Redaktion braucht Wörter!", "The editors need words!")}</h1><p class="hint">${L("Wofür, wird nicht verraten. Je absurder, desto besser.", "What for is a secret. The more absurd, the better.")}</p>
      <form id="pa-form" autocomplete="off">${mine.asks.map((g, i) => `<label><span>${GAPS[g].emoji} ${GAPS[g].ask[uiLang()]}</span><input class="input" maxlength="28" data-word="${i}" value="${esc(kept[i] ?? "")}" placeholder="${L("z. B.", "e.g.")} ${esc(GAPS[g].hint[uiLang()])}" ${i === 0 ? 'id="pa-in"' : ""}></label>`).join("")}
      <button class="btn pink">${L("Abgeben", "Hand in")} ➤</button></form><div id="pa-foot"></div>`;
  }

  /* ---------------- the end ---------------- */

  const best = (x: PaperView) => {
    let top: { word: PaperWord; line: string; article: Printed } | null = null;
    for (const a of x.articles)
      a.words.forEach((w, i) => {
        if (!w || w.hearts.length <= (top?.word.hearts.length ?? 0)) return;
        const n = articleOf(a.id)!.text[d.state().lang].findIndex((line) => line.includes(`{${i}}`));
        top = { word: w, line: spoken(a, n), article: a };
      });
    return top as { word: PaperWord; line: string; article: Printed } | null;
  };
  function ending(x: PaperView): string {
    const words = x.articles.flatMap((a) => a.words).filter((w): w is PaperWord => !!w);
    const count = (id: string) => words.filter((w) => w.playerId === id).reduce((n, w) => n + w.hearts.length, 0);
    const rank = d.state().players.map((p) => count(p.id)).sort((a, b) => b - a);
    const mine = count(d.me());
    const top = best(x);
    return `${masthead()}<div class="pa-page scroll">${x.articles.length ? x.articles.map((a) => print(a, false, true)).join("") : `<p class="hint">${L("Heute ist nichts passiert.", "Nothing happened today.")}</p>`}</div>
      ${top ? `<div class="po-gold"><small>🏅 ${L("Wort des Abends", "Word of the evening")} · ${"❤️".repeat(Math.min(5, top.word.hearts.length))}</small>${qu(esc(top.word.text))} <span class="sub">– ${esc(top.word.name)}</span> <button type="button" class="btn xs ghost" data-pa="card">🖼️ ${L("Als Bild", "As a picture")}</button></div>` : ""}
      ${d.reward(mine, words.filter((w) => w.playerId === d.me()).length ? 1 : 0, rank.length > 1 && rank[0] > 0 && mine === rank[0])}
      <div class="row" style="justify-content:flex-end">${isHost() ? `<button class="btn ghost" data-pa="lobby">🏠 ${L("Zur Lobby", "To the lobby")}</button><button class="btn pink" data-pa="again">🔁 ${L("Nächste Ausgabe", "Next edition")}</button>` : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(player(d.state().hostId)?.name ?? "")}…</p>`}</div>`;
  }

  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-pa]");
    if (!el) return;
    switch (el.dataset.pa) {
      case "heart":
        sfx.tap();
        d.send({ t: "paper", do: "heart", word: Number(el.dataset.v) });
        break;
      case "edit":
        d.send({ t: "paper", do: "edit" });
        break;
      case "card": {
        const top = best(v());
        if (top) d.card({ name: L("Der Abendgurrer", "The Evening Coo"), caller: L("allen Lesern", "all readers"), text: top.line, delta: top.word.hearts.length });
        break;
      }
      case "stop":
        if (confirm(L("Die Zeitung für alle beenden?", "End the paper for everyone?"))) d.send({ t: "paper", do: "stop" });
        break;
      case "next":
      case "again":
      case "lobby":
        d.send({ t: "paper", do: el.dataset.pa });
        break;
    }
  });
  root.addEventListener("input", () => (kept = [...root.querySelectorAll<HTMLInputElement>("[data-word]")].map((x) => x.value)));
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    const empty = [...root.querySelectorAll<HTMLInputElement>("[data-word]")].find((x) => !x.value.trim());
    if (empty && document.activeElement !== empty) return empty.focus(); // Enter goes to the next gap
    sfx.send();
    d.send({ t: "paper", do: "words", words: [...root.querySelectorAll<HTMLInputElement>("[data-word]")].map((x) => x.value) });
  });

  function update() {
    const x = v();
    const s = d.state();
    const mine = x.desks.find((k) => k.playerId === d.me());
    const now = x.articles.at(-1);
    $("#pa-top")!.innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>🗞️ ${L("Abendzeitung", "Evening Paper")}</h2>${x.stage === "end" ? "" : `<span class="chip">${L("Artikel", "Article")} ${x.round + 1}/${x.rounds}</span>`}${x.stage === "write" ? `<span class="chip rp-clock">⏱ <span data-ends="${x.endsAt}"></span></span>` : ""}<span class="roomchip" style="margin-left:auto">${esc(s.code)}</span>${isHost() && x.stage !== "end" ? `<button class="btn xs ghost" data-pa="stop">${L("🏁 Beenden", "🏁 Finish")}</button>` : ""}${d.soundButton()}<button class="btn xs ghost" data-act="leave" title="${L("Raum verlassen", "Leave room")}">🚪</button>`;
    const key = `${x.stage === "heart" ? "read" : x.stage}:${x.round}:${mine ? (mine.done ? "done" : "open") : ""}:${x.stage === "end" ? s.hostId : ""}`;
    if (key !== midKey) {
      const [stage, round] = midKey.split(":");
      if (x.stage === "write" && (stage !== "write" || round !== String(x.round))) {
        kept = [];
        sfx.intel();
      }
      midKey = key;
      $("#pa-mid")!.className = `panel sw-mid st-${x.stage}`;
      $("#pa-mid")!.innerHTML = x.stage === "write" ? (mine?.done ? `<div class="sw-wait"><div class="rp-em">✔</div><h1>${L("Abgegeben!", "Handed in!")}</h1><p class="hint" id="pa-open"></p><button class="btn sm ghost" data-pa="edit">✏️ ${L("Ändern", "Change")}</button></div>` : desk(x)) : x.stage === "end" ? ending(x) : `${masthead()}<div class="pa-page scroll" id="pa-now"></div><div class="row" id="pa-foot"></div>`;
      if (x.stage === "write" && !document.body.classList.contains("phone")) $<HTMLInputElement>("#pa-in")?.focus();
      if (x.stage === "end") {
        hush();
        sfx.cash();
      }
    }
    if ($("#pa-open")) $("#pa-open")!.textContent = `${L("Es schreiben noch", "Still writing")}: ${x.desks.filter((k) => !k.done).map((k) => player(k.playerId)?.name ?? "?").join(", ")}`;
    if (now && $("#pa-now")) {
      const vote = x.stage === "heart" && x.voters > 0;
      const page = $("#pa-now")!;
      page.innerHTML = print(now, vote);
      page.scrollTop = page.scrollHeight;
      $("#pa-foot")!.innerHTML = `<span class="hint">${vote ? `❤️ ${L("Tipp auf das lustigste Wort!", "Tap the funniest word!")}` : x.stage === "heart" ? L("So steht es morgen in der Zeitung.", "That's what the paper will say tomorrow.") : L("Frisch aus der Druckerei…", "Hot off the press…")}</span>${vote ? `<span class="chip" style="margin-left:auto">⏱ <span data-ends="${x.endsAt}"></span></span>` : ""}${isHost() ? `<button class="btn xs ghost" data-pa="next" ${vote ? "" : 'style="margin-left:auto"'}>${L("Weiter ▶", "Next ▶")}</button>` : ""}`;
      const said = `${x.round}:${now.lines}`;
      if (x.stage === "read" && said !== heard) {
        heard = said;
        speak("gudrun", spoken(now, now.lines - 1), s.lang);
        sfx.up();
      }
    }
    $("#pa-left")!.innerHTML = `<div class="sw-face">${x.stage === "end" ? art.bossBig() : `<div class="pa-gudrun">${art.pigeon}</div>`}</div><p class="bubble">${qu(x.stage === "end" ? L("Das stimmt ALLES nicht! … Druckt mir zehn Stück.", "NONE of this is true! … Print me ten copies.") : x.stage === "write" ? L("Hier Gudrun, Chefredaktion. Ich brauche Wörter, und zwar schnell. Gurr!", "Gudrun here, editor-in-chief. I need words, and quickly. Coo!") : L("Alles streng recherchiert. Vom Fensterbrett aus.", "All thoroughly researched. From the windowsill."))}</p>`;
    const words = x.articles.flatMap((a) => a.words).filter((w): w is PaperWord => !!w);
    $("#pa-crew")!.innerHTML = `<h3>${x.stage === "write" ? `✍️ ${L("Es schreiben", "Writing")}` : `❤️ ${L("Herzen", "Hearts")}`}</h3>${s.players.map((q) => `<div class="${q.connected ? "" : "off"}">${art.bro(q.color, q.hair, 30, q.hat)}<b>${esc(q.name)}</b><span>${x.stage === "write" ? (x.desks.find((k) => k.playerId === q.id)?.done ? "✔" : "✍️") : words.filter((w) => w.playerId === q.id).reduce((n, w) => n + w.hearts.length, 0)}</span></div>`).join("")}`;
    d.updateChat();
    d.tickTimers();
  }
  return { key: "paper", update };
}
