/** The building site: three big projects, drawn stage by stage. */
import { PROJECT, PROJECTS, buildCost, projectOf, stagesOf, type ProjectId, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { S } from "./svg";

const INK = "#1b1530";
/** What each stage adds, from the ground up (100 x 100). */
const PARTS: Record<ProjectId, string[]> = {
  statue: [
    `<rect x="22" y="80" width="56" height="16" rx="2" fill="#b9b3c4"/><rect x="29" y="72" width="42" height="9" rx="2" fill="#cfc9d8"/><path d="M36 88 H64" stroke-width="2"/>`,
    `<path d="M33 72 Q31 64 41 64 L48 64 V72Z M67 72 Q69 64 59 64 L52 64 V72Z" fill="#a86b3c"/>`,
    `<path d="M34 65 L37 43 Q50 37 63 43 L66 65Z" fill="#c98a50"/><path d="M50 42 l-3 5 3 12 3 -12Z" fill="#e8b04a" stroke-width="2"/><path d="M37 46 Q27 52 30 62 M63 46 Q73 40 74 30" fill="none" stroke-width="6"/><path d="M37 46 Q27 52 30 62 M63 46 Q73 40 74 30" fill="none" stroke="#c98a50" stroke-width="3"/>`,
    `<circle cx="50" cy="28" r="14" fill="#c98a50"/><path d="M36 25 Q38 11 50 12 Q62 11 64 25 Q50 17 36 25Z" fill="#8a5527"/><path d="M39 33 Q45 28 50 32 Q55 28 61 33 Q55 38 50 35 Q45 38 39 33Z" fill="#8a5527"/><path d="M41 23 l7 3 M59 23 l-7 3" stroke-width="2.5"/>`,
    `<path d="M70 30 L78 26 L92 14 V44 L78 34 L72 36Z" fill="#ffc63b"/><path d="M10 20 l3 6 6 1 -5 4 2 7 -6 -4 -6 4 2 -7 -5 -4 6 -1Z M20 50 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1Z" fill="#ffe27a" stroke-width="1.5"/>`,
  ],
  rocket: [
    `<path d="M10 94 H90 L82 86 H18Z" fill="#9aa0b5"/><path d="M80 86 V30 M80 34 L68 40 M80 52 L68 58" stroke-width="4" fill="none"/><path d="M80 86 V30" stroke="#ff5d5d" stroke-width="1.8"/>`,
    `<rect x="35" y="72" width="30" height="14" rx="4" fill="#d3d7e4"/><path d="M41 72 V67 M50 72 V66 M59 72 V67" stroke="#c98a50" stroke-width="6"/><circle cx="41" cy="80" r="1.8" fill="#ff5d5d"/><path d="M35 78 L25 88 H36Z M65 78 L75 88 H64Z" fill="#ff5d8f"/>`,
    `<path d="M37 72 V38 H63 V72Z" fill="#fff"/><path d="M37 60 H63 M37 48 H63" stroke="#ff5d8f" stroke-width="4"/>`,
    `<path d="M37 39 Q38 14 50 6 Q62 14 63 39Z" fill="#ff5d8f"/><circle cx="50" cy="28" r="8" fill="#bfe6ff"/><path d="M45 31 q0 -6 5 -6 q1 -3 3 -2 l3 2 -3 1 q2 6 -8 5Z" fill="#ffc63b" stroke-width="1.5"/>`,
    `<path d="M36 87 Q32 98 40 95 Q44 104 50 96 Q56 104 60 95 Q68 98 64 87Z" fill="#ff9f45"/><path d="M44 87 Q45 95 50 92 Q55 95 56 87Z" fill="#ffe27a" stroke-width="1.5"/><path d="M14 18 l2 5 5 1 -4 3 1 5 -4 -3 -5 3 1 -5 -3 -3 5 -1Z M88 14 l1.5 3 3 1 -2 2 .5 3 -3 -2 -3 2 .5 -3 -2 -2 3 -1Z" fill="#ffe27a" stroke-width="1.5"/>`,
  ],
  wheel: [
    `<path d="M20 95 L48 46 L52 46 L80 95 H70 L50 60 L30 95Z" fill="#8f98b3"/><path d="M12 95 H88" stroke-width="5"/><path d="M37 80 h26" stroke-width="3"/>`,
    `<circle cx="50" cy="46" r="34" fill="none" stroke-width="7"/><circle cx="50" cy="46" r="34" fill="none" stroke="#5cb8ff" stroke-width="3"/><path d="M50 12 V80 M16 46 H84 M26 22 L74 70 M74 22 L26 70" stroke-width="2.5"/><circle cx="50" cy="46" r="6" fill="#ffc63b"/>`,
    [[50, 12], [84, 46], [50, 80], [16, 46]].map(([x, y]) => chair(x, y, "#ff5d8f")).join(""),
    [[74, 22], [74, 70], [26, 70], [26, 22]].map(([x, y]) => chair(x, y, "#5ce0b0")).join(""),
    Array.from({ length: 16 }, (_, i) => `<circle class="lamp" cx="${(50 + 27 * Math.cos((i * Math.PI) / 8)).toFixed(1)}" cy="${(46 + 27 * Math.sin((i * Math.PI) / 8)).toFixed(1)}" r="2.4" fill="${["#ffe27a", "#ff5d8f", "#5ce0b0", "#5cb8ff"][i % 4]}" stroke-width="1.2"/>`).join("") + `<path d="M44 4 q0 -5 6 -4 q5 0 4 4 l4 2 -5 1 q-7 3 -9 -3Z" fill="#8f98b3" stroke-width="1.8"/>`,
  ],
};
function chair(x: number, y: number, color: string) {
  return `<g stroke-width="2.2"><path d="M${x - 5} ${y - 6} v7 h10" fill="none"/><rect x="${x - 6}" y="${y}" width="12" height="4" rx="2" fill="${color}"/><path d="M${x} ${y + 4} v4 M${x - 4} ${y + 9} h8"/></g>`;
}
const fence = `<path d="M4 96 V84 H96 V96" fill="none" stroke="#ffc63b" stroke-width="4" stroke-dasharray="7 5"/>`;
/** One project with so many stages finished. */
export const drawProject = (id: ProjectId, stages: number, w = 100) => S(w, `${PARTS[id].slice(0, stages).join("")}${stages < PROJECT.costs.length ? fence : ""}`);

/** The tab in the shop. */
export function buildingSite(s: RoomState, host: boolean, esc: (x: unknown) => string): string {
  const lang = uiLang();
  const p = projectOf(s.project);
  const all = PROJECT.costs.length;
  if (!p) {
    return `<div class="site-pick"><p class="hint">${L("Sucht euch ein Grossprojekt aus. Fertige Stufen bleiben, auch wenn ihr später wechselt.", "Pick a big project. Finished stages stay, even if you switch later.")}</p><div class="site-three">${PROJECTS.map((x) => {
      const n = stagesOf(s.built, x.id);
      return `<div class="panel site-card"><div class="site-pic">${drawProject(x.id, n || all, 150)}</div><h3>${x.emoji} ${esc(x.name[lang])}</h3><p>${esc(x.pitch[lang])}</p><small>⭐ ${esc(x.perk(all, s.priceFactor)[lang])}</small>${n >= all ? `<b class="site-ok">✔ ${L("Fertig gebaut", "Finished")}</b>` : host ? `<button class="btn pink sm" data-act="project" data-v="${x.id}">${n ? L(`Weiterbauen (${n}/${all})`, `Carry on (${n}/${all})`) : L("Das bauen wir!", "Let's build that!")}</button>` : `<small class="hint">${L("Der Host sucht aus", "The host picks")}</small>`}</div>`;
    }).join("")}</div></div>`;
  }
  const n = stagesOf(s.built, p.id);
  const full = buildCost(n, s.priceFactor, false);
  const half = buildCost(n, s.priceFactor, true);
  const done = n >= all;
  return `<div class="site"><div class="panel site-yard"><div class="site-sky"></div><div class="site-big">${drawProject(p.id, n, 330)}</div>${done ? "" : `<span class="site-crane" aria-hidden="true">🏗️</span>`}<span class="site-folk">${art.intern(74)}</span></div>
    <div class="panel site-plan"><h2>${p.emoji} ${esc(p.name[lang])}</h2><ol>${p.stages.map((x, i) => `<li class="${i < n ? "done" : i === n ? "now" : ""}"><b>${i < n ? "✔" : i + 1} ${esc(x.name[lang])}</b>${i === n - 1 || (i === n && !n) ? `<span>${esc(i < n ? x.text[lang] : p.pitch[lang])}</span>` : ""}</li>`).join("")}</ol>
      <p class="site-perk">⭐ ${n ? esc(p.perk(n, s.priceFactor)[lang]) : L("Jede fertige Stufe hilft euch ein bisschen.", "Every finished stage helps you a little.")}${done ? "" : `<small>${L("Nächste Stufe", "Next stage")}: ${esc(p.perk(n + 1, s.priceFactor)[lang])}</small>`}</p>
      ${done ? `<p class="site-ok">🎉 ${esc(p.done[lang])}</p>` : host ? `<div class="site-two"><button class="btn pink" data-act="build" data-v="pro" ${s.wallet < full ? "disabled" : ""}>👷 ${L("Fachfirma", "Proper company")}<small>${full} BB · ${L("klappt sicher", "works for sure")}</small></button><button class="btn" data-act="build" data-v="cheap" ${s.wallet < half ? "disabled" : ""}>🐦 ${L("Paul und Gudrun", "Paul and Gudrun")}<small>${half} BB · ${Math.round(PROJECT.mishap * 100)} % ${L("Pannen", "mishaps")}</small></button></div>` : `<p class="hint">${L("Der Host gibt den Bauauftrag. Beratet euch im Chat!", "The host gives the order. Talk it over in the chat!")}</p>`}
      ${host ? `<button class="btn xs ghost" data-act="project" data-v="">${L("Anderes Projekt", "Another project")}</button>` : ""}</div></div>`;
}
