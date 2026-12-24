/** The grid for the hold music. Built once and then only updated, because several people paint on it at the same time. */
import { CELLS, COLS, EMPTY_JINGLE, ROWS, STYLES, hasNote, setNotes, styleDef, styleOf, type Jingle } from "@bros/shared";
import { L, qu, uiLang } from "./i18n";
import { pigeon } from "./art";
import { previewJingle, previewColumn, ping } from "./music";

const HUES = ["#ff5d8f", "#ff9f45", "#ffc63b", "#5ce0b0", "#5cb8ff", "#8a7a66", "#c9a6ff"];
const NAMES: [string, string][] = [["ganz hoch", "very high"], ["hoch", "high"], ["mittel", "middle"], ["tief", "low"], ["ganz tief", "very low"], ["Trommel", "drum"], ["Ente", "duck"]];
const KEY = "bros.styles";
const found = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};

export interface Composer {
  update(j: Jingle): void;
  stop(): void;
  box: HTMLElement;
}
export function composer(box: HTMLElement, first: Jingle, send: (on: number[], off: number[]) => void): Composer {
  let mine = first; // what I see: the state of the room plus what I've just painted
  let playing = false;
  let timer = 0;
  let paint: boolean | null = null;
  const on = new Set<number>();
  const off = new Set<number>();
  let flush = 0;
  box.innerHTML = `<div class="cp"><div class="cp-main">
      <div class="cp-grid" role="group" aria-label="${L("Notenraster", "Note grid")}">${ROWS.map((r, row) => `<span class="cp-row">${r === "drum" ? "🥁" : r === "duck" ? "🦆" : "♪"}</span>${Array.from({ length: COLS }, (_, c) => `<button type="button" class="cp-cell ${c % 4 === 0 ? "beat" : ""}" data-cell="${row * COLS + c}" style="--h:${HUES[row]}" aria-pressed="false" aria-label="${L(NAMES[row][0], NAMES[row][1])} ${c + 1}"></button>`).join("")}`).join("")}</div>
      <div class="cp-btns"><button type="button" class="btn mint" data-cp="play"></button><button type="button" class="btn sm ghost" data-cp="dice">🎲 ${L("Zufall", "Random")}</button><button type="button" class="btn sm ghost" data-cp="clear">🧽 ${L("Leeren", "Clear")}</button></div></div>
    <div class="cp-side"><div class="cp-style"></div><div class="cp-critic"><span>${pigeon}</span><p></p></div><div class="cp-found"></div></div></div>`;
  const el = <E extends HTMLElement>(q: string) => box.querySelector<E>(q)!;
  const cells = [...box.querySelectorAll<HTMLButtonElement>(".cp-cell")];
  let style = "";
  const draw = (flash = false) => {
    cells.forEach((c, i) => {
      const is = hasNote(mine, i);
      if (is === c.classList.contains("on")) return;
      c.classList.toggle("on", is);
      c.setAttribute("aria-pressed", String(is));
      if (is && flash) ping(i);
    });
    const id = styleOf(mine);
    if (id === style) return;
    style = id;
    const lang = uiLang();
    const def = styleDef(id);
    el(".cp-style").innerHTML = def ? `<b>${def.emoji} ${def.name[lang]}</b><p>${def.effect[lang]}</p>` : `<b>🤫 ${L("Noch keine Musik", "No music yet")}</b><p>${L("Tippt Noten an oder malt mit dem Finger. Je nach Klang warten die Anrufer anders.", "Tap some notes or paint with your finger. It changes how callers feel about waiting.")}</p>`;
    el(".cp-critic").hidden = !def;
    if (def) el(".cp-critic p").innerHTML = qu(def.critic[Math.floor(Math.random() * def.critic.length)][lang]);
    const known = found();
    if (def && !known.includes(id)) {
      known.push(id);
      try {
        localStorage.setItem(KEY, JSON.stringify(known));
      } catch {
        /* private mode */
      }
    }
    el(".cp-found").innerHTML = `<small>${L("Entdeckte Stile", "Styles found")}: ${known.length}/${STYLES.length}</small><div>${STYLES.map((s) => `<i class="${s.id === id ? "now" : ""}" title="${known.includes(s.id) ? s.name[lang] : "?"}">${known.includes(s.id) ? s.emoji : "?"}</i>`).join("")}</div>`;
  };
  const push = () => {
    flush = 0;
    if (on.size + off.size) send([...on], [...off]);
    on.clear();
    off.clear();
  };
  const set = (cell: number, to: boolean) => {
    if (cell < 0 || cell >= CELLS || hasNote(mine, cell) === to) return;
    mine = to ? setNotes(mine, [cell], []) : setNotes(mine, [], [cell]);
    (to ? on : off).add(cell);
    (to ? off : on).delete(cell);
    draw(true);
    flush ||= window.setTimeout(push, 150);
  };
  const cellAt = (e: PointerEvent) => Number(document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(".cp-cell")?.dataset.cell ?? -1);
  const grid = el(".cp-grid");
  grid.addEventListener("pointerdown", (e) => {
    const c = cellAt(e);
    if (c < 0) return;
    e.preventDefault();
    paint = !hasNote(mine, c);
    set(c, paint);
  });
  grid.addEventListener("pointermove", (e) => {
    if (paint !== null && e.buttons) set(cellAt(e), paint);
  });
  const lift = () => (paint = null);
  window.addEventListener("pointerup", lift);
  window.addEventListener("pointercancel", lift);
  // with the keyboard there's only a click
  grid.addEventListener("click", (e) => {
    if (e.detail === 0) set(cellAtKey(e), !hasNote(mine, cellAtKey(e)));
  });
  const cellAtKey = (e: Event) => Number((e.target as HTMLElement).closest<HTMLElement>(".cp-cell")?.dataset.cell ?? -1);
  const all = (j: Jingle) => {
    for (let c = 0; c < CELLS; c++) if (hasNote(mine, c) !== hasNote(j, c)) (hasNote(j, c) ? on : off).add(c);
    mine = j;
    draw();
    push();
  };
  const label = () => (el("[data-cp=play]").innerHTML = playing ? `⏸ ${L("Pause", "Pause")}` : `▶ ${L("Anhören", "Listen")}`);
  const play = (yes: boolean) => {
    playing = yes;
    previewJingle(yes ? () => mine : null);
    clearInterval(timer);
    cells.forEach((c) => c.classList.remove("now"));
    if (yes)
      timer = window.setInterval(() => {
        if (!box.isConnected || !box.querySelector(".cp")) return api.stop();
        const col = previewColumn();
        cells.forEach((c, i) => c.classList.toggle("now", i % COLS === col));
      }, 60);
    label();
  };
  box.querySelector(".cp-btns")!.addEventListener("click", (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>("[data-cp]")?.dataset.cp;
    if (what === "play") play(!playing);
    if (what === "clear") all(EMPTY_JINGLE);
    if (what === "dice") all(dice());
  });
  const api: Composer = {
    box,
    update(j) {
      // what I have painted but not sent yet stays
      const next = setNotes(j, [...on], [...off]);
      if (next === mine || paint !== null) return;
      mine = next;
      draw(true);
    },
    stop() {
      play(false);
      push();
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", lift);
    },
  };
  draw();
  label();
  return api;
}

/** Something that sounds like something: a random style more often than plain lift music. */
function dice(): Jingle {
  const r = (n: number) => Math.floor(Math.random() * n);
  const row = (c: number, n: number) => n * COLS + c;
  const pick = r(6);
  if (pick === 0) return setNotes(EMPTY_JINGLE, [0, 2, 4, 6].flatMap((c) => [row(c, 5), row(c + 1, r(5))]), []);
  if (pick === 1) return setNotes(EMPTY_JINGLE, [0, 1, 3].flatMap((c) => { const n = r(5); return [row(c, n), row(c + 4, n)]; }), []);
  if (pick === 2) return setNotes(EMPTY_JINGLE, [0, 2, 4, 5, 7].map((c, i) => row(c, 4 - i)), []);
  if (pick === 3) return setNotes(EMPTY_JINGLE, [0, 3, 5, 6].map((c) => row(c, 3 + r(2))), []);
  if (pick === 4) return setNotes(EMPTY_JINGLE, [...[1, 3, 6, 7].map((c) => row(c, 6)), ...[0, 2, 4].map((c) => row(c, r(5)))], []);
  return setNotes(EMPTY_JINGLE, [0, 1, 2, 4, 5, 7].map((c) => row(c, r(5))), []);
}
