/** "Locked in!": three rooms to click through, a notebook, a keypad and a fuse box. Rules: shared/src/escape.ts. */
import {
  ESCAPE, ESC_COLOURS, ESC_ITEMS, ESC_ROOMS, escRank, escThing, nightTime,
  type ClientMsg, type EscRoom, type EscapeView, type RoomState,
} from "@bros/shared";
import * as art from "./art";
import { roomSvg } from "./escape.art";
import { L, uiLang } from "./i18n";
import { sfx } from "./sound";

export interface EscapeDeps {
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
  reward(won: boolean, seconds: number, hints: number): string;
}

export function mountEscape(d: EscapeDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap escape-game">
    <div class="panel sw-top" id="es-top"></div>
    <div class="panel es-mid"><div class="es-tabs" id="es-tabs"></div><div class="es-room" id="es-room"></div><div class="es-say" id="es-say"></div><div class="fl-over" id="es-over"></div></div>
    <div class="sw-right"><div class="panel es-notes" id="es-notes"></div>${d.chatPanel(190)}</div>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".escape-game")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const v = () => d.state().escape!;
  const lang = () => uiLang();
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  const isHost = () => d.state().hostId === d.me();
  /** Where I am: my own choice counts at once, the server hears about it. */
  let room: EscRoom = v()?.where[d.me()] ?? "office";
  let open: "" | "keypad" | "fuses" = "";
  let typed = "";
  let heard = -1;
  let overKey = "";
  let wonBefore = false;

  const put = (el: HTMLElement, html: string) => {
    if (el.dataset.html === html) return false;
    el.dataset.html = html;
    el.innerHTML = html;
    return true;
  };

  /* ---------------- touching things ---------------- */

  function go(to: EscRoom) {
    if (room === to) return;
    room = to;
    open = "";
    sfx.tap();
    d.send({ t: "escape", do: "go", room: to });
    update();
  }
  function touch(id: string) {
    if (v().stage !== "play") return;
    sfx.poke();
    const el = root.querySelector(`[data-esc="${CSS.escape(id)}"]`);
    el?.classList.remove("nudge");
    void (el as SVGGElement | null)?.getBoundingClientRect();
    el?.classList.add("nudge");
    d.send({ t: "escape", do: "touch", id });
    if (id === "door") {
      open = "keypad";
      typed = "";
      update();
    } else if (id === "fuses" && !v().done.includes("uv")) {
      open = "fuses";
      update();
    }
  }
  root.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const thing = t.closest<SVGGElement>("[data-esc]")?.dataset.esc;
    if (thing) return touch(thing);
    const el = t.closest<HTMLElement>("[data-es]");
    if (!el || (el as HTMLButtonElement).disabled) return;
    const what = el.dataset.es!;
    const val = el.dataset.v ?? "";
    if (what === "go") go(val as EscRoom);
    else if (what === "digit") {
      if (typed.length < 4) typed += val;
      sfx.key(Number(val));
      update();
    } else if (what === "back") {
      typed = typed.slice(0, -1);
      update();
    } else if (what === "try") {
      d.send({ t: "escape", do: "code", code: typed });
      typed = "";
      update();
    } else if (what === "switch") {
      sfx.tap();
      d.send({ t: "escape", do: "switch", i: Number(val) });
    } else if (what === "close") {
      open = "";
      update();
    } else if (what === "hint") {
      if (confirm(L(`Paul anrufen? Das kostet ${ESCAPE.hint} Sekunden.`, `Ring up Paul? It costs ${ESCAPE.hint} seconds.`))) d.send({ t: "escape", do: "hint" });
    } else if (what === "stop") {
      if (confirm(L("Für alle aufgeben?", "Give up for everyone?"))) d.send({ t: "escape", do: "stop" });
    } else if (what === "again" || what === "lobby") d.send({ t: "escape", do: what });
  });
  root.addEventListener("keydown", (e) => {
    const thing = (e.target as HTMLElement).closest<SVGGElement>("[data-esc]")?.dataset.esc;
    if (thing && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      touch(thing);
    }
  });
  const keys = (e: KeyboardEvent) => {
    if (!root.isConnected) return document.removeEventListener("keydown", keys);
    if (open !== "keypad" || (e.target as HTMLElement).closest("input, textarea") || e.ctrlKey || e.metaKey) return;
    if (/^\d$/.test(e.key) && typed.length < 4) typed += e.key;
    else if (e.key === "Backspace") typed = typed.slice(0, -1);
    else if (e.key === "Enter" && typed.length === 4) {
      d.send({ t: "escape", do: "code", code: typed });
      typed = "";
    } else if (e.key === "Escape") open = "";
    else return;
    e.preventDefault();
    update();
  };
  document.addEventListener("keydown", keys);

  /* ---------------- the notebook ---------------- */

  /** What we know, as far as somebody has looked at it. */
  function notes(x: EscapeView): string {
    const seen = (id: string) => x.seen.includes(id);
    const c = ESC_COLOURS;
    const row = (dot: string, text: string, sure = false) => `<li class="${sure ? "sure" : ""}"><span>${dot}</span>${text}</li>`;
    const list = [
      seen("board") ? row(c.red.dot, L("alle Tauben auf den Bildern, im ganzen Haus", "all the pigeons in the pictures, in the whole house")) : "",
      x.done.includes("drawer") ? row(c.yellow.dot, L("die Stunde, die die Uhr im Archiv zeigt", "the hour on the clock in the archive")) : "",
      x.done.includes("portrait") && x.green !== null ? row(c.green.dot, `<b>${x.green}</b>`, true) : seen("portrait") ? row(c.green.dot, L("Brunos Porträt, aber nur im richtigen Licht", "Bruno's portrait, but only in the right light")) : "",
      x.wanted !== null ? row(c.blue.dot, L(`${x.wanted} Kekse gewollt, einen bekommen`, `wanted ${x.wanted} biscuits, got one`)) : seen("pigeon") ? row(c.blue.dot, L("Gudrun hat einen Zettel. Und Hunger", "Gudrun has a note. And she's hungry")) : "",
      seen("door") ? row("🚪", L("Reihenfolge wie Brunos Tassen", "Same order as Bruno's mugs")) : "",
      seen("fuses") && !x.done.includes("uv") ? row("⚡", L("Schalter stellen wie die Ordner", "Set the switches like the binders")) : x.done.includes("uv") ? row("💡", L("Irgendwo leuchtet es violett", "Something is glowing violet somewhere")) : "",
    ].filter(Boolean);
    const items = x.items.map((i) => `<span class="es-item">${ESC_ITEMS[i].emoji} ${ESC_ITEMS[i].name[lang()]}</span>`).join("");
    return `<h3>📓 ${L("Notizbuch", "Notebook")}</h3><ul>${list.join("") || `<li class="hint">${L("Noch leer. Tippt alles an, was ihr seht!", "Still empty. Tap everything you see!")}</li>`}</ul>${items ? `<div class="es-items">${items}</div>` : ""}
      <button type="button" class="btn xs ghost" data-es="hint" ${x.stage === "play" ? "" : "disabled"}>📞 ${L(`Paul anrufen (−${ESCAPE.hint} s)`, `Ring up Paul (−${ESCAPE.hint} s)`)}</button>`;
  }

  /* ---------------- what lies on top ---------------- */

  function over(x: EscapeView): string {
    if (x.stage === "intro") return `<div class="fl-card"><h1>🔐 ${L("Eingeschlossen!", "Locked In!")}</h1><p>${L("Es ist zwei Uhr nachts. Ihr habt zu lange telefoniert, und Bruno hat abgeschlossen. Der Code für die Tür steckt in vier Farben, verteilt auf drei Räume.", "It's two in the morning. You were on the phone for too long, and Bruno has locked up. The code for the door is hidden in four colours, in three rooms.")}</p><p class="hint">${L("Teilt euch auf! Was einer findet, gehört allen. Um sechs kommt die Putzkolonne.", "Split up! What one finds belongs to all. The cleaners come at six.")}</p><div class="fl-count" data-ends="${x.startAt}"></div></div>`;
    if (x.stage === "end" && x.result) {
      const r = x.result;
      const rank = escRank(r.seconds);
      const time = `${Math.floor(r.seconds / 60)}:${String(r.seconds % 60).padStart(2, "0")}`;
      return `<div class="fl-card end"><div class="fl-res"><h1>${r.won ? `${rank.emoji} ${L("Entkommen!", "You escaped!")}` : `⛺ ${L("Zelten im Büro", "Camping at the office")}`}</h1>${r.won ? `<span class="chip good">${esc(rank.name[lang()])}</span>` : ""}</div>
        <div class="fl-nums"><div><b>${r.won ? time : "06:00"}</b>${r.won ? L("Minuten", "minutes") : L("Uhr", "a.m.")}</div><div><b>${r.code}</b>Code</div><div><b>❌ ${x.tries}</b>${L("Fehlversuche", "wrong codes")}</div><div><b>📞 ${x.hints}</b>${L("Tipps", "hints")}</div></div>
        <div class="fl-boss">${art.boss(56)}<p>${r.won ? L("«Wer war heute Nacht hier?! Und warum liegt Gudrun in KEKSKRÜMELN?!»", "“Who was here last night?! And why is Gudrun lying in BISCUIT CRUMBS?!”") : L("«Ihr seid schon da? Um SECHS? Vorbildlich! Warum habt ihr Kissenabdrücke?»", "“You're here already? At SIX? Exemplary! Why have you got pillow marks?”")}</p></div>
        ${d.reward(r.won, r.seconds, x.hints)}
        ${isHost() ? `<div class="row"><button class="btn pink" data-es="again">🔐 ${L("Nochmal, neue Zahlen", "Again, new numbers")}</button><button class="btn ghost" data-es="lobby">${L("Zur Lobby", "To the lobby")}</button></div>` : `<p class="hint">${L("Der Host entscheidet, ob ihr nochmal spielt.", "The host decides whether you play again.")}</p>`}</div>`;
    }
    if (open === "keypad") return `<div class="fl-card es-pad"><div class="row"><h2>🔢 ${L("Das Zahlenschloss", "The keypad")}</h2><button class="btn xs ghost" style="margin-left:auto" data-es="close">✕</button></div>
      <div class="es-code">${[0, 1, 2, 3].map((i) => `<b>${typed[i] ?? "·"}</b>`).join("")}</div>
      <div class="es-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-es="digit" data-v="${n}">${n}</button>`).join("")}<button type="button" data-es="back" aria-label="${L("Löschen", "Delete")}">⌫</button><button type="button" data-es="digit" data-v="0">0</button><button type="button" class="ok" data-es="try" ${typed.length === 4 ? "" : "disabled"}>OK</button></div>
      <p class="hint">📝 ${L("«Reihenfolge wie meine Tassen. B.»", "“Same order as my mugs. B.”")} · ${L(`Falsch kostet ${ESCAPE.wrong} Sekunden`, `A wrong code costs ${ESCAPE.wrong} seconds`)}</p></div>`;
    if (open === "fuses" && !x.done.includes("uv")) return `<div class="fl-card es-pad"><div class="row"><h2>⚡ ${L("Der Sicherungskasten", "The fuse box")}</h2><button class="btn xs ghost" style="margin-left:auto" data-es="close">✕</button></div>
      <div class="es-fuses">${x.switches.map((s, i) => `<button type="button" class="${s ? "up" : ""}" data-es="switch" data-v="${i}" aria-pressed="${s}" aria-label="${L("Schalter", "Switch")} ${i + 1}"><i></i></button>`).join("")}</div>
      <p class="hint">📝 ${L("«Wie die Ordner, du Genie.»", "“Like the binders, genius.”")}</p></div>`;
    return "";
  }

  /* ---------------- drawing ---------------- */

  function update() {
    const x = v();
    if (!x) return;
    const s = d.state();
    if (x.stage === "intro") {
      heard = -1;
      room = x.where[d.me()] ?? "office";
      open = "";
    }
    if (x.done.includes("uv") && open === "fuses") open = "";
    $("#es-top").innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>🔐 ${L("Eingeschlossen!", "Locked In!")}</h2><span class="es-clock" id="es-clock"></span><span class="roomchip">${s.code}</span>${d.soundButton()}${isHost() && x.stage !== "end" ? `<button class="btn xs ghost" data-es="stop">${L("Aufgeben", "Give up")}</button>` : ""}`;
    clock();
    put($("#es-tabs"), ESC_ROOMS.map((r) => `<button type="button" class="${room === r.id ? "on" : ""}" data-es="go" data-v="${r.id}"><span>${r.emoji}</span><b>${esc(r.name[lang()])}</b><i>${s.players.filter((p) => p.connected && (p.id === d.me() ? room : x.where[p.id]) === r.id).map((p) => art.bro(p.color, p.hair, 26, p.hat)).join("")}</i></button>`).join(""));
    const pic = roomSvg(room, x, lang());
    if (put($("#es-room"), pic)) $("#es-room").classList.toggle("uv", x.done.includes("uv") && room === "boss");
    // the last thing that was said, big; the one before it, small
    const log = x.log.slice(-2).reverse();
    put($("#es-say"), log.length
      ? log.map((y, i) => `<p class="${i ? "old" : ""}"><b>${y.by === "paul" ? "📞" : esc(y.by === d.me() ? L("Du", "You") : player(y.by)?.name ?? "?")}${escThing(y.thing) ? ` · ${esc(escThing(y.thing)!.name[lang()])}` : ""}</b> ${esc(y.text[lang()])}</p>`).join("")
      : `<p class="old">${L("Tipp auf alles, was dir verdächtig vorkommt.", "Tap anything that looks suspicious.")}</p>`);
    const last = x.log.at(-1);
    if (last && last.n > heard) {
      if (heard >= 0) {
        const lucky = escThing(last.thing)?.found?.de === last.text.de || last.thing === "uv" || (last.thing === "pigeon" && x.wanted !== null && last.text.de.includes("🔵")) || last.text.de.includes("🟡");
        if (lucky) sfx.intel();
        else if (last.thing === "door" && last.text.de.startsWith("❌")) sfx.oops();
        else if (last.thing === "hint") sfx.ring();
      }
      heard = last.n;
    } else if (heard < 0) heard = last?.n ?? 0;
    put($("#es-notes"), notes(x));
    const html = over(x);
    const key = `${x.stage}|${open}|${x.stage === "end" ? s.hostId + x.result?.code : html}`;
    if (key !== overKey) {
      overKey = key;
      $("#es-over").innerHTML = html;
      $("#es-over").classList.toggle("on", !!html);
      for (const id of ["#es-tabs", "#es-room"]) $(id).inert = !!html;
    }
    root.classList.toggle("ended", x.stage === "end");
    const won = x.stage === "end" && !!x.result?.won;
    if (x.stage === "end" && !wonBefore) (won ? sfx.fireworks : sfx.hangup)();
    wonBefore = x.stage === "end";
    d.updateChat();
    d.tickTimers();
  }
  /** The night goes by: two o'clock at the start, six when the cleaners come. */
  function clock() {
    const el = root.querySelector<HTMLElement>("#es-clock");
    const x = v();
    if (!el || !x) return;
    const left = x.stage === "intro" ? ESCAPE.minutes * 60_000 : x.stage === "end" ? (x.result?.won ? x.endsAt - x.startAt - x.result.seconds * 1000 : 0) : Math.max(0, x.endsAt - d.now());
    const s = Math.ceil(left / 1000);
    el.textContent = `🌙 ${nightTime(1 - left / (ESCAPE.minutes * 60_000))} · ⏳ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    el.classList.toggle("hurry", x.stage === "play" && s <= 60);
  }
  const timer = setInterval(() => (root.isConnected ? clock() : clearInterval(timer)), 500);
  return { key: "escape", update };
}
