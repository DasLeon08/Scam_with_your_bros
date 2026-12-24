/** The emergency service: the technician sees the mad appliance, everybody else a part of the manual. */
import {
  ANIMALS, APPLIANCES, BUTTONS, COLOUR, DIAL, MODULE_NAME, REPAIR, dialText, fuseText, lookText, meaningText,
  type ClientMsg, type Colour, type DeviceModule, type Look, type ManualPage, type Pack, type PlayerView, type RepairView, type RoomState,
} from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";
import { INK, S } from "./svg";
import { hush, speak } from "./voice";

export interface RepairDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  now(): number;
  world(): Pack;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  soundButton(): string;
  updateChat(): void;
  tickTimers(): void;
  reward(won: number, rounds: number): string;
}

/** A ghost that lives in an appliance. */
export function ghostArt(l: Look, w: number) {
  const body = { round: `<circle cx="50" cy="60" r="32" fill="#c9f0dc"/>`, square: `<rect x="20" y="32" width="60" height="58" rx="5" fill="#c9f0dc"/>`, tall: `<path d="M34 94 V34 Q34 18 50 18 Q66 18 66 34 V94 L58 87 L50 94 L42 87Z" fill="#c9f0dc"/>` }[l.body];
  const y = { round: 52, square: 52, tall: 46 }[l.body];
  const top = { round: 29, square: 33, tall: 20 }[l.body];
  const gap = l.body === "tall" ? 9 : 15;
  const xs = { 1: [50], 2: [50 - gap, 50 + gap], 3: [50 - gap, 50, 50 + gap] }[l.eyes];
  const r = l.body === "tall" ? 5 : l.eyes === 1 ? 10 : 7;
  const eyes = xs.map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="${r / 2.4}" fill="${INK}" stroke="none"/>`).join("");
  const mouth = { smile: `<path d="M40 ${y + 16} Q50 ${y + 25} 60 ${y + 16}" fill="none"/>`, teeth: `<rect x="39" y="${y + 13}" width="22" height="10" rx="2" fill="#fff"/><path d="M46 ${y + 13} v10 M54 ${y + 13} v10" stroke-width="2"/>`, tongue: `<path d="M40 ${y + 15} H60" fill="none"/><path d="M46 ${y + 15} V${y + 23} Q50 ${y + 29} 54 ${y + 23} V${y + 15}" fill="#ff6d8f"/>` }[l.mouth];
  const hat = {
    none: "",
    party: `<path d="M38 ${top + 5} L50 ${top - 24} L62 ${top + 5}Z" fill="#ff5d8f"/><circle cx="50" cy="${top - 24}" r="4" fill="#ffc63b"/><path d="M43 ${top - 6} L58 ${top - 4}" stroke="#ffc63b" stroke-width="4"/>`,
    crown: `<path d="M34 ${top + 5} V${top - 14} L42 ${top - 5} L50 ${top - 18} L58 ${top - 5} L66 ${top - 14} V${top + 5}Z" fill="#ffc63b"/>`,
    pot: `<path d="M32 ${top + 4} V${top - 13} H68 V${top + 4}Z" fill="#9aa3b8"/><path d="M68 ${top - 8} H86" stroke-width="6"/><path d="M29 ${top + 4} H71" stroke-width="5"/>`,
  }[l.hat];
  return S(w, `${body}${eyes}${mouth}${hat}`, "4 -8 92 106");
}
const fuseArt = (c: Colour, on: boolean, happy: boolean) =>
  S(58, `<path d="M36 4 V18 M64 4 V18" stroke-width="7"/><rect x="18" y="16" width="64" height="68" rx="16" fill="${COLOUR[c].hex}"/><path d="M36 84 V98 M64 84 V98" stroke-width="7"/><circle cx="39" cy="44" r="7" fill="#fff"/><circle cx="61" cy="44" r="7" fill="#fff"/><circle cx="${on ? 41 : 39}" cy="45" r="3" fill="${INK}" stroke="none"/><circle cx="${on ? 63 : 61}" cy="45" r="3" fill="${INK}" stroke="none"/><path d="${happy ? "M38 60 Q50 72 62 60" : "M40 64 Q50 57 60 64"}" fill="none"/>`);

const BLINK = { L: 760, S: 200, gap: 300, pause: 1500 };
/** Is the lamp on at this moment? The rhythm goes round and round, with a longer pause at the end. */
export function lampOn(rhythm: string, ms: number): boolean {
  const lengths = [...rhythm].map((x) => BLINK[x as "L" | "S"]);
  const total = lengths.reduce((n, x) => n + x + BLINK.gap, 0) + BLINK.pause;
  let t = ms % total;
  for (const x of lengths) {
    if (t < x) return true;
    t -= x + BLINK.gap;
    if (t < 0) return false;
  }
  return false;
}

export function mountRepair(d: RepairDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap repair">
    <div class="panel sw-top" id="rp-top"></div>
    <div class="panel sw-left" id="rp-left"></div>
    <div class="panel sw-mid rp-mid" id="rp-mid"></div>
    <div class="sw-right" id="rp-right"><div class="panel rp-book" id="rp-book"></div>${d.chatPanel(330)}</div>
    <nav class="rp-tabs" id="rp-tabs"></nav>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".repair")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  /** The first fuse of a swap; the page that is open; on a phone: what is in view. */
  let picked: { m: number; i: number } | null = null;
  let page = "";
  let tab: "main" | "book" | "chat" = "main";
  let last = { stage: "", round: 0, strikes: 0, solved: 0, line: "" };
  const html = new Map<string, string>();
  /** Only touches what really changed, so that buttons don't disappear under a finger. */
  const put = (sel: string, text: string) => {
    if (html.get(sel) === text) return;
    html.set(sel, text);
    $(sel)!.innerHTML = text;
  };

  const v = () => d.state().repair!;
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  const bro = (p: PlayerView | undefined, w: number) => (p ? art.bro(p.color, p.hair, w, p.hat) : "");
  const tech = () => v().techId === d.me();
  const isHost = () => d.state().hostId === d.me();
  const online = () => d.state().players.filter((p) => p.connected);
  const solo = () => online().length <= 1;
  const appliance = (id: string) => APPLIANCES.find((a) => a.id === id)!;
  const animal = (id: string) => ANIMALS.find((a) => a.id === id)!;

  /* ---------------- the appliance ---------------- */

  function moduleView(m: DeviceModule, i: number, solved: boolean): string {
    const name = MODULE_NAME[m.kind];
    const off = solved ? "disabled" : "";
    const body = () => {
      switch (m.kind) {
        case "fuses":
          return `<div class="fuses">${m.order.map((c, k) => `<button data-rp="fuse" data-m="${i}" data-v="${k}" class="${picked?.m === i && picked.i === k ? "on" : ""}" aria-label="${COLOUR[c][uiLang()]}" ${off}>${fuseArt(c, picked?.m === i && picked.i === k, solved)}</button>`).join("")}</div>
            <div class="row"><small>${L("Tippe zwei an, um sie zu tauschen.", "Tap two to swap them.")}</small><button class="btn xs pink" data-rp="try" data-m="${i}" ${off}>⚡ ${L("Einschalten", "Switch on")}</button></div>`;
        case "ghost":
          return `<div class="ghost"><span>${ghostArt(m.look, 118)}</span><div class="names">${m.names.map((n, k) => `<button class="btn xs ghost" data-rp="name" data-m="${i}" data-v="${k}" ${off}>${n}</button>`).join("")}</div></div>`;
        case "dials":
          return `<div class="dialrow">${m.ids.map((id, k) => `<div class="dial"><b>${DIAL[id].emoji} ${DIAL[id][uiLang()]}</b><div><button data-rp="dial" data-m="${i}" data-v="${k}" data-by="-1" aria-label="${DIAL[id][uiLang()]} −" ${off}>−</button><i>${m.values[k]}</i><button data-rp="dial" data-m="${i}" data-v="${k}" data-by="1" aria-label="${DIAL[id][uiLang()]} +" ${off}>+</button></div></div>`).join("")}</div>
            <div class="plate"><span>${L("Seriennummer", "Serial no.")} <b>${m.plate.letter}-${m.plate.number}</b></span><span>${L("Baujahr", "Built")} <b>${m.plate.year}</b></span><span>${L("Gehört", "Belongs to")} <b>${esc(m.plate.owner)}</b></span></div>
            <div class="row"><button class="btn xs pink" data-rp="try" data-m="${i}" ${off}>✔ ${L("So lassen", "Set it")}</button></div>`;
        case "lamp":
          return `<div class="lampbox"><span class="lamp" data-rhythm="${solved ? "" : m.rhythm}"></span><div class="animals">${m.animals.map((a, k) => `<button data-rp="name" data-m="${i}" data-v="${k}" title="${animal(a).name[uiLang()]}" aria-label="${animal(a).name[uiLang()]}" ${off}>${animal(a).emoji}</button>`).join("")}</div></div>`;
        case "lingo":
          return `<div class="says">${qu(m.words.join(" … "))}</div><div class="cbtns">${BUTTONS.map((c) => `<button data-rp="press" data-m="${i}" data-v="${c}" style="background:${COLOUR[c].hex}" ${off}>${COLOUR[c][uiLang()]}<b>${m.pressed?.c === c ? `${m.pressed.n}×` : ""}</b></button>`).join("")}</div>
            <div class="row"><small>${L("Vertippt? Drück eine andere Farbe.", "Wrong? Press another colour.")}</small><button class="btn xs pink" data-rp="try" data-m="${i}" ${m.pressed && !solved ? "" : "disabled"}>➤ ${L("Fertig", "Done")}</button></div>`;
      }
    };
    return `<div class="module k-${m.kind} ${solved ? "done" : ""}"><header>${name.emoji} ${name[uiLang()]}<i class="led"></i></header>${body()}${solved ? `<div class="okay">✔ ${L("Läuft wieder!", "Works again!")}</div>` : ""}</div>`;
  }

  /* ---------------- the manual ---------------- */

  const beats = (r: string) => `<span class="beats">${[...r].map((x) => `<i class="${x}"></i>`).join("")}</span><small>${[...r].map((x) => (x === "L" ? L("lang", "long") : L("kurz", "short"))).join(" · ")}</small>`;
  function pageView(p: ManualPage): string {
    const name = MODULE_NAME[p.kind];
    const lang = uiLang();
    const body = () => {
      switch (p.kind) {
        case "fuses":
          return `<p>${L("Vier Sicherungen, eine Sitzordnung. Von links nach rechts:", "Four fuses, one seating plan. From left to right:")}</p><ul>${p.rules.map((r) => `<li>${fuseText(r, lang)}</li>`).join("")}</ul>`;
        case "ghost":
          return `<p>${L("In jedem Gerät wohnt ein Geist. Fragt, wie er aussieht, und nennt ihn beim Namen. Buchstabe für Buchstabe!", "Every appliance has a ghost. Ask what it looks like and call it by its name. Letter by letter!")}</p><table>${p.entries.map((e) => `<tr><td>${lookText(e.look, lang)}</td><th>${e.name}</th></tr>`).join("")}</table>`;
        case "dials":
          return `<p>${L("Fragt nach dem Schild am Gerät. Dann stellt ein:", "Ask for the plate on the appliance. Then set:")}</p><table>${p.rules.map((r) => `<tr><th>${DIAL[r.dial].emoji} ${DIAL[r.dial][lang]}</th><td>${dialText(r, lang)}</td></tr>`).join("")}</table>`;
        case "lamp":
          return `<p>${L("Die Lampe blinkt im Kreis, der Anfang kann überall sein. Drückt das Tier dazu:", "The lamp blinks round and round, it may start anywhere. Press the animal that belongs to it:")}</p><table>${p.rows.map((r) => `<tr><td>${beats(r.rhythm)}</td><th>${animal(r.animal).emoji} ${animal(r.animal).name[lang]}</th></tr>`).join("")}</table>`;
        case "lingo":
          return `<p>${L("Das Gerät spricht Gerätisch. Lasst euch die drei Wörter vorlesen:", "The appliance speaks Machinese. Have the three words read out to you:")}</p><div class="dict">${p.entries.map((e) => `<div><b>${e.word}</b><span>${meaningText(e.meaning, lang)}</span></div>`).join("")}</div>`;
      }
    };
    return `<h2>${name.emoji} ${name[lang]}</h2>${body()}`;
  }
  function book(): string {
    const mine = v().pages.filter((p) => p.reader === d.me());
    if (!mine.length) return "";
    if (!mine.some((p) => p.page.kind === page)) page = mine[0].page.kind;
    const elsewhere = [...new Set(v().pages.filter((p) => p.reader !== d.me()).map((p) => player(p.reader)?.name ?? "?"))];
    return `<div class="booktabs" role="tablist">${mine.map(({ page: p }) => `<button role="tab" aria-selected="${p.kind === page}" class="${p.kind === page ? "on" : ""}" data-rp="page" data-v="${p.kind}" title="${MODULE_NAME[p.kind][uiLang()]}">${MODULE_NAME[p.kind].emoji}<span>${MODULE_NAME[p.kind][uiLang()].replace(/^(Die|Der|The) /, "")}</span></button>`).join("")}</div>
      <div class="sheet scroll">${pageView(mine.find((p) => p.page.kind === page)!.page)}${elsewhere.length ? `<p class="else">📖 ${L("Die anderen Seiten hat", "The other pages are with")}: <b>${elsewhere.map(esc).join(", ")}</b></p>` : ""}</div>`;
  }

  /* ---------------- the steps ---------------- */

  function results(x: RepairView) {
    return x.results.map((r) => `<div class="${r.won ? "won" : "lost"}"><span>${appliance(r.appliance).emoji}</span><b>${appliance(r.appliance).name[uiLang()]}</b><small>${esc(player(r.techId)?.name ?? "?")}${r.won ? ` · ⏱ ${r.left} s` : ""}${r.strikes ? ` · ${"💥".repeat(r.strikes)}` : ""}</small><i>${r.won ? `+${r.points}` : r.points ? `+${r.points}` : "–"}</i></div>`).join("");
  }
  function mid(x: RepairView): string {
    const a = appliance(x.appliance);
    const who = esc(player(x.techId)?.name ?? "?");
    switch (x.stage) {
      case "brief":
        return `<div class="sw-wait"><small>${L("Einsatz", "Job")} ${x.round} ${L("von", "of")} ${x.rounds}</small><div class="rp-em">${a.emoji}</div><h1>${tech() ? L("Du hast den Schraubenzieher!", "You have the screwdriver!") : `${who} ${L("hat den Schraubenzieher!", "has the screwdriver!")}`}</h1>
          <p class="hint">${solo()
            ? L("Du siehst das Gerät und das Handbuch. Dafür tickt die Uhr schneller.", "You see the appliance and the manual. But the clock runs faster.")
            : tech()
              ? L("Du siehst gleich das Gerät, aber kein Handbuch. Beschreib den anderen genau, was du siehst!", "You're about to see the appliance, but no manual. Tell the others exactly what you see!")
              : L(`Du hast nur das Handbuch. Frag ${who}, was am Gerät zu sehen ist, und sag, was zu tun ist!`, `You only have the manual. Ask ${who} what the appliance looks like, and say what to do!`)}</p>
          ${solo() ? "" : `<p class="hint">🎙️ ${L("Am lustigsten, wenn ihr miteinander sprecht. Der Chat geht auch.", "It's the most fun if you talk to each other. The chat works, too.")}</p>`}
          ${tech() || isHost() ? `<button class="btn pink" data-rp="go">▶ ${L("Deckel auf!", "Open it up!")}</button>` : ""}</div>`;
      case "fix":
        return tech() ? `<div class="device n${x.modules.length}">${x.modules.map((m, i) => moduleView(m.device, i, m.solved)).join("")}</div>` : `<div class="rp-reader">${book()}</div>`;
      case "result": {
        const r = x.results.at(-1)!;
        return `<div class="sw-wait"><div class="rp-em ${r.won ? "won" : "lost"}">${r.won ? a.emoji : "💥"}</div><h1>${r.won ? L("Repariert!", "Fixed!") : L("Das war's für", "That's it for")} ${r.won ? "" : `${esc(a.name[uiLang()])}`}</h1><div class="panel speech rp-say">${qu(esc(x.line))}</div>
          <p class="hint">${r.won ? `${L("Noch", "With")} ${r.left} ${L("Sekunden übrig", "seconds left")} · <b>+${r.points} ${L("Punkte", "points")}</b>` : r.points ? `${L("Ein Teil lief wieder", "Part of it worked again")}: <b>+${r.points} ${L("Punkte", "points")}</b>` : L("Nächstes Mal!", "Next time!")}</p>
          ${isHost() ? `<button class="btn pink" data-rp="go">${x.round < x.rounds ? `▶ ${L("Nächster Einsatz", "Next job")}` : `🏁 ${L("Zur Abrechnung", "To the result")}`}</button>` : ""}</div>`;
      }
      case "end": {
        const won = x.results.filter((r) => r.won).length;
        const total = x.results.reduce((n, r) => n + r.points, 0);
        const all = x.results.length;
        const title = !all || !won ? L("Schrottplatz-Lieferanten", "Scrapyard Suppliers") : won === all ? L("Meister des Schraubenziehers!", "Masters of the Screwdriver!") : won * 2 >= all ? L("Solide Bastler", "Solid Tinkerers") : L("Mutige Anfänger", "Brave Beginners");
        return `<div class="sw-wait"><div class="rp-em">${won === all && all ? "🏅" : "🧰"}</div><h1>${title}</h1><p class="hint">${won} ${L("von", "of")} ${all} ${L("Geräten laufen wieder", "appliances work again")} · <b>${total} ${L("Punkte", "points")}</b></p><div class="rp-list">${results(x)}</div>${all ? d.reward(won, all) : ""}
          <div class="row" style="justify-content:center">${isHost() ? `<button class="btn ghost" data-rp="lobby">🏠 ${L("Zur Lobby", "To the lobby")}</button><button class="btn pink" data-rp="again">🔁 ${L("Nochmal", "Once more")}</button>` : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(player(d.state().hostId)?.name ?? "")}…</p>`}</div></div>`;
      }
    }
  }

  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-rp]");
    if (!el || el.disabled) return;
    const m = Number(el.dataset.m);
    const n = Number(el.dataset.v);
    switch (el.dataset.rp) {
      case "fuse":
        sfx.tap();
        if (picked?.m === m && picked.i !== n) {
          d.send({ t: "repair", do: "swap", m, i: picked.i, j: n });
          picked = null;
        } else picked = picked?.m === m && picked.i === n ? null : { m, i: n };
        update();
        break;
      case "name":
        d.send({ t: "repair", do: "try", m, i: n });
        break;
      case "try":
        picked = null;
        d.send({ t: "repair", do: "try", m });
        break;
      case "dial":
        sfx.tap();
        d.send({ t: "repair", do: "dial", m, i: n, by: el.dataset.by === "1" ? 1 : -1 });
        break;
      case "press":
        sfx.poke();
        d.send({ t: "repair", do: "press", m, c: el.dataset.v as Colour });
        break;
      case "page":
        page = el.dataset.v!;
        update();
        break;
      case "tab":
        tab = el.dataset.v as typeof tab;
        update();
        break;
      case "stop":
        if (confirm(L("Notdienst für alle beenden?", "End the emergency service for everyone?"))) d.send({ t: "repair", do: "stop" });
        break;
      case "go":
      case "again":
      case "lobby":
        d.send({ t: "repair", do: el.dataset.rp });
        break;
    }
  });

  function update() {
    const x = v();
    const state = d.state();
    const persona = d.world().persona(x.personaId);
    const a = appliance(x.appliance);
    const solved = x.modules.filter((m) => m.solved).length;
    const fixing = x.stage === "fix";
    if (last.stage !== x.stage || last.round !== x.round) {
      picked = null;
      page = "";
      tab = "main";
      if (x.stage === "brief") sfx.ring();
      if (x.stage === "result") (x.results.at(-1)?.won ? sfx.cash : sfx.erupt)();
      if (x.stage === "end") hush();
    } else if (x.strikes > last.strikes) {
      sfx.alarm();
      root.classList.remove("quake");
      void root.offsetWidth;
      root.classList.add("quake");
    } else if (solved > last.solved) sfx.up();
    if (x.line !== last.line && x.stage !== "end") speak(x.personaId, x.line, state.lang);
    last = { stage: x.stage, round: x.round, strikes: x.strikes, solved, line: x.line };

    put("#rp-top", `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>🧰 ${L("Notdienst", "Emergency Service")}</h2>${x.stage === "end" ? "" : `<span class="chip">${L("Einsatz", "Job")} ${x.round}/${x.rounds}</span>`}${
      fixing ? `<span class="chip rp-clock">⏱ <span data-ends="${x.endsAt}"></span></span><span class="chip strikes" title="${L(`Fehler: Nach ${REPAIR.strikes} ist Schluss, jeder kostet ${REPAIR.penalty} Sekunden`, `Mistakes: ${REPAIR.strikes} and it's over, each one costs ${REPAIR.penalty} seconds`)}">${"💥".repeat(x.strikes)}${"⚪".repeat(REPAIR.strikes - x.strikes)}</span>` : ""
    }<span class="roomchip" style="margin-left:auto">${esc(state.code)}</span>${isHost() && x.stage !== "end" ? `<button class="btn xs ghost" data-rp="stop">${L("🏁 Beenden", "🏁 Finish")}</button>` : ""}${d.soundButton()}<button class="btn xs ghost" data-act="leave" title="${L("Verlassen", "Leave")}" aria-label="${L("Verlassen", "Leave")}">🚪</button>`);
    put("#rp-left", x.stage === "end"
      ? `<div class="sw-face">${art.bossBig()}</div><p class="bubble">${qu(L("Ab morgen repariert ihr MEINEN Toaster. Er weiss, was er getan hat.", "From tomorrow on you're fixing MY toaster. It knows what it did."))}</p>`
      : `<div class="portrait" style="background:${persona?.bg ?? "#d9d2ff"}">${art.caller(persona?.avatar ?? "", 112)}</div><div><h2>${esc(persona?.name ?? "")}</h2><div class="sub">${a.emoji} ${esc(a.name[uiLang()])} ${esc(a.trouble[uiLang()])}</div></div>
        <p class="bubble rp-line">${qu(esc(x.line))}</p>
        <div class="row sw-by">${bro(player(x.techId), 40)}<span>${L("Am Gerät", "At the appliance")}: <b>${esc(player(x.techId)?.name ?? "?")}</b></span></div>
        ${fixing ? `<div class="rp-lights">${x.modules.map((m) => `<i class="${m.solved ? "on" : ""}">${tech() || m.solved ? MODULE_NAME[m.device.kind].emoji : "?"}</i>`).join("")}<span>${solved} ${L("von", "of")} ${x.modules.length} ${L("laufen wieder", "work again")}</span></div>` : ""}
        ${x.results.length ? `<div class="rp-list small">${results(x)}</div>` : ""}`);
    put("#rp-mid", mid(x));
    // alone: the manual lies next to the appliance, where the chat would be
    const both = solo() && fixing;
    root.classList.toggle("alone", both);
    put("#rp-book", both ? book() : "");
    root.dataset.tab = tab;
    const tabs = !fixing ? [] : both ? ([["main", "🧰", L("Gerät", "Appliance")], ["book", "📖", L("Handbuch", "Manual")]] as const) : ([["main", tech() ? "🧰" : "📖", tech() ? L("Gerät", "Appliance") : L("Handbuch", "Manual")], ["chat", "💬", "Chat"]] as const);
    put("#rp-tabs", tabs.map(([id, em, name]) => `<button class="${tab === id ? "on" : ""}" data-rp="tab" data-v="${id}"><span>${em}</span>${name}</button>`).join(""));
    root.classList.toggle("tabbed", fixing);
    d.updateChat();
    d.tickTimers();
  }

  const blinking = setInterval(() => {
    if (!root.isConnected) return clearInterval(blinking);
    root.querySelectorAll<HTMLElement>(".lamp").forEach((el) => el.classList.toggle("on", !!el.dataset.rhythm && lampOn(el.dataset.rhythm, d.now())));
  }, 40);

  return { key: "repair", update };
}
