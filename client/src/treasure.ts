/** The treasure map: the plan of the building, the torn clues, and the shared pencil. */
import { HUNT, ROOMS, TRAITS, clueOf, roomOf, type RoomState } from "@bros/shared";
import { L, qu, uiLang } from "./i18n";

let picked = "";
let drawn = "";
export const closeMap = () => void ((picked = ""), (drawn = ""));
export const pickRoom = (id: string) => void ((picked = picked === id ? "" : id), (drawn = ""));

/** The strip in the report: how far the hunt is. */
export function huntStrip(s: RoomState): string {
  const h = s.hunt;
  if (!h || (!h.clues.length && !h.won)) return "";
  const text = h.won
    ? L(`Gefunden! +${h.won.amount} Bro-Bucks. Nächste Woche taucht eine neue Karte auf.`, `Found it! +${h.won.amount} Bro-Bucks. A new map will turn up next week.`)
    : `${h.clues.length}/${HUNT.clues} ${L("Hinweise", "clues")} · ${h.canDig ? L(`In der Truhe: ${h.chest} BB. Ihr könnt heute graben!`, `In the chest: ${h.chest} BB. You can dig today!`) : L("Morgen könnt ihr wieder graben.", "You can dig again tomorrow.")}`;
  return `<button class="quiz-btn map-btn" data-act="map"><span>🗺️</span><div><b>${L("Die Schatzkarte", "The treasure map")}</b><small>${text}</small></div><span style="margin-left:auto">${h.canDig ? "⛏️" : "▶"}</span></button>`;
}

/** Draws the map into the overlay, but only when something has changed. */
export function drawMap(box: HTMLElement, s: RoomState, host: boolean, esc: (x: unknown) => string) {
  const h = s.hunt;
  if (!h) return void (box.innerHTML = "");
  const lang = uiLang();
  const key = JSON.stringify([h, picked, lang, host]);
  if (key === drawn && box.querySelector(".hunt")) return;
  const scroll = box.querySelector(".hunt")?.scrollTop ?? 0;
  drawn = key;
  const floors = [3, 2, 1, 0].map((f) => ROOMS.filter((x) => x.floor === f).sort((a, b) => a.side - b.side));
  const cell = (id: string) => {
    const x = roomOf(id)!;
    const hole = h.holes.includes(id);
    const won = h.won?.room === id;
    const mark = won ? "won" : hole ? "hole" : (h.marks[id] === "x" ? "out" : h.marks[id] === "?" ? "maybe" : "");
    return `<button type="button" class="hm-room f${x.floor} ${mark} ${picked === id ? "picked" : ""}" data-act="maproom" data-v="${id}" aria-label="${esc(x.name[lang])}" aria-pressed="${picked === id}"><span class="hm-em">${won ? "🏆" : hole ? "🕳️" : x.emoji}</span><b>${esc(x.name[lang])}</b><span class="hm-traits">${x.traits.map((k) => `<i title="${esc(TRAITS[k].name[lang])}">${TRAITS[k].emoji}</i>`).join("")}</span></button>`;
  };
  const notes = Array.from({ length: HUNT.clues }, (_, i) => (h.clues[i] ? `<p class="hm-note n${i}">${qu(esc(clueOf(h.clues[i])!.text[lang]))}</p>` : `<p class="hm-note none n${i}">${i === h.clues.length ? L("Das nächste Stück findet ihr in der nächsten Schicht: Hackt einen Computer oder schliesst drei Deals ab.", "You'll find the next piece in the next shift: hack a computer or close three deals.") : "?"}</p>`)).join("");
  const x = roomOf(picked);
  const bar = h.won
    ? `<p class="hm-win">🏆 ${L("Der Schatz lag hier", "The treasure was here")}: ${esc(roomOf(h.won.room)!.name[lang])}. +${h.won.amount} Bro-Bucks!</p>`
    : x
      ? `<b>${x.emoji} ${esc(x.name[lang])}</b>${h.holes.includes(x.id) ? `<span class="hint">${L("Hier habt ihr gefunden", "What you found here")}: ${esc(x.junk[lang])}</span>` : `<button type="button" class="btn sm ghost" data-act="mapmark" data-v="x">✗ ${h.marks[x.id] === "x" ? L("Doch nicht", "Undo") : L("Streichen", "Cross out")}</button><button type="button" class="btn sm ghost" data-act="mapmark" data-v="?">❓ ${L("Verdächtig", "Suspicious")}</button>${h.canDig ? (host ? `<button type="button" class="btn sm pink" data-act="mapdig">⛏️ ${L("Hier graben!", "Dig here!")}</button>` : `<span class="hint">${L("Graben darf der Host.", "The host does the digging.")}</span>`) : ""}`}`
      : `<span class="hint">${h.canDig ? L(`Tippt auf einen Raum. Einmal graben pro Tag, in der Truhe sind jetzt ${h.chest} BB. Mit jedem Hinweis und jedem Loch wird es weniger.`, `Tap a room. One dig a day, there are ${h.chest} BB in the chest now. Every clue and every hole makes it less.`) : L("Tippt auf einen Raum und streicht ihn durch. Das ganze Team sieht den Bleistift. Graben könnt ihr nach der Schicht.", "Tap a room and cross it out. The whole team sees the pencil. You can dig after the shift.")}</span>`;
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="mapclose"></div><div class="panel modal hunt" role="dialog" aria-label="${L("Die Schatzkarte", "The treasure map")}"><div class="row"><h2>🗺️ ${L("Käpt'n Bros' Schatzkarte", "Captain Bro's Treasure Map")}</h2><button class="btn xs ghost" style="margin-left:auto" data-act="mapclose">${L("Schliessen ✕", "Close ✕")}</button></div>
    <div class="hm"><div class="hm-house">${floors.map((f) => f.map((y) => cell(y.id)).join("")).join("")}</div><div class="hm-notes">${notes}</div></div>
    <div class="hm-legend">${Object.values(TRAITS).map((y) => `<span>${y.emoji} ${esc(y.name[lang])}</span>`).join("")}</div><div class="hm-bar">${bar}</div></div></div>`;
  box.querySelector(".hunt")!.scrollTop = scroll;
}
export const pickedRoom = () => picked;
