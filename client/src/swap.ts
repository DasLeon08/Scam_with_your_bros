/** The role swap screen: one Bro is the caller, the others write, the caller picks. */
import { SWAP, quirkById, type ClientMsg, type Pack, type PlayerView, type RoomState, type SwapCard, type SwapView } from "@bros/shared";
import * as art from "./art";
import type { Reward } from "./career";
import { L, qu, uiLang } from "./i18n";
import { isMuted, sfx } from "./sound";
import { hush, speak } from "./voice";

/** What the screen needs from the rest of the client. */
export interface SwapDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  card(): SwapCard | null;
  world(): Pack;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  updateChat(): void;
  tickTimers(): void;
  /** Experience for a finished game (once), as a strip of HTML. */
  reward(points: number, won: boolean): string;
}

const MEDALS = ["🥇", "🥈", "🥉"];

export function mountSwap(d: SwapDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap">
    <div class="panel sw-top" id="sw-top"></div>
    <div class="panel sw-left" id="sw-left"></div>
    <div class="panel sw-mid" id="sw-mid"></div>
    <div class="sw-right"><div class="panel sw-scores" id="sw-scores"></div>${d.chatPanel(230)}</div>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".swap")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);

  /** The middle is only rebuilt when the step changes, so nobody loses what they are typing. */
  let midKey = "";
  let picks = { gold: "", silver: "", bad: "" };
  let sent = "";
  let guess = "";
  let spoken = 0;
  let lastStage = "";

  const s = () => d.state().swap!;
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  const bro = (p: PlayerView | undefined, w: number) => (p ? art.bro(p.color, p.hair, w, p.hat) : "");
  const isCaller = () => s().callerId === d.me();
  const isHost = () => d.state().hostId === d.me();
  const persona = () => d.world().persona(s().personaId);
  const nick = () => persona()?.name.replace(/^(Prof\. Dr\. |Oma |Graf |DJ |Granny |Count )/, "").split(" ")[0] ?? "?";
  const quirk = (id: string) => quirkById(id)!;

  const bubbles = (v: SwapView) => v.lines.map((l) => `<div class="msg"><span>${art.caller(persona()?.avatar ?? "", 40)}</span><div class="bubble"><span class="who">${esc(nick())}</span>${esc(l.text)}</div></div>`).join("");
  const waitFor = (v: SwapView, what: string) => {
    const n = d.state().players.filter((p) => p.connected && p.id !== v.callerId).length;
    return `<span class="hint">${v.ready.length} ${L("von", "of")} ${n} ${what}</span>`;
  };

  function mid(v: SwapView): string {
    const caller = esc(player(v.callerId)?.name ?? "?");
    const card = d.card();
    switch (v.stage) {
      case "card":
        return isCaller()
          ? `<h1>${L("Du bist der Anrufer!", "You are the caller!")}</h1><p class="hint">${L("Such dir eine Rolle aus. Die Macke darunter kennst nur du: Belohne Sätze, die dazu passen!", "Choose a role. Only you know the quirk below: reward sentences that match it!")}</p>
            <div class="sw-cards">${(card?.options ?? []).map((o, i) => {
              const p = d.world().persona(o.personaId)!;
              return `<button data-sw="card" data-v="${i}">${art.caller(p.avatar, 170)}<b>${esc(p.name)}</b><small>${esc(p.tagline)}</small><span class="quirk">${quirk(o.quirkId).emoji} ${esc(quirk(o.quirkId).card[uiLang()])}</span></button>`;
            }).join("")}</div>`
          : `<div class="sw-wait">${bro(player(v.callerId), 150)}<h1>${caller} ${L("ist der Anrufer!", "is the caller!")}</h1><p class="hint">${L("Und sucht sich gerade eine Rolle und eine geheime Macke aus…", "And is choosing a role and a secret quirk right now…")}</p></div>`;
      case "write":
        return `<div class="msgs scroll" id="sw-lines"></div>${
          isCaller()
            ? `<div class="sw-box"><p>${L("Die anderen schreiben. Spiel deine Rolle und gib kleine Hinweise auf deine Macke!", "The others are writing. Play your role and drop small hints about your quirk!")}</p>
              <form class="row" data-sform="line" autocomplete="off"><input class="input" id="sw-in" maxlength="140" placeholder="${L("Sag etwas als", "Say something as")} ${esc(nick())}…"><button class="btn sm">${L("Sagen", "Say")} ➤</button></form></div>`
            : `<div class="sw-box"><p id="sw-state"></p>
              <form class="row" data-sform="answer" autocomplete="off"><input class="input" id="sw-in" maxlength="140" placeholder="${L("Deine beste Antwort…", "Your best answer…")}"><button class="btn sm pink">${L("Abgeben", "Submit")} ➤</button></form></div>`
        }<div class="row" id="sw-foot"></div>`;
      case "judge":
        return `<h1>${isCaller() ? L("Wer überzeugt dich?", "Who convinces you?") : `${caller} ${L("entscheidet…", "is deciding…")}`}</h1>
          <p class="hint">${isCaller() ? L("Tippe auf den besten Satz (🥇), den zweitbesten (🥈) und, wenn du magst, den schlechtesten (📴).", "Tap the best sentence (🥇), the second best (🥈) and, if you like, the worst (📴).") : L("Niemand sieht, wer was geschrieben hat.", "Nobody can see who wrote what.")}</p>
          <div class="sw-answers" id="sw-answers"></div><div class="row" id="sw-foot"></div>`;
      case "reveal":
        return `<h1>${L("Und das war…", "And that was…")}</h1><div class="sw-answers">${[...v.answers]
          .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
          .map((a) => {
            const p = player(a.playerId ?? "");
            const medal = a.points === SWAP.gold ? "🥇" : a.points === SWAP.silver ? "🥈" : a.points === SWAP.bad ? "📴" : "";
            return `<div class="sw-answer ${a.points === SWAP.gold ? "gold" : a.points === SWAP.bad ? "bad" : ""}">${bro(p, 44)}<div><small>${esc(p?.name ?? "?")}</small>${esc(a.text)}</div><b>${medal} ${a.points ? `${a.points > 0 ? "+" : "−"}${Math.abs(a.points)}` : ""}</b></div>`;
          })
          .join("")}</div>`;
      case "guess":
        return isCaller()
          ? `<div class="sw-wait">${art.caller(persona()?.avatar ?? "", 150)}<h1>${L("Sie raten deine Macke!", "They're guessing your quirk!")}</h1><p class="hint">${L("Für jeden, der sie errät, bekommst du einen Punkt.", "You get a point for everyone who finds out.")}</p><div class="row" id="sw-foot"></div></div>`
          : `<h1>${L("Was mag", "What does")} ${esc(nick())} ${L("heimlich?", "secretly like?")}</h1><p class="hint">${L("Richtig geraten gibt 2 Punkte.", "A right guess gives 2 points.")}</p><div class="sw-options" id="sw-options"></div><div class="row" id="sw-foot"></div>`;
      case "score": {
        const q = quirk(v.quirkId);
        const right = v.guesses.filter((g) => g.quirkId === v.quirkId).map((g) => player(g.playerId)?.name ?? "?");
        return `<div class="sw-wait"><small>${L("Die geheime Macke war…", "The secret quirk was…")}</small><div class="sw-secret"><span>${q.emoji}</span><h1>${esc(q.name[uiLang()])}!</h1></div><p>${qu(esc(q.card[uiLang()]))}</p>
          <p class="hint">${right.length ? `✔ ${L("Erraten von", "Found out by")}: <b>${right.map(esc).join(", ")}</b>` : L("Niemand hat es erraten!", "Nobody found out!")}</p></div>`;
      }
      case "end": {
        const rank = [...v.scores].sort((a, b) => b.points - a.points);
        const mine = rank.find((x) => x.playerId === d.me());
        const won = !!mine && mine.points > 0 && mine.points === rank[0].points;
        const titles = [L("Goldene Zunge", "Golden Tongue"), L("Silberne Stimme", "Silver Voice"), L("Bronzener Hörer", "Bronze Receiver")];
        return `<h1>${L("Und die Goldene Zunge geht an…", "And the Golden Tongue goes to…")}</h1>
          <div class="sw-podium">${rank.slice(0, 3).map((x, i) => `<div class="p${i}">${bro(player(x.playerId), i ? 84 : 112)}<b>${MEDALS[i]} ${esc(player(x.playerId)?.name ?? "?")}</b><small>${titles[i]} · ${x.points} ${x.points === 1 ? L("Punkt", "point") : L("Punkte", "points")}</small></div>`).join("")}</div>
          <div class="sw-golds scroll">${v.golds.slice(-6).map((g) => `<div><b>🥇 ${esc(g.name)}</b> ${qu(esc(g.text))}</div>`).join("")}</div>
          ${mine ? d.reward(mine.points, won) : ""}
          <div class="row" style="justify-content:flex-end">${isHost()
            ? `<button class="btn ghost" data-sw="lobby">🏠 ${L("Zur Lobby", "To the lobby")}</button><button class="btn pink" data-sw="again">🔁 ${L("Nochmal", "Once more")}</button>`
            : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(player(d.state().hostId)?.name ?? "")}…</p>`}</div>`;
      }
    }
  }

  function answers(v: SwapView) {
    const mark = (id: string) => (id === picks.gold ? "🥇" : id === picks.silver ? "🥈" : id === picks.bad ? "📴" : "");
    return v.answers
      .map((a) => `<${isCaller() ? "button" : "div"} class="sw-answer ${a.id === picks.gold ? "gold" : a.id === picks.bad ? "bad" : ""}" data-sw="pick" data-v="${a.id}"><div>${esc(a.text)}${!isCaller() && a.text === sent ? ` <small>${L("(deiner)", "(yours)")}</small>` : ""}</div><b>${mark(a.id)}</b></${isCaller() ? "button" : "div"}>`)
      .join("");
  }

  /** Tapping goes round: best → second → worst → nothing (only free places). */
  function pick(id: string) {
    const order = ["gold", "silver", "bad"] as const;
    const at = order.findIndex((k) => picks[k] === id);
    if (at >= 0) picks[order[at]] = "";
    const next = order.slice(at + 1).find((k) => !picks[k]);
    if (next) picks[next] = id;
    sfx.tap();
    d.send({ t: "swap", do: "judge", ...picks, done: false });
    update();
  }

  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-sw]");
    if (!el || (el as HTMLButtonElement).disabled) return;
    const v = el.dataset.v ?? "";
    switch (el.dataset.sw) {
      case "card":
        sfx.tap();
        d.send({ t: "swap", do: "card", index: Number(v) });
        break;
      case "pick":
        if (isCaller()) pick(v);
        break;
      case "judged":
        d.send({ t: "swap", do: "judge", ...picks, done: true });
        break;
      case "guess":
        guess = v;
        sfx.tap();
        d.send({ t: "swap", do: "guess", quirk: v });
        update();
        break;
      case "stop":
        if (confirm(L("Rollentausch für alle beenden und zur Siegerehrung?", "End the role swap for everyone and go to the awards?"))) d.send({ t: "swap", do: "stop" });
        break;
      case "again":
      case "lobby":
        d.send({ t: "swap", do: el.dataset.sw });
        break;
    }
  });
  root.addEventListener("submit", (e) => {
    const what = (e.target as HTMLElement).dataset.sform;
    const input = $<HTMLInputElement>("#sw-in");
    if (!what || !input?.value.trim()) return;
    if (what === "line") {
      d.send({ t: "swap", do: "line", text: input.value });
      input.value = "";
    } else {
      sent = input.value.trim();
      d.send({ t: "swap", do: "answer", text: sent });
    }
    sfx.send();
    update();
  });

  function update() {
    const v = s();
    const state = d.state();
    const card = d.card();
    const caller = player(v.callerId);
    const key = `${v.stage}:${v.round}:${v.question}:${isCaller()}:${v.stage === "card" ? (card?.options.length ?? 0) : ""}:${v.stage === "end" ? state.hostId : ""}`;
    $("#sw-top")!.innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>🎭 ${L("Rollentausch", "Role swap")}</h2>${
      v.stage === "end" ? "" : `<span class="chip">${L("Runde", "Round")} ${v.round}/${v.rounds}</span>${v.question && v.stage !== "guess" && v.stage !== "score" ? `<span class="chip">${L("Frage", "Question")} ${v.question}/${v.questions}</span>` : ""}<span class="chip on" style="font-size:16px">⏱ <span data-ends="${v.endsAt}"></span></span>`
    }<span class="roomchip" style="margin-left:auto">${esc(state.code)}</span>${isHost() && v.stage !== "end" ? `<button class="btn xs ghost" data-sw="stop">${L("🏁 Beenden", "🏁 Finish")}</button>` : ""}<button class="btn xs ghost" data-act="feedback" title="Feedback" aria-label="Feedback">💬</button><button class="btn xs ghost" data-act="mute" title="${L("Ton an/aus", "Sound on/off")}">${isMuted() ? "🔇" : "🔊"}</button><button class="btn xs ghost" data-act="leave" title="${L("Raum verlassen", "Leave room")}">🚪</button>`;

    const p = persona();
    const sc = d.world().scheme(v.schemeId);
    $("#sw-left")!.innerHTML = v.stage === "end"
      ? `<div class="sw-face">${art.bossBig()}</div><p class="bubble">${qu(L("Ich habe geweint. Vor Lachen. Sagt es NIEMANDEM.", "I cried. With laughter. Tell NO ONE."))}</p>`
      : `<div class="portrait" style="background:${p?.bg ?? "#d9d2ff"}">${p ? art.caller(p.avatar, 112) : art.unknown(112)}</div>
        <div><h2>${p ? esc(p.name) : "???"}</h2><div class="sub">${p ? esc(p.tagline) : L("Wer ruft gleich an?", "Who is about to call?")}</div></div>
        <div class="row sw-by">${bro(caller, 40)}<span>${L("gespielt von", "played by")} <b>${esc(caller?.name ?? "?")}</b></span></div>
        ${sc && v.stage !== "card" ? `<div class="sw-scheme"><small>${L("Eure Masche", "Your scheme")}</small><b>${sc.emoji} ${qu(esc(sc.title))}</b><small>${L("Ihr verkauft die", "You are selling the")} ${esc(sc.goal)}</small></div>` : ""}
        ${isCaller() && card?.quirkId ? `<div class="sw-quirk"><small>🤫 ${L("Nur du weisst das", "Only you know this")}</small><b>${quirk(card.quirkId).emoji} ${esc(quirk(card.quirkId).card[uiLang()])}</b></div>` : !isCaller() && v.stage !== "card" && v.stage !== "score" ? `<div class="sw-quirk other"><small>🤫 ${L("Geheime Macke", "Secret quirk")}</small><b>???</b><small>${L("Achte darauf, was gut ankommt!", "Watch what goes down well!")}</small></div>` : ""}`;

    if (key !== midKey) {
      if (v.stage === "write") sent = "";
      if (v.stage === "judge") picks = { gold: "", silver: "", bad: "" };
      if (v.stage === "guess") guess = "";
      if (v.stage === "card") spoken = 0;
      if (lastStage !== v.stage) ({ card: sfx.ring, judge: sfx.intel, reveal: sfx.up, score: sfx.cash, end: sfx.cash } as Record<string, (() => void) | undefined>)[v.stage]?.();
      lastStage = v.stage;
      midKey = key;
      $("#sw-mid")!.innerHTML = mid(v);
      $("#sw-mid")!.className = `panel sw-mid st-${v.stage}`;
      if (!document.body.classList.contains("phone")) $<HTMLInputElement>("#sw-in")?.focus();
    }
    const lines = $("#sw-lines");
    if (lines) {
      lines.innerHTML = bubbles(v);
      lines.scrollTop = lines.scrollHeight;
    }
    // the caller's lines are read out in the caller's voice (not to the caller)
    if (v.stage === "write" && v.lines.length > spoken) {
      if (!isCaller()) speak(v.personaId, v.lines.slice(Math.max(spoken, v.lines.length - 2)).map((l) => l.text).join(" "), state.lang);
      spoken = v.lines.length;
    } else if (v.lines.length < spoken) spoken = v.lines.length;
    if (v.stage === "end") hush();
    const st = $("#sw-state");
    if (st) st.innerHTML = v.ready.includes(d.me()) ? `✔ ${L("Abgegeben. Du kannst sie noch ändern, bis alle fertig sind.", "Submitted. You can still change it until everyone is done.")}` : `${L("Überzeug", "Convince")} <b>${esc(nick())}</b> ${L("mit einem einzigen Satz!", "with a single sentence!")}`;
    const list = $("#sw-answers");
    if (list) list.innerHTML = answers(v);
    const options = $("#sw-options");
    if (options) options.innerHTML = v.options.map((id) => `<button class="${guess === id ? "on" : ""}" data-sw="guess" data-v="${id}"><span>${quirk(id).emoji}</span>${esc(quirk(id).name[uiLang()])}</button>`).join("");
    const foot = $("#sw-foot");
    if (foot)
      foot.innerHTML =
        v.stage === "write" ? waitFor(v, L("haben geantwortet", "have answered"))
        : v.stage === "guess" ? waitFor(v, L("haben geraten", "have guessed"))
        : isCaller() ? `<button class="btn pink" data-sw="judged" ${picks.gold ? "" : "disabled"} style="margin-left:auto">${L("Fertig!", "Done!")}</button>` : "";

    $("#sw-scores")!.innerHTML = `<h3>🏆 ${L("Punkte", "Points")}</h3>${[...v.scores]
      .sort((a, b) => b.points - a.points)
      .map((x) => {
        const who = player(x.playerId);
        return `<div class="${who?.connected ? "" : "off"}">${bro(who, 30)}<b>${esc(who?.name ?? "?")}${x.playerId === d.me() ? ` ${L("(du)", "(you)")}` : ""}</b>${x.playerId === v.callerId && v.stage !== "end" ? "📞" : v.ready.includes(x.playerId) && (v.stage === "write" || v.stage === "guess") ? "✔" : ""}<span>${x.gained ? `<i class="${x.gained < 0 ? "neg" : ""}">${x.gained > 0 ? "+" : "−"}${Math.abs(x.gained)}</i>` : ""}${x.points}</span></div>`;
      })
      .join("")}`;
    d.updateChat();
    d.tickTimers();
  }

  return { key: "swap", update };
}
