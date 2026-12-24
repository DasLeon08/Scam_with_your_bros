/** "Pass it on": writing blind, one sentence each, and then the caller hears the whole story. */
import { INGREDIENTS, POST_STEPS, shortName, usesIngredient, type BestLine, type ClientMsg, type Pack, type PlayerView, type PostView, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";
import { hush, speak } from "./voice";

export interface PostDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  world(): Pack;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  soundButton(): string;
  updateChat(): void;
  tickTimers(): void;
  card(best: BestLine): void;
  reward(hearts: number, extras: number, most: boolean): string;
}

export function mountPost(d: PostDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap post">
    <div class="panel sw-top" id="po-top"></div>
    <div class="panel sw-left" id="po-left"></div>
    <div class="panel sw-mid" id="po-mid"></div>
    <div class="sw-right"><div class="panel sw-scores" id="po-crew"></div>${d.chatPanel(230)}</div>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".post")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  let midKey = "";
  let sent = "";
  let editing = true;
  let heard = "";
  const v = () => d.state().post!;
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  const face = (id: string, w: number) => (id === "paul" ? art.intern(w) : ((p?: PlayerView) => (p ? art.bro(p.color, p.hair, w, p.hat) : art.unknown(w)))(player(id)));
  const isHost = () => d.state().hostId === d.me();
  const persona = (id: string) => d.world().persona(id);
  const first = shortName;
  const things = (id: string) => d.world().scheme(id);
  type Story = PostView["stories"][number];
  type Line = Story["lines"][number];

  /* ---------------- writing ---------------- */

  function desk(x: PostView): string {
    const step = POST_STEPS[x.step];
    const mine = x.desks.find((k) => k.playerId === d.me());
    const dots = `<div class="po-steps">${POST_STEPS.map((s, i) => `<i class="${i < x.step ? "done" : i === x.step ? "now" : ""}" title="${s.title[uiLang()]}">${s.emoji}</i>`).join("")}</div>`;
    if (!mine) return `${dots}<div class="sw-wait"><div class="rp-em">📜</div><h1>${L("Die Geschichten entstehen gerade", "The stories are being written")}</h1><p class="hint">${L("Du bist beim Vorlesen dabei. Gleich geht's los!", "You'll be there for the reading. It won't be long!")}</p></div>`;
    const scheme = mine.schemeId ? things(mine.schemeId) : undefined;
    const x1 = INGREDIENTS[mine.ingredient];
    return `${dots}<h1>${step.emoji} ${step.title[uiLang()]}</h1><p class="po-ask">${step.ask[uiLang()]}</p>
      ${scheme ? `<div class="sw-scheme"><small>${L("Darum geht es", "This is what it's about")}</small><b>${scheme.emoji} ${qu(esc(scheme.title))}</b></div>` : ""}
      ${mine.last ? `<div class="po-fold"><small>${L("Der Satz davor. Mehr siehst du nicht!", "The sentence before. That's all you get to see!")}</small><p>${qu(esc(mine.last))}</p></div>` : ""}
      <div class="po-ing" id="po-ing"><span>${x1.emoji}</span><div><b>${L("Deine Zutat", "Your ingredient")}: ${x1[uiLang()]}</b><small>${L("Bring sie im Satz unter, dann gibt es Extra-Vertrauen", "Put it into your sentence for extra trust")}</small></div></div>
      <form class="row" data-pform="write" autocomplete="off"><textarea class="input" id="po-in" maxlength="160" rows="2" placeholder="${step.hint[uiLang()]}"></textarea><button class="btn sm pink">${L("Weitergeben", "Pass it on")} ➤</button></form>
      <div class="row" id="po-foot"></div>`;
  }

  /* ---------------- reading ---------------- */

  const lineView = (s: Story, l: Line, k: number, vote: boolean) => {
    const p = persona(s.personaId);
    const x1 = l.ingredient >= 0 ? INGREDIENTS[l.ingredient] : undefined;
    const mine = l.playerId === d.me();
    const hearts = l.hearts.length;
    const unheard = s.cut > 0 && k >= s.cut;
    const say = `<div class="msg mate po-line ${unheard ? "unheard" : ""}">${vote ? `<button type="button" class="po-heart ${l.hearts.includes(d.me()) ? "on" : ""}" data-po="heart" data-v="${k}" ${mine ? "disabled" : ""} aria-label="${L("Bester Satz", "Best sentence")}">${l.hearts.includes(d.me()) ? "❤️" : "🤍"}${hearts ? `<b>${hearts}</b>` : ""}</button>` : hearts ? `<span class="po-heart on">❤️<b>${hearts}</b></span>` : ""}<div class="bubble"><span class="who">${POST_STEPS[k]?.emoji ?? ""} ${esc(l.name)}${mine ? ` ${L("(du)", "(you)")}` : ""}</span>${esc(l.text)}${x1 ? ` <span class="chip po-chip">${x1.emoji} +</span>` : ""}${l.delta !== null && !unheard ? `<span class="delta ${l.delta < 0 ? "neg" : ""}">${l.delta >= 0 ? "+" : "−"}${Math.abs(l.delta)}</span>` : ""}</div><span>${face(l.playerId, 40)}</span></div>`;
    const answer = l.reply ? `<div class="msg"><span>${art.caller(p?.avatar ?? "", 40)}</span><div class="bubble"><span class="who">${esc(first(p?.name ?? "?"))}</span>${esc(l.reply)}</div></div>` : "";
    return `${unheard && k === s.cut ? `<p class="hint po-cut">📴 ${L("Aufgelegt! Das hätte noch kommen sollen:", "Hung up! This is what was still to come:")}</p>` : ""}${say}${answer}`;
  };
  const verdict = (s: Story) => (s.paid ? `💸 ${esc(first(persona(s.personaId)?.name ?? "?"))} ${L("zahlt", "pays")} <b>${s.paid} Bro-Bucks!</b>` : `📴 ${esc(first(persona(s.personaId)?.name ?? "?"))} ${L("hat aufgelegt.", "hung up.")}`);

  function best(x: PostView): { line: Line; story: Story } | null {
    let top: { line: Line; story: Story } | null = null;
    for (const story of x.stories) for (const line of story.lines) if (line.hearts.length > (top?.line.hearts.length ?? 0)) top = { line, story };
    return top;
  }
  function ending(x: PostView): string {
    const all = x.stories.flatMap((s) => s.lines);
    const count = (id: string) => all.filter((l) => l.playerId === id).reduce((n, l) => n + l.hearts.length, 0);
    const rank = d.state().players.map((p) => ({ p, n: count(p.id) })).sort((a, b) => b.n - a.n);
    const most = rank[0]?.n ?? 0;
    const top = best(x);
    const mine = count(d.me());
    const total = x.stories.reduce((n, s) => n + s.paid, 0);
    return `<h1>📜 ${L("Eure gesammelten Werke", "Your Collected Works")}</h1><p class="hint">${x.stories.filter((s) => s.paid).length} ${L("von", "of")} ${x.stories.length} ${L("Geschichten haben funktioniert", "stories worked")} · <b>${total} Bro-Bucks</b></p>
      ${top ? `<div class="po-gold"><small>🏅 ${L("Goldener Satz", "Golden sentence")} · ${"❤️".repeat(Math.min(5, top.line.hearts.length))}</small>${qu(esc(top.line.text))}<br><span class="sub">– ${esc(top.line.name)}</span> <button type="button" class="btn xs ghost" data-po="card">🖼️ ${L("Als Bild", "As a picture")}</button></div>` : ""}
      <div class="po-all scroll">${x.stories.map((s) => `<details><summary>${art.caller(persona(s.personaId)?.avatar ?? "", 34)}<b>${things(s.schemeId)?.emoji ?? ""} ${qu(esc(things(s.schemeId)?.title ?? ""))}</b><span>${s.paid ? `💸 ${s.paid}` : "📴"}</span></summary><p>${s.lines.map((l) => `<span title="${esc(l.name)}">${esc(l.text)}</span>`).join(" ")}</p></details>`).join("")}</div>
      ${d.reward(mine, all.filter((l) => l.playerId === d.me() && l.ingredient >= 0).length, most > 0 && mine === most && rank.length > 1)}
      <div class="row" style="justify-content:flex-end">${isHost() ? `<button class="btn ghost" data-po="lobby">🏠 ${L("Zur Lobby", "To the lobby")}</button><button class="btn pink" data-po="again">🔁 ${L("Nochmal", "Once more")}</button>` : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(player(d.state().hostId)?.name ?? "")}…</p>`}</div>`;
  }

  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-po]");
    if (!el || el.disabled) return;
    switch (el.dataset.po) {
      case "heart":
        sfx.tap();
        d.send({ t: "post", do: "heart", line: Number(el.dataset.v) });
        break;
      case "edit":
        editing = true;
        update();
        $<HTMLTextAreaElement>("#po-in")?.focus();
        break;
      case "card": {
        const top = best(v());
        if (top) d.card({ name: top.line.name, caller: persona(top.story.personaId)?.name ?? "", personaId: top.story.personaId, text: top.line.text, delta: top.line.delta ?? 0 });
        break;
      }
      case "stop":
        if (confirm(L("Stille Post für alle beenden?", "End the game for everyone?"))) d.send({ t: "post", do: "stop" });
        break;
      case "next":
      case "again":
      case "lobby":
        d.send({ t: "post", do: el.dataset.po });
        break;
    }
  });
  const submit = () => {
    const input = $<HTMLTextAreaElement>("#po-in");
    if (!input?.value.trim()) return;
    sent = input.value.trim();
    editing = false;
    sfx.send();
    d.send({ t: "post", do: "write", text: sent });
    update();
  };
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    submit();
  });
  root.addEventListener("keydown", (e) => {
    if ((e.target as HTMLElement).id !== "po-in" || e.key !== "Enter" || e.shiftKey) return;
    e.preventDefault();
    submit();
  });
  root.addEventListener("input", (e) => {
    if ((e.target as HTMLElement).id === "po-in") ingredient();
  });
  function ingredient() {
    const mine = v().desks.find((k) => k.playerId === d.me());
    const text = $<HTMLTextAreaElement>("#po-in")?.value ?? "";
    $("#po-ing")?.classList.toggle("on", !!mine && usesIngredient(text, INGREDIENTS[mine.ingredient], d.state().lang));
  }

  function update() {
    const x = v();
    const state = d.state();
    const story = x.stories[x.sheet];
    const key = `${x.stage === "heart" ? "read" : x.stage}:${x.step}:${x.stage === "end" ? state.hostId : ""}:${x.stage === "write" ? x.desks.some((k) => k.playerId === d.me()) : ""}`;
    $("#po-top")!.innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>📜 ${L("Stille Post", "Pass It On")}</h2>${
      x.stage === "write" ? `<span class="chip">${L("Satz", "Sentence")} ${x.step + 1}/5</span><span class="chip rp-clock">⏱ <span data-ends="${x.endsAt}"></span></span>` : x.stage === "end" ? "" : `<span class="chip">${L("Geschichte", "Story")} ${x.sheet + 1}/${x.sheets}</span>`
    }<span class="roomchip" style="margin-left:auto">${esc(state.code)}</span>${isHost() && x.stage !== "end" ? `<button class="btn xs ghost" data-po="stop">${L("🏁 Beenden", "🏁 Finish")}</button>` : ""}${d.soundButton()}<button class="btn xs ghost" data-act="leave" title="${L("Verlassen", "Leave")}" aria-label="${L("Verlassen", "Leave")}">🚪</button>`;

    const p = story && persona(story.personaId);
    const scheme = story && things(story.schemeId);
    const trust = story?.lines.reduce((t, l) => l.trust ?? t, 50) ?? 50;
    $("#po-left")!.innerHTML = x.stage === "end"
      ? `<div class="sw-face">${art.bossBig()}</div><p class="bubble">${qu(L("Das ist KUNST. Hängt es neben den Kaffeeautomaten!", "This is ART. Hang it next to the coffee machine!"))}</p>`
      : p && scheme
        ? `<div class="portrait" style="background:${p.bg}">${art.caller(p.avatar, 112)}</div><div><h2>${esc(p.name)}</h2><div class="sub">${esc(p.tagline)}</div></div>
          <div class="po-trust"><small>${L("Vertrauen", "Trust")} <b>${trust} %</b></small><div class="bar"><i style="width:${trust}%"></i></div></div>
          <div class="sw-scheme"><small>${L("Darum ging es eigentlich", "What it was really about")}</small><b>${scheme.emoji} ${qu(esc(scheme.title))}</b></div>`
        : `<div class="portrait" style="background:#d9d2ff">${art.unknown(112)}</div><div><h2>???</h2><div class="sub">${L("Am Ende hört jemand die ganze Geschichte.", "In the end somebody hears the whole story.")}</div></div>
          <p class="bubble">${qu(L("Jeder schreibt einen Satz, dann wandert das Blatt weiter. Ihr seht immer nur den letzten.", "Everybody writes one sentence, then the sheet moves on. You only ever see the last one."))}</p>`;

    if (key !== midKey) {
      if (x.stage === "write") {
        sent = "";
        editing = true;
        sfx.intel();
      }
      midKey = key;
      $("#po-mid")!.className = `panel sw-mid st-${x.stage}`;
      $("#po-mid")!.innerHTML = x.stage === "write" ? desk(x) : x.stage === "end" ? ending(x) : `<div class="msgs scroll" id="po-lines"></div><div class="po-verdict" id="po-verdict"></div>`;
      if (x.stage === "write" && !document.body.classList.contains("phone")) $<HTMLTextAreaElement>("#po-in")?.focus();
      if (x.stage === "end") sfx.cash();
    }
    if (x.stage === "write") {
      const mine = x.desks.find((k) => k.playerId === d.me());
      const form = $("[data-pform]");
      if (mine && form) {
        const waiting = !!sent && !editing;
        form.hidden = waiting;
        const open = x.desks.filter((k) => !k.done).map((k) => player(k.playerId)?.name ?? "?");
        $("#po-foot")!.innerHTML = waiting ? `<div class="po-sent">✔ ${qu(esc(sent))} <button type="button" class="btn xs ghost" data-po="edit">✏️ ${L("Ändern", "Change")}</button><small>${open.length ? `${L("Es schreiben noch", "Still writing")}: ${open.map(esc).join(", ")}` : ""}</small></div>` : "";
        ingredient();
      }
    }
    const lines = $("#po-lines");
    if (lines && story) {
      const vote = x.stage === "heart";
      lines.innerHTML = story.lines.map((l, k) => lineView(story, l, k, vote)).join("");
      lines.scrollTop = lines.scrollHeight;
      $("#po-verdict")!.innerHTML = vote
        ? `<div class="po-result ${story.paid ? "won" : "lost"}">${verdict(story)}</div><div class="row"><span class="hint">❤️ ${L("Welcher Satz war der beste?", "Which sentence was the best?")}</span><span class="chip" style="margin-left:auto">⏱ <span data-ends="${x.endsAt}"></span></span>${isHost() ? `<button class="btn sm pink" data-po="next">${x.sheet + 1 < x.sheets ? L("Nächste Geschichte ▶", "Next story ▶") : L("Zum Schluss ▶", "To the end ▶")}</button>` : ""}</div>`
        : `<div class="row"><span class="hint">${L("Hört gut zu…", "Listen closely…")}</span>${isHost() ? `<button class="btn xs ghost" data-po="next" style="margin-left:auto">${L("Weiter ▶", "Next ▶")}</button>` : ""}</div>`;
      // everything new is read out: the sentences by the narrator, the answers in the caller's voice
      const last = story.lines.at(-1)!;
      const now = `${x.sheet}:${story.lines.length}:${last.delta === null ? "a" : "b"}:${x.stage}`;
      if (now !== heard) {
        heard = now;
        if (x.stage === "read") {
          if (last.delta === null) speak("narrator", last.text, state.lang);
          else {
            if (last.reply) speak(story.personaId, last.reply, state.lang);
            (last.delta >= 0 ? sfx.up : sfx.down)();
          }
        } else (story.paid ? sfx.cash : sfx.hangup)();
      }
    }
    if (x.stage === "end") hush();
    const writing = new Map(x.desks.map((k) => [k.playerId, k.done]));
    const hearts = (id: string) => x.stories.flatMap((s) => s.lines).filter((l) => l.playerId === id).reduce((n, l) => n + l.hearts.length, 0);
    $("#po-crew")!.innerHTML = `<h3>${x.stage === "write" ? `✍️ ${L("Es schreiben", "Writing")}` : `❤️ ${L("Herzen", "Hearts")}`}</h3>${state.players.map((q) => `<div class="${q.connected ? "" : "off"}">${art.bro(q.color, q.hair, 30, q.hat)}<b>${esc(q.name)}${q.id === d.me() ? ` ${L("(du)", "(you)")}` : ""}</b>${x.stage === "write" ? (writing.get(q.id) ? "✔" : writing.has(q.id) ? "✏️" : "👀") : `<span>${hearts(q.id)}</span>`}</div>`).join("")}${state.players.filter((q) => q.connected).length === 1 ? `<div>${art.intern(30)}<b>${d.world().intern.name}</b>${x.stage === "write" ? "✔" : ""}</div>` : ""}`;
    d.updateChat();
    d.tickTimers();
  }
  return { key: "post", update };
}
